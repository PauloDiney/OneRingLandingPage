import { useLayoutEffect, useRef, type MouseEvent } from 'react';
import { gsap, EASE_OUT } from '../../lib/gsap';
import { MQ } from '../../lib/media';
import { scrollToHash } from '../../lib/scroll';
import { useLanguage } from '../../hooks/useLanguage';
import { T } from '../../i18n';
import { CHAPTERS, CHAPTER_TOTAL } from '../../data/regionsPage';

/*
 * The opening, read as an atlas rather than a film title. Where the home page
 * puts one name over a moving image, this page lays its six lands side by side
 * as a strip, west to east, the way the book travels: pale at the Shire, dark
 * at Mordor. A scale bar beneath it marks the distance. Each slice is a way
 * into its chapter.
 */
export function RegionsHero() {
  const ref = useRef<HTMLElement>(null);
  const { t } = useLanguage();

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add(MQ.motion, () => {
        gsap
          .timeline({ delay: 0.3, defaults: { ease: EASE_OUT } })
          .from('.rg-intro__head > *', { clipPath: 'inset(0 100% 0 0)', x: -12, duration: 1.3, stagger: 0.1, clearProps: 'clipPath' }, 0)
          .from('.rg-intro__line', { yPercent: 110, duration: 1.7, stagger: 0.1 }, 0.1)
          // The lands are laid down one after the other, from the west.
          .from('.rg-slice', { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut', stagger: 0.09, clearProps: 'clipPath' }, 0.35)
          .from('.rg-slice__img', { scale: 1.3, duration: 2.4, stagger: 0.09 }, 0.35)
          .from('.rg-slice__num, .rg-slice__name', { opacity: 0, y: 10, duration: 1.1, stagger: 0.05 }, 1.1)
          .from('.rg-scale__bar', { scaleX: 0, transformOrigin: 'left center', duration: 1.8, ease: 'expo.inOut' }, 0.8)
          .from('.rg-scale__end', { opacity: 0, duration: 1 }, 1.4)
          .from('.rg-intro__lead, .rg-intro__cue', { y: 16, opacity: 0, duration: 1.3, stagger: 0.1 }, 1.3);

        // Leaving: the strip breaks into its lands, the east falling behind
        // first, while the words dim as the Shire opens beneath them.
        gsap.to('.rg-slice', {
          y: (i: number) => -(i + 1) * 18,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: 0.4 },
        });
        gsap.to('.rg-intro__inner', {
          opacity: 0.12,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true },
        });
      });

      mm.add(MQ.reduced, () => {
        gsap.from('.rg-intro__inner', { opacity: 0, duration: 0.6, ease: 'power1.out' });
      });
    }, el);

    return () => ctx.revert();
  }, []);

  const onNavigate = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    scrollToHash(e.currentTarget.hash);
  };

  return (
    <section ref={ref} id="regions-intro" className="rg-intro" data-tone="dark" aria-labelledby="regions-title">
      <div className="rg-intro__inner">
        <div className="rg-intro__head">
          <p className="rg-intro__kicker t-label">
            <T k="regionsPage.kicker" />
          </p>
          <p className="rg-intro__count t-mono">
            {CHAPTER_TOTAL} <span aria-hidden="true">·</span> <T k="regionsPage.count" />
          </p>
        </div>

        <h1 id="regions-title" className="rg-intro__title">
          <span className="mask">
            <span className="rg-intro__line t-display">
              <T k="regionsPage.titleA" />
            </span>
          </span>{' '}
          <span className="mask">
            <span className="rg-intro__line rg-intro__line--em t-italic">
              <T k="regionsPage.titleB" />
            </span>
          </span>
        </h1>

        <nav className="rg-intro__strip" aria-label={t('regionsPage.stripLabel')}>
          {CHAPTERS.map(({ id, index, image, focus }) => (
            <a
              key={id}
              className={`rg-slice rg-slice--${id}`}
              href={`#${id}`}
              onClick={onNavigate}
              data-cursor={t('cursor.explore')}
            >
              <img
                className="rg-slice__img"
                src={image.small}
                width={960}
                height={640}
                alt=""
                decoding="async"
                style={{ objectPosition: focus.mobile }}
              />
              <span className="rg-slice__num t-mono" aria-hidden="true">
                {index}
              </span>
              <span className="rg-slice__name t-label">
                <T k={`regionsPage.regions.${id}.short` as const} />
              </span>
            </a>
          ))}
        </nav>

        <div className="rg-scale" aria-hidden="true">
          <span className="rg-scale__end t-label">
            <T k="regionsPage.west" />
          </span>
          <span className="rg-scale__bar">
            {CHAPTERS.map(({ id }) => (
              <span key={id} className="rg-scale__tick" />
            ))}
          </span>
          <span className="rg-scale__end t-label">
            <T k="regionsPage.east" />
          </span>
        </div>

        <p className="rg-intro__lead">
          <T k="regionsPage.lead" />
        </p>

        <p className="rg-intro__cue t-label" aria-hidden="true">
          <span className="rg-intro__cue-line" />
          <T k="regionsPage.cue" />
        </p>
      </div>
    </section>
  );
}
