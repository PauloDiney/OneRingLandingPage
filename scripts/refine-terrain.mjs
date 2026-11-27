/*
 * Rebuilds the atlas relief as a regular, dense grid, with no dependency:
 *
 *   node scripts/refine-terrain.mjs [source.glb] [output.glb]
 *   (defaults: models-src/Mapa3D.glb → the same file)
 *
 * The relief that remodel-map.py writes is the original scan: an irregular
 * mesh of long, thin triangles. Seen up close, its rivers are slits with
 * vertical, sawtoothed walls and its crests are rows of facets. This script:
 *
 * 1. Rasterizes every land mesh into a height map (the top surface, HM
 *    texels across the map).
 * 2. Smooths it lightly, then turns each river and the coast into a valley:
 *    the bed stays under the water, and over a few texels the bank eases
 *    back up to the land's own height, instead of a wall. Beyond the bank
 *    the relief is untouched, so a peak beside a river keeps its height.
 *    Around the landmarks and the places no valley is carved (Orthanc keeps
 *    its plateau above the Isen); the relief there is only smoothed.
 * 3. Samples it on a regular grid (GRID vertices across), with normals from
 *    the grid itself and the same planar UVs as before, split into tiles
 *    small enough for 16-bit indices.
 * 4. Sets what stands on the land back onto it: the landmarks and places are
 *    baked again on the new relief (scripts/export-map-landmarks.mjs, as
 *    remodel-map.py does), and each tree moves with the ground under it.
 *
 * Everything else in the file (water, materials, textures) is kept as it is. The scene is marked `refinedTerrain`, and a
 * refined file is refused, so the smoothing is never applied twice: run it
 * on the output of remodel-map.py, then optimize-map.mjs.
 */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [source = 'models-src/Mapa3D.glb', output = source] = process.argv.slice(2);

/** Height-map texels across the map: twice the grid, so the grid samples a smooth surface. */
const HM = 2048;
/** Grid vertices across the map (about one every 0.01 atlas units). */
const GRID = 1024;
/** Gaussian smoothing of the relief, in height-map texels; lighter near landmarks and places. */
const SMOOTH = 1.6;
const SMOOTH_NEAR = 0.7;
/** River beds and the sea floor lie at least this far under the water. */
const BED = 0.006;
/**
 * A bank, from the bed back up to the land's own height: as wide as it needs
 * to be to keep about this slope (1 ≈ 45°), within these widths in texels.
 */
const BANK = { slope: 0.9, min: 4, max: 14 };
/** Around every landmark and place, in atlas units: no valley within `keep`, fading out by `fade`. */
const PROTECT = { keep: 0.03, fade: 0.08 };
/** Largest grid tile, in cells: (256 + 1) × (200 + 1) vertices stay under 65 536. */
const TILE = { x: 256, z: 200 };

/* ── Read ─────────────────────────────────────────────────────────────── */

const glb = readFileSync(source);
if (glb.readUInt32LE(0) !== 0x46546c67) throw new Error(`${source} is not a GLB file`);
const jsonLength = glb.readUInt32LE(12);
const gltf = JSON.parse(glb.subarray(20, 20 + jsonLength).toString('utf8'));
const binStart = 20 + jsonLength + 8;
const bin = glb.subarray(binStart, binStart + glb.readUInt32LE(20 + jsonLength));

if (gltf.extensionsUsed?.length) throw new Error(`${source} is already optimized; refine models-src/Mapa3D.glb instead.`);
if (gltf.scenes[0].extras?.refinedTerrain) throw new Error(`${source} is already refined; run remodel-map.py again first.`);
if (gltf.nodes.some((n) => n.children?.length)) throw new Error('Expected a flat scene (no child nodes).');

const COMPONENTS = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const TYPED = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };

/** An accessor's elements, tightly packed, in their own typed array. */
function read(index) {
  const a = gltf.accessors[index];
  const v = gltf.bufferViews[a.bufferView];
  const Typed = TYPED[a.componentType];
  const size = COMPONENTS[a.type];
  const bytes = Typed.BYTES_PER_ELEMENT;
  const stride = v.byteStride ?? size * bytes;
  const start = binStart + (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
  const out = new Typed(a.count * size);
  const view = new DataView(glb.buffer, glb.byteOffset, glb.byteLength);
  const get = { 5121: 'getUint8', 5123: 'getUint16', 5125: 'getUint32', 5126: 'getFloat32' }[a.componentType];
  for (let i = 0; i < a.count; i++) {
    for (let c = 0; c < size; c++) out[i * size + c] = view[get](start + i * stride + c * bytes, true);
  }
  return out;
}

const role = (node) => node.extras?.atlasRole;
const landNodes = gltf.nodes.filter((n) => n.mesh != null && role(n) === 'land');
const waterNode = gltf.nodes.find((n) => n.mesh != null && role(n) === 'water');
if (!landNodes.length || !waterNode) throw new Error('Expected land and water meshes (a file written by remodel-map.py).');

// The water plane spans the whole map at one level: it gives the extent and the waterline.
const waterAccessor = gltf.accessors[gltf.meshes[waterNode.mesh].primitives[0].attributes.POSITION];
const [x0, water, z0] = waterAccessor.min;
const [x1, , z1] = waterAccessor.max;
const landMaterial = gltf.meshes[landNodes[0].mesh].primitives[0].material;

/* ── 1. Height map ────────────────────────────────────────────────────── */

const W = HM;
const H = Math.round((HM * (z1 - z0)) / (x1 - x0));
const texel = (x1 - x0) / W;
const height = new Float32Array(W * H).fill(-Infinity);

let triangles = 0;
for (const node of landNodes) {
  const primitive = gltf.meshes[node.mesh].primitives[0];
  const p = read(primitive.attributes.POSITION);
  const index = read(primitive.indices);
  for (let t = 0; t < index.length; t += 3) {
    const a = index[t] * 3;
    const b = index[t + 1] * 3;
    const c = index[t + 2] * 3;
    // Texel space: texel (i, j) has its centre at (i + 0.5, j + 0.5).
    const ax = (p[a] - x0) / texel, az = (p[a + 2] - z0) / texel, ay = p[a + 1];
    const bx = (p[b] - x0) / texel, bz = (p[b + 2] - z0) / texel, by = p[b + 1];
    const cx = (p[c] - x0) / texel, cz = (p[c + 2] - z0) / texel, cy = p[c + 1];
    const area = (bx - ax) * (cz - az) - (cx - ax) * (bz - az);
    if (Math.abs(area) < 1e-9) continue;
    triangles++;
    const iMin = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5));
    const iMax = Math.min(W - 1, Math.floor(Math.max(ax, bx, cx) - 0.5));
    const jMin = Math.max(0, Math.ceil(Math.min(az, bz, cz) - 0.5));
    const jMax = Math.min(H - 1, Math.floor(Math.max(az, bz, cz) - 0.5));
    for (let j = jMin; j <= jMax; j++) {
      const z = j + 0.5;
      for (let i = iMin; i <= iMax; i++) {
        const x = i + 0.5;
        const wa = ((bx - x) * (cz - z) - (cx - x) * (bz - z)) / area;
        const wb = ((cx - x) * (az - z) - (ax - x) * (cz - z)) / area;
        const wc = 1 - wa - wb;
        if (wa < -1e-6 || wb < -1e-6 || wc < -1e-6) continue;
        const y = wa * ay + wb * by + wc * cy;
        const k = j * W + i;
        if (y > height[k]) height[k] = y;
      }
    }
  }
}

// Texels no triangle reached (the map's very edge): borrow from their neighbours.
for (let pass = 0; pass < 64; pass++) {
  let missing = 0;
  const next = height.slice();
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      const k = j * W + i;
      if (height[k] !== -Infinity) continue;
      let sum = 0;
      let n = 0;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const ii = i + di;
        const jj = j + dj;
        if (ii < 0 || jj < 0 || ii >= W || jj >= H) continue;
        const v = height[jj * W + ii];
        if (v !== -Infinity) {
          sum += v;
          n++;
        }
      }
      if (n) next[k] = sum / n;
      else missing++;
    }
  }
  height.set(next);
  if (!missing) break;
}
for (let k = 0; k < height.length; k++) if (height[k] === -Infinity) height[k] = water - 2 * BED;

/* ── 2. Smooth, and turn slits into valleys ───────────────────────────── */

function blur(src, sigma) {
  const radius = Math.ceil(sigma * 3);
  const kernel = Array.from({ length: 2 * radius + 1 }, (_, i) => Math.exp(-((i - radius) ** 2) / (2 * sigma * sigma)));
  const sum = kernel.reduce((a, b) => a + b, 0);
  kernel.forEach((v, i) => (kernel[i] = v / sum));
  const tmp = new Float32Array(src.length);
  const out = new Float32Array(src.length);
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      let v = 0;
      for (let r = -radius; r <= radius; r++) v += kernel[r + radius] * src[j * W + Math.min(W - 1, Math.max(0, i + r))];
      tmp[j * W + i] = v;
    }
  }
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      let v = 0;
      for (let r = -radius; r <= radius; r++) v += kernel[r + radius] * tmp[Math.min(H - 1, Math.max(0, j + r)) * W + i];
      out[j * W + i] = v;
    }
  }
  return out;
}

// Water: wherever the scan dips under the waterline, widened by a texel so
// that no river is thinner than the grid can hold.
const wet = new Uint8Array(W * H);
for (let k = 0; k < wet.length; k++) wet[k] = height[k] < water ? 1 : 0;
const wide = wet.slice();
for (let j = 0; j < H; j++) {
  for (let i = 0; i < W; i++) {
    if (!wet[j * W + i]) continue;
    if (i > 0) wide[j * W + i - 1] = 1;
    if (i < W - 1) wide[j * W + i + 1] = 1;
    if (j > 0) wide[(j - 1) * W + i] = 1;
    if (j < H - 1) wide[(j + 1) * W + i] = 1;
  }
}

/** Distance to the nearest texel of a mask, in texels (two-pass chamfer). */
function distanceTo(mask) {
  const distance = new Float32Array(W * H);
  for (let k = 0; k < distance.length; k++) distance[k] = mask[k] ? 0 : 1e9;
  const D = Math.SQRT2;
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      const k = j * W + i;
      if (i > 0) distance[k] = Math.min(distance[k], distance[k - 1] + 1);
      if (j > 0) distance[k] = Math.min(distance[k], distance[k - W] + 1);
      if (i > 0 && j > 0) distance[k] = Math.min(distance[k], distance[k - W - 1] + D);
      if (i < W - 1 && j > 0) distance[k] = Math.min(distance[k], distance[k - W + 1] + D);
    }
  }
  for (let j = H - 1; j >= 0; j--) {
    for (let i = W - 1; i >= 0; i--) {
      const k = j * W + i;
      if (i < W - 1) distance[k] = Math.min(distance[k], distance[k + 1] + 1);
      if (j < H - 1) distance[k] = Math.min(distance[k], distance[k + W] + 1);
      if (i < W - 1 && j < H - 1) distance[k] = Math.min(distance[k], distance[k + W + 1] + D);
      if (i > 0 && j < H - 1) distance[k] = Math.min(distance[k], distance[k + W - 1] + D);
    }
  }
  return distance;
}

const smoothstep = (t) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};

const distance = distanceTo(wide);

// Where the landmarks stand: every vertex of their meshes marks its texel.
const landmarkNodes = gltf.nodes.filter((n) => n.mesh != null && gltf.meshes[n.mesh].name.startsWith('Landmarks |'));
const built = new Uint8Array(W * H);
for (const node of landmarkNodes) {
  const p = read(gltf.meshes[node.mesh].primitives[0].attributes.POSITION);
  for (let v = 0; v < p.length; v += 3) {
    const i = Math.floor((p[v] - x0) / texel);
    const j = Math.floor((p[v + 2] - z0) / texel);
    if (i >= 0 && j >= 0 && i < W && j < H) built[j * W + i] = 1;
  }
}
// And every place on the map (a ruin, a ford, an island): its ground is what the label points at.
for (const node of gltf.nodes) {
  if (node.mesh != null || !node.translation) continue;
  const i = Math.floor((node.translation[0] - x0) / texel);
  const j = Math.floor((node.translation[2] - z0) / texel);
  if (i >= 0 && j >= 0 && i < W && j < H) built[j * W + i] = 1;
}
const nearBuilt = distanceTo(built);

const smooth = blur(height, SMOOTH);
const gentle = blur(height, SMOOTH_NEAR);
const relief = new Float32Array(W * H);
for (let k = 0; k < relief.length; k++) {
  // The bed under the water, then a bank that eases back up to the land.
  const bed = Math.min(smooth[k], water - BED);
  const width = Math.min(BANK.max, Math.max(BANK.min, (smooth[k] - bed) / (BANK.slope * texel)));
  const carved = bed + (smooth[k] - bed) * smoothstep(distance[k] / width);
  // Near a landmark or a place the ground is only smoothed, lightly, never carved away.
  const keep = 1 - smoothstep((nearBuilt[k] * texel - PROTECT.keep) / (PROTECT.fade - PROTECT.keep));
  relief[k] = carved + (gentle[k] - carved) * keep;
}
// A last, light pass rounds the foot of each bank.
const final = blur(relief, 0.8);

/* ── 3. The grid ──────────────────────────────────────────────────────── */

const GW = GRID;
const GH = Math.round(((GRID - 1) * (z1 - z0)) / (x1 - x0)) + 1;
const sx = (x1 - x0) / (GW - 1);
const sz = (z1 - z0) / (GH - 1);

/** A height map's value under a point, bilinear between texel centres. */
function sampleMap(map, x, z) {
  const u = Math.min(W - 1, Math.max(0, (x - x0) / texel - 0.5));
  const v = Math.min(H - 1, Math.max(0, (z - z0) / texel - 0.5));
  const i = Math.min(W - 2, Math.floor(u));
  const j = Math.min(H - 2, Math.floor(v));
  const fu = u - i;
  const fv = v - j;
  const k = j * W + i;
  return (map[k] * (1 - fu) + map[k + 1] * fu) * (1 - fv) + (map[k + W] * (1 - fu) + map[k + W + 1] * fu) * fv;
}
const sample = (x, z) => sampleMap(final, x, z);

const gy = new Float32Array(GW * GH);
for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) gy[j * GW + i] = sample(x0 + i * sx, z0 + j * sz);

/* ── 4. What stands on the land ───────────────────────────────────────── */

// The landmarks and places, baked again on the new relief by the same code
// remodel-map.py uses (it reads a north-up Float32 height field of the map).
if (Math.abs(x0 + 5) > 1e-3 || Math.abs(x1 - 5) > 1e-3 || Math.abs(z0 + z1) > 1e-3) {
  throw new Error('Expected the map to span x ∈ [-5, 5], centred on z = 0 (as remodel-map.py writes it).');
}
const work = mkdtempSync(join(tmpdir(), 'atlas-'));
let baked;
try {
  writeFileSync(join(work, 'height.bin'), Buffer.from(final.buffer, final.byteOffset, final.byteLength));
  const root = fileURLToPath(new URL('..', import.meta.url));
  const run = spawnSync(
    process.execPath,
    ['scripts/export-map-landmarks.mjs', join(work, 'height.bin'), join(work, 'places.json'), String(W), String(H), String(z1 - z0)],
    { cwd: root, stdio: 'inherit' },
  );
  if (run.status !== 0) throw new Error('export-map-landmarks.mjs failed.');
  baked = JSON.parse(readFileSync(join(work, 'places.json'), 'utf8'));
} finally {
  rmSync(work, { recursive: true, force: true });
}
const bakedMesh = new Map(baked.meshes.map((m) => [`Landmarks | ${m.name}`, m]));
const bakedPlace = new Map(baked.places.map((p) => [p.name, p]));

/** Each tree (TREE vertices, its first ring the foot of the trunk) moves with the ground under it. */
const TREE = 49;
function replant(position) {
  const p = position.slice();
  if (p.length % (TREE * 3)) throw new Error('Unexpected forest mesh: not whole trees.');
  for (let start = 0; start < p.length; start += TREE * 3) {
    let x = 0;
    let z = 0;
    for (let v = 0; v < 7; v++) {
      x += p[start + v * 3];
      z += p[start + v * 3 + 2];
    }
    x /= 7;
    z /= 7;
    const lift = sampleMap(final, x, z) - sampleMap(height, x, z);
    for (let v = 0; v < TREE; v++) p[start + v * 3 + 1] += lift;
  }
  return p;
}

/* ── Write ────────────────────────────────────────────────────────────── */

const chunks = [];
let length = 0;
const bufferViews = [];
const accessors = [];

function addView(data, target) {
  const padding = (4 - (length % 4)) % 4;
  if (padding) {
    chunks.push(Buffer.alloc(padding));
    length += padding;
  }
  const view = { buffer: 0, byteOffset: length, byteLength: data.byteLength };
  if (target) view.target = target;
  chunks.push(Buffer.from(data.buffer, data.byteOffset, data.byteLength));
  length += data.byteLength;
  bufferViews.push(view);
  return bufferViews.length - 1;
}

const COMPONENT = { Uint8Array: 5121, Uint16Array: 5123, Uint32Array: 5125, Float32Array: 5126 };

function addAccessor(data, type, target, bounds = false) {
  const size = COMPONENTS[type];
  const accessor = { bufferView: addView(data, target), componentType: COMPONENT[data.constructor.name], count: data.length / size, type };
  if (bounds) {
    accessor.min = Array(size).fill(Infinity);
    accessor.max = Array(size).fill(-Infinity);
    for (let i = 0; i < data.length; i++) {
      accessor.min[i % size] = Math.min(accessor.min[i % size], data[i]);
      accessor.max[i % size] = Math.max(accessor.max[i % size], data[i]);
    }
  }
  accessors.push(accessor);
  return accessors.length - 1;
}

/** Re-packs an accessor of the source file into the new buffer. */
function copyAccessor(index) {
  const a = gltf.accessors[index];
  const target = gltf.bufferViews[a.bufferView].target;
  const copy = addAccessor(read(index), a.type, target);
  for (const key of ['min', 'max', 'normalized']) if (a[key] !== undefined) accessors[copy][key] = a[key];
  return copy;
}

// Keep every node but the old relief, re-indexed.
const meshes = [];
const nodes = [];
const nodeIndex = new Map();
gltf.nodes.forEach((node, n) => {
  if (role(node) === 'land' && node.mesh != null) return;
  const copy = { ...node };
  if (node.mesh == null && bakedPlace.has(node.name)) copy.translation = bakedPlace.get(node.name).translation;
  if (node.mesh != null) {
    const mesh = structuredClone(gltf.meshes[node.mesh]);
    const primitive = mesh.primitives[0];
    const landmark = bakedMesh.get(mesh.name);
    if (mesh.name.startsWith('Landmarks |')) {
      if (!landmark) throw new Error(`${mesh.name} was not baked again.`);
      bakedMesh.delete(mesh.name);
      const attributes = {
        POSITION: addAccessor(Float32Array.from(landmark.positions), 'VEC3', 34962, true),
        NORMAL: addAccessor(Float32Array.from(landmark.normals), 'VEC3', 34962),
      };
      if (primitive.attributes.TEXCOORD_0 != null) attributes.TEXCOORD_0 = addAccessor(Float32Array.from(landmark.uv), 'VEC2', 34962);
      primitive.attributes = attributes;
      const big = Math.max(...landmark.indices) > 65535;
      primitive.indices = addAccessor((big ? Uint32Array : Uint16Array).from(landmark.indices), 'SCALAR', 34963);
    } else if (role(node) === 'scenery') {
      // A forest: every tree onto the new ground.
      const { POSITION, ...rest } = primitive.attributes;
      primitive.attributes = { POSITION: addAccessor(replant(read(POSITION)), 'VEC3', 34962, true) };
      for (const [name, accessor] of Object.entries(rest)) primitive.attributes[name] = copyAccessor(accessor);
      primitive.indices = copyAccessor(primitive.indices);
    } else {
      for (const [name, accessor] of Object.entries(primitive.attributes)) primitive.attributes[name] = copyAccessor(accessor);
      if (primitive.indices != null) primitive.indices = copyAccessor(primitive.indices);
    }
    meshes.push(mesh);
    copy.mesh = meshes.length - 1;
  }
  nodeIndex.set(n, nodes.length);
  nodes.push(copy);
});
if (bakedMesh.size) throw new Error(`New landmark paints with no mesh in the file: ${[...bakedMesh.keys()].join(', ')}. Run remodel-map.py.`);
const sceneNodes = gltf.scenes[0].nodes.filter((n) => nodeIndex.has(n)).map((n) => nodeIndex.get(n));

// The new relief, tile by tile. Tiles share their border vertices, so the
// surface and its normals run on without a seam.
let tiles = 0;
let vertices = 0;
for (let tj = 0; tj < GH - 1; tj += TILE.z) {
  for (let ti = 0; ti < GW - 1; ti += TILE.x) {
    const cw = Math.min(TILE.x, GW - 1 - ti);
    const ch = Math.min(TILE.z, GH - 1 - tj);
    const vw = cw + 1;
    const count = vw * (ch + 1);
    const position = new Float32Array(count * 3);
    const normal = new Float32Array(count * 3);
    const uv = new Float32Array(count * 2);
    for (let j = 0; j <= ch; j++) {
      for (let i = 0; i <= cw; i++) {
        const gi = ti + i;
        const gj = tj + j;
        const v = j * vw + i;
        const x = x0 + gi * sx;
        const z = z0 + gj * sz;
        position.set([x, gy[gj * GW + gi], z], v * 3);
        // Central differences on the grid (one-sided at the map's edge).
        const l = gy[gj * GW + Math.max(0, gi - 1)];
        const r = gy[gj * GW + Math.min(GW - 1, gi + 1)];
        const d = gy[Math.max(0, gj - 1) * GW + gi];
        const u = gy[Math.min(GH - 1, gj + 1) * GW + gi];
        const dx = (r - l) / (sx * (Math.min(GW - 1, gi + 1) - Math.max(0, gi - 1)));
        const dz = (u - d) / (sz * (Math.min(GH - 1, gj + 1) - Math.max(0, gj - 1)));
        const n = Math.hypot(dx, 1, dz);
        normal.set([-dx / n, 1 / n, -dz / n], v * 3);
        // Same planar UVs as remodel-map.py: the land-cover texture lies flat over the map.
        uv.set([(x - x0) / (x1 - x0), (z - z0) / (z1 - z0)], v * 2);
      }
    }
    const index = new Uint16Array(cw * ch * 6);
    let t = 0;
    for (let j = 0; j < ch; j++) {
      for (let i = 0; i < cw; i++) {
        const a = j * vw + i;
        const b = a + 1;
        const c = a + vw;
        const d = c + 1;
        // Split each cell along the diagonal closer in height: ridges and
        // valleys follow the shorter fold instead of zigzagging.
        if (Math.abs(position[a * 3 + 1] - position[d * 3 + 1]) <= Math.abs(position[b * 3 + 1] - position[c * 3 + 1])) {
          index.set([a, c, d, a, d, b], t);
        } else {
          index.set([a, c, b, b, c, d], t);
        }
        t += 6;
      }
    }
    const name = `Relief ${String(++tiles).padStart(2, '0')}`;
    meshes.push({
      name,
      primitives: [
        {
          attributes: {
            POSITION: addAccessor(position, 'VEC3', 34962, true),
            NORMAL: addAccessor(normal, 'VEC3', 34962),
            TEXCOORD_0: addAccessor(uv, 'VEC2', 34962),
          },
          indices: addAccessor(index, 'SCALAR', 34963),
          material: landMaterial,
        },
      ],
    });
    nodes.push({ name, mesh: meshes.length - 1, extras: { atlasRole: 'land' } });
    sceneNodes.push(nodes.length - 1);
    vertices += count;
  }
}

// Images keep their order (textures point at them); only their bytes move.
for (const image of gltf.images ?? []) {
  if (image.bufferView == null) continue;
  const view = gltf.bufferViews[image.bufferView];
  const start = binStart + (view.byteOffset ?? 0);
  image.bufferView = addView(glb.subarray(start, start + view.byteLength));
}

gltf.meshes = meshes;
gltf.nodes = nodes;
gltf.scenes[0].nodes = sceneNodes;
gltf.scenes[0].extras = { ...gltf.scenes[0].extras, refinedTerrain: { grid: [GW, GH], heightMap: [W, H], smooth: SMOOTH, bank: BANK, protect: PROTECT } };
gltf.accessors = accessors;
gltf.bufferViews = bufferViews;
gltf.buffers = [{ byteLength: length }];

/* ── Save ─────────────────────────────────────────────────────────────── */

const pad = (buffer, byte) => Buffer.concat([buffer, Buffer.alloc((4 - (buffer.length % 4)) % 4, byte)]);
const json = pad(Buffer.from(JSON.stringify(gltf), 'utf8'), 0x20);
const body = pad(Buffer.concat(chunks), 0);
const header = Buffer.alloc(12);
header.writeUInt32LE(0x46546c67, 0);
header.writeUInt32LE(2, 4);
header.writeUInt32LE(12 + 8 + json.length + 8 + body.length, 8);
const chunkHeader = (size, type) => {
  const h = Buffer.alloc(8);
  h.writeUInt32LE(size, 0);
  h.writeUInt32LE(type, 4);
  return h;
};
writeFileSync(output, Buffer.concat([header, chunkHeader(json.length, 0x4e4f534a), json, chunkHeader(body.length, 0x004e4942), body]));

const mb = (n) => `${(n / 1024 / 1024).toFixed(1)} MB`;
console.log(
  `${source} (${mb(glb.length)}, ${landNodes.length} relief meshes, ${triangles} triangles) → ${output} (${mb(12 + 16 + json.length + body.length)}): ` +
    `${tiles} tiles, ${GW}×${GH} grid, ${vertices} vertices, ${2 * (GW - 1) * (GH - 1)} triangles`,
);
