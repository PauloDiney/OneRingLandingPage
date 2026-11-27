import { BufferGeometry, Color, ConeGeometry, CylinderGeometry, DodecahedronGeometry, Float32BufferAttribute, IcosahedronGeometry, OctahedronGeometry } from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CLEARING, OPEN, WOODS, type WoodKind } from '../../data/mapScenery';

/*
 * The atlas's vegetation and stones, generated once from the relief: the
 * named woods (data/mapScenery.ts), groves and lone trees across the open
 * country, pines on the foothills, stones on the slopes.
 *
 * Deterministic (a seeded random), so the land looks the same on every
 * visit. Everything is drawn as three instanced meshes: one draw call per
 * kind, however many trees.
 */

export type SceneryKind = 'broadleaf' | 'conifer' | 'rock';

export type Instance = { x: number; y: number; z: number; height: number; width: number; turn: number; tint: Color };

export type Scenery = Record<SceneryKind, Instance[]>;

type Options = {
  /** Height of the land under a point, in atlas space. */
  heightAt: (x: number, z: number) => number;
  waterLevel: number;
  /** Half extents of the map. */
  halfX: number;
  halfZ: number;
  /** Points that keep a clearing around them (places, landmarks). */
  clear: [number, number][];
  /** Phones: fewer of everything. */
  compact: boolean;
};

/** mulberry32: small, fast and seeded. */
function random(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth value noise in [0, 1]: groves come in clumps, not evenly. */
function noise(x: number, z: number) {
  const hash = (i: number, j: number) => {
    const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const i = Math.floor(x);
  const j = Math.floor(z);
  const fx = x - i;
  const fz = z - j;
  const u = fx * fx * (3 - 2 * fx);
  const v = fz * fz * (3 - 2 * fz);
  const a = hash(i, j) + (hash(i + 1, j) - hash(i, j)) * u;
  const b = hash(i, j + 1) + (hash(i + 1, j + 1) - hash(i, j + 1)) * u;
  return a + (b - a) * v;
}

function inside([x, z]: [number, number], outline: [number, number][]) {
  let hit = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const [xi, zi] = outline[i];
    const [xj, zj] = outline[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) hit = !hit;
  }
  return hit;
}

const smoothstep = (a: number, b: number, t: number) => {
  const c = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return c * c * (3 - 2 * c);
};

/** Colours, as tints over each kind's base (sRGB hex, converted by three). */
const TINTS = {
  broadleaf: ['#ffffff', '#e8f0d8', '#d6e6c4', '#f0ead0', '#c8d8b8'],
  conifer: ['#ffffff', '#dfe8dc', '#cfdcd2'],
  rock: ['#ffffff', '#e9e4dc', '#d8d6d2'],
};

export function buildScenery({ heightAt, waterLevel, halfX, halfZ, clear, compact }: Options): Scenery {
  const rand = random(3019);
  const pick = <T,>(list: T[]) => list[Math.floor(rand() * list.length)];
  const out: Scenery = { broadleaf: [], conifer: [], rock: [] };
  const share = compact ? 0.5 : 1;

  /** Ground under a point and how steep it is (rise over run). */
  const ground = (x: number, z: number) => {
    const e = 0.006;
    const y = heightAt(x, z);
    const dx = (heightAt(x + e, z) - heightAt(x - e, z)) / (2 * e);
    const dz = (heightAt(x, z + e) - heightAt(x, z - e)) / (2 * e);
    return { y, slope: Math.hypot(dx, dz) };
  };

  const cleared = (x: number, z: number) => clear.some(([cx, cz]) => Math.hypot(x - cx, z - cz) < CLEARING);
  const openKeep = (x: number, z: number) => {
    for (const area of OPEN) if (inside([x, z], area.outline)) return area.keep;
    return 1;
  };

  const plant = (kind: SceneryKind, x: number, z: number, y: number, size: [number, number]) => {
    const height = size[0] + rand() * (size[1] - size[0]);
    out[kind].push({
      x,
      y,
      z,
      height,
      width: height * (0.85 + rand() * 0.35),
      turn: rand() * Math.PI * 2,
      tint: new Color(pick(TINTS[kind])),
    });
  };

  const SIZE: Record<SceneryKind, [number, number]> = {
    broadleaf: [0.022, 0.04],
    conifer: [0.028, 0.048],
    rock: [0.008, 0.02],
  };

  /** Dry, not too steep, not too high, and not in a clearing. */
  const fits = (kind: WoodKind | 'rock', x: number, z: number) => {
    if (cleared(x, z)) return null;
    const g = ground(x, z);
    if (g.y < waterLevel + 0.004) return null;
    if (kind === 'rock') return g.slope > 0.35 && g.slope < 1.6 && g.y > 0.04 ? g : null;
    if (g.slope > (kind === 'broadleaf' ? 0.75 : 1.05)) return null;
    if (g.y > (kind === 'broadleaf' ? 0.15 : 0.24)) return null;
    return g;
  };

  // The named woods: dense inside their outlines, thinning at the edge.
  for (const wood of WOODS) {
    const xs = wood.outline.map((p) => p[0]);
    const zs = wood.outline.map((p) => p[1]);
    const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
    const count = Math.round((x1 - x0) * (z1 - z0) * wood.density * 2.2 * share);
    for (let n = 0; n < count; n++) {
      const x = x0 + rand() * (x1 - x0);
      const z = z0 + rand() * (z1 - z0);
      if (!inside([x, z], wood.outline)) continue;
      // Feathered edges: the outline is a line on a map, not a fence.
      if (noise(x * 40, z * 40) < 0.22) continue;
      const kind = wood.kind === 'mixed' ? (rand() < 0.5 ? 'conifer' : 'broadleaf') : wood.kind;
      const g = fits(kind, x, z);
      if (g) plant(kind, x, z, g.y, SIZE[kind]);
    }
  }

  // The open country: one candidate per cell of a jittered grid.
  const cell = compact ? 0.03 : 0.024;
  for (let gz = -halfZ; gz < halfZ; gz += cell) {
    for (let gx = -halfX; gx < halfX; gx += cell) {
      const x = gx + rand() * cell;
      const z = gz + rand() * cell;
      const keep = openKeep(x, z);
      if (!keep) continue;
      const clump = smoothstep(0.5, 0.82, noise(x * 3.1 + 7, z * 3.1)) * 1.5 + 0.08;
      const g = ground(x, z);
      if (g.y < waterLevel + 0.004) continue;
      // Rivers draw trees to their banks.
      const bank = g.y < waterLevel + 0.016 ? 1.8 : 1;
      const r = rand();
      if (g.y > 0.09 && g.y < 0.22 && g.slope < 1.05) {
        // Foothills and high valleys: pines.
        if (r < 0.48 * clump * keep && !cleared(x, z)) plant('conifer', x, z, g.y, SIZE.conifer);
      } else if (g.y <= 0.09 && g.slope < 0.6) {
        if (r < 0.22 * clump * bank * keep && !cleared(x, z)) plant('broadleaf', x, z, g.y, SIZE.broadleaf);
      }
    }
  }

  // Stones on the slopes, in scree-like scatters.
  const stoneCell = compact ? 0.05 : 0.035;
  for (let gz = -halfZ; gz < halfZ; gz += stoneCell) {
    for (let gx = -halfX; gx < halfX; gx += stoneCell) {
      const x = gx + rand() * stoneCell;
      const z = gz + rand() * stoneCell;
      if (rand() > 0.35) continue;
      const g = fits('rock', x, z);
      if (g) plant('rock', x, z, g.y, SIZE.rock);
    }
  }

  return out;
}

/* ── Shapes: unit height, foot at y = 0, coloured per vertex ─────────────── */

/**
 * A flat colour, darkened towards the foot: the crown shades its own
 * underside and the trunk (a cheap, baked ambient occlusion). Full colour
 * from `lit` up, `dark` times it at `low` and below.
 */
function paint(geometry: BufferGeometry, hex: string, low = 0, lit = 0, dark = 1) {
  const c = new Color(hex);
  const position = geometry.getAttribute('position');
  const count = position.count;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const k = lit > low ? dark + (1 - dark) * smoothstep(low, lit, position.getY(i)) : 1;
    colors.set([c.r * k, c.g * k, c.b * k], i * 3);
  }
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  return geometry;
}

/** Smooth shading for a low-poly blob: weld, then average the normals. */
function smooth(geometry: BufferGeometry) {
  geometry.deleteAttribute('uv');
  const welded = mergeVertices(geometry);
  welded.computeVertexNormals();
  return welded;
}

/** A crown, not a gem: each vertex pushed in or out a little, then shaded smooth. */
function lumpy(geometry: BufferGeometry) {
  const welded = smooth(geometry);
  const p = welded.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const k = 0.9 + 0.2 * noise(p.getX(i) * 9 + 3, p.getZ(i) * 9 + p.getY(i) * 5);
    p.setXYZ(i, p.getX(i) * k, 0.68 + (p.getY(i) - 0.68) * k, p.getZ(i) * k);
  }
  welded.computeVertexNormals();
  return welded;
}

/** Keeps only what every part shares (and its index), so the parts can be merged. */
const bare = (g: BufferGeometry) => {
  g.deleteAttribute('uv');
  return g;
};

/** Seen from afar: the same silhouettes with a fraction of the triangles. */
function distantGeometry(kind: SceneryKind): BufferGeometry {
  if (kind === 'broadleaf') {
    const trunk = paint(bare(new CylinderGeometry(0.05, 0.075, 0.42, 3, 1, true).translate(0, 0.13, 0)), '#59492f', 0, 0.34, 0.45);
    const crown = paint(bare(lumpy(new IcosahedronGeometry(0.44, 0).scale(1, 0.88, 1).translate(0, 0.68, 0))), '#56703d', 0.3, 0.95, 0.42);
    return mergeGeometries([trunk, crown])!;
  }
  if (kind === 'conifer') {
    return paint(bare(new ConeGeometry(0.29, 0.92, 5, 1, true).translate(0, 0.54, 0)), '#33503a', 0.1, 0.8, 0.5);
  }
  return paint(bare(smooth(new OctahedronGeometry(0.5, 0).scale(1, 0.6, 0.85).translate(0, 0.1, 0))), '#7d7870', -0.15, 0.35, 0.55);
}

/** The shape of a kind: `near` for the close views, `far` for everything else. */
export function sceneryGeometry(kind: SceneryKind, detail: 'near' | 'far' = 'near'): BufferGeometry {
  if (detail === 'far') return distantGeometry(kind);
  if (kind === 'broadleaf') {
    const trunk = paint(bare(new CylinderGeometry(0.05, 0.075, 0.42, 5, 1, true).translate(0, 0.13, 0)), '#59492f', 0, 0.34, 0.45);
    const crown = paint(bare(lumpy(new IcosahedronGeometry(0.44, 1).scale(1, 0.88, 1).translate(0, 0.68, 0))), '#56703d', 0.3, 0.95, 0.42);
    return mergeGeometries([trunk, crown])!;
  }
  if (kind === 'conifer') {
    const trunk = paint(bare(new CylinderGeometry(0.04, 0.06, 0.3, 5, 1, true).translate(0, 0.1, 0)), '#4f3f2a', 0, 0.25, 0.45);
    const low = paint(bare(new ConeGeometry(0.3, 0.55, 7, 1, true).translate(0, 0.45, 0)), '#2f4a35', 0.18, 0.6, 0.5);
    const high = paint(bare(new ConeGeometry(0.21, 0.46, 7, 1, true).translate(0, 0.77, 0)), '#3a5a3f', 0.54, 0.95, 0.62);
    return mergeGeometries([trunk, low, high])!;
  }
  return paint(bare(smooth(new DodecahedronGeometry(0.5, 0).scale(1, 0.62, 0.85).translate(0, 0.12, 0))), '#7d7870', -0.15, 0.35, 0.55);
}
