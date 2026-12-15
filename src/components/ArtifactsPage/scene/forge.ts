import { BufferGeometry, Float32BufferAttribute, SplineCurve, Vector2 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/*
 * The forge: the three swords, shaped as surfaces. Every outline below was
 * measured on the object's own photograph (public/images/Artifacts), in that
 * photograph's pixels, so the model and the picture are the same sword.
 *
 * Space: those pixels. x across, y up with the guard near 0 and the blade
 * below it, z out of the flat of the blade. The scene scales it (PX).
 */

/** One unit of the studio, in the photographs' pixels. */
export const PX = 250;

type Point = [number, number, number];
type Fn = (t: number) => number;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (t: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, t));
const smooth = (t: number, a = 0, b = 1) => {
  const x = clamp((t - a) / (b - a));
  return x * x * (3 - 2 * x);
};

/** A smooth line through measured points that never overshoots them. */
export function profile(points: [number, number][]): Fn {
  const slope = points.slice(1).map(([x, y], i) => (y - points[i][1]) / (x - points[i][0]));
  const tangent = points.map((_, i) => {
    if (i === 0) return slope[0];
    if (i === points.length - 1) return slope[i - 1];
    const [a, b] = [slope[i - 1], slope[i]];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  return (x) => {
    if (x <= points[0][0]) return points[0][1];
    const i = points.findIndex(([at]) => at >= x);
    if (i < 0) return points[points.length - 1][1];
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    const h = x1 - x0;
    const t = (x - x0) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return y0 * (2 * t3 - 3 * t2 + 1) + y1 * (3 * t2 - 2 * t3) + h * (tangent[i - 1] * (t3 - 2 * t2 + t) + tangent[i] * (t3 - t2));
  };
}

type SheetOptions = {
  /** Which way is out: a direction, or away from the y axis. */
  out: Point | 'axis';
  /** u = 0 and u = 1 are the same line: no seam in the light. */
  closed?: boolean;
  /** How much light reaches the surface there (baked; 1 = all of it). */
  shade?: (p: Point) => number;
  /** Where the wear is read from, in pixels. Flat projection if absent. */
  wear?: (u: number, v: number, p: Point) => [number, number];
};

/**
 * One smooth surface. Two sheets that meet keep the edge between them sharp,
 * which is what makes a blade a blade: so a piece is a set of sheets, one for
 * each face the smith would have filed.
 */
function sheet(nu: number, nv: number, at: (u: number, v: number) => Point, { out, closed, shade, wear }: SheetOptions) {
  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const index: number[] = [];
  for (let j = 0; j <= nv; j++) {
    for (let i = 0; i <= nu; i++) {
      const u = i / nu;
      const v = j / nv;
      const p = at(u, v);
      positions.push(...p);
      uvs.push(...(wear ? wear(u, v, p) : ([p[0], p[1]] as const)));
      const s = shade ? shade(p) : 1;
      colors.push(s, s, s);
      if (i < nu && j < nv) {
        const a = j * (nu + 1) + i;
        const c = a + nu + 1;
        index.push(a, c, a + 1, a + 1, c, c + 1);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();

  const normal = geometry.getAttribute('normal');
  if (closed) {
    for (let j = 0; j <= nv; j++) {
      const a = j * (nu + 1);
      const b = a + nu;
      const n = [normal.getX(a) + normal.getX(b), normal.getY(a) + normal.getY(b), normal.getZ(a) + normal.getZ(b)];
      const l = Math.hypot(...n) || 1;
      normal.setXYZ(a, n[0] / l, n[1] / l, n[2] / l);
      normal.setXYZ(b, n[0] / l, n[1] / l, n[2] / l);
    }
  }
  // Wound whichever way: turn it so that it faces out.
  let facing = 0;
  for (let i = 0; i < normal.count; i++) {
    const [x, y, z] = out === 'axis' ? [positions[i * 3], 0, positions[i * 3 + 2]] : out;
    facing += normal.getX(i) * x + normal.getY(i) * y + normal.getZ(i) * z;
  }
  if (facing < 0) {
    for (let i = 0; i < index.length; i += 3) [index[i + 1], index[i + 2]] = [index[i + 2], index[i + 1]];
    geometry.setIndex(index);
    for (let i = 0; i < normal.count; i++) normal.setXYZ(i, -normal.getX(i), -normal.getY(i), -normal.getZ(i));
  }
  return geometry;
}

function join(parts: BufferGeometry[]) {
  const whole = mergeGeometries(parts);
  parts.forEach((part) => part.dispose());
  whole.computeBoundingSphere();
  return whole;
}

const FACES = [1, -1] as const;

/* ── Blade ───────────────────────────────────────────────────────────── */

type Blade = {
  /** From the guard to the point, both measured down from the guard. */
  from: number;
  to: number;
  /** Half the width and half the thickness, at that distance. */
  half: Fn;
  thick: Fn;
  /** Half the width of the groove down the middle, and how deep. 0: the two faces meet in a ridge. */
  groove?: Fn;
  depth?: Fn;
  /** The faces are ground a little hollow. */
  hollow: number;
  /** Width of the sharpened edge itself. */
  edge: number;
  /** Where the guard stops shading it. */
  clear: Fn;
};

function blade({ from, to, half, thick, groove, depth, hollow, edge, clear }: Blade, fine: number) {
  const rows = Math.round(150 * fine);
  // Closer together towards the point, where the outline turns.
  const down = (v: number) => from + (to - from) * (1 - Math.pow(1 - v, 1.5));
  const shade = ([x, y]: Point) => mix(0.1, 1, smooth(-y - clear(Math.abs(x)), -1, 20));
  const parts: BufferGeometry[] = [];
  for (const z of FACES) {
    const section = (y: number) => {
      const w = Math.max(0.05, half(y));
      const g = groove ? Math.min(groove(y), w * 0.7) : 0;
      const e = Math.min(edge, w * 0.35);
      const t = Math.min(thick(y), w * 0.6);
      const shoulder = mix(0.12, t, Math.min(0.32, (e / Math.max(0.1, w - g)) * 2.2));
      return { w, g, e, t, shoulder };
    };
    for (const x of FACES) {
      const side: SheetOptions = { out: [x * 0.4, 0, z], shade };
      parts.push(
        sheet(
          1,
          rows,
          (u, v) => {
            const y = down(v);
            const s = section(y);
            return [x * (s.w - s.e * u), -y, z * mix(0.06, s.shoulder, u)];
          },
          side,
        ),
        sheet(
          Math.round(6 * fine),
          rows,
          (u, v) => {
            const y = down(v);
            const s = section(y);
            const sink = hollow * 4 * u * (1 - u) * Math.min(1, s.w / 20);
            return [x * mix(s.w - s.e, s.g, u), -y, z * Math.max(0.05, mix(s.shoulder, s.t, u) - sink)];
          },
          side,
        ),
      );
    }
    if (groove && depth) {
      parts.push(
        sheet(
          Math.round(12 * fine),
          rows,
          (u, v) => {
            const y = down(v);
            const s = section(y);
            const a = u * 2 - 1;
            return [a * s.g, -y, z * Math.max(0.04, s.t - depth(y) * Math.min(1, s.g / 4) * (1 - Math.pow(Math.abs(a), 2.6)))];
          },
          { out: [0, 0, z], shade },
        ),
      );
    }
  }
  return join(parts);
}

/* ── Guard ───────────────────────────────────────────────────────────── */

type Guard = {
  /** One arm's two edges, from the middle to its end: the hilt's side, and the blade's. x, and distance down. */
  outer: [number, number][];
  inner: [number, number][];
  /** Half the thickness along the arm (0 the middle, 1 the end). */
  thick: Fn;
  /** A flat bar with its corners taken off, or two faces that meet in a ridge (at `ridge`, 0–1 across). */
  ridge?: number;
};

const spline = (points: [number, number][]) => {
  const curve = new SplineCurve(points.map(([x, y]) => new Vector2(x, y)));
  curve.arcLengthDivisions = 120;
  return (t: number) => curve.getPointAt(clamp(t));
};

function guard({ outer, inner, thick, ridge }: Guard, fine: number) {
  const [a, b] = [spline(outer), spline(inner)];
  const n = Math.round(56 * fine);
  const parts: BufferGeometry[] = [];
  for (const x of FACES) {
    /** s along the arm, v from the hilt's side to the blade's. */
    const on = (s: number, v: number, z: number): Point => {
      const [p, q] = [a(s), b(s)];
      return [x * mix(p.x, q.x, v), -mix(p.y, q.y, v), z];
    };
    for (const z of FACES) {
      // Across the face: [where, how high] pairs, one sheet between each two.
      const line: [number, number][] =
        ridge === undefined
          ? [
              [0, 0.78],
              [0.1, 1],
              [0.88, 1],
              [1, 0.76],
            ]
          : [
              [0, 0.3],
              [0.1, 0.52],
              [ridge, 1],
              [0.88, 0.42],
              [1, 0.22],
            ];
      for (let i = 1; i < line.length; i++) {
        const [[v0, h0], [v1, h1]] = [line[i - 1], line[i]];
        const bulge = ridge === undefined ? 0.02 : -0.05; // The Elves ground theirs hollow.
        parts.push(
          sheet(n, 4, (s, v) => on(s, mix(v0, v1, v), z * thick(s) * (mix(h0, h1, v) + bulge * 4 * v * (1 - v))), {
            out: [0, 0, z],
            shade: ([, , d]) => mix(0.62, 1, clamp(Math.abs(d) / thick(0.5))),
          }),
        );
      }
    }
    const rim = ridge === undefined ? [0.78, 0.76] : [0.3, 0.22];
    parts.push(
      sheet(n, 2, (s, v) => on(s, 0, thick(s) * rim[0] * (v * 2 - 1)), { out: [0, 1, 0] }),
      sheet(n, 2, (s, v) => on(s, 1, thick(s) * rim[1] * (v * 2 - 1)), { out: [0, -1, 0], shade: () => 0.5 }),
    );
    if (ridge === undefined) {
      parts.push(sheet(4, 4, (u, v) => on(1, u, thick(1) * 0.78 * (v * 2 - 1)), { out: [x, 0, 0] }));
    }
  }
  return join(parts);
}

/* ── Turned parts: grip, collars, pommel ─────────────────────────────── */

type Turned = {
  from: number;
  to: number;
  radius: Fn;
  /** Depth against width: a grip is oval. */
  flat: number;
  /** Added to the radius. `turn`: 0–1 around. */
  relief?: (down: number, turn: number) => number;
  /** The section's shape: 2 is an oval; towards 1 it becomes a lozenge, with an edge down each face. */
  cut?: number;
  shade?: (down: number) => number;
};

function turned({ from, to, radius, flat, relief, cut, shade }: Turned, around: number, rows: number) {
  return sheet(
    around,
    rows,
    (u, v) => {
      const y = mix(from, to, v);
      const angle = u * Math.PI * 2;
      const facet = cut ? Math.pow(Math.pow(Math.abs(Math.cos(angle)), cut) + Math.pow(Math.abs(Math.sin(angle)), cut), -1 / cut) : 1;
      const r = (Math.max(0.01, radius(y)) + (relief ? relief(y, u) : 0)) * facet;
      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r * flat;
      return [x, -y, z];
    },
    {
      out: 'axis',
      closed: true,
      shade: shade && (([, y]) => shade(-y)),
      wear: (u, _v, [, y]) => [u * 150, y],
    },
  );
}

/** A ring of metal: bevel, band, bevel. */
function collar(from: number, to: number, r: number, flat: number, around: number, bevel = 2) {
  const part = (a: number, b: number, ra: number, rb: number) =>
    turned({ from: a, to: b, radius: (y) => mix(ra, rb, clamp((y - a) / (b - a))), flat }, around, 2);
  return [
    part(from - 0.01, from, r - bevel * 2.5, r - bevel),
    part(from, from + bevel, r - bevel, r),
    part(from + bevel, to - bevel, r, r),
    part(to - bevel, to, r, r - bevel),
    part(to, to + 0.01, r - bevel, r - bevel * 2.5),
  ];
}

/** A cord wound around a grip. */
function wound(from: number, to: number, radius: Fn, flat: number, turns: number, cord: number, fine: number) {
  return sheet(
    8,
    Math.round(turns * 44 * fine),
    (u, v) => {
      const y = mix(from, to, v);
      const angle = v * turns * Math.PI * 2;
      const r = radius(y) + cord * 0.35;
      const around = u * Math.PI * 2;
      const reach = r + Math.cos(around) * cord;
      return [Math.cos(angle) * reach, -(y + Math.sin(around) * cord), Math.sin(angle) * reach * flat];
    },
    { out: 'axis', closed: true, wear: (u, v) => [u * 8, v * 900] },
  );
}

/** A wheel of steel, seen from its flat side: rings of [radius, height] with sharp steps between the groups. */
function wheel(centre: number, groups: [number, number][][], around: number) {
  return groups.flatMap((group) =>
    FACES.map((z) => {
      const height = profile(group.map(([, h], i) => [i, h]));
      const reach = profile(group.map(([r], i) => [i, r]));
      const last = group.length - 1;
      const flank = Math.abs(group[last][1] - group[0][1]) > Math.abs(group[last][0] - group[0][0]) * 1.6;
      return sheet(
        around,
        last * 5,
        (u, v) => {
          const r = reach(v * last);
          const a = u * Math.PI * 2;
          return [Math.cos(a) * r, -centre + Math.sin(a) * r, z * height(v * last)];
        },
        { out: flank ? 'axis' : [0, 0, z], closed: true },
      );
    }),
  );
}

/** A cut stone: a lozenge with a flat crown. */
function lozenge(centre: number, w: number, h: number, z0: number, z1: number) {
  const corners = [
    [w, 0],
    [0, h],
    [-w, 0],
    [0, -h],
  ];
  const parts: BufferGeometry[] = [];
  for (const z of FACES) {
    corners.forEach((c, i) => {
      const d = corners[(i + 1) % 4];
      for (const [a, b, ha, hb] of [
        [1, 0.62, z0, mix(z0, z1, 0.8)],
        [0.62, 0.0, mix(z0, z1, 0.8), z1],
      ]) {
        parts.push(
          sheet(
            2,
            2,
            (u, v) => {
              const k = mix(a, b, v);
              return [mix(c[0], d[0], u) * k, -centre + mix(c[1], d[1], u) * k, z * mix(ha, hb, v)];
            },
            { out: [0, 0, z] },
          ),
        );
      }
    });
  }
  return join(parts);
}

/* ── The three swords ────────────────────────────────────────────────── */

export type SwordId = 'anduril' | 'sting' | 'glamdring';

export type Sword = {
  blade: BufferGeometry;
  /** Guard, collars and pommel. */
  hilt: BufferGeometry;
  grip: BufferGeometry;
  cord?: BufferGeometry;
  gem?: BufferGeometry;
};

/** Shifts measured rows so that distances count from the guard. */
const below = (guardAt: number, points: [number, number][]): [number, number][] => points.map(([y, w]) => [y - guardAt, w]);

/** Where the guard's lower edge is, for each distance from the middle. */
const lip = (inner: [number, number][]) => profile(inner.filter(([x], i) => i === 0 || x > inner[i - 1][0]));

function anduril(fine: number): Sword {
  const G = 412;
  const around = Math.round(96 * fine);
  const inner = below2(G, [
    [0, 432],
    [29, 422],
    [47, 419],
    [72, 417.5],
    [94, 418.5],
    [115, 422],
    [141, 430],
    [161, 444],
  ]);
  const grip = profile(
    below(G, [
      [131, 18.5],
      [168, 20],
      [216, 23],
      [264, 25.5],
      [312, 26],
      [360, 25.8],
      [388, 24.6],
    ]),
  );
  const end = 388 - G;
  return {
    blade: blade(
      {
        from: 408 - G,
        to: 1652 - G,
        half: profile(
          below(G, [
            [400, 35.8],
            [445, 35.8],
            [451, 33.6],
            [600, 33],
            [720, 31.8],
            [840, 30.4],
            [960, 28.8],
            [1080, 26.8],
            [1200, 24.4],
            [1320, 21.8],
            [1440, 18.2],
            [1512, 15.2],
            [1584, 10.4],
            [1620, 6.2],
            [1640, 2.8],
            [1652, 0],
          ]),
        ),
        thick: profile(
          below(G, [
            [400, 6.4],
            [900, 5],
            [1400, 3.4],
            [1600, 2.2],
            [1652, 0.3],
          ]),
        ),
        groove: profile(
          below(G, [
            [400, 13.4],
            [900, 11.4],
            [1180, 8.6],
            [1300, 5],
            [1380, 0.01],
            [1652, 0.01],
          ]),
        ),
        depth: profile(
          below(G, [
            [400, 2.3],
            [1100, 1.8],
            [1380, 0],
            [1652, 0],
          ]),
        ),
        hollow: 0.35,
        edge: 2,
        clear: lip(inner),
      },
      fine,
    ),
    hilt: join([
      guard(
        {
          outer: below2(G, [
            [0, 399.5],
            [36, 400.5],
            [72, 403],
            [115, 409],
            [147, 416.5],
            [165, 423.5],
          ]),
          inner,
          // The middle swells to a point, so the two arms catch different light.
          thick: (s) => 9.5 + 9 * Math.pow(1 - clamp(s / 0.42), 1.3) + 1.2 * s,
        },
        fine,
      ),
      ...collar(388 - G, 401 - G, 29.5, 0.72, around),
      ...collar(128 - G, 136 - G, 21, 0.78, around, 1.4),
      ...wheel(
        91 - G,
        [
          [
            [0.01, 15.6],
            [2.6, 15.2],
            [3.6, 13.9],
          ],
          [
            [3.6, 13.9],
            [16, 13],
            [29, 10],
          ],
          [
            [29, 10],
            [30.4, 8.6],
            [31.8, 10],
          ],
          [
            [31.8, 10],
            [37, 10],
          ],
          [
            [37, 10],
            [40.4, 6.4],
          ],
          [
            [40.4, 6.4],
            [41.4, 3],
            [41.6, 0],
          ],
        ],
        around,
      ),
    ]),
    grip: turned(
      {
        from: 134 - G,
        to: 390 - G,
        radius: grip,
        flat: 0.72,
        // Two strips of leather, wound against each other; each turn lies on the last.
        relief: (y, turn) => {
          const lap = (pitch: number, way: number, weight: number) => {
            const t = (((y / pitch + way * turn) % 1) + 1) % 1;
            return weight * (smooth(t, 0, 0.9) - smooth(t, 0.93, 1));
          };
          const wave = 0.25 * Math.sin(turn * 12.6 + y * 0.21) * Math.sin(y * 0.077);
          return lap(25.5, 1, 1.35) + wave - 0.9;
        },
        shade: (y) => mix(0.3, 1, smooth(y, 130 - G, 148 - G) * smooth(end - y, 0, 14)),
      },
      around,
      Math.round(300 * fine),
    ),
  };
}

function sting(fine: number): Sword {
  const G = 600;
  const around = Math.round(112 * fine);
  const inner = below2(G, [
    [0, 667],
    [8, 655],
    [31, 638],
    [64, 624],
    [90, 613],
    [117, 611],
    [146, 619],
    [171, 634],
    [194, 653],
  ]);
  const grip = profile(
    below(G, [
      [190, 39.5],
      [252, 43],
      [308, 48],
      [364, 51.6],
      [420, 53.4],
      [476, 52.6],
      [548, 50],
    ]),
  );
  return {
    blade: blade(
      {
        from: 596 - G,
        to: 1897 - G,
        half: profile(
          below(G, [
            [590, 108],
            [612, 92],
            [633, 73],
            [655, 62],
            [680, 56.5],
            [720, 53.6],
            [770, 52.4],
            [840, 53],
            [924, 56],
            [1010, 60],
            [1120, 62.4],
            [1200, 62.2],
            [1290, 60.2],
            [1400, 56],
            [1512, 50],
            [1596, 43.4],
            [1680, 34.8],
            [1764, 24],
            [1820, 15.4],
            [1864, 7.4],
            [1897, 0],
          ]),
        ),
        thick: profile(
          below(G, [
            [590, 9.5],
            [1100, 8],
            [1500, 5.8],
            [1800, 3],
            [1897, 0.3],
          ]),
        ),
        hollow: 1.5,
        edge: 3.2,
        clear: lip(inner),
      },
      fine,
    ),
    hilt: join([
      guard(
        {
          outer: below2(G, [
            [0, 553],
            [30, 553.5],
            [57, 556],
            [91, 563],
            [131, 580],
            [161, 602],
            [181, 625],
            [194, 653],
          ]),
          inner,
          thick: (s) => mix(24, 1.2, Math.pow(s, 0.8)),
          ridge: 0.46,
        },
        fine,
      ),
      ...collar(540 - G, 562 - G, 57, 0.66, around, 3),
      ...collar(182 - G, 198 - G, 43.5, 0.7, around, 2.6),
      turned(
        {
          from: 25 - G,
          to: 113 - G,
          radius: profile(
            below(G, [
              [25, 0.5],
              [27, 13],
              [33, 31],
              [44, 45],
              [58, 56],
              [84, 69.5],
              [113, 76],
            ]),
          ),
          flat: 0.66,
          cut: 1.15,
        },
        around,
        Math.round(40 * fine),
      ),
      turned(
        {
          from: 113 - G,
          to: 184 - G,
          radius: profile(
            below(G, [
              [113, 76],
              [119, 69],
              [128, 60],
              [142, 50],
              [160, 43],
              [184, 40.5],
            ]),
          ),
          flat: 0.66,
          cut: 1.15,
        },
        around,
        Math.round(40 * fine),
      ),
    ]),
    grip: turned(
      {
        from: 190 - G,
        to: 548 - G,
        radius: grip,
        flat: 0.7,
        // Swells a little between the turns of the cord.
        relief: (y, turn) => {
          const t = (((((y - 190 + G) / 358) * 7 - turn) % 1) + 1) % 1;
          return 1.5 * Math.sin(t * Math.PI) - 0.8;
        },
        shade: (y) => mix(0.3, 1, smooth(y, 192 - G, 214 - G) * smooth(542 - G - y, 0, 22)),
      },
      around,
      Math.round(180 * fine),
    ),
    cord: wound(194 - G, 546 - G, grip, 0.7, 7, 2.6, fine),
  };
}

function glamdring(fine: number): Sword {
  const G = 350;
  const around = Math.round(96 * fine);
  const inner = below2(G, [
    [0, 391],
    [13, 381],
    [34, 371],
    [57, 360],
    [76, 355.5],
    [98, 354],
    [127, 358],
    [152, 367],
    [179, 388],
    [205, 414],
  ]);
  const grip = profile(
    below(G, [
      [100, 23.4],
      [144, 24.4],
      [216, 27.4],
      [264, 28.8],
      [318, 29.4],
    ]),
  );
  return {
    blade: blade(
      {
        from: 346 - G,
        to: 1657 - G,
        half: profile(
          below(G, [
            [340, 86],
            [356, 76],
            [372, 64],
            [390, 54],
            [412, 47.4],
            [440, 45],
            [500, 43.6],
            [560, 43],
            [620, 43.6],
            [700, 46.4],
            [800, 52],
            [900, 57.4],
            [980, 61],
            [1050, 62.4],
            [1104, 61.8],
            [1176, 58.8],
            [1248, 53.6],
            [1320, 46.4],
            [1392, 37.6],
            [1464, 28.2],
            [1536, 18.8],
            [1600, 10],
            [1636, 4.4],
            [1657, 0],
          ]),
        ),
        thick: profile(
          below(G, [
            [340, 7.6],
            [900, 6.2],
            [1400, 4],
            [1600, 2.2],
            [1657, 0.3],
          ]),
        ),
        groove: profile(
          below(G, [
            [340, 6.4],
            [900, 5.4],
            [1250, 3.6],
            [1400, 0.01],
            [1657, 0.01],
          ]),
        ),
        depth: profile(
          below(G, [
            [340, 2.4],
            [1200, 1.8],
            [1400, 0],
            [1657, 0],
          ]),
        ),
        hollow: 1.1,
        edge: 2.6,
        clear: lip(inner),
      },
      fine,
    ),
    hilt: join([
      guard(
        {
          outer: below2(G, [
            [0, 297],
            [13, 310],
            [34, 316.5],
            [69, 321],
            [98, 329],
            [127, 342],
            [156, 361],
            [185, 387],
            [205, 414],
          ]),
          inner,
          thick: (s) => mix(19, 1, Math.pow(s, 0.85)),
          ridge: 0.5,
        },
        fine,
      ),
      ...collar(304 - G, 317 - G, 32, 0.74, around, 2),
      ...collar(93 - G, 104 - G, 25.6, 0.78, around, 1.6),
      turned(
        {
          from: 14 - G,
          to: 52 - G,
          radius: profile(
            below(G, [
              [14, 0.5],
              [18, 8],
              [24, 20],
              [32, 30],
              [42, 38.6],
              [52, 43],
            ]),
          ),
          flat: 0.72,
          cut: 1.15,
        },
        around,
        Math.round(32 * fine),
      ),
      turned(
        {
          from: 52 - G,
          to: 95 - G,
          radius: profile(
            below(G, [
              [52, 43],
              [57, 37.6],
              [64, 32],
              [74, 27.4],
              [95, 24],
            ]),
          ),
          flat: 0.72,
          cut: 1.15,
        },
        around,
        Math.round(32 * fine),
      ),
    ]),
    grip: turned(
      {
        from: 100 - G,
        to: 310 - G,
        radius: grip,
        flat: 0.76,
        relief: (y, turn) => {
          const t = (((((y - 100 + G) / 210) * 6 - turn) % 1) + 1) % 1;
          return 0.9 * Math.sin(t * Math.PI) - 0.5;
        },
        shade: (y) => mix(0.3, 1, smooth(y, 102 - G, 116 - G) * smooth(306 - G - y, 0, 16)),
      },
      around,
      Math.round(160 * fine),
    ),
    cord: wound(102 - G, 308 - G, grip, 0.76, 6, 1.6, fine),
    // "Jewelled hilts", says The Hobbit of the swords from the trolls' cave.
    gem: lozenge(343 - G, 12.5, 29, 15.5, 24),
  };
}

/** As `below`, for outlines given as [x, y]. */
function below2(guardAt: number, points: [number, number][]): [number, number][] {
  return points.map(([x, y]) => [x, y - guardAt]);
}

const PATTERNS: Record<SwordId, (fine: number) => Sword> = { anduril, sting, glamdring };

/** `fine`: how closely the surfaces are sampled (1 on a desktop). */
export const forge = (id: SwordId, fine: number) => PATTERNS[id](fine);

export const melt = (sword: Sword) => Object.values(sword).forEach((part: BufferGeometry) => part.dispose());
