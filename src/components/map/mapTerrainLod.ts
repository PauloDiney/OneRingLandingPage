import { Box3, BufferAttribute, BufferGeometry, Float32BufferAttribute, Mesh, Vector3, type Camera, type Material } from 'three';

/*
 * Levels of detail for the refined relief (scripts/refine-terrain.mjs).
 *
 * Each tile of the relief is a regular grid, so a coarser version of it
 * needs no new vertices at all: only a new index that steps over every
 * second (or fourth) row and column. The coarse levels share the tile's
 * vertex buffers on the GPU; the download is the same.
 *
 * Where a coarse tile meets a finer one, their edges no longer match
 * exactly. A short skirt hangs from every inner edge of a tile, hidden
 * under the land, and fills those hairline gaps.
 *
 * The full tile keeps every job but drawing at a distance: it is still what
 * the pointer, the labels' occlusion and the ground queries hit, and it is
 * what draws the shadows (the shadow map is drawn during the entrance, with
 * every tile at full detail, then kept).
 */

/** Distance from the camera to the nearest point of a tile, in atlas units, below which a level is used. */
const LEVELS = [
  { stride: 1, within: 2.6 },
  { stride: 2, within: 7.5 },
  { stride: 4, within: Infinity },
];

/** How far the skirts hang, in atlas units: more than any gap between two levels. */
const SKIRT = 0.05;

type Tile = {
  levels: Mesh[];
  /** World-space bounds, measured once the land is at rest. */
  box: Box3 | null;
  source: Mesh;
  current: number;
};

/** Columns (or rows) kept at a stride: every `stride`-th, always the last. */
function steps(count: number, stride: number) {
  const out: number[] = [];
  for (let i = 0; i < count - 1; i += stride) out.push(i);
  out.push(count - 1);
  return out;
}

/** The grid's width in vertices: the first row ends where z first changes. */
function rowLength(position: BufferAttribute) {
  const z0 = position.getZ(0);
  for (let i = 1; i < position.count; i++) if (Math.abs(position.getZ(i) - z0) > 1e-6) return i;
  return position.count;
}

function coarseIndex(position: BufferAttribute, vw: number, vh: number, stride: number) {
  const cols = steps(vw, stride);
  const rows = steps(vh, stride);
  const index = new Uint16Array((cols.length - 1) * (rows.length - 1) * 6);
  let t = 0;
  for (let r = 0; r < rows.length - 1; r++) {
    for (let c = 0; c < cols.length - 1; c++) {
      const a = rows[r] * vw + cols[c];
      const b = rows[r] * vw + cols[c + 1];
      const cc = rows[r + 1] * vw + cols[c];
      const d = rows[r + 1] * vw + cols[c + 1];
      // The fold along the diagonal closer in height, as the full grid does.
      if (Math.abs(position.getY(a) - position.getY(d)) <= Math.abs(position.getY(b) - position.getY(cc))) index.set([a, cc, d, a, d, b], t);
      else index.set([a, cc, b, b, cc, d], t);
      t += 6;
    }
  }
  return new BufferAttribute(index, 1);
}

/** A curtain hanging from the given edges of a tile, in the tile's own (quantized) space. */
function skirt(source: BufferGeometry, vw: number, vh: number, edges: { west: boolean; east: boolean; north: boolean; south: boolean }, drop: number) {
  const position = source.getAttribute('position') as BufferAttribute;
  const normal = source.getAttribute('normal') as BufferAttribute;
  const uv = source.getAttribute('uv') as BufferAttribute | undefined;
  const lines: number[][] = [];
  const column = (i: number) => Array.from({ length: vh }, (_, j) => j * vw + i);
  const row = (j: number) => Array.from({ length: vw }, (_, i) => j * vw + i);
  if (edges.west) lines.push(column(0));
  if (edges.east) lines.push(column(vw - 1));
  if (edges.north) lines.push(row(0));
  if (edges.south) lines.push(row(vh - 1));
  if (!lines.length) return null;

  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const index: number[] = [];
  for (const line of lines) {
    const start = positions.length / 3;
    for (const v of line) {
      for (const lower of [0, drop]) {
        positions.push(position.getX(v), position.getY(v) - lower, position.getZ(v));
        normals.push(normal.getX(v), normal.getY(v), normal.getZ(v));
        if (uv) uvs.push(uv.getX(v), uv.getY(v));
      }
    }
    for (let k = 0; k < line.length - 1; k++) {
      const top = start + k * 2;
      // Both faces: a skirt is seen from whichever side the gap opens.
      index.push(top, top + 1, top + 2, top + 2, top + 1, top + 3, top, top + 2, top + 1, top + 2, top + 3, top + 1);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3));
  if (uv) geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  return geometry;
}

/** A level's mesh: the tile's own vertex buffers, a coarser index, never picked. */
function levelMesh(source: Mesh, geometry: BufferGeometry, material: Material) {
  const mesh = new Mesh(geometry, material);
  mesh.position.copy(source.position);
  mesh.quaternion.copy(source.quaternion);
  mesh.scale.copy(source.scale);
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  mesh.raycast = () => {};
  mesh.userData.atlasRole = 'land-lod';
  return mesh;
}

/**
 * Adds the coarse levels and skirts next to each tile. Returns the
 * controller the scene calls before drawing.
 */
export function terrainLods(tiles: Mesh[]) {
  const land = new Box3();
  tiles.forEach((t) => land.expandByObject(t));
  const eps = 1e-3;
  const entries: Tile[] = [];

  for (const source of tiles) {
    const geometry = source.geometry;
    const position = geometry.getAttribute('position') as BufferAttribute;
    const vw = rowLength(position);
    const vh = position.count / vw;
    if (!Number.isInteger(vh) || vw < 5 || vh < 5) continue;
    const parent = source.parent;
    if (!parent) continue;

    const levels: Mesh[] = [source];
    for (const { stride } of LEVELS.slice(1)) {
      const coarse = new BufferGeometry();
      for (const [name, attribute] of Object.entries(geometry.attributes)) coarse.setAttribute(name, attribute);
      coarse.setIndex(coarseIndex(position, vw, vh, stride));
      coarse.boundingBox = geometry.boundingBox?.clone() ?? null;
      coarse.boundingSphere = geometry.boundingSphere?.clone() ?? null;
      const mesh = levelMesh(source, coarse, source.material as Material);
      mesh.visible = false;
      parent.add(mesh);
      levels.push(mesh);
    }

    // Skirts on the inner edges only: the map's own border stays clean.
    const box = new Box3().setFromObject(source);
    const edges = {
      west: box.min.x > land.min.x + eps,
      east: box.max.x < land.max.x - eps,
      north: box.min.z > land.min.z + eps,
      south: box.max.z < land.max.z - eps,
    };
    const curtain = skirt(geometry, vw, vh, edges, SKIRT / (source.scale.y || 1));
    if (curtain) parent.add(levelMesh(source, curtain, source.material as Material));

    entries.push({ levels, box: null, source, current: 0 });
  }

  const eye = new Vector3();
  return {
    /**
     * Shows each tile at the level its distance calls for. `full`: every tile
     * at full detail (while the shadows are being drawn).
     */
    update(camera: Camera, full: boolean) {
      let changed = false;
      for (const tile of entries) {
        let level = 0;
        if (!full) {
          if (!tile.box) tile.box = new Box3().setFromObject(tile.source);
          const d = tile.box.distanceToPoint(eye.setFromMatrixPosition(camera.matrixWorld));
          level = LEVELS.findIndex((l) => d < l.within);
        }
        if (level === tile.current) continue;
        tile.levels.forEach((m, i) => (m.visible = i === level));
        tile.current = level;
        changed = true;
      }
      return changed;
    },
    /** Forget the measured bounds (the land moved). */
    remeasure() {
      for (const tile of entries) tile.box = null;
    },
  };
}

export type TerrainLods = ReturnType<typeof terrainLods>;
