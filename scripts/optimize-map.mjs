/*
 * Shrinks the atlas model for the web, with no dependency and no decoder:
 *
 *   node scripts/optimize-map.mjs [source.glb] [output.glb]
 *   (defaults: models-src/Mapa3D.glb → public/Models/Mapa3D.glb)
 *
 * - Preserves embedded images and packs the atlas UVs into normalized uint16.
 * - Quantizes POSITION to 16-bit and NORMAL to 8-bit integers
 *   (KHR_mesh_quantization). Each mesh's node carries the translation and
 *   scale that restore the original coordinates; three.js's GLTFLoader reads
 *   the format natively.
 * - Compresses every vertex and index buffer with meshopt
 *   (EXT_meshopt_compression). The decoder ships inside the site's bundle
 *   (three-stdlib), so nothing is fetched to read it. Images are left as
 *   they are (already JPEG).
 * - Keeps everything else (materials, nodes, names) as it is.
 *
 * The source is expected the way Mapa3D.glb came: one buffer, no extensions,
 * meshes used by one node each, mesh nodes without transforms of their own.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { MeshoptEncoder } from 'meshoptimizer';

const [source = 'models-src/Mapa3D.glb', output = 'public/Models/Mapa3D.glb'] = process.argv.slice(2);

const FLOAT = 5126;
const BYTE = 5120;
const SHORT = 5122;
const COMPONENTS = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const BYTES = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 };

/* ── Read ─────────────────────────────────────────────────────────────── */

const glb = readFileSync(source);
if (glb.readUInt32LE(0) !== 0x46546c67) throw new Error(`${source} is not a GLB file`);
const jsonLength = glb.readUInt32LE(12);
const gltf = JSON.parse(glb.subarray(20, 20 + jsonLength).toString('utf8'));
const binStart = 20 + jsonLength + 8;
const bin = glb.subarray(binStart, binStart + glb.readUInt32LE(20 + jsonLength));

if (gltf.buffers.length !== 1) throw new Error('Expected a single buffer.');
if (gltf.extensionsUsed?.length) throw new Error(`Already uses extensions: ${gltf.extensionsUsed.join(', ')}`);

/** An accessor's elements, as numbers. */
function read(index) {
  const accessor = gltf.accessors[index];
  const view = gltf.bufferViews[accessor.bufferView];
  const size = COMPONENTS[accessor.type];
  const bytes = BYTES[accessor.componentType];
  const stride = view.byteStride ?? size * bytes;
  const start = (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0);
  const out = new Array(accessor.count * size);
  for (let i = 0; i < accessor.count; i++) {
    for (let c = 0; c < size; c++) {
      const at = start + i * stride + c * bytes;
      switch (accessor.componentType) {
        case FLOAT: out[i * size + c] = bin.readFloatLE(at); break;
        case 5123: out[i * size + c] = bin.readUInt16LE(at); break;
        case 5125: out[i * size + c] = bin.readUInt32LE(at); break;
        case 5121: out[i * size + c] = bin.readUInt8(at); break;
        default: throw new Error(`Unexpected component type ${accessor.componentType}`);
      }
    }
  }
  return out;
}

/* ── Write ────────────────────────────────────────────────────────────── */

const chunks = [];
let length = 0;
const bufferViews = [];
const accessors = [];

/** Appends a block to the new buffer as its own bufferView (4-byte aligned). */
function addView(data, { stride, target }) {
  const padding = (4 - (length % 4)) % 4;
  if (padding) {
    chunks.push(Buffer.alloc(padding));
    length += padding;
  }
  const view = { buffer: 0, byteOffset: length, byteLength: data.length };
  if (stride) view.byteStride = stride;
  if (target) view.target = target;
  chunks.push(data);
  length += data.length;
  bufferViews.push(view);
  return bufferViews.length - 1;
}

function addAccessor(accessor) {
  accessors.push(accessor);
  return accessors.length - 1;
}

/** Positions → normalized int16, padded to an 8-byte stride; returns the transform that restores them. */
function quantizePositions(values) {
  const count = values.length / 3;
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < count; i++) {
    for (let c = 0; c < 3; c++) {
      min[c] = Math.min(min[c], values[i * 3 + c]);
      max[c] = Math.max(max[c], values[i * 3 + c]);
    }
  }
  const center = min.map((m, c) => (m + max[c]) / 2);
  // One scale for all three axes, so the normals need no correction.
  const half = Math.max(...max.map((m, c) => (m - min[c]) / 2)) || 1;
  const data = Buffer.alloc(count * 8);
  const qMin = [32767, 32767, 32767];
  const qMax = [-32767, -32767, -32767];
  for (let i = 0; i < count; i++) {
    for (let c = 0; c < 3; c++) {
      const q = Math.max(-32767, Math.min(32767, Math.round(((values[i * 3 + c] - center[c]) / half) * 32767)));
      data.writeInt16LE(q, i * 8 + c * 2);
      qMin[c] = Math.min(qMin[c], q);
      qMax[c] = Math.max(qMax[c], q);
    }
  }
  const view = addView(data, { stride: 8, target: 34962 });
  // For a normalized accessor, min/max are the stored integers (what three.js expects).
  const accessor = addAccessor({ bufferView: view, componentType: SHORT, normalized: true, count, type: 'VEC3', min: qMin, max: qMax });
  // Normalized values land in [-1, 1]: the node scales them back by `half` and moves them to `center`.
  return { accessor, translation: center, scale: [half, half, half] };
}

/** Unit normals → normalized int8, padded to a 4-byte stride. */
function quantizeNormals(values) {
  const count = values.length / 3;
  const data = Buffer.alloc(count * 4);
  for (let i = 0; i < count; i++) {
    const [x, y, z] = [values[i * 3], values[i * 3 + 1], values[i * 3 + 2]];
    const l = Math.hypot(x, y, z) || 1;
    [x, y, z].forEach((v, c) => data.writeInt8(Math.max(-127, Math.min(127, Math.round((v / l) * 127))), i * 4 + c));
  }
  const view = addView(data, { stride: 4, target: 34962 });
  return addAccessor({ bufferView: view, componentType: BYTE, normalized: true, count, type: 'VEC3' });
}

/** Indices, copied as they are. */
function copyIndices(index) {
  const accessor = gltf.accessors[index];
  const values = read(index);
  const bytes = BYTES[accessor.componentType];
  const data = Buffer.alloc(values.length * bytes);
  values.forEach((v, i) => (bytes === 2 ? data.writeUInt16LE(v, i * 2) : bytes === 4 ? data.writeUInt32LE(v, i * 4) : data.writeUInt8(v, i)));
  const view = addView(data, { target: 34963 });
  return addAccessor({ bufferView: view, componentType: accessor.componentType, count: accessor.count, type: 'SCALAR' });
}

/* ── Convert ──────────────────────────────────────────────────────────── */

const nodeOf = new Map();
gltf.nodes.forEach((node, i) => {
  if (node.mesh == null) return;
  if (nodeOf.has(node.mesh)) throw new Error(`Mesh ${node.mesh} is used by more than one node.`);
  if (node.matrix || node.translation || node.rotation || node.scale) throw new Error(`Mesh node ${i} has its own transform.`);
  nodeOf.set(node.mesh, node);
});

gltf.meshes.forEach((mesh, m) => {
  if (mesh.primitives.length !== 1) throw new Error(`Mesh ${m} has ${mesh.primitives.length} primitives; expected one.`);
  const primitive = mesh.primitives[0];
  const { POSITION, NORMAL } = primitive.attributes;
  const position = quantizePositions(read(POSITION));
  const attributes = { POSITION: position.accessor };
  if (NORMAL != null) attributes.NORMAL = quantizeNormals(read(NORMAL));
  const uv = primitive.attributes.TEXCOORD_0;
  if (uv != null && gltf.materials[primitive.material]?.pbrMetallicRoughness?.baseColorTexture) {
    const values = read(uv);
    const data = Buffer.alloc(values.length * 2);
    values.forEach((v, i) => data.writeUInt16LE(Math.round(Math.min(1, Math.max(0, v)) * 65535), i * 2));
    attributes.TEXCOORD_0 = addAccessor({
      bufferView: addView(data, { stride: 4, target: 34962 }),
      componentType: 5123, normalized: true, count: values.length / 2, type: 'VEC2',
    });
  }
  primitive.attributes = attributes;
  if (primitive.indices != null) primitive.indices = copyIndices(primitive.indices);
  const node = nodeOf.get(m);
  node.translation = position.translation;
  node.scale = position.scale;
});

for (const image of gltf.images ?? []) {
  if (image.bufferView == null) continue;
  const view = gltf.bufferViews[image.bufferView];
  const start = view.byteOffset ?? 0;
  image.bufferView = addView(bin.subarray(start, start + view.byteLength), {});
}
gltf.accessors = accessors;
gltf.bufferViews = bufferViews;
gltf.extensionsUsed = ['KHR_mesh_quantization', 'EXT_meshopt_compression'];
gltf.extensionsRequired = ['KHR_mesh_quantization', 'EXT_meshopt_compression'];

/* ── Compress ─────────────────────────────────────────────────────────── */

// The layout so far becomes the "fallback" buffer: never stored, only the
// shape the decoded views fill. The file's own buffer holds the compressed
// views and the images.
await MeshoptEncoder.ready;
const raw = Buffer.concat(chunks);
const packed = [];
let packedLength = 0;
function pack(data) {
  const padding = (4 - (packedLength % 4)) % 4;
  if (padding) {
    packed.push(Buffer.alloc(padding));
    packedLength += padding;
  }
  const at = packedLength;
  packed.push(Buffer.from(data));
  packedLength += data.length;
  return at;
}
const indexSize = new Map(accessors.filter((a) => a.type === 'SCALAR').map((a) => [a.bufferView, BYTES[a.componentType]]));
for (const view of bufferViews) {
  const data = new Uint8Array(raw.buffer, raw.byteOffset + view.byteOffset, view.byteLength);
  if (view.target === 34962 || view.target === 34963) {
    const index = view.target === 34963;
    const stride = index ? indexSize.get(bufferViews.indexOf(view)) : view.byteStride;
    const count = view.byteLength / stride;
    const mode = index ? 'TRIANGLES' : 'ATTRIBUTES';
    const encoded = MeshoptEncoder.encodeGltfBuffer(data, count, stride, mode);
    view.extensions = {
      EXT_meshopt_compression: { buffer: 0, byteOffset: pack(encoded), byteLength: encoded.length, byteStride: stride, count, mode },
    };
    view.buffer = 1;
  } else {
    view.byteOffset = pack(data);
    view.buffer = 0;
  }
}
chunks.length = 0;
chunks.push(...packed);
gltf.buffers = [{ byteLength: packedLength }, { byteLength: raw.length, extensions: { EXT_meshopt_compression: { fallback: true } } }];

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
console.log(`${source} (${mb(glb.length)}) → ${output} (${mb(12 + 16 + json.length + body.length)})`);
