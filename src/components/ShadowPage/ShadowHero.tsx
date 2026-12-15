import { useLayoutEffect, useRef } from 'react';
import { gsap, EASE_OUT } from '../../lib/gsap';
import { MQ } from '../../lib/media';
import { T } from '../../i18n';

/**
 * The door: black, then a pale light grows behind the title, and the title
 * is what stands in its way. The light itself is on the stage.
 */
export function ShadowHero() {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const ctx = gsap.context(() => {
      gsap.matchMedia().add(MQ.motion, () => {
        gsap
          .timeline({ defaults: { ease: EASE_OUT } })
          .from('.sb-hero__kicker', { opacity: 0, duration: 2 }, 0.5)
          .from('.sb-hero__lead', { opacity: 0, y: 12, duration: 2.2 }, 2.6)
          .from('.sb-hero__hint', { opacity: 0, duration: 2 }, 3.2);

        gsap.to('.sb-hero__title', {
          yPercent: -12,
          opacity: 0,
          ease: 'none',
          scrollTrigger: { trigger: root, start: 'top top', end: 'bottom 45%', scrub: true },
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} id="shadow-top" className="sb-hero" data-tone="dark" aria-labelledby="shadow-title">
      <p className="sb-hero__kicker t-label">
        <span>
          <T k="brand.name" />
        </span>
        <span aria-hidden="true">/</span>
        <span>
          <T k="shadowPage.kicker" />
        </span>
      </p>

      <h1 id="shadow-title" className="sb-hero__title t-display">
        <span className="sb-hero__line">
          <T k="shadowPage.titleA" />
        </span>{' '}
        <span className="sb-hero__line">
          <T k="shadowPage.titleB" />
        </span>
      </h1>

      <div className="sb-hero__foot">
        <p className="sb-hero__lead t-lead">
          <T k="shadowPage.lead" />
        </p>
        <p className="sb-hero__hint t-mono">
          <T k="shadowPage.hint" />
        </p>
      </div>
    </section>
  );
}
