import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { gsap, ScrollTrigger, EASE_OUT, PLAY_ONCE } from '../lib/gsap';
import { MQ, prefersReducedMotion } from '../lib/media';
import { T } from '../i18n';
import { PEOPLES, type PeopleId } from '../data/lore/peoples';
import { usePeoplesText } from '../content/peoples';
import { useCharactersText } from '../content/characters';
import { useChronicleText } from '../content/chronicle';
import { Navbar } from '../components/Navbar/Navbar';
import { Cursor } from '../components/Cursor/Cursor';
import { PeoplesHero } from '../components/PeoplesPage/PeoplesHero';
import { PeoplesOrigins } from '../components/PeoplesPage/PeoplesOrigins';
import { PeopleChapter } from '../components/PeoplesPage/PeopleChapter';
import { PeoplesLifespans } from '../components/PeoplesPage/PeoplesLifespans';
import { PeoplesClosing } from '../components/PeoplesPage/PeoplesClosing';
import '../components/PeoplesPage/PeoplesPage.css';

/**
 * Povos: the free peoples, known by their hands. Who made each one, a band
 * of hands at work for every people, how far each elven kindred went on the
 * road west, and how long a life lasts among them.
 */
export function PeoplesPage() {
  const ref = useRef<HTMLElement>(null);
  const text = usePeoplesText();
  const names = useCharactersText();
  const annals = useChronicleText();

  const go = useCallback((id: PeopleId) => {
    const target = document.getElementById(id);
    if (!target) return;
    const y = target.getBoundingClientRect().top + window.scrollY;
    gsap.to(window, {
      scrollTo: { y, autoKill: true },
      duration: prefersReducedMotion() ? 0 : 1.4,
      ease: 'power3.inOut',
      overwrite: 'auto',
    });
  }, []);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      gsap.matchMedia().add(MQ.motion, () => {
        // Who made them: the makers, then the stems grow down to their peoples.
        gsap
          .timeline({ scrollTrigger: { trigger: '.pv-makers', start: 'top 75%', toggleActions: PLAY_ONCE }, defaults: { ease: EASE_OUT } })
          .from('.pv-maker__name, .pv-maker__role', { opacity: 0, y: 14, duration: 1.2, stagger: 0.06 }, 0)
          .from('.pv-maker__stem', { scaleY: 0, transformOrigin: '50% 0%', duration: 1.2, stagger: 0.1, ease: 'expo.inOut' }, 0.3)
          .from('.pv-maker__people', { opacity: 0, y: 20, duration: 1.2, stagger: 0.08 }, 0.8)
          .from('.pv-maker__line', { opacity: 0, duration: 1.2, stagger: 0.08 }, 1.1);
        gsap.from('.pv-origins__head > *, .pv-ainur', {
          opacity: 0,
          y: 16,
          duration: 1.2,
          stagger: 0.08,
          ease: EASE_OUT,
          scrollTrigger: { trigger: '.pv-origins', start: 'top 70%', toggleActions: PLAY_ONCE },
        });

        // Each people: its band of hands opens like a hand, the name rises over it.
        root.querySelectorAll<HTMLElement>('.pv-people').forEach((section) => {
          const band = section.querySelector<HTMLElement>('.pv-band')!;
          gsap.fromTo(
            band,
            { clipPath: 'inset(46% 0% 46% 0%)' },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              ease: 'none',
              scrollTrigger: { trigger: band, start: 'top 95%', end: 'top 35%', scrub: 0.6 },
            },
          );
          gsap.fromTo(
            band.querySelector('.pv-band__img, .pv-band__weave'),
            { scale: 1.2, yPercent: -6 },
            { scale: 1, yPercent: 6, ease: 'none', scrollTrigger: { trigger: band, start: 'top bottom', end: 'bottom top', scrub: true } },
          );
          gsap
            .timeline({
              scrollTrigger: { trigger: section.querySelector('.pv-people__head'), start: 'top 85%', toggleActions: PLAY_ONCE },
              defaults: { ease: EASE_OUT },
            })
            .from(section.querySelector('.pv-people__line'), { yPercent: 110, duration: 1.6 }, 0)
            .from(section.querySelectorAll('.pv-people__kicker, .pv-people__original'), { opacity: 0, duration: 1.2 }, 0.3);
          gsap.from(section.querySelectorAll('.pv-facts__row, .pv-people__intro, .pv-group'), {
            opacity: 0,
            y: 20,
            duration: 1.2,
            stagger: 0.06,
            ease: EASE_OUT,
            scrollTrigger: { trigger: section.querySelector('.pv-people__body'), start: 'top 80%', toggleActions: PLAY_ONCE },
          });
        });

        // The road west: the seven lines run down together and stop where their kindreds stopped.
        const chart = root.querySelector<HTMLElement>('.pv-road__chart');
        if (chart) {
          gsap
            .timeline({ scrollTrigger: { trigger: chart, start: 'top 75%', end: 'bottom 55%', scrub: 0.8 } })
            .from('.pv-road__line', { scaleY: 0, transformOrigin: '50% 0%', ease: 'none', duration: 1 }, 0)
            .from('.pv-road__dot', { scale: 0, ease: 'back.out(3)', duration: 0.2, stagger: 0.02 }, 0.8)
            .from('.pv-road__return', { scaleY: 0, transformOrigin: '50% 100%', ease: 'none', duration: 0.3 }, 1);
        }

        // How long a life lasts: the bars run out to their years.
        gsap.from('.pv-life__bar', {
          scaleX: 0,
          transformOrigin: '0% 50%',
          duration: 1.8,
          stagger: 0.1,
          ease: 'expo.out',
          scrollTrigger: { trigger: '.pv-life__chart', start: 'top 75%', toggleActions: PLAY_ONCE },
        });

        gsap
          .timeline({
            scrollTrigger: { trigger: '.pv-end__title', start: 'top 80%', toggleActions: PLAY_ONCE },
            defaults: { ease: EASE_OUT },
          })
          .from('.pv-end__kicker', { opacity: 0, duration: 1.2 }, 0)
          .from('.pv-end__line', { yPercent: 110, duration: 1.8 }, 0.1)
          .from('.pv-end__sub, .pv-end__doors > li, .pv-end__legal', { opacity: 0, y: 14, duration: 1.2, stagger: 0.08 }, 0.5);
      });
    }, root);

    return () => ctx.revert();
  }, []);

  // Fonts change line lengths, so heights: measure again once they are in.
  // Arriving with a people in the URL (/povos/#dwarves), re-seat it.
  useEffect(() => {
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (cancelled) return;
      ScrollTrigger.refresh();
      const target = window.location.hash && document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
      if (target) {
        window.scrollTo(0, target.getBoundingClientRect().top + window.scrollY);
        ScrollTrigger.update();
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <a className="skip-link script-exempt" href="#quem-os-fez">
        <T k="peoplesPage.skip" />
      </a>

      <Navbar page="peoples" />

      <main ref={ref} className="pv">
        <PeoplesHero />
        <PeoplesOrigins text={text} onGo={go} />
        {PEOPLES.map((p) => (
          <PeopleChapter key={p.id} people={p} text={text} names={names} annals={annals} />
        ))}
        <PeoplesLifespans text={text} />
        <PeoplesClosing text={text} />
      </main>

      <Cursor />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
