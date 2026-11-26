import type { MouseEvent } from 'react';
import { scrollToHash } from '../../lib/scroll';
import { useLanguage } from '../../hooks/useLanguage';
import { T } from '../../i18n';
import { STAGES, STAGE_TOTAL, journeyMapHref } from '../../data/journeyStages';
import { JourneyRoute } from './JourneyRoute';

/*
 * Where the reader is on the road, always. Wide screens: a column down the
 * right edge — the counter, the route traced so far, and the ten stages on a
 * hairline that fills as the scroll goes on. Phones: a hairline under the
 * navbar and a counter in its empty middle, so nothing fixed covers the image.
 *
 * React only learns which stage is current (ten changes in the whole page);
 * the fills follow the scroll through GSAP (journeyMotion.ts).
 */

type Props = {
  active: number;
  /** The last stage has been read to its end. */
  complete: boolean;
  /** Out of sight over the opening and the coda. */
  shown: boolean;
};

export function JourneyProgress({ active, complete, shown }: Props) {
  const { t } = useLanguage();
  const current = STAGES[Math.max(active, 0)];
  const name = t(`journeyPage.stages.${current.id}.name`);
  // The light thins as the road does: dimmer under the mountains, sparer at the end.
  const mode = current.theme === 'deep' ? 'dim' : current.theme === 'fading' || current.theme === 'end' ? 'sparse' : 'full';

  const onNavigate = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    scrollToHash(e.currentTarget.hash);
  };

  return (
    <>
      <div className={`jr-hud ${shown ? 'is-shown' : ''}`} data-mode={mode}>
        <div className="jr-hud__now" aria-live="polite">
          <p className="jr-hud__count t-mono">
            <span className="sr-only">{t('journeyPage.progressStage', { current: current.index, total: STAGE_TOTAL, name })}</span>
            <span aria-hidden="true">
              <span className="jr-hud__current">{complete ? STAGE_TOTAL : current.index}</span> / {STAGE_TOTAL}
            </span>
          </p>
          <p className="jr-hud__name t-label" aria-hidden="true">
            {complete ? <T k="journeyPage.complete" /> : <T k={`journeyPage.stages.${current.id}.name` as const} />}
          </p>
        </div>

        <div className="jr-hud__map">
          <JourneyRoute variant="mini" active={active} />
          <a
            className="jr-hud__link t-label"
            href={journeyMapHref(current.mapRegion)}
            aria-label={t('journeyPage.viewOnMapLabel', { name })}
            data-cursor={t('cursor.explore')}
          >
            <T k="journeyPage.viewOnMap" /> <span aria-hidden="true">→</span>
          </a>
        </div>

        <nav className="jr-rail" aria-label={t('journeyPage.progress')}>
          <span className="jr-rail__track" aria-hidden="true">
            <span className="jr-rail__fill" data-rail-fill />
          </span>
          <ol className="jr-rail__list">
            {STAGES.map((stage, i) => (
              <li key={stage.id}>
                <a
                  className={`jr-rail__item ${i < active ? 'is-passed' : ''} ${i === active ? 'is-active' : ''}`}
                  href={`#${stage.id}`}
                  onClick={onNavigate}
                  aria-current={i === active ? 'step' : undefined}
                  aria-label={t('journeyPage.goTo', { name: t(`journeyPage.stages.${stage.id}.name`) })}
                >
                  <span className="jr-rail__num t-mono">{stage.index}</span>
                  <span className="jr-rail__tick" aria-hidden="true" />
                  <span className="jr-rail__name t-label">
                    <T k={`journeyPage.stages.${stage.id}.name` as const} />
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>

      {/* Phones */}
      <div className={`jr-bar ${shown ? 'is-shown' : ''}`} aria-hidden="true">
        <span className="jr-bar__fill" data-bar-fill />
      </div>
      <p className={`jr-counter t-mono ${shown ? 'is-shown' : ''}`} aria-hidden="true">
        {complete ? STAGE_TOTAL : current.index} <span className="jr-counter__total">/ {STAGE_TOTAL}</span>
      </p>
    </>
  );
}
