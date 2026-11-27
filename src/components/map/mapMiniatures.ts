import {
  BoxGeometry,
  BufferGeometry,
  ConeGeometry,
  CylinderGeometry,
  Euler,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Matrix4,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Quaternion,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  type Material,
} from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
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
    obsidian: solid('#41414a', 0.49, 0.12),
    ironstone: solid('#66605c', 0.76, 0.10),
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

  /** A voussoir arch with a real opening, facing the local +Z direction. */
  arch(paint: Paint, opening: number, spring: number, rim: number, depth: number, place: Place = {}) {
    const inner = opening / 2;
    const outer = inner + rim;
    const outline = new Shape();
    outline.moveTo(-outer, 0);
    outline.lineTo(-outer, spring);
    outline.absarc(0, spring, outer, Math.PI, 0, true);
    outline.lineTo(outer, 0);
    outline.lineTo(inner, 0);
    outline.lineTo(inner, spring);
    outline.absarc(0, spring, inner, 0, Math.PI, false);
    outline.lineTo(-inner, 0);
    outline.closePath();
    const arch = mergeVertices(new ExtrudeGeometry(outline, {
      depth, bevelEnabled: false, curveSegments: 8,
    }).translate(0, 0, -depth/2));
    // ExtrudeGeometry emits UVs in shape units. Fit them into the material swatch.
    const uv = arch.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, (uv.getX(i) + outer)/(2*outer), (uv.getY(i) + depth)/(spring + outer + depth));
    }
    this.add(paint, arch, place);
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
    inner.box('timber', w*1.09, h*.09, d*1.07, { at: [0, h*.94, 0] });
    inner.box('timber', w*1.08, h*.10, d*.12, { at: [0, h+d*.47, 0] });
    inner.box('obsidian', w*.17, h*.69, d*.045, { at: [0, 0, d*.51] });
    for (const end of [-1, 1]) {
      inner.box('timber', w*.065, h, d*.07, { at: [end*w*.45, 0, d*.49] });
      inner.box('gold', w*.12, h*.23, d*.04, { at: [end*w*.27, h*.40, d*.515] });
    }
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
  foundation?: { radii: [number, number]; paint: Paint };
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
      k.add('timber',new TorusGeometry(.65,.10,6,20),{at:[5.3,.73,.79]});
      for (let i = 0; i < 4; i++) {
        k.box('timber',1.25,.10,.15,{at:[5.3,.68,.79],turn:[0,0,i*Math.PI/4]});
      }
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
      for (const x of [-1.18,0,1.18]) {
        k.arch('stone',.92,.77,.16,.52,{at:[x,.07,2.10]});
      }
      k.box('stoneShade',3.75,.18,.70,{at:[0,1.47,2.10]});
      for (const z of [1.78,2.42]) k.box('stone',3.78,.20,.09,{at:[0,1.65,z]});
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
      k.house('timber', 'gold', 3.3, 1.35, 1.72, { at: [0, 2.2, 0] });
      for (const x of [-1.59,1.59]) {
        k.spire('gold',.23,.79,5,{at:[x,4.29,0],turn:[0,0,-Math.sign(x)*.5]});
      }
      for (let i = 0; i < 5; i++) {
        k.box('stoneShade',1.32,.19,.4,{at:[0,1.92-i*.25,1.0+i*.30]});
      }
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
    radius: 7.6,
    foundation: { radii: [7.8, 7.8], paint: 'stoneShade' },
    facing: 0,
    build(k) {
      // The tiers climb west towards Mindolluin. Their offset leaves broad
      // inhabited crescents on the east, bisected by the jutting rock.
      let y = 0;
      for (let i = 0; i < 7; i++) {
        const r = 7.6 - i * 1.02;
        const cx = -0.47*i;
        const h = i === 0 ? 1.42 : .92;
        k.drum(i === 0 ? 'ironstone' : 'stone', r+.09, r, h, 40, { at: [cx,y-.08,0] });
        y += h-.08;
        k.drum('stoneShade',r+.10,r+.10,.16,40,{at:[cx,y-.12,0]});
        const count = Math.round(r*2.7);
        for (let j = 0; j < count; j++) {
          const a = (j + .3*i)*Math.PI*2/count;
          k.box('stone',.31,.32,.21,{at:[cx+r*Math.cos(a),y-.03,r*Math.sin(a)],turn:[0,-a,0]});
        }
        if (i < 6) {
          // Homes and chapels occupy the terraces, leaving the rock spur clear.
          for (let j = 0; j < 7-i; j++) {
            const angle = .40 + j*.33;
            for (const sign of [-1,1]) {
              const a = angle*sign;
              k.house('stone','roof',.61+.09*(j%2),.42+.10*(j%3),.37,
                {at:[cx+(r-.50)*Math.cos(a),y,(r-.50)*Math.sin(a)],turn:[0,-a+Math.PI/2,0]});
            }
          }
        }
      }
      k.add('stoneShade', new CylinderGeometry(1,1.15,y,3).rotateY(Math.PI/2)
        .scale(5,.99,.82).translate(1.0,y*.48,0));
      k.arch('stone',1.16,.74,.33,.72,{at:[4.25,-.06,6.05],turn:[0,.60,0]});
      for (const x of [-1,1]) {
        k.drum('stoneShade',.54,.46,1.9,10,{at:[4.25+x*.90,-.2,6.05-x*.58]});
      }
      k.house('stone','roof',1.8,.98,.88,{at:[-3.0,y,-.40]});
      k.drum('stone',.43,.28,3.1,10,{at:[-2.75,y,.54]});
      k.drum('stoneShade',.49,.44,.42,10,{at:[-2.75,y+3.02,.54]});
      k.spire('stone',.50,1.0,10,{at:[-2.75,y+3.44,.54]});
    },
  },
  {
    // Barad-dûr: the Dark Tower, its buttresses, the two horns and the Eye.
    id: 'barad-dur',
    anchor: { place: 'barad-dur' },
    radius: 5,
    foundation: { radii: [5.4, 5.4], paint: 'ironstone' },
    build(k) {
      k.drum('ironstone',5.4,4.8,2.8,10,{at:[0,-1.25,0]});
      k.drum('obsidian',3.45,2.20,8.4,10,{at:[0,1.50,0]});
      k.drum('obsidian',2.24,1.24,7.5,8,{at:[0,9.78,0]});
      for (const [level,r] of [[3.2,3.45],[7.9,2.88],[10,2.60],[14.7,1.90],[17,1.84]]) {
        k.drum('ironstone',r*.87,r,.48,12,{at:[0,level,0]});
        k.drum('obsidian',r,r*.98,.30,12,{at:[0,level+.46,0]});
      }
      for (let i = 0; i < 8; i++) {
        const a = i*Math.PI/4;
        const h = 4.1 + 1.6*(i%3);
        const x = Math.cos(a)*3.52, z = Math.sin(a)*3.52;
        k.drum('ironstone',.92,.59,h,7,{at:[x,1.1,z]});
        k.spire('obsidian',.76,2.4,7,{at:[x,h+1.1,z]});
        k.box('ironstone',.36,7.4,.48,{at:[2.1*Math.cos(a),8,2.1*Math.sin(a)],turn:[0,-a,.06]});
      }
      for (const sign of [-1,1]) {
        k.drum('ironstone',.77,.54,1.9,6,{at:[sign*1.27,17.45,0]});
        k.spire('obsidian',.60,3.1,5,{at:[sign*1.33,19.2,0],turn:[0,0,-sign*.13]});
      }
      k.add('fire',new SphereGeometry(1,16,10).scale(1.06,.58,.36),{at:[0,20.05,0]});
      k.add('obsidian',new SphereGeometry(1,8,6).scale(.10,.46,.08),{at:[0,20.05,.34]});
    },
  },
  {
    id: 'amon-sul',
    anchor: { place: 'weathertop' },
    radius: 2.4,
    build(k) {
      // The broken tower's circular foundation on the crown of the hill.
      k.drum('stoneShade', 2.6, 2.3, 0.55, 24);
      for (let i = 0; i < 17; i++) {
        const a = i * Math.PI / 10;
        k.box('stone', 0.72, 0.55 + 0.8 * (1 + Math.cos(2 * a)), 0.42,
          { at: [2.05 * Math.sin(a), 0.32, 2.05 * Math.cos(a)], turn: [0, a, 0] });
      }
    },
  },
  {
    id: 'argonath',
    anchor: { place: 'argonath' },
    radius: 2,
    build(k) {
      // The two kings face upstream. Their raised left hands flank the passage.
      for (const x of [-2.1, 2.1]) {
        k.drum('stoneShade', 1.1, 0.82, 1.5, 6, { at: [x, -0.7, 0] });
        k.drum('stone', 0.82, 0.48, 2.8, 7, { at: [x, 0.7, 0] });
        k.box('stoneShade', 1.05, 0.85, 0.64, { at: [x, 3.15, 0] });
        k.drum('stone', 0.36, 0.34, 0.7, 7, { at: [x, 3.97, 0] });
        k.box('stone', 0.29, 1.05, 0.36, { at: [x + 0.54, 3.58, -0.30] });
      }
    },
  },
  {
    id: 'morannon',
    anchor: { place: 'black-gate' },
    radius: 5.1,
    foundation: { radii: [6.1, 1.5], paint: 'ironstone' },
    facing: -0.5,
    build(k) {
      for (const sign of [-1,1]) {
        k.box('ironstone',3.0,4.45,1.05,{at:[sign*3.78,-.95,0]});
        k.box('obsidian',2.28,3.40,.58,{at:[sign*1.15,-.30,0]});
        for (const y of [.58,1.55,2.54]) {
          k.box('ironstone',2.20,.12,.71,{at:[sign*1.15,y,0]});
        }
        const x = sign*5.0;
        k.drum('ironstone',1.21,.87,6.15,9,{at:[x,-1.30,0]});
        k.drum('obsidian',1.05,1.22,.53,9,{at:[x,4.66,0]});
        k.drum('ironstone',1.17,.84,.88,9,{at:[x,5.15,0]});
        for (let i = 0; i < 6; i++) {
          const a = i*Math.PI/3;
          k.spire('obsidian',.19,1.04,5,{at:[x+Math.cos(a)*.88,5.82,Math.sin(a)*.88]});
        }
      }
      for (let i = -6; i <= 6; i++) {
        const x = i*.66;
        k.spire('obsidian',.28,i%2===0?.92:.62,4,{at:[x,Math.abs(x)<2.3?3.08:3.48,0]});
      }
    },
  },
  {
    id: 'caras-galadhon',
    anchor: { place: 'caras-galadhon' },
    radius: 3,
    build(k) {
      // Flets among the mellyrn on a low, enclosed green hill.
      k.dome('turf', 3.8, 0.8);
      for (let i = 0; i < 7; i++) {
        const a = i * 2.4;
        const r = 0.95 * Math.sqrt(i);
        const x = Math.cos(a) * r, z = Math.sin(a) * r;
        const h = 3.6 - r * 0.45;
        k.drum('stoneShade', 0.22, 0.13, h, 6, { at: [x, 0.55, z] });
        k.drum('timber', 0.82, 0.82, 0.15, 8, { at: [x, h - 0.3, z] });
        k.dome('gold', 1.25, 0.88, { at: [x, h + 0.5, z] });
      }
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

/** A retaining wall meets the slope at each point around the building's footprint. */
function foundation(kit: Kit, site: Landmark, at: [number, number], level: number, groundAt: (x: number, z: number) => number) {
  if (!site.foundation) return;
  const { radii, paint } = site.foundation;
  const angle = site.facing ?? 0;
  const vertices: number[] = [], uv: number[] = [], indices: number[] = [];
  const sides = 24;
  for (let i = 0; i <= sides; i++) {
    const a = 2*Math.PI*i/sides;
    const x = radii[0]*Math.cos(a), z = radii[1]*Math.sin(a);
    const wx = at[0]+U*(x*Math.cos(angle)+z*Math.sin(angle));
    const wz = at[1]+U*(z*Math.cos(angle)-x*Math.sin(angle));
    const bottom = Math.min(-.25,(groundAt(wx,wz)-level)/U-.6);
    vertices.push(x,bottom,z,x,.04,z);
    uv.push(i/sides,1,i/sides,0);
    if (i < sides) indices.push(2*i,2*i+1,2*i+2,2*i+2,2*i+1,2*i+3);
  }
  const wall = new BufferGeometry();
  wall.setAttribute('position',new Float32BufferAttribute(vertices,3));
  wall.setAttribute('uv',new Float32BufferAttribute(uv,2));
  wall.setIndex(indices);
  wall.computeVertexNormals();
  kit.add(paint,wall);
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
    foundation(kit, landmark, at, y, groundAt);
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
