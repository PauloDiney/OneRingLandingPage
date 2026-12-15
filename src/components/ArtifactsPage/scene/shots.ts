import type { SwordId } from './forge';

/** A shot, the way a photographer would put it: from where, how close, looking at what, with which light. */
export type Shot = {
  /** The point the camera turns around, across and up. */
  x: number;
  y: number;
  /** Degrees around that point, and above the horizon. */
  az: number;
  el: number;
  dist: number;
  fov: number;
  /** Looks past the point: right and up, in the camera's own frame. */
  aim: [number, number];
  /** Where the point stands in the frame, as a share of its width and height (0 = the middle). */
  at: [number, number];
  /** How far the room of lights is turned, in radians: this is what moves the reflections. */
  light: number;
  /** The stone's inner fire, and the sea behind it. */
  inner: number;
  sea: number;
  exposure: number;
};

const REST: Shot = { x: 0, y: 0, az: 0, el: 0, dist: 8, fov: 30, aim: [0, 0], at: [0, 0], light: 0, inner: 0, sea: 0, exposure: 1.1 };
const shot = (of: Partial<Shot>): Shot => ({ ...REST, ...of });

/** The stone has radius 1 and stands at the origin. */
export const STONE: Shot[] = [
  // Surface: too close to know what it is.
  shot({ az: -30, el: 22, dist: 1.17, fov: 32, aim: [0.5, 0.06], light: 1.75, exposure: 1.25 }),
  // Curve: one side of the black begins to fall away.
  shot({ az: -24, el: 19, dist: 1.46, fov: 32, aim: [0.72, 0.1], light: 1.62, exposure: 1.2 }),
  // Edge: the limb, against nothing.
  shot({ az: -10, el: 15, dist: 2.35, fov: 31, aim: [0.98, 0.3], light: 0.08, exposure: 1.15 }),
  // Whole.
  shot({ el: 11, dist: 7, aim: [0, -0.12], at: [0.17, 0], light: -0.12, inner: 0.1, exposure: 1.15 }),
  // Within.
  shot({ az: 16, el: 13, dist: 4.9, aim: [0, -0.06], at: [-0.19, 0], light: -0.5, inner: 1 }),
  // Origin: the sea it came over.
  shot({ az: 4, el: 2.5, dist: 10.5, aim: [0, 0.55], at: [0.22, 0], light: -0.2, inner: 0.12, sea: 1 }),
  // Bearers: small, in the middle of everyone.
  shot({ az: -8, el: 14, dist: 10.5, aim: [0, -0.1], at: [0, 0.03], light: -0.35, inner: 0.65, exposure: 1 }),
];

/** The Ring's set: the sun goes down behind it as the page scrolls. */
export const RING = shot({ y: 0.5, az: 14, el: 17, dist: 8.2, fov: 26, aim: [0, -0.1], at: [0.2, 0.17], light: -0.3 });
export const DARK = shot({ fov: 28, exposure: 1.35 });
export const INSPECT = shot({ el: 12, dist: 5.6, aim: [0, -0.12], light: -0.15, inner: 0.85, exposure: 1.15 });

/**
 * The swords, each from its steel outwards. Guard at the origin: Andúril and
 * Glamdring hang point down, Sting lies with its point to the right. The last
 * shot is the one the words arrive to.
 */
export const SWORDS: Record<SwordId, Shot[]> = {
  anduril: [
    // One star, and the marks of the stone that ground it.
    shot({ y: -0.87, az: -38, el: 12, dist: 0.43, light: 0.12, exposure: 0.75 }),
    // Up the stars, to the Sun.
    shot({ y: -0.36, az: -20, el: 4, dist: 1.15, light: 0.05, exposure: 0.9 }),
    // The guard.
    shot({ y: -0.02, az: 24, el: 9, dist: 2.5, light: -0.3 }),
    // The whole sword.
    shot({ y: -1.75, az: -30, el: 2, dist: 14.4, at: [-0.23, -0.045], light: 0.35, exposure: 1.35 }),
    shot({ y: -1.75, az: 14, el: 2, dist: 14.4, at: [-0.23, -0.045], light: 0.05, exposure: 1.35 }),
  ],
  sting: [
    shot({ x: -1.3, az: -24, el: 18, dist: 2.9, light: 0.3 }),
    shot({ x: 0.75, az: 18, el: 12, dist: 2.3, light: -0.2 }),
    shot({ x: 1.45, az: -16, el: 16, dist: 9.8, at: [0, 0.2], light: 0.35 }),
    shot({ x: 1.45, az: 8, el: 13, dist: 9.6, at: [0, 0.2], light: 0.25 }),
  ],
  glamdring: [
    shot({ y: -0.08, az: 26, el: 8, dist: 2.7, at: [0.16, 0], light: -0.3 }),
    shot({ y: -1.15, az: -18, el: 4, dist: 2.6, at: [0.2, 0], light: 0.2 }),
    shot({ y: -2.5, az: 12, el: 2, dist: 2.2, at: [0.2, 0], light: 0 }),
    shot({ y: -1.95, az: -18, el: 2, dist: 14.6, at: [0.2, -0.045], light: 0.3, exposure: 1.3 }),
    shot({ y: -1.95, az: 14, el: 2, dist: 14.6, at: [0.2, -0.045], light: 0.1, exposure: 1.3 }),
  ],
};

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const KEYS = ['x', 'y', 'az', 'el', 'dist', 'fov', 'light', 'inner', 'sea', 'exposure'] as const;

export function blend(out: Shot, a: Shot, b: Shot, t: number) {
  // Distance by ratio: backing away from the steel at an even pace, not in one leap.
  const dist = a.dist > 0 && b.dist > 0 ? a.dist * Math.pow(b.dist / a.dist, t) : b.dist;
  // And the point looked at moves with it, so the camera never drifts off the object.
  const along = Math.abs(b.dist - a.dist) > 1 ? mix(t, (dist - a.dist) / (b.dist - a.dist), 0.5) : t;
  for (const key of KEYS) out[key] = mix(a[key], b[key], key === 'x' || key === 'y' ? along : t);
  out.aim = [mix(a.aim[0], b.aim[0], t), mix(a.aim[1], b.aim[1], t)];
  out.at = [mix(a.at[0], b.at[0], along), mix(a.at[1], b.at[1], along)];
  out.dist = dist;
  return out;
}

/** One of a list, by a number between two of them. */
export function pick(out: Shot, list: Shot[], at: number) {
  const i = Math.min(list.length - 2, Math.max(0, Math.floor(at)));
  return blend(out, list[i], list[i + 1], Math.min(1, Math.max(0, at - i)));
}

export const fresh = (of: Shot): Shot => ({ ...of, aim: [...of.aim], at: [...of.at] });

/** How far apart two shots are: below this the camera has arrived. */
export const distance = (a: Shot, b: Shot) =>
  KEYS.reduce((sum, key) => sum + Math.abs(a[key] - b[key]), 0) +
  Math.abs(a.aim[0] - b.aim[0]) +
  Math.abs(a.aim[1] - b.aim[1]) +
  Math.abs(a.at[0] - b.at[0]) +
  Math.abs(a.at[1] - b.at[1]);
