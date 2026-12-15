import {
  BackSide,
  Color,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  ShaderMaterial,
  Vector2,
  Vector3,
  type Material,
  type Texture,
} from 'three';
import type { Relief } from './engraving';

/** Value noise and its fractal sum in three dimensions, shared by the stone's depth and the far air. */
const NOISE = /* glsl */ `
float arHash(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.11, 0.17, 0.13));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float arNoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(arHash(i), arHash(i + vec3(1, 0, 0)), f.x), mix(arHash(i + vec3(0, 1, 0)), arHash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(arHash(i + vec3(0, 0, 1)), arHash(i + vec3(1, 0, 1)), f.x), mix(arHash(i + vec3(0, 1, 1)), arHash(i + vec3(1, 1, 1)), f.x), f.y),
    f.z
  );
}
float arFbm(vec3 p) {
  return 0.55 * arNoise(p) + 0.3 * arNoise(p * 2.1 + 5.2) + 0.15 * arNoise(p * 4.3 + 1.7);
}
`;

/* ── The swords ──────────────────────────────────────────────────────── */

export const cold = {
  /** How much the blade has turned blue: Sting, when Orcs are near. */
  uCold: { value: 0 },
};

type Worked = {
  color: string;
  metalness: number;
  roughness: number;
  /** The surface's own marks (engraving.ts), how many pixels of the sword they cover, and how deep they go. */
  wear: Relief;
  tile: number;
  bite: number;
  /** How far time has got with it (0–1). */
  age: number;
  /** What the smith cut into it. */
  cut?: Relief;
  /** What lies in the creases. */
  dirt: string;
  turnsBlue?: boolean;
  /** How much of the room it gives back (1 = what is there). */
  glow?: number;
};

/**
 * Steel and hide that were made by hand. The slopes read from the two reliefs
 * lean the surface's normal, so every line has a lit wall and a dark one, and
 * the bottom of a cut is dull and dirty where the cloth never reached.
 */
export function workedMaterial({ color, metalness, roughness, wear, tile, bite, age, cut, dirt, turnsBlue, glow = 1 }: Worked) {
  const material = new MeshStandardMaterial({ color, metalness, roughness, envMapIntensity: glow, vertexColors: true });
  const uniforms = {
    uWear: { value: wear.target.texture },
    uTile: { value: 1 / tile },
    uBite: { value: bite },
    uAge: { value: age },
    uDirt: { value: new Color(dirt) },
    uCut: { value: cut?.target.texture ?? null },
    uRect: { value: cut?.rect ?? null },
    ...cold,
  };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPlace;\nvarying vec3 vOut;\nvarying vec2 vWear;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPlace = position;\nvOut = normal;\nvWear = uv;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `#include <common>
        varying vec3 vPlace;
        varying vec3 vOut;
        varying vec2 vWear;
        uniform mat3 normalMatrix;
        uniform sampler2D uWear;
        uniform float uTile;
        uniform float uBite;
        uniform float uAge;
        uniform vec3 uDirt;
        uniform sampler2D uCut;
        uniform vec4 uRect;
        uniform float uCold;`,
      )
      .replace(
        '#include <color_fragment>',
        /* glsl */ `#include <color_fragment>
        vec4 arNear = texture2D(uWear, vWear * uTile);
        vec4 arFine = texture2D(uWear, vWear.xy * uTile * 3.7 + 0.31);
        // Years: broad clouds where the polish went, and a fine bloom inside them.
        float arCloud = texture2D(uWear, vWear * uTile * 0.27 + 0.4).a;
        float arOld = smoothstep(0.46, 0.72, arCloud) * (0.35 + 1.1 * smoothstep(0.3, 0.7, texture2D(uWear, vWear.yx * uTile * 1.3).a));
        vec2 arLean = ((arNear.rg - 0.5) * 1.5 + (arFine.rg - 0.5) * 2.4) * uBite;
        float arDeep = 0.0;
        vec2 arWall = vec2(0.0);
        #ifdef AR_CUT
          vec4 arCut = texture2D(uCut, (vPlace.xy - uRect.xy) / uRect.zw);
          float arFlat = smoothstep(0.3, 0.6, abs(normalize(vOut).z));
          arDeep = pow(arCut.b, 0.7) * arFlat;
          arWall = (arCut.rg - 0.5) * 2.0 * arFlat;
          arLean *= 1.0 - 0.6 * arDeep;
        #endif
        float arGrime = clamp(arNear.b * 0.45 + arOld * uAge, 0.0, 1.0);
        diffuseColor.rgb = mix(diffuseColor.rgb, uDirt * vColor.rgb, max(arGrime * 0.75, arDeep * 0.82));
        #ifdef AR_BLUE
          diffuseColor.rgb *= mix(vec3(1.0), vec3(0.62, 0.92, 1.5), uCold);
        #endif`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + arGrime * 0.22 + arDeep * 0.3, 0.05, 1.0);',
      )
      .replace(
        '#include <normal_fragment_maps>',
        /* glsl */ `
        {
          vec3 n = normalize(vOut) * faceDirection;
          // Around the piece, and down it.
          vec3 across = cross(vec3(0.0, 1.0, 0.0), n);
          float turn = length(across);
          across = turn > 0.05 ? across / turn : vec3(1.0, 0.0, 0.0);
          vec3 down = cross(n, across);
          n += across * arLean.x + down * arLean.y + vec3(arWall, 0.0) * 0.85;
          normal = normalize(normalMatrix * n);
        }`,
      );
  };
  if (cut) material.defines = { ...material.defines, AR_CUT: '' };
  if (turnsBlue) material.defines = { ...material.defines, AR_BLUE: '' };
  material.customProgramCacheKey = () => 'artifact-worked';
  return material;
}

/* ── The door: a strip of light across the dark ──────────────────────── */

export const strip = {
  uStrip: { value: new Vector3(0.5, 0.08, 1) }, // where (0–1 across), how wide, how bright
  uRes: { value: new Vector2(1, 1) },
};

/** The object exists only where the strip falls; the rest of it is darkness. */
export function inStrip<M extends Material>(material: M): M {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, strip);
    shader.fragmentShader = `uniform vec3 uStrip;\nuniform vec2 uRes;\n${shader.fragmentShader}`.replace(
      '#include <tonemapping_fragment>',
      /* glsl */ `{
        vec2 at = gl_FragCoord.xy / uRes;
        float across = at.x + (at.y - 0.5) * 0.24 - uStrip.x;
        gl_FragColor.rgb *= uStrip.z * exp(-pow(across / uStrip.y, 2.0));
      }
      #include <tonemapping_fragment>`,
    );
  };
  material.customProgramCacheKey = () => 'artifact-strip';
  return material;
}

/* ── The Palantír ────────────────────────────────────────────────────── */

export const depth = {
  uInner: { value: 0 }, // how much of what is inside shows
  uTime: { value: 0 },
};

/**
 * Black crystal. Up close only the polished skin shows; from further off, a
 * dull ember moves deep inside, seen through the surface: a short walk along
 * the refracted ray, skipped entirely while there is nothing to see.
 */
export function palantirMaterial(wear: Texture, steps: number) {
  const material = new MeshPhysicalMaterial({
    color: '#060708',
    roughness: 0.16,
    metalness: 0,
    ior: 1.72,
    clearcoat: 1,
    clearcoatRoughness: 0.045,
    roughnessMap: wear,
    bumpMap: wear,
    bumpScale: 0.05,
  });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, depth);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vStone;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvStone = position;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vStone;\nuniform float uInner;\nuniform float uTime;\n${NOISE}`)
      .replace(
        '#include <emissivemap_fragment>',
        /* glsl */ `#include <emissivemap_fragment>
        if (uInner > 0.002) {
          // The stone is a unit sphere at the origin, so its space is the world's.
          vec3 skin = normalize(vStone);
          vec3 ray = refract(normalize(vStone - cameraPosition), skin, 1.0 / 1.45);
          float through = 2.0 * max(dot(-ray, skin), 0.0);
          float stride = through / float(${steps});
          float ember = 0.0;
          vec3 veil = vec3(0.0);
          float clear = 1.0;
          for (int i = 0; i < ${steps}; i++) {
            vec3 p = skin + ray * stride * (float(i) + 0.5);
            float heart = smoothstep(0.5, 0.0, length((p - vec3(0.05, -0.05, 0.0)) * vec3(1.0, 1.25, 1.0)));
            // Bent space, so it coils instead of drifting like smoke.
            vec3 q = p * 3.1 + 1.6 * vec3(arNoise(p * 2.4 + uTime * 0.05), arNoise(p * 2.4 + 9.0), arNoise(p * 2.4 - uTime * 0.04));
            float coil = arFbm(q);
            ember += clear * heart * heart * smoothstep(0.5, 0.8, coil) * stride;
            // Smoke shut in the crystal: thin sheets of it, denser towards the skin, with the ember behind.
            float sheetOf = 1.0 - abs(mix(arNoise(q * 0.9 + 11.0), coil, 0.62) * 2.0 - 1.0);
            float smoke = smoothstep(0.91, 1.0, sheetOf) * smoothstep(0.98, 0.7, length(p)) * stride;
            veil += clear * smoke * (vec3(0.16, 0.21, 0.26) + vec3(0.9, 0.24, 0.06) * heart * 0.8);
            clear *= 1.0 - min(0.75, smoke * 1.6);
          }
          totalEmissiveRadiance += uInner * (vec3(1.0, 0.17, 0.03) * ember * 2.4 + vec3(1.0, 0.55, 0.22) * ember * ember * 12.0 + veil * 0.34);
        }`,
      );
  };
  material.customProgramCacheKey = () => `artifact-palantir-${steps}`;
  return material;
}

/* ── What stands around the objects ──────────────────────────────────── */

/** The Ring's gold: warm where the light meets it, dark everywhere else. Handled, so finely scratched; never worn. */
export const goldMaterial = (wear: Relief) =>
  workedMaterial({ color: '#e6aa52', metalness: 1, roughness: 0.15, wear, tile: 0.3, bite: 0.05, age: 0, dirt: '#7a4a18' });

/** The table in the tower: black stone, dressed by hand and leaned on for three thousand years. */
export const tableMaterial = (wear: Relief) =>
  workedMaterial({
    color: '#34373c',
    metalness: 0,
    roughness: 0.42,
    wear,
    tile: 1.1,
    bite: 0.24,
    age: 0.9,

    dirt: '#1d1e21',
    glow: 2.2,
  });

export const stoneMaterial = (wear: Texture, color: string, roughness: number, bump: number) =>
  new MeshStandardMaterial({ color, roughness, metalness: 0, roughnessMap: wear, bumpMap: wear, bumpScale: bump });

/** A floor the light leaves quickly: a pool around the object, then darkness. */
export function floorMaterial(wear: Texture) {
  const material = stoneMaterial(wear, '#505255', 0.95, 2.2);
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vFloor;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFloor = position.xy;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vFloor;')
      .replace(
        '#include <tonemapping_fragment>',
        'gl_FragColor.rgb *= exp(-dot(vFloor, vFloor) * 0.085);\n#include <tonemapping_fragment>',
      );
  };
  material.customProgramCacheKey = () => 'artifact-floor';
  return material;
}

export type BackdropUniforms = {
  uGlow: { value: Color };
  uStrength: { value: number };
};

/**
 * Twenty per cent of the picture, at most: far air painted on the inside of a
 * dome, with a line of sea under it, when the stone's origin is told.
 */
export function backdropMaterial() {
  const uniforms: BackdropUniforms = { uGlow: { value: new Color('#000000') }, uStrength: { value: 0 } };
  const material = new ShaderMaterial({
    side: BackSide,
    depthWrite: false,
    fog: false,
    uniforms,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uGlow;
      uniform float uStrength;
      varying vec3 vDir;
      ${NOISE}
      void main() {
        vec3 d = normalize(vDir);
        float air = arFbm(vec3(d.x * 3.0, d.y * 9.0, d.z * 3.0));
        // The light is low and to one side; it dies quickly with height.
        float side = 0.35 + 0.65 * smoothstep(-0.6, 0.9, dot(normalize(d.xz), normalize(vec2(0.5, -1.0))));
        float glow = exp(-max(d.y, 0.0) * 9.0) * side * (0.55 + 0.9 * air);
        vec3 color = uGlow * glow;
        // Below the line: the sea gives a little of it back, then nothing.
        float below = smoothstep(0.0, -0.006, d.y);
        color = mix(color, uGlow * 0.34 * exp(d.y * 16.0) * side * (0.4 + arNoise(vec3(d.x * 30.0, d.y * 420.0, d.z * 30.0))), below);
        gl_FragColor = vec4(color * uStrength + vec3(0.0012), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  return { material, uniforms };
}
