import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, EASE_OUT, PLAY_ONCE } from '../lib/gsap';
import { MQ } from '../lib/media';
import { T } from '../i18n';
import { useArtifactsText } from '../content/artifacts';
import { Navbar } from '../components/Navbar/Navbar';
import { Cursor } from '../components/Cursor/Cursor';
import { ArtifactStage, webgl } from '../components/ArtifactsPage/ArtifactStage';
import { ArtifactsHero } from '../components/ArtifactsPage/ArtifactsHero';
import { ArtifactCollection } from '../components/ArtifactsPage/ArtifactCollection';
import { ArtifactStudy } from '../components/ArtifactsPage/ArtifactStudy';
import { ArtifactOrigin } from '../components/ArtifactsPage/ArtifactOrigin';
import { ArtifactCraft } from '../components/ArtifactsPage/ArtifactCraft';
import { ArtifactBearers } from '../components/ArtifactsPage/ArtifactBearers';
import { ArtifactJourney } from '../components/ArtifactsPage/ArtifactJourney';
import { ArtifactIndex } from '../components/ArtifactsPage/ArtifactIndex';
import { ArtifactsClosing } from '../components/ArtifactsPage/ArtifactsClosing';
import { swordPull } from '../components/ArtifactsPage/swordPull';
import '../components/ArtifactsPage/ArtifactsPage.css';

/**
 * Artefatos: what remained. The other pages ask where, when and who; this
 * one looks at the things that outlasted all three. It moves slowly, and
 * from the surface outwards: material first, then detail, then the object.
 */
export function ArtifactsPage() {
  const ref = useRef<HTMLElement>(null);
  const [live, setLive] = useState(false);
  /** The swords stand in the studio; without one, they are photographs. */
  const [studio, setStudio] = useState(webgl);
  const onLive = useCallback((now: boolean) => {
    setLive(now);
    if (!now) setStudio(false);
  }, []);
  const text = useArtifactsText();

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const one = <E extends Element = HTMLElement>(q: string) => root.querySelector<E>(q)!;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add(MQ.motion, () => {
        // Words arrive quietly, after the object they belong to.
        root.querySelectorAll<HTMLElement>('[data-rise]').forEach((block) => {
          gsap.from(block, {
            opacity: 0,
            y: 22,
            duration: 1.8,
            ease: EASE_OUT,
            scrollTrigger: { trigger: block, start: 'top 86%', toggleActions: PLAY_ONCE },
          });
        });

        // As photographs, Sting cuts across the page and Glamdring comes down. The mail slides like cloth.
        const scrub = (trigger: Element, start: string, end: string) => ({ trigger, start, end, scrub: 1 });
        if (!studio) {
          gsap.fromTo(
            one('[data-slide]'),
            { xPercent: -26 },
            { xPercent: 4, ease: 'none', scrollTrigger: scrub(one('.ar-sting'), 'top bottom', 'bottom top') },
          );
          gsap.fromTo(
            one('[data-drop]'),
            { yPercent: -16 },
            { yPercent: 8, ease: 'none', scrollTrigger: scrub(one('.ar-glamdring'), 'top bottom', 'bottom top') },
          );
        }
        gsap.fromTo(
          one('[data-cloth]'),
          { scale: 1.5, yPercent: -4 },
          { scale: 1.08, yPercent: 4, ease: 'none', scrollTrigger: scrub(one('.ar-mithril'), 'top bottom', 'bottom top') },
        );
        // The phial opens its own light.
        gsap.fromTo(
          one('[data-open]'),
          { clipPath: 'circle(6% at 66% 42%)' },
          { clipPath: 'circle(100% at 66% 42%)', ease: 'power1.in', scrollTrigger: scrub(one('.ar-phial'), 'top 75%', 'top top') },
        );

        // The conservator's drawing.
        gsap.fromTo(
          root.querySelectorAll('[data-draw]'),
          { strokeDasharray: 1000, strokeDashoffset: 1000 },
          {
            strokeDashoffset: 0,
            duration: 2.6,
            stagger: 0.16,
            ease: 'power2.inOut',
            scrollTrigger: { trigger: one('.ar-craft__plates'), start: 'top 72%', toggleActions: PLAY_ONCE },
          },
        );
        gsap.from('.ar-plate__word', {
          opacity: 0,
          duration: 1.6,
          stagger: 0.2,
          scrollTrigger: { trigger: one('.ar-craft__plates'), start: 'top 45%', toggleActions: PLAY_ONCE },
        });

        // The road: across the water first, then from hand to hand.
        gsap
          .timeline({
            scrollTrigger: { trigger: one('.ar-road__map'), start: 'top 70%', end: 'bottom 55%', scrub: 1.2 },
            defaults: { ease: 'none' },
          })
          .from('[data-sea]', { opacity: 0, duration: 1, stagger: 1 }, 0)
          .fromTo('[data-leg]', { strokeDasharray: 1000, strokeDashoffset: 1000 }, { strokeDashoffset: 0, duration: 1, stagger: 1 }, 2)
          .from('[data-stop]', { opacity: 0, duration: 0.3, stagger: 1 }, 0);
      });

      // Andúril's photographs, from the steel outwards. Only where there is room for it.
      if (!studio) mm.add(`${MQ.desktop} and ${MQ.motion}`, () => swordPull(one('.ar-sword')));
    }, root);

    return () => ctx.revert();
  }, [studio]);

  // Fonts change line lengths, so heights: measure again once they are in.
  // Arriving with an object in the URL (/artifacts/#sting), re-seat it.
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
      <a className="skip-link script-exempt" href="#collection">
        <T k="artifactsPage.skip" />
      </a>

      <Navbar page="artifacts" />

      <main ref={ref} className="ar" data-studio={studio || undefined}>
        <ArtifactStage page={ref} supported={studio} onLive={onLive} />
        <ArtifactsHero />
        <ArtifactCollection text={text} studio={studio} />
        <ArtifactStudy text={text} live={live} />
        <ArtifactOrigin text={text} />
        <ArtifactCraft text={text} />
        <ArtifactBearers text={text} />
        <ArtifactJourney text={text} />
        <ArtifactIndex text={text} />
        <ArtifactsClosing />
      </main>

      <Cursor />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
