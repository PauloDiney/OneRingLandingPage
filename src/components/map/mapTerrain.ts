import { Color, MeshStandardMaterial, type Matrix4, type Vector2 } from 'three';

/*
 * The land's colour, painted in the shader: no texture, no extra download,
 * a handful of arithmetic per pixel.
 *
 * Four things decide the colour of a point, in this order:
 *  1. Height: meadow on the lowlands, dry grass and earth on the hills, bare
 *     stone higher up, snow on the peaks.
 *  2. Slope: anything steep is rock, whatever its height.
 *  3. Place: a few soft zones in atlas space (data/mapRegions.ts) give the
 *     lands the book gives them: the Shire's green, the gold of Rohan, the
 *     forests, the Dead Marshes and Mordor's ash.
 *  4. Water: the rivers' beds lie below sea level in the model, and are
 *     painted blue; the sea is shaded by depth.
 *
 * A low-frequency noise breaks every band and every zone edge, so nothing
 * reads as a painted shape. The palette stays muted and dark, so the atlas
 * keeps the site's tone and the white labels stay legible over it.
 */

type Zone = {
  /** Centre, in atlas space [x, z]. */
  at: [number, number];
  /** Radii of the ellipse, in atlas units [x, z]. */
  radius: [number, number];
  color: string;
  /** How much of the colour the zone lays down at its centre (0–1). */
  strength: number;
  /** 1: only on gentle ground (grass, forest). 0: everywhere, cliffs included. */
  flats: number;
  /** Share of the radius held at full strength before the fade (default 0.15). */
  core?: number;
};

const PALETTE = {
  meadow: '#46503a',
  grass: '#5f5f46',
  earth: '#6a5f4d',
  stone: '#7c7871',
  cliff: '#4a4744',
  snow: '#e2dfd8',
  shore: '#2a302f',
  // Rivers and lakes: their beds lie below sea level in the model.
  river: '#1d4a66',
};

const ZONES: Zone[] = [
  // The Shire, and the Old Forest on its eastern border.
  { at: [-2.86, -1.32], radius: [0.62, 0.42], color: '#435a30', strength: 0.65, flats: 1 },
  { at: [-2.5, -1.2], radius: [0.2, 0.15], color: '#29332a', strength: 0.55, flats: 1 },
  // Mirkwood: the great forest east of the Anduin.
  { at: [1.1, -1.85], radius: [0.75, 1.3], color: '#283026', strength: 0.65, flats: 0.7 },
  // Rohan: the long grass of the Riddermark.
  { at: [-0.05, 0.78], radius: [0.95, 0.55], color: '#827349', strength: 0.65, flats: 1 },
  // Fangorn and Lothlórien.
  { at: [-0.2, 0.12], radius: [0.3, 0.22], color: '#262e24', strength: 0.65, flats: 0.7 },
  { at: [-0.15, -0.52], radius: [0.2, 0.16], color: '#76703c', strength: 0.6, flats: 1 },
  // Gondor's southern fiefs, greener than the plains north of the river.
  { at: [0.85, 1.95], radius: [0.85, 0.4], color: '#3d4a30', strength: 0.4, flats: 1 },
  // The Dead Marshes.
  { at: [1.82, 0.78], radius: [0.3, 0.2], color: '#2b3028', strength: 0.7, flats: 1 },
  // Mordor: ash over everything, mountains included.
  { at: [2.8, 1.42], radius: [1.35, 0.85], color: '#34302d', strength: 0.9, flats: 0, core: 0.65 },
];

/** The sea, by depth: blue at the surface, darker where the model's swell dips. */
const SEA = { shallow: '#1f5574', deep: '#0c2538', roughness: 0.45 };

/** A colour as a GLSL vec3 literal, in the renderer's (linear) working space. */
function vec3(hex: string) {
  const c = new Color(hex);
  return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`;
}

const f = (n: number) => n.toFixed(3);

const ZONES_GLSL = ZONES.map(
  (z) =>
    `  w = zone(p, vec2(${f(z.at[0])}, ${f(z.at[1])}), vec2(${f(z.radius[0])}, ${f(z.radius[1])}), ${f(z.core ?? 0.15)}, warp) * ${f(z.strength)} * mix(1.0, gentle, ${f(z.flats)});
  tone = mix(tone, ${vec3(z.color)} * grain, w);`,
).join('\n');

const PALETTE_GLSL = Object.entries(PALETTE)
  .map(([name, hex]) => `const vec3 c_${name} = ${vec3(hex)};`)
  .join('\n');

const FRAGMENT_HEAD = /* glsl */ `
varying vec3 vAtlas;
uniform vec2 uRange;
${PALETTE_GLSL}

float atlasHash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float atlasNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(atlasHash(i), atlasHash(i + vec2(1.0, 0.0)), u.x),
    mix(atlasHash(i + vec2(0.0, 1.0)), atlasHash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}
/** 1 inside the ellipse, fading to 0 at its edge; the edge wanders with the noise. */
float zone(vec2 p, vec2 c, vec2 r, float core, float warp) {
  float d = length((p - c) / r) + warp;
  return 1.0 - smoothstep(core, 1.0, d);
}
`;

const FRAGMENT_BODY = /* glsl */ `
{
  vec3 up = inverseTransformDirection(normal, viewMatrix);
  // Double-sided: a back face's normal points down; the slope is the same.
  float flat_ = abs(up.y);
  vec2 p = vAtlas.xz;
  float h = clamp((vAtlas.y - uRange.x) / (uRange.y - uRange.x), 0.0, 1.0);

  float n1 = atlasNoise(p * 5.0);
  float n2 = atlasNoise(p * 23.0);
  float warp = (n1 - 0.5) * 0.35;
  // Brightness grain: no field is one flat colour.
  float grain = 0.88 + 0.16 * n1 + 0.08 * (n2 - 0.5);

  // 1. Height.
  float hn = h + (n2 - 0.5) * 0.06;
  vec3 tone = mix(c_meadow, c_grass, smoothstep(0.04, 0.2, hn));
  tone = mix(tone, c_earth, smoothstep(0.18, 0.38, hn));
  tone = mix(tone, c_stone, smoothstep(0.36, 0.6, hn));
  // Just above the sea: damp, darker ground along the coasts and rivers.
  tone = mix(c_shore, tone, smoothstep(0.0, 0.05, vAtlas.y));

  // 2. Slope.
  float gentle = smoothstep(0.72, 0.9, flat_);
  tone = mix(c_cliff, tone, smoothstep(0.55, 0.85, flat_));

  // Snow: high and not too steep.
  float snow = smoothstep(0.6, 0.78, hn + (n1 - 0.5) * 0.12) * smoothstep(0.6, 0.8, flat_);
  tone = mix(tone, c_snow, snow);
  tone *= grain;

  // 3. Place.
  float w;
${ZONES_GLSL}

  // 4. Water: the river beds are cut below sea level; their banks keep the land's colour.
  float wet = 1.0 - smoothstep(-0.03, -0.006, vAtlas.y);
  tone = mix(tone, c_river * (0.9 + 0.15 * n1), wet);
  roughnessFactor = mix(roughnessFactor, 0.5, wet);

  diffuseColor.rgb = tone;
}
`;

const SEA_HEAD = /* glsl */ `
varying vec3 vAtlas;
const vec3 c_shallow = ${vec3(SEA.shallow)};
const vec3 c_deep = ${vec3(SEA.deep)};
`;

const SEA_BODY = /* glsl */ `
  diffuseColor.rgb = mix(c_deep, c_shallow, smoothstep(-0.12, 0.0, vAtlas.y));
`;

/** Gives a material `vAtlas`, the fragment's position in atlas space, and splices in its colour code. */
function paint(material: MeshStandardMaterial, toAtlas: Matrix4, head: string, body: string, uniforms: Record<string, { value: unknown }> = {}) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms, { uToAtlas: { value: toAtlas } });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vAtlas;\nuniform mat4 uToAtlas;')
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvAtlas = (uToAtlas * modelMatrix * vec4(transformed, 1.0)).xyz;',
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${head}`)
      // After the normal is known: the slope needs it.
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${body}`);
  };
  return material;
}

/**
 * The terrain material. `range` is the height span the bands cover, in atlas
 * units; `toAtlas` (updated by the caller every frame) maps world space back
 * to atlas space, so the colours stay put while the land moves in.
 */
export function terrainMaterial(range: Vector2, toAtlas: Matrix4) {
  const material = paint(new MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, metalness: 0 }), toAtlas, FRAGMENT_HEAD, FRAGMENT_BODY, {
    uRange: { value: range },
  });
  // One program for every tile, whatever the zones say.
  material.customProgramCacheKey = () => 'atlas-terrain';
  return material;
}

/** The sea, shaded by depth. */
export function seaMaterial(toAtlas: Matrix4) {
  const material = paint(new MeshStandardMaterial({ color: '#ffffff', roughness: SEA.roughness, metalness: 0 }), toAtlas, SEA_HEAD, SEA_BODY);
  material.customProgramCacheKey = () => 'atlas-sea';
  return material;
}
