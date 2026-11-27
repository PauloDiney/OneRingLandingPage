import type { Material, MeshStandardMaterial, Texture } from 'three';

/*
 * What keeps the atlas alive between flights: one clock, shared by every
 * shader that moves.
 *
 * - Clouds: soft shadows drift across the land, the woods and the water
 *   (a low-frequency noise in atlas space, darkening the diffuse colour).
 * - Wind: the trees lean a little, each in its own rhythm.
 * - Water: its ripples slide slowly.
 * - Land, close up: a fine grain in the grass, and steep faces drawn as
 *   layered rock instead of the stretched cover texture.
 *
 * The clock only runs where the page asks for it (wide screens, motion
 * allowed); elsewhere it stays at zero and the same shaders draw a still
 * map, clouds and all.
 */
export const ambient = {
  uniforms: { uTime: { value: 0 } },
};

/** Value noise and its fractal sum, in GLSL. Shared by every chunk below. */
const NOISE = /* glsl */ `
float ambHash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float ambNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(ambHash(i), ambHash(i + vec2(1.0, 0.0)), u.x), mix(ambHash(i + vec2(0.0, 1.0)), ambHash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float ambFbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * ambNoise(p);
    p = p * 2.03 + 17.1;
    a *= 0.5;
  }
  return v;
}
/* Cloud shadow over a point of the atlas: 1 in the sun, down to 0.72 under a cloud. */
float ambCloud(vec2 p) {
  vec2 drift = vec2(0.045, 0.018) * uTime;
  float c = ambFbm(p * 0.55 + drift);
  return mix(1.0, 0.72, smoothstep(0.52, 0.72, c));
}
`;

/** Declarations every patched fragment shader needs. */
const FRAGMENT_HEAD = /* glsl */ `
uniform float uTime;
varying vec3 vAmbWorld;
${NOISE}
`;

const VERTEX_HEAD = /* glsl */ `
uniform float uTime;
varying vec3 vAmbWorld;
`;

/** World position of the vertex, for the fragment's noise (after any instancing). */
const VERTEX_WORLD = /* glsl */ `
#include <project_vertex>
vec4 ambWorld = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
  ambWorld = instanceMatrix * ambWorld;
#endif
vAmbWorld = (modelMatrix * ambWorld).xyz;
`;

type Shader = Parameters<NonNullable<Material['onBeforeCompile']>>[0];

function attach(shader: Shader) {
  shader.uniforms.uTime = ambient.uniforms.uTime;
  shader.vertexShader = VERTEX_HEAD + shader.vertexShader.replace('#include <project_vertex>', VERTEX_WORLD);
  shader.fragmentShader = FRAGMENT_HEAD + shader.fragmentShader;
}

/** Cloud shadows only (water, woods, rocks). */
export function withClouds(material: Material, key: string) {
  material.onBeforeCompile = (shader) => {
    attach(shader);
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      /* glsl */ `#include <map_fragment>
      diffuseColor.rgb *= ambCloud(vAmbWorld.xz);`,
    );
  };
  material.customProgramCacheKey = () => `amb-clouds-${key}`;
  return material;
}

/**
 * The land: clouds, a fine grain that only shows up close (it fades with the
 * screen-space size of its own pattern, so it never shimmers from afar), and
 * rock on the steep faces, where the flat cover texture would be stretched
 * into streaks.
 */
export function enhanceLand(material: MeshStandardMaterial) {
  material.onBeforeCompile = (shader) => {
    attach(shader);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vAmbUp;')
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvAmbUp = normalize(mat3(modelMatrix) * objectNormal).y;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vAmbUp;')
      .replace(
        '#include <map_fragment>',
        /* glsl */ `#include <map_fragment>
        {
          vec2 p = vAmbWorld.xz;
          // Grain: tufts and soil, at two scales, gone before it could alias.
          float fade = 1.0 - smoothstep(0.35, 1.1, length(fwidth(p * 140.0)));
          float grain = (ambNoise(p * 140.0) - 0.5) * 0.16 + (ambNoise(p * 520.0) - 0.5) * 0.10;
          diffuseColor.rgb *= 1.0 + grain * fade;

          // Steep faces: layered rock, banded along the height, tinted by the land around it.
          float steep = smoothstep(0.78, 0.5, vAmbUp);
          float strata = ambNoise(vec2(dot(p, vec2(0.7, 0.7)) * 22.0, vAmbWorld.y * 210.0));
          float chips = ambNoise(p * 260.0 + vAmbWorld.y * 90.0);
          vec3 rock = mix(vec3(0.30, 0.285, 0.27), diffuseColor.rgb, 0.35) * (0.72 + 0.38 * strata + 0.12 * chips);
          diffuseColor.rgb = mix(diffuseColor.rgb, rock, steep * 0.85);

          diffuseColor.rgb *= ambCloud(p);
        }`,
      );
  };
  material.customProgramCacheKey = () => 'amb-land';
  material.needsUpdate = true;
  return material;
}

/**
 * Trees: clouds, and wind. The sway grows with the height above the
 * trunk's foot, so the crown moves and the foot stays put; each tree's own
 * position sets its phase.
 */
export function swayingTrees(material: MeshStandardMaterial, key: string) {
  material.onBeforeCompile = (shader) => {
    attach(shader);
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      /* glsl */ `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 root = instanceMatrix[3].xyz;
        float phase = root.x * 37.0 + root.z * 23.0;
        float lean = max(position.y, 0.0);
        transformed.x += lean * lean * 0.10 * (sin(uTime * 1.6 + phase) + 0.4 * sin(uTime * 3.7 + phase * 1.3));
        transformed.z += lean * lean * 0.07 * cos(uTime * 1.3 + phase * 0.7);
      #endif`,
    );
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <color_fragment>',
      /* glsl */ `#include <color_fragment>
      diffuseColor.rgb *= ambCloud(vAmbWorld.xz);`,
    );
  };
  material.customProgramCacheKey = () => `amb-trees-${key}`;
  return material;
}

/** The water's ripples, slid along with the clock (its normal map moves; its colour stays). */
export function driftWater(texture: Texture | null, time: number) {
  if (!texture) return;
  texture.offset.set(time * 0.0016, time * 0.0009);
}
