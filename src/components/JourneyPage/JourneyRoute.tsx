import type { CSSProperties } from 'react';
import { T } from '../../i18n';
import { STAGES } from '../../data/journeyStages';

/*
 * The road, drawn from the atlas's own coordinates (data/journeyStages.ts reads
 * them from data/mapPlaces.ts and data/mapRegions.ts): a light 2D trace in
 * place of a second 3D map, which would cost the page far more than it adds.
 *
 * The path is one smooth curve through the ten stops. `pathLength` lets the
 * stroke be drawn as a share of ROUTE_LENGTH (stroke-dashoffset ROUTE_LENGTH
 * → 0) — a thousand, not one, because GSAP rounds pixel values to whole
 * numbers as it animates them. STOP_AT gives
 * the fraction at which the line reaches each stop, so the drawing can arrive
 * exactly on a stage while the scroll moves (journeyMotion.ts).
 */

/** The path's normalised length (see above). */
export const ROUTE_LENGTH = 1000;

/** Atlas units → SVG units: ×100, so strokes and radii read in near-pixels. */
const K = 100;
const PAD = 34;

const points = STAGES.map(({ route: [x, z] }) => [x * K, z * K] as const);
const xs = points.map((p) => p[0]);
const ys = points.map((p) => p[1]);
const minX = Math.min(...xs) - PAD;
const minY = Math.min(...ys) - PAD;
const W = Math.max(...xs) + PAD - minX;
const H = Math.max(...ys) + PAD - minY;

type P = readonly [number, number];

/** Catmull-Rom through the stops, as cubic Béziers: [start, control 1, control 2, end] per segment. */
const segments: [P, P, P, P][] = points.slice(0, -1).map((p1, i) => {
  const p0 = points[i - 1] ?? p1;
  const p2 = points[i + 1];
  const p3 = points[i + 2] ?? p2;
  const c1: P = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
  const c2: P = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
  return [p1, c1, c2, p2];
});

const f = (n: number) => n.toFixed(1);
const D = `M${f(points[0][0])} ${f(points[0][1])}` + segments.map(([, c1, c2, p]) => ` C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p[0])} ${f(p[1])}`).join('');

/** A Bézier segment's length, by sampling: plenty for a line a few hundred pixels long. */
function segmentLength([a, b, c, d]: [P, P, P, P]) {
  let length = 0;
  let prev = a;
  for (let s = 1; s <= 40; s++) {
    const t = s / 40;
    const u = 1 - t;
    const pt: P = [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1],
    ];
    length += Math.hypot(pt[0] - prev[0], pt[1] - prev[1]);
    prev = pt;
  }
  return length;
}

const lengths = segments.map(segmentLength);
const total = lengths.reduce((a, b) => a + b, 0);

/** The fraction of the whole road drawn when the line reaches stop `i`. */
export const STOP_AT = points.map((_, i) => lengths.slice(0, i).reduce((a, b) => a + b, 0) / total);

type Props = {
  /** `mini`: the progress panel's trace, drawn by scroll. `full`: the coda's, every name set beside its stop. */
  variant: 'mini' | 'full';
  /** The stage reached (mini). Stops before it read as passed, after it as still ahead. */
  active?: number;
};

export function JourneyRoute({ variant, active = STAGES.length - 1 }: Props) {
  return (
    <div className={`jr-route jr-route--${variant}`} style={{ aspectRatio: `${W} / ${H}` } as CSSProperties}>
      <svg className="jr-route__svg" viewBox={`${f(minX)} ${f(minY)} ${f(W)} ${f(H)}`} aria-hidden="true" focusable="false">
        <path className="jr-route__ghost" d={D} />
        <path className="jr-route__line" d={D} pathLength={ROUTE_LENGTH} data-route-line={variant} />
        {points.map(([x, y], i) => (
          <circle
            key={STAGES[i].id}
            className={`jr-route__stop ${i < active ? 'is-passed' : ''} ${i === active ? 'is-current' : ''}`}
            cx={f(x)}
            cy={f(y)}
          />
        ))}
      </svg>

      {variant === 'full' && (
        <ol className="jr-route__names">
          {points.map(([x, y], i) => (
            <li
              key={STAGES[i].id}
              className={`jr-route__name t-label jr-route__name--${STAGES[i].id}`}
              style={{ left: `${((x - minX) / W) * 100}%`, top: `${((y - minY) / H) * 100}%` }}
            >
              <span className="t-mono">{STAGES[i].index}</span> <T k={`journeyPage.stages.${STAGES[i].id}.name` as const} />
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
