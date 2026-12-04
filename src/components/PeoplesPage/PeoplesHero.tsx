import { useLayoutEffect, useRef } from 'react';
import { gsap, EASE_OUT } from '../../lib/gsap';
import { MQ } from '../../lib/media';
import { useLanguage } from '../../hooks/useLanguage';
import { T } from '../../i18n';
import { PEOPLES, peoplesImage } from '../../data/lore/peoples';

const hero = peoplesImage('hero');

/**
 * The door: four hands of four peoples on one map, as at a council. Until
 * the picture comes, the peoples' colours stand in for it, side by side.
 */
export function PeoplesHero() {
  const { t } = useLanguage();
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const ctx = gsap.context(() => {
      gsap.matchMedia().add(MQ.motion, () => {
        gsap
          .timeline({ defaults: { ease: EASE_OUT } })
          .from('.pv-hero__media', { clipPath: 'inset(50% 0% 50% 0%)', duration: 2.4, ease: 'expo.inOut' }, 0)
          .from('.pv-hero__media img, .pv-hero__tones', { scale: 1.18, duration: 3.2, ease: 'power2.out' }, 0)
          .from('.pv-hero__kicker', { opacity: 0, y: 8, duration: 1.2 }, 1)
          .from('.pv-hero__line', { yPercent: 110, duration: 1.8, stagger: 0.12 }, 1.1)
          .from('.pv-hero__lead, .pv-hero__meta', { opacity: 0, y: 12, duration: 1.2, stagger: 0.1 }, 1.6);

        gsap.to('.pv-hero__media', {
          yPercent: 10,
          ease: 'none',
          scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true },
        });
        gsap.to('.pv-hero__inner', {
          yPercent: -30,
          opacity: 0,
          ease: 'none',
          scrollTrigger: { trigger: root, start: 'top top', end: 'bottom 25%', scrub: true },
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} id="peoples-top" className="pv-hero" data-tone="dark" aria-labelledby="peoples-title">
      <div className="pv-hero__media" aria-hidden="true">
        {hero ? (
          <picture>
            <source media="(max-width: 899px)" srcSet={hero.small} />
            <img className="pv-hero__img" src={hero.src} alt="" decoding="async" fetchPriority="high" />
          </picture>
        ) : (
          <div className="pv-hero__tones">
            {PEOPLES.map((p) => (
              <span key={p.id} style={{ background: p.tone }} />
            ))}
          </div>
        )}
      </div>

      <div className="pv-hero__inner">
        <p className="pv-hero__kicker t-label">
          <span>
            <T k="brand.name" />
          </span>
          <span aria-hidden="true">/</span>
          <span>
            <T k="peoplesPage.kicker" />
          </span>
        </p>

        <h1 id="peoples-title" className="pv-hero__title">
          <span className="mask">
            <span className="pv-hero__line t-serif">
              <T k="peoplesPage.titleA" />
            </span>
          </span>
          <span className="mask">
            <em className="pv-hero__line t-italic">
              <T k="peoplesPage.titleB" />
            </em>
          </span>
        </h1>

        <p className="pv-hero__lead t-lead">
          <T k="peoplesPage.lead" />
        </p>

        <p className="pv-hero__meta t-mono">
          <span>{t('peoplesPage.count', { count: String(PEOPLES.length) })}</span>
          <span aria-hidden="true">·</span>
          <span>
            <T k="peoplesPage.hint" />
          </span>
        </p>
      </div>
    </section>
  );
}
