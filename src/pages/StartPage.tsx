import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, EASE_OUT, PLAY_ONCE } from '../lib/gsap';
import { MQ } from '../lib/media';
import { T } from '../i18n';
import { ERAS } from '../data/lore/eras';
import { START_CHAPTERS } from '../data/lore/start';
import { Navbar } from '../components/Navbar/Navbar';
import { Cursor } from '../components/Cursor/Cursor';
import { StartHero } from '../components/StartPage/StartHero';
import { StartChapter, StartEra } from '../components/StartPage/StartChapter';
import { StartClosing } from '../components/StartPage/StartClosing';
import { StartProgress } from '../components/StartPage/StartProgress';
import '../components/StartPage/StartPage.css';

/**
 * A chapter's scene while it is on screen: the picture closes in and darkens
 * from the moment the chapter reaches the top until the paper has covered it,
 * the title rises out of its mask, and each effect adds its own movement.
 */
function buildScene(chapter: HTMLElement, scene: HTMLElement, page: HTMLElement) {
  const media = scene.querySelector<HTMLElement>('[data-scene-media]')!;
  const base = scene.querySelector<HTMLElement>('.st-scene__img:not(.st-scene__img--after)')!;
  const after = scene.querySelector<HTMLElement>('.st-scene__img--after');
  const effect = scene.dataset.effect;
  // From the chapter's arrival to the paper covering the picture.
  const span = { trigger: chapter, start: 'top top', endTrigger: page, end: 'top top', scrub: 0.6 };
  // The hold alone: the picture's own story, before the paper arrives.
  const hold = { trigger: chapter, start: 'top top', endTrigger: page, end: 'top bottom', scrub: 0.6 };

  // The camera: closing in by default; travelling (crossing), going under
  // (sinking) or drawing back from the ship (departure).
  const camera: Record<string, [gsap.TweenVars, gsap.TweenVars]> = {
    crossing: [{ scale: 1, xPercent: 5 }, { scale: 1.08, xPercent: -5 }],
    sinking: [{ scale: 1, rotation: 0 }, { scale: 1.22, rotation: -4 }],
    departure: [{ scale: 1.14 }, { scale: 1 }],
    ascent: [{ scale: 1.06, yPercent: 5 }, { scale: 1.1, yPercent: -5 }],
  };
  const [from, to] = camera[effect ?? ''] ?? [{ scale: 1 }, { scale: 1.08 }];
  gsap.fromTo(media, from, { ...to, ease: 'none', scrollTrigger: span });
  gsap.fromTo(scene.querySelector('.st-scene__shade'), { opacity: 0.7 }, { opacity: 1, ease: 'none', scrollTrigger: span });

  gsap
    .timeline({ scrollTrigger: { trigger: chapter, start: 'top 65%', toggleActions: PLAY_ONCE }, defaults: { ease: EASE_OUT } })
    .from(scene.querySelector('.st-scene__count'), { opacity: 0, y: 12, duration: 1.2 }, 0)
    .from(scene.querySelector('.st-scene__line'), { yPercent: 110, duration: 1.8 }, 0.1)
    .from(scene.querySelector('.st-scene__lead'), { opacity: 0, y: 16, duration: 1.4 }, 0.5);

  if (effect === 'discord' && after) {
    // The discord takes over the Music; at the moment it wins, the picture shudders.
    gsap.fromTo(after, { opacity: 0 }, { opacity: 1, ease: 'none', scrollTrigger: hold });
    ScrollTrigger.create({
      trigger: chapter,
      start: () => `top+=${window.innerHeight * 0.45} top`,
      onEnter: () => gsap.fromTo(media, { x: 0 }, { keyframes: { x: [-10, 8, -6, 4, -2, 0] }, duration: 0.55, ease: 'none' }),
    });
  }

  if (effect === 'darkening' && after) {
    // The light is drained from the jewels, and what is left is the dead Trees.
    const tl = gsap.timeline({ scrollTrigger: hold });
    // Both ends spelled out: from "no filter", GSAP would start at brightness 0.
    tl.fromTo(base, { filter: 'brightness(1) saturate(1)' }, { filter: 'brightness(0.15) saturate(0.4)', ease: 'none', duration: 0.6 }, 0)
      .to(scene.querySelector('.st-scene__spot'), { opacity: 0, ease: 'none', duration: 0.4 }, 0)
      .fromTo(after, { opacity: 0 }, { opacity: 1, ease: 'none', duration: 0.5 }, 0.45);
  }

  if (effect === 'sinking') {
    // Númenor goes under: the light drowns with it, to black.
    gsap.fromTo(base, { filter: 'brightness(1)' }, { filter: 'brightness(0.12)', ease: 'power1.in', scrollTrigger: span });
  }

  if (effect === 'lantern') {
    // Once found, the lantern widens into the cave as the reader goes on.
    gsap.fromTo(scene.querySelector('.st-scene__lantern'), { opacity: 1 }, { opacity: 0.35, ease: 'none', scrollTrigger: hold });
  }

  if (effect === 'dawn') {
    // Morning crosses the field from left to right, and the land comes into the light.
    gsap.fromTo(scene.querySelector('.st-scene__sun'), { xPercent: -30 }, { xPercent: 25, ease: 'none', scrollTrigger: span });
    gsap.fromTo(base, { filter: 'brightness(0.62)' }, { filter: 'brightness(1.05)', ease: 'none', scrollTrigger: hold });
  }

  if (effect === 'enchant') {
    // Lúthien sings, and the glade falls asleep: the picture blurs and dims in the hold's second half.
    gsap.fromTo(
      base,
      { filter: 'blur(0px) brightness(1)' },
      { filter: 'blur(5px) brightness(0.55)', ease: 'power1.in', scrollTrigger: { ...hold, start: () => `top+=${window.innerHeight * 0.3} top` } },
    );
  }

  if (effect === 'embers') {
    // The city falls: when the title is up, the ground shakes once.
    ScrollTrigger.create({
      trigger: chapter,
      start: () => `top+=${window.innerHeight * 0.25} top`,
      onEnter: () => gsap.fromTo(media, { y: 0 }, { keyframes: { y: [6, -5, 4, -2, 0] }, duration: 0.6, ease: 'none' }),
    });
  }

  if (effect === 'departure') {
    // The last page ends in light, not in the dark.
    gsap.fromTo(scene.querySelector('.st-scene__gold'), { opacity: 0 }, { opacity: 1, ease: 'none', scrollTrigger: span });
  }
}

/** Depth with the cursor: the scenes lean away from it (CSS reads --mx/--my, from -1 to 1). */
function followPointer(root: HTMLElement) {
  // The lantern starts where the Ring lies (as in the CSS default).
  gsap.set(root, { '--mx': 0, '--my': 0, '--lx': 76, '--ly': 72 });
  const x = gsap.quickTo(root, '--mx', { duration: 0.9, ease: 'power3' });
  const y = gsap.quickTo(root, '--my', { duration: 0.9, ease: 'power3' });
  // The lantern of the lost-Ring scene: the cursor's place on screen, in percent.
  const lx = gsap.quickTo(root, '--lx', { duration: 0.35, ease: 'power2' });
  const ly = gsap.quickTo(root, '--ly', { duration: 0.35, ease: 'power2' });
  const onMove = (e: PointerEvent) => {
    x((e.clientX / window.innerWidth) * 2 - 1);
    y((e.clientY / window.innerHeight) * 2 - 1);
    lx((e.clientX / window.innerWidth) * 100);
    ly((e.clientY / window.innerHeight) * 100);
  };
  window.addEventListener('pointermove', onMove, { passive: true });
  return () => window.removeEventListener('pointermove', onMove);
}

/**
 * "Comece aqui": the whole story in twelve chapters. A book to read, not a
 * show: the motion only brings each part in, and the reader always knows
 * which chapter and which age they are in.
 */
export function StartPage() {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(-1);
  const [shown, setShown] = useState(false);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      // Which chapter is under the middle of the screen. State changes only
      // when the chapter changes, never per frame.
      root.querySelectorAll<HTMLElement>('.st-chapter').forEach((el, i) => {
        ScrollTrigger.create({
          trigger: el,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (self) => self.isActive && setActive(i),
          onLeaveBack: () => i === 0 && setActive(-1),
        });
      });
      // The progress line: shown over the book, its fill scrubbed across it.
      const book = root.querySelector<HTMLElement>('.st-book');
      ScrollTrigger.create({
        trigger: book,
        start: 'top 60%',
        end: 'bottom 40%',
        onToggle: (self) => setShown(self.isActive),
      });
      gsap.fromTo(
        '[data-progress-fill]',
        { scaleX: 0 },
        { scaleX: 1, ease: 'none', scrollTrigger: { trigger: book, start: 'top 55%', end: 'bottom 55%', scrub: true } },
      );

      gsap.matchMedia().add(`${MQ.motion} and ${MQ.finePointer}`, () => followPointer(root));

      gsap.matchMedia().add(MQ.motion, () => {
        gsap
          .timeline({ delay: 0.35, defaults: { ease: EASE_OUT } })
          .from('.st-hero__img', { scale: 1.14, opacity: 0, duration: 3.2, ease: 'power2.out' }, -0.35)
          .from('.st-hero__kicker', { opacity: 0, y: 10, duration: 1.4 }, 0)
          .from('.st-hero__line', { yPercent: 110, duration: 1.9, stagger: 0.12 }, 0.15)
          .from('.st-hero__lead, .st-hero__meta', { opacity: 0, y: 14, duration: 1.4, stagger: 0.1 }, 0.8)
          .from('.st-index__era', { opacity: 0, y: 18, duration: 1.3, stagger: 0.08 }, 1)
          .from('.st-hero__cue', { opacity: 0, duration: 1.2 }, 1.8);

        const once = (trigger: Element, start = 'top 78%') => ({ trigger, start, toggleActions: PLAY_ONCE });

        // Leaving the door: the land sinks a little and dims as the index comes up.
        gsap.fromTo(
          '.st-hero__media',
          { yPercent: 0, opacity: 1 },
          { yPercent: 18, opacity: 0.25, ease: 'none', scrollTrigger: { trigger: '.st-hero', start: 'top top', end: () => `+=${window.innerHeight}`, scrub: true } },
        );

        root.querySelectorAll<HTMLElement>('.st-era').forEach((el) => {
          gsap
            .timeline({ scrollTrigger: once(el, 'top 70%'), defaults: { ease: EASE_OUT } })
            .from(el.querySelector('.st-era__mark'), { opacity: 0, y: 30, duration: 1.6 }, 0)
            .from(el.querySelector('.st-era__line'), { yPercent: 110, duration: 1.8 }, 0.1)
            .from(el.querySelector('.st-era__span'), { opacity: 0, duration: 1.2 }, 0.6);
        });

        root.querySelectorAll<HTMLElement>('.st-chapter').forEach((el) => {
          const page = el.querySelector<HTMLElement>('.st-chapter__page')!;
          const scene = el.querySelector<HTMLElement>('.st-scene');
          // The paper's own entrance: on a scene chapter it is the sheet that
          // arrives, so only the margin and the story fade in.
          const parts = page.querySelectorAll('.st-chapter__lead, .st-chapter__body > p, .st-chapter__links, .st-chapter__facts > div, .st-chapter__count');
          const tl = gsap.timeline({ scrollTrigger: once(page, 'top 72%'), defaults: { ease: EASE_OUT } });
          tl.from(page.querySelector('.st-chapter__num'), { opacity: 0, y: 40, duration: 1.6 }, 0);
          const titleLine = page.querySelector('.st-chapter__title-line');
          if (titleLine) tl.from(titleLine, { yPercent: 110, duration: 1.6 }, 0.05);
          tl.from(parts, { opacity: 0, y: 18, duration: 1.2, stagger: 0.07 }, 0.3);

          if (scene) buildScene(el, scene, page);
        });

        gsap
          .timeline({ scrollTrigger: once(root.querySelector('.st-threads')!, 'top 70%'), defaults: { ease: EASE_OUT } })
          .from('.st-threads__kicker', { opacity: 0, duration: 1.2 }, 0)
          .from('.st-threads__line', { yPercent: 110, duration: 1.7 }, 0.1)
          .from('.st-thread', { opacity: 0, y: 24, duration: 1.3, stagger: 0.1 }, 0.4);

        gsap
          .timeline({ scrollTrigger: once(root.querySelector('.st-end')!, 'top 70%'), defaults: { ease: EASE_OUT } })
          .from('.st-end__kicker', { opacity: 0, duration: 1.2 }, 0)
          .from('.st-end__line', { yPercent: 110, duration: 1.8 }, 0.1)
          .from('.st-end__sub, .st-end__doors > li, .st-end__legal', { opacity: 0, y: 14, duration: 1.2, stagger: 0.08 }, 0.5);
      });
    }, root);

    return () => ctx.revert();
  }, []);

  // Fonts change line lengths, so heights: measure again once they are in.
  // Arriving with a chapter in the URL (/comece/#numenor), re-seat it.
  useEffect(() => {
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (cancelled) return;
      ScrollTrigger.refresh();
      const target = window.location.hash && document.getElementById(window.location.hash.slice(1));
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
      <a className="skip-link script-exempt" href={`#${START_CHAPTERS[0].id}`}>
        <T k="startPage.skip" />
      </a>

      <Navbar page="start" />

      <main ref={ref} className="st">
        <StartHero />
        <div className="st-book">
          {START_CHAPTERS.map((chapter, i) => {
            const opensEra = START_CHAPTERS[i - 1]?.era !== chapter.era;
            const era = ERAS.find((e) => e.id === chapter.era)!;
            return (
              <Fragment key={chapter.id}>
                {opensEra && <StartEra era={era} />}
                <StartChapter chapter={chapter} />
              </Fragment>
            );
          })}
        </div>
        <StartClosing />
      </main>

      <StartProgress active={active} shown={shown} />
      <Cursor />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
