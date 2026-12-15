import { useLayoutEffect, useRef } from 'react';
import { gsap, EASE_OUT } from '../../lib/gsap';
import { MQ } from '../../lib/media';
import { T } from '../../i18n';

/**
 * The door: almost nothing to see. Behind the title a narrow strip of light
 * crosses objects one at a time, and none of them is ever shown whole.
 */
export function ArtifactsHero() {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const ctx = gsap.context(() => {
      gsap.matchMedia().add(MQ.motion, () => {
        gsap
          .timeline({ defaults: { ease: EASE_OUT } })
          .from('.ar-hero__word', { opacity: 0, duration: 2.8, ease: 'power2.out' }, 0.5)
          .from('.ar-hero__kicker, .ar-hero__lead, .ar-hero__hint', { opacity: 0, duration: 2, stagger: 0.25 }, 1.4);

        // The title steps back as the light comes in.
        gsap.to('.ar-hero__title', {
          scale: 0.82,
          yPercent: -18,
          opacity: 0,
          ease: 'none',
          scrollTrigger: { trigger: root, start: 'top top', end: 'bottom 70%', scrub: true },
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} id="artifacts-top" className="ar-hero" data-stage="dark" data-tone="dark" aria-labelledby="artifacts-title">
      <div className="ar-hero__frame">
        <p className="ar-hero__kicker t-label">
          <span>
            <T k="brand.name" />
          </span>
          <span aria-hidden="true">/</span>
          <span>
            <T k="artifactsPage.kicker" />
          </span>
        </p>
        <h1 id="artifacts-title" className="ar-hero__title t-display">
          <span className="ar-hero__word">
            <T k="artifactsPage.title" />
          </span>
        </h1>
        <div className="ar-hero__foot">
          <p className="ar-hero__lead t-lead">
            <T k="artifactsPage.lead" />
          </p>
          <p className="ar-hero__hint t-mono">
            <T k="artifactsPage.hint" />
          </p>
        </div>
      </div>
    </section>
  );
}
