import { useLayoutEffect, useRef } from 'react';
import { gsap, EASE_OUT } from '../../lib/gsap';
import { MQ } from '../../lib/media';
import { T } from '../../i18n';

/*
 * Before the road: almost nothing. A centred title on near-black and a single
 * hairline running down from it to the bottom of the screen — the road, not
 * yet travelled. Scrolling is setting out (the Shire opens behind as this
 * fades: journeyMotion.ts).
 */
export function JourneyHero() {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      gsap.matchMedia().add(MQ.motion, () => {
        gsap
          .timeline({ delay: 0.4, defaults: { ease: EASE_OUT } })
          .from('.jr-hero__kicker', { opacity: 0, y: 10, duration: 1.6 }, 0)
          .from('.jr-hero__line', { yPercent: 110, duration: 2, stagger: 0.14 }, 0.2)
          .from('.jr-hero__lead', { opacity: 0, y: 14, duration: 1.6 }, 0.9)
          .from('.jr-hero__meta > *', { opacity: 0, duration: 1.4, stagger: 0.12 }, 1.2)
          .from('.jr-hero__road', { scaleY: 0, transformOrigin: 'top center', duration: 2.4, ease: 'expo.inOut' }, 1.1)
          .from('.jr-hero__cue', { opacity: 0, duration: 1.2 }, 2.2);
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} id="journey-start" className="jr-hero" aria-labelledby="journey-title">
      <div className="jr-hero__inner">
        <p className="jr-hero__kicker t-label">
          <T k="journeyPage.kicker" />
        </p>

        <h1 id="journey-title" className="jr-hero__title">
          <span className="mask">
            <span className="jr-hero__line jr-hero__line--the t-italic">
              <T k="journeyPage.titleA" />
            </span>
          </span>{' '}
          <span className="mask">
            <span className="jr-hero__line t-display">
              <T k="journeyPage.titleB" />
            </span>
          </span>
        </h1>

        <p className="jr-hero__lead t-lead">
          <T k="journeyPage.lead" />
        </p>

        <p className="jr-hero__meta t-mono">
          <span>
            <T k="journeyPage.count" />
          </span>
          <span aria-hidden="true">—</span>
          <span>
            <T k="journeyPage.span" />
          </span>
        </p>

        <span className="jr-hero__road" aria-hidden="true" />

        <p className="jr-hero__cue t-label" aria-hidden="true">
          <T k="journeyPage.cue" />
        </p>
      </div>
    </section>
  );
}
