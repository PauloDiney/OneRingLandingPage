import { useEffect, useLayoutEffect, useState } from 'react';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { MQ } from '../lib/media';
import { T } from '../i18n';
import { STAGES } from '../data/journeyStages';
import { Navbar } from '../components/Navbar/Navbar';
import { Cursor } from '../components/Cursor/Cursor';
import { JourneyHero } from '../components/JourneyPage/JourneyHero';
import { JourneyBackdrop } from '../components/JourneyPage/JourneyBackdrop';
import { JourneyStage } from '../components/JourneyPage/JourneyStage';
import { JourneyProgress } from '../components/JourneyPage/JourneyProgress';
import { JourneyEnd } from '../components/JourneyPage/JourneyEnd';
import { buildJourney, buildJourneyStill } from '../components/JourneyPage/journeyMotion';
import '../components/JourneyPage/JourneyPage.css';

/*
 * The Journey: what it felt like to cross Middle-earth. The Map says where the
 * places are and Regions what they are like; this page is the movement between
 * them — one held camera (JourneyBackdrop) whose image turns into the next as
 * the reader scrolls, the story passing over it stage by stage, and the road
 * drawn as it is travelled (JourneyProgress).
 */
export function JourneyPage() {
  /** The stage under the middle of the screen; −1 over the opening. */
  const [active, setActive] = useState(-1);
  const [shown, setShown] = useState(false);
  const [complete, setComplete] = useState(false);
  /**
   * How far ahead images are requested: the stage on screen and the next two,
   * so each arrives before its passage begins. Never shrinks.
   */
  const [reach, setReach] = useState(1);

  useEffect(() => {
    setReach((r) => Math.max(r, Math.min(active + 2, STAGES.length - 1)));
  }, [active]);

  useLayoutEffect(() => {
    const sections = STAGES.map((s) => document.getElementById(s.id)).filter((el): el is HTMLElement => !!el);
    if (sections.length !== STAGES.length) return;
    const first = sections[0];
    const last = sections[sections.length - 1];

    const ctx = gsap.context(() => {
      // Which stage is current: state changes only when the reader crosses into another.
      sections.forEach((section, i) => {
        ScrollTrigger.create({ trigger: section, start: 'top 55%', end: 'bottom 55%', onToggle: (self) => self.isActive && setActive(i) });
      });
      ScrollTrigger.create({ trigger: '#journey-start', start: 'top top', end: 'bottom 55%', onToggle: (self) => self.isActive && setActive(-1) });
      ScrollTrigger.create({ trigger: first, endTrigger: last, start: 'top 55%', end: 'bottom 45%', onToggle: (self) => setShown(self.isActive) });
      ScrollTrigger.create({ trigger: last, start: 'bottom 108%', end: 'max', onToggle: (self) => setComplete(self.isActive) });

      gsap.matchMedia().add({ motion: MQ.motion, desktop: MQ.desktop }, (mm) => {
        const { motion, desktop } = mm.conditions as { motion: boolean; desktop: boolean };
        if (motion) buildJourney({ desktop });
        else buildJourneyStill();
      });
    });

    return () => ctx.revert();
  }, []);

  // Web fonts change line lengths, and so heights: measure again once they
  // are in. Arriving with a stage in the URL (/journey/#moria), re-seat it.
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
      <a className="skip-link script-exempt" href={`#${STAGES[0].id}`}>
        <T k="journeyPage.skip" />
      </a>

      <Navbar page="journey" />

      <main className="jr" data-tone="dark">
        <div className="jr-track">
          <JourneyBackdrop reach={reach} active={active} />
          <JourneyHero />
          {STAGES.map((stage, i) => (
            <JourneyStage key={stage.id} stage={stage} i={i} />
          ))}
        </div>
        <JourneyEnd />
      </main>

      <JourneyProgress active={active} complete={complete} shown={shown} />
      <Cursor />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
