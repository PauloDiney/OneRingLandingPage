import { DataTexture, LinearFilter, RedFormat, ShaderChunk, UnsignedByteType } from 'three';

/*
 * The air over the atlas (Etapa 4), for every material the map draws:
 *
 * - Aerial perspective: what is far from the camera fades towards a pale,
 *   cool blue, the way distant ranges do. Low ground hazes more than the
 *   peaks.
 * - The edge: the last stretch of land and sea dissolves, with a ragged
 *   line, into the page's ink, so the map is a land seen through mist and
 *   not a slab with cut sides.
 * - Beyond, the existing fog still takes the far side of the map to ink.
 * - A light colour grade (saturation) before all that, for every material.
 *
 * Done once, here, by replacing three.js's fog chunks: the atlas is the only
 * three.js scene on the site, so every material (land, water, trees, stones,
 * landmarks) gets the same air without touching each one. Imported for its
 * side effect before the canvas compiles anything (MiddleEarthMap.tsx).
 *
 * The valley mist lives in mapAmbient.ts (it needs the relief).
 */

/** Half extents of the map in atlas units (scripts/refine-terrain.mjs: x ∈ [-5, 5], z ∈ [-3.55, 3.55]). */
const HALF = { x: 5.0, z: 3.55 };
/** Width of the band that dissolves at the edge, in atlas units. */
const EDGE = 0.45;
/** The haze: colour (sRGB, as the fog mixes after the colour space conversion) and strength. */
const HAZE = { color: 'vec3(0.50, 0.62, 0.78)', strength: 0.24 };
/** Final colour lift for the whole map: saturation (1 = none). The site stays sober; the land should not look washed. */
const GRADE = { saturation: 1.16 };

const f = (n: number) => n.toFixed(3);

ShaderChunk.fog_pars_vertex = /* glsl */ `
#ifdef USE_FOG
  varying float vFogDepth;
  varying vec3 vFogWorld;
#endif
`;

ShaderChunk.fog_vertex = /* glsl */ `
#ifdef USE_FOG
  vFogDepth = - mvPosition.z;
  vec4 fogWorld = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    fogWorld = instanceMatrix * fogWorld;
  #endif
  vFogWorld = (modelMatrix * fogWorld).xyz;
#endif
`;

ShaderChunk.fog_pars_fragment = /* glsl */ `
#ifdef USE_FOG
  uniform vec3 fogColor;
  varying float vFogDepth;
  varying vec3 vFogWorld;
  #ifdef FOG_EXP2
    uniform float fogDensity;
  #else
    uniform float fogNear;
    uniform float fogFar;
  #endif
  float atmHash(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }
  float atmNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 g = fract(p);
    vec2 u = g * g * (3.0 - 2.0 * g);
    return mix(mix(atmHash(i), atmHash(i + vec2(1.0, 0.0)), u.x), mix(atmHash(i + vec2(0.0, 1.0)), atmHash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
#endif
`;

ShaderChunk.fog_fragment = /* glsl */ `
#ifdef USE_FOG
  // A light grade first: tone mapping greys the mid tones, this gives the regions their colour back.
  float gradeLuma = dot(gl_FragColor.rgb, vec3(0.2126, 0.7152, 0.0722));
  gl_FragColor.rgb = max(mix(vec3(gradeLuma), gl_FragColor.rgb, ${f(GRADE.saturation)}), 0.0);
  #ifdef FOG_EXP2
    float fogFactor = 1.0 - exp(- fogDensity * fogDensity * vFogDepth * vFogDepth);
  #else
    float fogFactor = smoothstep(fogNear, fogFar, vFogDepth);
    // Aerial perspective. fogNear follows the overview's distance, so the
    // haze keeps its proportions on every screen.
    // The front of the map stays clear; the far side, and far ranges seen
    // from a regional view, fade into the blue.
    float haze = smoothstep(fogNear * 0.65, fogNear * 1.75, vFogDepth);
    haze *= mix(1.0, 0.55, smoothstep(0.04, 0.32, vFogWorld.y));
    gl_FragColor.rgb = mix(gl_FragColor.rgb, ${HAZE.color}, haze * ${f(HAZE.strength)});
  #endif
  // The edge dissolves into ink along a ragged line.
  vec2 inside = vec2(${f(HALF.x)}, ${f(HALF.z)}) - abs(vFogWorld.xz);
  float ragged = atmNoise(vFogWorld.xz * 2.6) * 0.65 + atmNoise(vFogWorld.xz * 9.0) * 0.35;
  float edge = smoothstep(0.0, ${f(EDGE)}, min(inside.x, inside.y) - ${f(EDGE * 0.35)} * ragged);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, fogFactor);
  gl_FragColor.rgb = mix(vec3(5.0 / 255.0), gl_FragColor.rgb, edge);
#endif
`;

/** Separable box blur of a Float32 plane, twice (≈ gaussian). */
function blur(src: Float32Array, w: number, h: number, radius: number): Float32Array {
  // A copy: the passes swap buffers, and must never write into the source.
  let a: Float32Array = src.slice();
  let b: Float32Array = new Float32Array(src.length);
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let sum = 0;
        for (let k = -radius; k <= radius; k++) sum += a[y * w + Math.min(w - 1, Math.max(0, x + k))];
        b[y * w + x] = sum / (2 * radius + 1);
      }
    }
    [a, b] = [b, a];
    for (let x = 0; x < w; x++) {
      for (let y = 0; y < h; y++) {
        let sum = 0;
        for (let k = -radius; k <= radius; k++) sum += a[Math.min(h - 1, Math.max(0, y + k)) * w + x];
        b[y * w + x] = sum / (2 * radius + 1);
      }
    }
    [a, b] = [b, a];
  }
  return a;
}

/**
 * Where valley mist lies: how far each point sits below the land around it
 * (the land within about half a unit), on low ground only. 512 × 364 texels
 * over the map, in atlas space (row 0 at the north edge, z = -halfZ).
 */
export function mistMap(heightAt: (x: number, z: number) => number, halfX: number, halfZ: number) {
  const w = 512;
  const h = Math.round((w * halfZ) / halfX);
  const height = new Float32Array(w * h);
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      // River beds count as the water's surface: a carved channel is not a valley.
      height[j * w + i] = Math.max(0, heightAt(((i + 0.5) / w - 0.5) * 2 * halfX, ((j + 0.5) / h - 0.5) * 2 * halfZ));
    }
  }
  // A broad valley, not a gully: the land around (≈ 0.6 unit) against the
  // land here, itself softened (≈ 0.1 unit).
  const around = blur(height, w, h, 16);
  const here = blur(height, w, h, 3);
  const data = new Uint8Array(w * h);
  for (let k = 0; k < data.length; k++) {
    const hollow = Math.min(1, Math.max(0, (around[k] - here[k]) / 0.035));
    const low = 1 - Math.min(1, Math.max(0, (here[k] - 0.08) / 0.08));
    data[k] = Math.round(255 * hollow * low);
  }
  const texture = new DataTexture(data, w, h, RedFormat, UnsignedByteType);
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}
