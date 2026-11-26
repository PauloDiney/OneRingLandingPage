import { useLayoutEffect, useRef } from 'react';
import { gsap, EASE_OUT, PLAY_ONCE } from '../../lib/gsap';
import { MQ } from '../../lib/media';
import { useLanguage } from '../../hooks/useLanguage';
import { T } from '../../i18n';
import { JOURNEY_EXITS } from '../../data/journeyStages';
import { JourneyRoute, ROUTE_LENGTH } from './JourneyRoute';

/** After the mountain: black, quiet, the whole road at last, and the ways on. */
export function JourneyEnd() {
  const ref = useRef<HTMLElement>(null);
  const { t } = useLanguage();

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      gsap.matchMedia().add(MQ.motion, () => {
        gsap
          .timeline({ scrollTrigger: { trigger: el, start: 'top 65%', toggleActions: PLAY_ONCE }, defaults: { ease: EASE_OUT } })
          .from('.jr-end__kicker', { opacity: 0, y: 10, duration: 1.6 })
          .from('.jr-end__line', { yPercent: 110, duration: 2, stagger: 0.12 }, 0.2)
          .fromTo('[data-route-line="full"]', { strokeDashoffset: ROUTE_LENGTH }, { strokeDashoffset: 0, duration: 3.2, ease: 'power2.inOut' }, 0.4)
          .from('.jr-route--full .jr-route__stop, .jr-route--full .jr-route__name', { opacity: 0, duration: 1, stagger: 0.18 }, 0.6)
          .from('.jr-end__action', { opacity: 0, y: 12, duration: 1.4, stagger: 0.12 }, 1.4);
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} id="journey-end" className="jr-end" data-tone="dark" aria-labelledby="journey-end-title">
      <div className="jr-end__inner">
        <p className="jr-end__kicker t-label">
          <T k="journeyPage.end.kicker" />
        </p>
        <h2 id="journey-end-title" className="jr-end__title t-serif">
          <span className="mask">
            <span className="jr-end__line">
              <T k="journeyPage.end.line" />
            </span>
          </span>
        </h2>

        <figure className="jr-end__route">
          <JourneyRoute variant="full" />
          <figcaption className="sr-only">
            <T k="journeyPage.route" />
          </figcaption>
        </figure>

        <div className="jr-end__actions">
          <a className="jr-end__action t-label" href={JOURNEY_EXITS.map} data-cursor={t('cursor.explore')}>
            <span>
              <T k="journeyPage.end.map" />
            </span>
            <span className="jr-end__arrow" aria-hidden="true">
              →
            </span>
          </a>
          <a className="jr-end__action jr-end__action--quiet t-label" href={JOURNEY_EXITS.regions} data-cursor={t('cursor.explore')}>
            <span>
              <T k="journeyPage.end.regions" />
            </span>
            <span className="jr-end__arrow" aria-hidden="true">
              →
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
