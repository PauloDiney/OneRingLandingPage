import { Matrix4, Vector2, type Material, type MeshStandardMaterial, type Texture } from 'three';
import type { GroundUniforms } from './mapGroundLayers';
import terrainLayers from './terrainLayers.glsl?raw';

/*
 * What keeps the atlas alive between flights: one clock, shared by every
 * shader that moves.
 *
 * - Clouds: soft shadows drift across the land, the woods and the water
 *   (a low-frequency noise in atlas space, darkening the diffuse colour).
 * - Wind: the trees lean a little, each in its own rhythm.
 * - Water: its ripples slide slowly.
 * - Land: local biome textures near the camera, the baked cover at a distance.
 * - Mist: a pale haze lies in the valleys and drifts with the clock. Where
 *   it lies comes from a map of the relief's hollows (mapAtmosphere.ts).
 *
 * The clock only runs where the page asks for it (wide screens, motion
 * allowed); elsewhere it stays at zero and the same shaders draw a still
 * map, clouds and all.
 */
export const ambient = {
  uniforms: {
    uTime: { value: 0 },
    uWorldToAtlas: { value: new Matrix4() },
    uLandNormalScale: { value: 0.4 },
    /** How deep in a hollow each point of the map lies (0–1), in atlas space. Null until measured. */
    uMistMap: { value: null as Texture | null },
    /** Half extents of the map the mist map covers. */
    uMistHalf: { value: new Vector2(5, 3.55) },
  },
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
uniform sampler2D uMistMap;
uniform vec2 uMistHalf;
varying vec3 vAmbWorld;
${NOISE}
/* Valley mist over a point: the hollow's depth, broken into drifting banks. */
float ambMist(vec3 p) {
  float hollow = texture2D(uMistMap, p.xz / (2.0 * uMistHalf) + 0.5).r;
  float banks = ambFbm(p.xz * 2.6 + vec2(0.012, 0.007) * uTime);
  // Thicker low down; thins out over the first slopes.
  return hollow * smoothstep(0.32, 0.72, banks) * (1.0 - smoothstep(0.06, 0.18, p.y));
}
`;

/** Mist laid over the lit colour, before tone mapping (so it glows a little, like haze in sun). */
const MIST_FRAGMENT = /* glsl */ `
// Only in regional and close views: from the overview, banks of mist read as grey smudges.
float mistNear = 1.0 - smoothstep(5.0, 8.0, distance(cameraPosition, vAmbWorld));
gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.62, 0.66, 0.7), 0.32 * mistNear * ambMist(vAmbWorld));
#include <tonemapping_fragment>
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

/** Gives a shader the shared clock, the world position and the cloud noise (mapTrees.ts uses it too). */
export function attach(shader: Shader) {
  shader.uniforms.uTime = ambient.uniforms.uTime;
  shader.uniforms.uMistMap = ambient.uniforms.uMistMap;
  shader.uniforms.uMistHalf = ambient.uniforms.uMistHalf;
  shader.vertexShader = VERTEX_HEAD + shader.vertexShader.replace('#include <project_vertex>', VERTEX_WORLD);
  shader.fragmentShader = FRAGMENT_HEAD + shader.fragmentShader.replace('#include <tonemapping_fragment>', MIST_FRAGMENT);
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

/** The same five local materials serve all baked land tiles and their LODs. */
export function enhanceLand(material: MeshStandardMaterial, layers: GroundUniforms, compact: boolean) {
  material.onBeforeCompile = (shader) => {
    attach(shader);
    Object.assign(shader.uniforms, layers, {
      uWorldToAtlas: ambient.uniforms.uWorldToAtlas,
      uLandNormalScale: ambient.uniforms.uLandNormalScale,
    });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        uniform mat4 uWorldToAtlas;
        varying vec3 vLandPoint;
        varying vec3 vLandNormal;`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        vLandNormal = normalize(mat3(uWorldToAtlas * modelMatrix) * objectNormal);`)
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
        vLandPoint = (uWorldToAtlas * vec4(vAmbWorld, 1.)).xyz;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${compact ? '#define ATLAS_PLANAR_ROCK' : ''}\n${terrainLayers}`)
      .replace('#include <map_fragment>', /* glsl */ `#include <map_fragment>
        vec3 landDx = dFdx(vLandPoint), landDy = dFdy(vLandPoint);
        float footprint = 40. * length(fwidth(vLandPoint));
        float detail = 1. - smoothstep(.16, .65, footprint);
        float rock = 0., snow = 0.;
        vec3 landN = normalize(vLandNormal);
        GroundSample land = GroundSample(vec3(0.), vec3(0.), 1.);
        if (detail > 0.) {
          // Filter the cover before reading its biome. Fine planar streaks from the
          // original map must not determine the colour of each fragment of a cliff.
          vec3 macro = textureLod(map, vMapUv, 4.).rgb;
          land = groundLayers(macro, landN, vLandPoint, landDx, landDy, rock, snow);
          float luma = dot(macro, vec3(.2126,.7152,.0722));
          vec3 tint = clamp(macro / max(luma,.025), .45, 1.7);
          tint = mix(tint, vec3(1.), .65*rock + .93*snow);
          vec3 base = mix(diffuseColor.rgb, macro, .40 + .60*rock);
          vec3 surface = land.color * tint * mix(clamp(.72+1.3*luma,.72,1.22), 1., snow);
          // Up close the local surface dominates; the cover keeps 20% so regions keep their hue.
          diffuseColor.rgb = mix(diffuseColor.rgb, mix(base, surface, .80), detail);
        }
        {
          // The baked regional cover is muted: from afar give the regions their hue
          // (the Shire's green, Rohan's gold, Mordor's ash), less so up close.
          float coverLuma = dot(diffuseColor.rgb, vec3(.2126, .7152, .0722));
          diffuseColor.rgb = max(mix(vec3(coverLuma), diffuseColor.rgb, 1.2 - .12 * detail), 0.);
        }
        diffuseColor.rgb *= ambCloud(vAmbWorld.xz);`)
      .replace('#include <normal_fragment_maps>', /* glsl */ `#include <normal_fragment_maps>
        if (detail > 0.) {
          // Whiteout in a common frame: add tangent components and multiply
          // normal components. Each projected/rotated sample carries its own axes.
          vec3 geom = nonPerturbedNormal;
          vec3 base = normalize(mix(normal, geom, detail * (.45 + .55*(rock + snow))));
          vec3 tangent = mat3(viewMatrix) * (land.tilt - landN * dot(landN, land.tilt));
          float baseZ = dot(base, geom);
          normal = normalize(base + detail * (tangent + geom * baseZ * (land.nz - 1.)));
        }`);
  };
  material.customProgramCacheKey = () => compact ? 'atlas-land-planar-v2' : 'atlas-land-triplanar-v2';
  material.needsUpdate = true;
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
