import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  Euler,
  Matrix4,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Quaternion,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  type BufferGeometry,
  type Material,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { MAP_PLACES, type PlaceId } from '../../data/mapPlaces';
import { MAP_REGIONS, type RegionId } from '../../data/mapRegions';

/*
 * The great works of Middle-earth, as table-top miniatures: built here from a
 * few primitives, no model file, and merged into one mesh per material, so
 * the whole set is a handful of draw calls and a few thousand triangles.
 *
 * Sizes are in U, a hundredth of an atlas unit. They are not to scale (at
 * true scale Minas Tirith would be a speck); they are sized to read from a
 * region's view, and to stay small beside the mountains.
 */

const U = 0.01;

/* ── Materials ─────────────────────────────────────────────────────────── */

type Paint = 'stone' | 'stoneShade' | 'roof' | 'timber' | 'thatch' | 'turf' | 'leaf' | 'gold' | 'obsidian' | 'ironstone' | 'ash' | 'fire';

const solid = (color: string, roughness = 0.85, metalness = 0) =>
  new MeshStandardMaterial({ color, roughness, metalness, flatShading: true });

export function landmarkMaterials(): Record<Paint, Material> {
  return {
    stone: solid('#d9d4c8'),
    stoneShade: solid('#b3ab9c'),
    roof: solid('#7a4e36'),
    timber: solid('#7d6548'),
    thatch: solid('#9c8656'),
    turf: solid('#4c6233'),
    leaf: solid('#36502a'),
    gold: solid('#b8913c', 0.45, 0.35),
    obsidian: solid('#1b1a1b', 0.55),
    ironstone: solid('#3b3937'),
    ash: solid('#2c2725', 0.95),
    // Unlit: the fires of the mountain and the Eye do not wait for the sun.
    fire: new MeshBasicMaterial({ color: '#ff6a24' }),
  };
}

/* ── Building blocks ───────────────────────────────────────────────────── */

type Part = { paint: Paint; geometry: BufferGeometry };

type Place = {
  /** Position, in U, relative to the landmark's centre and its ground. */
  at?: [number, number, number];
  /** Rotation, in radians. */
  turn?: [number, number, number];
  scale?: [number, number, number];
};

class Kit {
  parts: Part[] = [];

  add(paint: Paint, geometry: BufferGeometry, { at = [0, 0, 0], turn = [0, 0, 0], scale = [1, 1, 1] }: Place = {}) {
    const m = new Matrix4().compose(new Vector3(...at), new Quaternion().setFromEuler(new Euler(...turn)), new Vector3(...scale));
    this.parts.push({ paint, geometry: geometry.applyMatrix4(m) });
  }

  /** A box standing on y = 0. */
  box(paint: Paint, w: number, h: number, d: number, place: Place = {}) {
    const [x, y, z] = place.at ?? [0, 0, 0];
    this.add(paint, new BoxGeometry(w, h, d).translate(0, h / 2, 0), { ...place, at: [x, y, z] });
  }

  /** A cylinder (or frustum) standing on y = 0. */
  drum(paint: Paint, rBottom: number, rTop: number, h: number, sides: number, place: Place = {}) {
    this.add(paint, new CylinderGeometry(rTop, rBottom, h, sides).translate(0, h / 2, 0), place);
  }

  /** A cone standing on y = 0. */
  spire(paint: Paint, r: number, h: number, sides: number, place: Place = {}) {
    this.add(paint, new ConeGeometry(r, h, sides).translate(0, h / 2, 0), place);
  }

  /** A dome: the top of a flattened sphere, its lower half under the ground. */
  dome(paint: Paint, r: number, height: number, place: Place = {}) {
    const [x, y, z] = place.at ?? [0, 0, 0];
    this.add(paint, new SphereGeometry(r, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, height / r, 1), { ...place, at: [x, y, z] });
  }

  /** A house: walls and a gabled roof (a square turned 45° on its ridge, half sunk in the walls). */
  house(walls: Paint, roof: Paint, w: number, h: number, d: number, place: Place = {}) {
    const [x, y, z] = place.at ?? [0, 0, 0];
    const turn = place.turn ?? [0, 0, 0];
    const inner = new Kit();
    inner.box(walls, w, h, d);
    const side = d / Math.SQRT2;
    inner.add(roof, new BoxGeometry(w * 1.04, side, side), { at: [0, h, 0], turn: [Math.PI / 4, 0, 0] });
    const m = new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new Euler(...turn)), new Vector3(1, 1, 1));
    for (const part of inner.parts) this.parts.push({ paint: part.paint, geometry: part.geometry.applyMatrix4(m) });
  }

  tree(r: number, place: Place = {}) {
    const [x, y, z] = place.at ?? [0, 0, 0];
    this.drum('timber', r * 0.2, r * 0.16, r * 1.1, 5, { at: [x, y, z] });
    this.add('leaf', new SphereGeometry(r, 6, 4), { at: [x, y + r * 1.6, z] });
  }

  /** A low ring: a hedge, a palisade, a wall. */
  ring(paint: Paint, radius: number, thickness: number, height: number, place: Place = {}) {
    const [x, y, z] = place.at ?? [0, 0, 0];
    this.add(paint, new TorusGeometry(radius, thickness, 4, 36).rotateX(Math.PI / 2).scale(1, height / thickness, 1), { at: [x, y, z] });
  }
}

/* ── The landmarks ─────────────────────────────────────────────────────── */

type Landmark = {
  id: string;
  /** Where it stands: a place or a region of the atlas data. */
  anchor: { place: PlaceId } | { region: RegionId };
  /** Footprint radius, in U: where the ground is sampled. */
  radius: number;
  /** Turn about the vertical, in radians. */
  facing?: number;
  build: (k: Kit) => void;
};

const LANDMARKS: Landmark[] = [
  {
    // Hobbiton: the Hill with Bag End, smaller holes, the Party Tree and the mill.
    id: 'hobbiton',
    anchor: { place: 'hobbiton' },
    radius: 4,
    build(k) {
      // Each hill, and the round door on its southern face.
      const holes: [number, number, number, number][] = [
        [0, 0, 3, 1.7],
        [-3.6, 1.6, 1.3, 0.7],
        [-1.4, 3.6, 1.1, 0.6],
        [2.8, -3, 1.2, 0.6],
      ];
      for (const [x, z, r, h] of holes) {
        k.dome('turf', r, h, { at: [x, 0, z] });
        const y = h * 0.35;
        const door = r * 0.16;
        k.drum('gold', door, door, 0.2, 10, { at: [x, y, z + r * Math.sqrt(1 - 0.35 * 0.35) - 0.08], turn: [Math.PI / 2, 0, 0] });
      }
      k.tree(1, { at: [3.4, 0, 2.2] });
      k.tree(0.6, { at: [-3.2, 0, -2.2] });
      k.house('timber', 'thatch', 1.1, 0.9, 1, { at: [5.2, 0, 0], turn: [0, 0.4, 0] });
    },
  },
  {
    // Bree: houses round the Prancing Pony, inside the Hedge, under Bree-hill.
    id: 'bree',
    anchor: { place: 'bree' },
    radius: 4,
    build(k) {
      k.dome('turf', 3.4, 2, { at: [0.5, 0, -3.6] });
      k.house('timber', 'thatch', 2, 1.3, 1.3);
      for (let i = 0; i < 7; i++) {
        const a = Math.PI * (0.15 + (i / 6) * 1.1);
        k.house('timber', i % 2 ? 'roof' : 'thatch', 1.1, 0.8, 0.9, { at: [Math.cos(a) * 2.8, 0, Math.sin(a) * 2.6], turn: [0, -a, 0] });
      }
      k.ring('leaf', 4.4, 0.3, 0.6);
    },
  },
  {
    // Rivendell: the Last Homely House, slender towers, terraces in the valley.
    id: 'rivendell',
    anchor: { region: 'rivendell' },
    radius: 3,
    build(k) {
      k.box('stoneShade', 5, 0.5, 3.4);
      k.house('stone', 'roof', 2.6, 1.3, 1.6, { at: [0, 0.5, 0] });
      const towers: [number, number, number][] = [
        [-2, -1, 3.2],
        [1.8, -0.9, 2.6],
        [-0.6, 1.3, 2.2],
        [2.4, 1.1, 1.8],
      ];
      for (const [x, z, h] of towers) {
        k.drum('stone', 0.42, 0.36, h, 8, { at: [x, 0.5, z] });
        k.spire('roof', 0.6, 1.4, 8, { at: [x, 0.5 + h, z] });
      }
      k.tree(0.7, { at: [-3, 0, 1.6] });
      k.tree(0.6, { at: [3.2, 0, -1.4] });
    },
  },
  {
    // Edoras: Meduseld, its roof of gold, on the green hill inside the wall.
    id: 'edoras',
    anchor: { place: 'edoras' },
    radius: 4,
    build(k) {
      k.drum('turf', 4.2, 1.8, 2.2, 14);
      k.ring('timber', 4.3, 0.18, 0.7);
      k.house('timber', 'gold', 2.6, 1, 1.2, { at: [0, 2.2, 0], turn: [0, 0.3, 0] });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.4;
        k.house('timber', 'thatch', 0.9, 0.6, 0.7, { at: [Math.cos(a) * 3, 0.7, Math.sin(a) * 3], turn: [0, -a, 0] });
      }
    },
  },
  {
    // Isengard: the black tower of Orthanc in the Ring of Isengard.
    id: 'orthanc',
    anchor: { place: 'isengard' },
    radius: 4,
    build(k) {
      // The Ring of Isengard: a floor of stone sunk a little into the valley, and its wall.
      k.drum('ironstone', 3.9, 3.9, 0.9, 28, { at: [0, -0.6, 0] });
      k.ring('ironstone', 3.9, 0.35, 0.9, { at: [0, 0.2, 0] });
      k.drum('obsidian', 1.7, 1.5, 0.8, 8);
      for (const [x, z] of [
        [-0.55, -0.55],
        [0.55, -0.55],
        [-0.55, 0.55],
        [0.55, 0.55],
      ] as const) {
        k.drum('obsidian', 0.7, 0.62, 9, 7, { at: [x, 0.8, z] });
        // The four horns, splayed outward.
        k.spire('obsidian', 0.34, 2, 5, { at: [x * 1.2, 9.6, z * 1.2], turn: [z * 0.35, 0, -x * 0.35] });
      }
    },
  },
  {
    // Minas Tirith: seven white tiers, the great prow, the Tower of Ecthelion.
    id: 'minas-tirith',
    anchor: { place: 'minas-tirith' },
    radius: 6,
    facing: 0,
    build(k) {
      let y = 0;
      for (let i = 0; i < 7; i++) {
        const r = 6 - i * 0.7;
        const h = 1.05;
        k.drum(i % 2 ? 'stoneShade' : 'stone', r, r, h, 24, { at: [0, y, 0] });
        y += h;
      }
      // The prow: a blade of rock splitting the tiers, pointing east.
      k.box('stoneShade', 5.4, y * 0.92, 0.7, { at: [2.4, 0, 0] });
      k.drum('stone', 0.42, 0.34, 4.4, 8, { at: [0, y, 0] });
      k.spire('stone', 0.5, 1, 8, { at: [0, y + 4.4, 0] });
    },
  },
  {
    // Barad-dûr: the Dark Tower, its buttresses, the two horns and the Eye.
    id: 'barad-dur',
    anchor: { place: 'barad-dur' },
    radius: 5,
    build(k) {
      k.drum('obsidian', 5, 4.2, 1.6, 8);
      k.drum('obsidian', 3, 1.4, 16, 6, { at: [0, 1.6, 0] });
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        k.box('obsidian', 1, 9, 1, { at: [Math.cos(a) * 2.4, 1.6, Math.sin(a) * 2.4], turn: [-Math.sin(a) * 0.18, 0, Math.cos(a) * 0.18] });
      }
      k.spire('obsidian', 0.55, 3.6, 5, { at: [-0.9, 17.4, 0], turn: [0, 0, 0.2] });
      k.spire('obsidian', 0.55, 3.6, 5, { at: [0.9, 17.4, 0], turn: [0, 0, -0.2] });
      k.add('fire', new SphereGeometry(0.5, 10, 8).scale(1, 1.7, 0.5), { at: [0, 19.2, 0] });
    },
  },
  {
    // Orodruin: the mountain of fire, its crater alight.
    id: 'mount-doom',
    anchor: { place: 'mount-doom' },
    radius: 8,
    build(k) {
      k.drum('ash', 9, 1.9, 10, 12);
      k.drum('ash', 2.4, 1.2, 1.6, 9, { at: [0, 10, 0] });
      k.drum('fire', 1.15, 1.15, 0.2, 9, { at: [0, 11.5, 0] });
      // A tongue of lava down the western flank.
      // Along the western ridge of the twelve-sided cone, half sunk in it.
      k.add('fire', new BoxGeometry(6.4, 0.3, 0.45), { at: [-5.4, 5, 0], turn: [0, 0, 0.95] });
    },
  },
];

/* ── Placement ─────────────────────────────────────────────────────────── */

function anchorOf(landmark: Landmark): [number, number] {
  const { anchor } = landmark;
  if ('place' in anchor) {
    const place = MAP_PLACES.find((p) => p.id === anchor.place);
    if (!place) throw new Error(`Unknown place: ${anchor.place}`);
    return place.position;
  }
  const region = MAP_REGIONS.find((r) => r.id === anchor.region);
  if (!region) throw new Error(`Unknown region: ${anchor.region}`);
  return [region.position[0], region.position[2]];
}

/** The middle of a few heights around the footprint: one pit or crest does not lift or sink it. */
function groundUnder([x, z]: [number, number], radius: number, groundAt: (x: number, z: number) => number) {
  const r = radius * U * 0.6;
  const heights = [groundAt(x, z)];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    heights.push(groundAt(x + Math.cos(a) * r, z + Math.sin(a) * r));
  }
  heights.sort((a, b) => a - b);
  return heights[Math.floor(heights.length / 2)];
}

/**
 * Every landmark built, set on the ground and merged: one geometry per
 * material. `groundAt` must answer in atlas space (call it before the land
 * is moved for its entrance).
 */
export function buildLandmarks(groundAt: (x: number, z: number) => number) {
  const byPaint = new Map<Paint, BufferGeometry[]>();
  for (const landmark of LANDMARKS) {
    const kit = new Kit();
    landmark.build(kit);
    const at = anchorOf(landmark);
    const y = groundUnder(at, landmark.radius, groundAt);
    const m = new Matrix4().compose(
      new Vector3(at[0], y, at[1]),
      new Quaternion().setFromEuler(new Euler(0, landmark.facing ?? 0, 0)),
      new Vector3(U, U, U),
    );
    for (const { paint, geometry } of kit.parts) {
      // Merging needs one attribute set: every primitive here is indexed, with normals and UVs.
      const list = byPaint.get(paint) ?? [];
      list.push(geometry.applyMatrix4(m));
      byPaint.set(paint, list);
    }
  }
  return [...byPaint].map(([paint, geometries]) => {
    const merged = mergeGeometries(geometries)!;
    geometries.forEach((g) => g.dispose());
    return { paint, geometry: merged };
  });
}
