import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, EASE_OUT, PLAY_ONCE } from '../lib/gsap';
import { MQ } from '../lib/media';
import { T } from '../i18n';
import { SHADOW_CHAPTERS } from '../data/lore/shadow';
import { useShadowText } from '../content/shadow';
import { useCharactersText } from '../content/characters';
import { useChronicleText } from '../content/chronicle';
import { Navbar } from '../components/Navbar/Navbar';
import { Cursor } from '../components/Cursor/Cursor';
import { ShadowStage } from '../components/ShadowPage/ShadowStage';
import { ShadowHero } from '../components/ShadowPage/ShadowHero';
import { ShadowChapter } from '../components/ShadowPage/ShadowChapter';
import { ShadowIndex } from '../components/ShadowPage/ShadowIndex';
import { ShadowClosing } from '../components/ShadowPage/ShadowClosing';
import '../components/ShadowPage/ShadowPage.css';

/** How long the interface stays after someone moves, touches or types in Mordor. */
const AWAKE_MS = 2600;

/**
 * A Sombra: one thread through the ages, how the Shadow spread. The further
 * the reader goes, the more of the page it takes; in Mordor even the
 * interface goes dark; and when the Ring is destroyed, the light comes back.
 */
export function ShadowPage() {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(-1);
  const text = useShadowText();
  const names = useCharactersText();
  const annals = useChronicleText();
  const hushed = SHADOW_CHAPTERS[active]?.id === 'mordor';

  // In Mordor the interface goes dark, and comes back at the first sign of someone there.
  useEffect(() => {
    if (!hushed) return;
    const root = document.documentElement;
    let timer = 0;
    let last = '';
    const wake = () => {
      root.classList.remove('sb-hushed');
      window.clearTimeout(timer);
      timer = window.setTimeout(() => root.classList.add('sb-hushed'), AWAKE_MS);
    };
    // Scrolling under a resting cursor can fire pointermove too: only a real move counts.
    const onMove = (e: PointerEvent) => {
      const at = `${e.screenX},${e.screenY}`;
      if (last && at !== last) wake();
      last = at;
    };
    root.classList.add('sb-hushed');
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', wake, { passive: true });
    window.addEventListener('keydown', wake);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', wake);
      window.removeEventListener('keydown', wake);
      window.clearTimeout(timer);
      root.classList.remove('sb-hushed');
    };
  }, [hushed]);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      gsap.matchMedia().add(MQ.motion, () => {
        root.querySelectorAll<HTMLElement>('.sb-chapter').forEach((section) => {
          gsap
            .timeline({ scrollTrigger: { trigger: section, start: 'top 35%', toggleActions: PLAY_ONCE }, defaults: { ease: EASE_OUT } })
            .from(section.querySelector('.sb-chapter__when'), { opacity: 0, duration: 1.6 }, 0)
            .from(section.querySelector('.sb-chapter__line'), { yPercent: 110, duration: 2 }, 0.1)
            .from(section.querySelector('.sb-chapter__sign'), { opacity: 0, duration: 2 }, 0.6);

          // The words come out of the dark rather than up from below.
          section.querySelectorAll<HTMLElement>('.sb-chapter__text, .sb-alone, .sb-servants, .sb-more').forEach((block) => {
            gsap.from(block, {
              opacity: 0,
              duration: 1.8,
              ease: 'power2.out',
              scrollTrigger: { trigger: block, start: 'top 86%', toggleActions: PLAY_ONCE },
            });
          });
        });

        gsap.from('.sb-end__title, .sb-end__text > p', {
          opacity: 0,
          y: 18,
          duration: 1.4,
          stagger: 0.1,
          ease: EASE_OUT,
          scrollTrigger: { trigger: '.sb-end__title', start: 'top 82%', toggleActions: PLAY_ONCE },
        });
        gsap.from('.sb-end__doors > li', {
          opacity: 0,
          y: 18,
          duration: 1.4,
          stagger: 0.1,
          ease: EASE_OUT,
          scrollTrigger: { trigger: '.sb-end__doors', start: 'top 88%', toggleActions: PLAY_ONCE },
        });
      });
    }, root);

    return () => ctx.revert();
  }, []);

  // Fonts change line lengths, so heights: measure again once they are in.
  // Arriving with a chapter in the URL (/sombra/#mordor), re-seat it.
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
      <a className="skip-link script-exempt" href="#before">
        <T k="shadowPage.skip" />
      </a>

      <Navbar page="shadow" />

      <ShadowIndex active={active} text={text} />

      <main ref={ref} className="sb">
        <ShadowStage page={ref} active={active} onChapter={setActive} />
        <ShadowHero />
        {SHADOW_CHAPTERS.map((chapter) => (
          <ShadowChapter key={chapter.id} chapter={chapter} text={text} names={names} annals={annals} />
        ))}
        <ShadowClosing text={text} />
      </main>

      <Cursor />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
