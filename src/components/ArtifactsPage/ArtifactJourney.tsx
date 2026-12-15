import { useLanguage } from '../../hooks/useLanguage';
import { T, Text } from '../../i18n';
import { MAP_LINK } from '../../data/sections';
import { MAP_PLACES } from '../../data/mapPlaces';
import { STONE_ROAD } from '../../data/lore/artifacts';
import type { ArtifactsText } from '../../content/artifacts';

/*
 * The object's road, drawn from the atlas's own coordinates: a flat trace,
 * not a second map. The first two stops are across the sea, off the atlas:
 * hollow marks, and a dotted line until the land.
 */

/** Atlas units to SVG units, as in the Journey's route. */
const K = 100;
const BOX = { x: -390, y: -90, w: 620, h: 340 };
type Point = readonly [number, number];
const at = ([x, z]: Point): Point => [x * K, z * K];
const points = STONE_ROAD.map((stop) => at(stop.at));

/** A bow between two stops: things carried rarely go straight. */
function bow([x0, y0]: Point, [x1, y1]: Point, bend: number) {
  const mx = (x0 + x1) / 2 - (y1 - y0) * bend;
  const my = (y0 + y1) / 2 + (x1 - x0) * bend;
  return `M${x0} ${y0}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x1} ${y1}`;
}

const BENDS = [0.16, 0.14, -0.25, 0.2];
const LEGS = points.slice(1).map((p, i) => ({ d: bow(points[i], p, BENDS[i]), sea: i < 2 }));
/** The atlas's other places, unnamed: just enough land to read the line against. */
const LAND = MAP_PLACES.map((p) => at(p.position)).filter(([x, y]) => x > BOX.x && x < BOX.x + BOX.w && y > BOX.y && y < BOX.y + BOX.h);

export function ArtifactJourney({ text }: { text: ArtifactsText }) {
  const { t } = useLanguage();
  return (
    <section id="journey" className="ar-road" data-tone="dark" aria-labelledby="road-title">
      <header className="ar-road__head" data-rise>
        <p className="t-mono">
          <T k="artifactsPage.road.label" />
        </p>
        <h2 id="road-title" className="t-serif">
          <T k="artifactsPage.road.title" />
        </h2>
      </header>

      <div className="ar-road__map">
        <svg viewBox={`${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}`} fill="none" role="img" aria-label={t('artifactsPage.road.drawing')}>
          {LAND.map(([x, y], i) => (
            <circle key={i} className="ar-road__land" cx={x} cy={y} r="1.2" />
          ))}
          {LEGS.map(({ d, sea }, i) =>
            sea ? (
              <path key={i} className="ar-road__sea" d={d} data-sea />
            ) : (
              <path key={i} className="ar-road__way" d={d} pathLength={1000} data-leg />
            ),
          )}
          {points.map(([x, y], i) => (
            <g key={i} data-stop>
              <circle className={'offMap' in STONE_ROAD[i] ? 'ar-road__far' : 'ar-road__stop'} cx={x} cy={y} r="3.4" />
              {/* Orthanc and Helm's Deep are neighbours: one number above, the other below. */}
              <text className="ar-road__num script-exempt" x={x} y={i === 3 ? y + 17 : y - 9} textAnchor="middle">
                {i + 1}
              </text>
            </g>
          ))}
        </svg>
      </div>

      <ol className="ar-road__stops">
        {STONE_ROAD.map((stop, i) => {
          const { name, when, text: what } = text.road[stop.id];
          return (
            <li key={stop.id} data-rise>
              <span className="ar-road__index t-mono">{i + 1}</span>
              <h3 className="t-serif">
                <Text>{name}</Text>
              </h3>
              <p className="t-mono">
                <Text>{when}</Text>
              </p>
              <p>
                <Text>{what}</Text>
              </p>
              {'region' in stop ? (
                <a
                  className="ar-link"
                  href={`${MAP_LINK.href}?region=${stop.region}`}
                  aria-label={t('artifactsPage.road.viewOnMapLabel', { name })}
                >
                  <T k="artifactsPage.road.viewOnMap" /> <span aria-hidden="true">→</span>
                </a>
              ) : (
                <span className="ar-road__beyond">
                  <T k="artifactsPage.road.beyond" />
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
