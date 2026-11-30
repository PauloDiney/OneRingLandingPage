import {
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  MeshDepthMaterial,
  MeshStandardMaterial,
  RGBADepthPacking,
  type Texture,
} from 'three';
import { ambient, attach } from './mapAmbient';

/*
 * Trees drawn as pictures (Etapa 3). Each tree is two quads: an upright one
 * with the tree seen from the side, always turned to face the camera (and
 * leaning back a little as the camera rises), and a flat one with the crown
 * seen from above, which fades in only when the camera looks down steeply.
 * Four triangles a tree, wind and cloud shadows included.
 *
 * The pictures live in one atlas (scripts/build-tree-atlas.mjs): six side
 * views on top, the same six seen from above underneath.
 */

export const SPECIES = ['oak', 'beech', 'birch', 'pine', 'fir', 'mallorn'] as const;
export type Species = (typeof SPECIES)[number];

/** Where the crown seen from above sits, as a share of the tree's height. */
const CROWN_HEIGHT: Record<Species, number> = { oak: 0.62, beech: 0.6, birch: 0.66, pine: 0.84, fir: 0.55, mallorn: 0.7 };
/** Width of the crown seen from above, as a share of the sprite's width. */
const CROWN_WIDTH: Record<Species, number> = { oak: 0.95, beech: 0.9, birch: 0.85, pine: 0.85, fir: 0.7, mallorn: 0.9 };

/** Small, fast hash in [0, 1). */
const hash = (x: number, z: number, k: number) => {
  const s = Math.sin(x * 127.1 + z * 311.7 + k * 74.7) * 43758.5453;
  return s - Math.floor(s);
};

/**
 * The species of a tree, from its kind, place and height: birches in the
 * north and on the foothills, oaks in the Shire and Ithilien, beeches
 * elsewhere; pines low and firs high; mallorns only in Lothlórien.
 */
export function speciesFor(kind: 'broadleaf' | 'conifer', x: number, y: number, z: number, lorien: boolean): Species {
  const r = hash(x, z, 1);
  if (lorien) return r < 0.85 ? 'mallorn' : 'beech';
  if (kind === 'conifer') return y > 0.14 || r < 0.35 ? 'fir' : 'pine';
  const north = z < -1.4 ? 0.4 : 0;
  const hills = y > 0.07 ? 0.25 : 0;
  const birch = 0.1 + north + hills;
  const shire = x < -1.5 && z < -0.8;
  const ithilien = x > 1.5 && x < 1.85 && z > 0.9 && z < 2.0;
  const oak = shire || ithilien ? 0.6 : 0.35;
  if (r < birch) return 'birch';
  if (r < birch + oak * (1 - birch)) return 'oak';
  return 'beech';
}

/** The two quads of a tree: upright (part 0), unit wide and tall, foot at the origin; flat (part 1). */
export function treeGeometry() {
  const g = new BufferGeometry();
  // prettier-ignore
  g.setAttribute('position', new Float32BufferAttribute([
    -0.5, 0, 0,   0.5, 0, 0,   0.5, 1, 0,   -0.5, 1, 0,
    -0.5, 0, 0.5, 0.5, 0, 0.5, 0.5, 0, -0.5, -0.5, 0, -0.5,
  ], 3));
  g.setAttribute('normal', new Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute('uv', new Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1], 2));
  g.setAttribute('aPart', new Float32BufferAttribute([0, 0, 0, 0, 1, 1, 1, 1], 1));
  g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
  return g;
}

const list = (values: Record<Species, number>) => SPECIES.map((s) => values[s].toFixed(3)).join(', ');

/** Declarations: the billboard frame of an instance, shared by the colour and depth shaders. */
const BILLBOARD_HEAD = /* glsl */ `
attribute float aPart;
attribute vec2 aSprite; // species index, mirrored (0/1)
varying float vTreeFade;
const float CROWN_HEIGHT[6] = float[6](${list(CROWN_HEIGHT)});
const float CROWN_WIDTH[6] = float[6](${list(CROWN_WIDTH)});

/* The instance's frame: towards the camera on the ground (f), sideways (r),
   and how high the camera looks from (elevation, 0 level to 1 straight down). */
void treeFrame(out vec3 f, out vec3 r, out float elevation) {
  vec3 root = (modelMatrix * vec4(instanceMatrix[3].xyz, 1.)).xyz;
  vec3 toCamera = normalize(cameraPosition - root);
  elevation = clamp(toCamera.y, 0., 1.);
  vec2 flat2 = toCamera.xz;
  f = length(flat2) > 1e-4 ? normalize(vec3(flat2.x, 0., flat2.y)) : vec3(0., 0., 1.);
  r = vec3(f.z, 0., -f.x);
}
`;

/** Builds the vertex (in the instance's unit space; the instance matrix scales it by width and height). */
const BILLBOARD_VERTEX = /* glsl */ `
{
  vec3 f, r; float elevation;
  treeFrame(f, r, elevation);
  float w = length(instanceMatrix[0].xyz);
  float h = length(instanceMatrix[1].xyz);
  int species = int(aSprite.x + .5);
  vec3 root = instanceMatrix[3].xyz;
  float phase = root.x * 37. + root.z * 23.;
  float gust = (sin(uTime * 1.6 + phase) + .4 * sin(uTime * 3.7 + phase * 1.3)) * .035;
  if (aPart < .5) {
    // Upright: faces the camera, leaning back by half the camera's angle so
    // seen from above it still reads as a tree. Built in world proportions,
    // then divided by the instance's scale.
    float lean = .5 * asin(elevation);
    vec3 upright = vec3(0., cos(lean), 0.) - f * sin(lean);
    vec3 world = r * position.x * w + upright * position.y * h;
    world += r * gust * position.y * position.y * h;
    transformed = vec3(world.x / w, world.y / h, world.z / w);
    vTreeFade = 1.;
  } else {
    float s = CROWN_WIDTH[species];
    transformed = vec3(position.x * s, CROWN_HEIGHT[species], position.z * s);
    transformed.x += gust * .5;
    // Only when the camera looks down steeply.
    vTreeFade = smoothstep(.72, .93, elevation);
  }
}
`;

/** The atlas cell of the instance's species. */
const BILLBOARD_UV = /* glsl */ `
#ifdef USE_MAP
{
  vec2 cell = vec2(mix(uv.x, 1. - uv.x, aSprite.y), uv.y);
  float x = (aSprite.x + cell.x) / 6.;
  vMapUv = aPart < .5 ? vec2(x, (256. + cell.y * 512.) / 768.) : vec2(x, cell.y * 256. / 768.);
}
#endif
`;

/**
 * Alpha that survives the mipmaps: far away a leaf averages with the gaps
 * around it and alpha drops, so a crown would thin out and vanish. The
 * screen size of the texture tells how far down the mipmaps we are, and the
 * alpha is raised in step (after Ben Golus).
 */
const ALPHA_FRAGMENT = /* glsl */ `
#include <map_fragment>
{
  vec2 texel = fwidth(vMapUv) * vec2(1536., 768.);
  float lod = max(0., log2(max(texel.x, texel.y)));
  diffuseColor.a *= (1. + .28 * lod) * vTreeFade;
}
`;

export function treeMaterials(atlas: Texture) {
  const color = new MeshStandardMaterial({
    map: atlas,
    color: 0xe6e6de,
    roughness: 0.92,
    side: DoubleSide,
    alphaTest: 0.42,
    alphaToCoverage: true,
  });
  color.onBeforeCompile = (shader) => {
    attach(shader);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${BILLBOARD_HEAD}`)
      // Light the picture as a rounded crown: towards the camera and the sky, turning at the sides.
      .replace(
        '#include <beginnormal_vertex>',
        /* glsl */ `#include <beginnormal_vertex>
        {
          vec3 f, r; float elevation;
          treeFrame(f, r, elevation);
          objectNormal = aPart < .5 ? normalize(f * .55 + vec3(0., .75, 0.) + r * position.x * .9) : vec3(0., 1., 0.);
        }`,
      )
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${BILLBOARD_VERTEX}`)
      .replace('#include <uv_vertex>', `#include <uv_vertex>\n${BILLBOARD_UV}`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vTreeFade;')
      .replace('#include <map_fragment>', ALPHA_FRAGMENT)
      .replace(
        '#include <color_fragment>',
        /* glsl */ `#include <color_fragment>
        diffuseColor.rgb *= ambCloud(vAmbWorld.xz);`,
      );
  };
  color.customProgramCacheKey = () => 'atlas-tree-sprites';

  // The shadow pass sees the trees the same way (facing the sun), cut by the same alpha.
  const depth = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, map: atlas, alphaTest: 0.42 });
  depth.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = ambient.uniforms.uTime;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nuniform float uTime;\n${BILLBOARD_HEAD}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${BILLBOARD_VERTEX}`)
      .replace('#include <uv_vertex>', `#include <uv_vertex>\n${BILLBOARD_UV}`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vTreeFade;')
      .replace('#include <map_fragment>', ALPHA_FRAGMENT);
  };
  depth.customProgramCacheKey = () => 'atlas-tree-sprites-depth';

  return { color, depth };
}
