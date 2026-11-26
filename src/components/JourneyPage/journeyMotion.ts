import { gsap, ScrollTrigger, EASE_OUT, PLAY_ONCE } from '../../lib/gsap';
import { STAGES, type StageId } from '../../data/journeyStages';
import { ROUTE_LENGTH, STOP_AT } from './JourneyRoute';

/** How much of the route is still undrawn once the line reaches stop `i`. */
const undrawn = (i: number) => ROUTE_LENGTH * (1 - STOP_AT[i]);

/*
 * How the road moves. Called inside JourneyPage's gsap.context, and only when
 * motion is welcome: everything here is reverted with the page, and with
 * reduced motion none of it runs (the stylesheet cross-fades the camera and
 * every word is simply there).
 *
 * The scroll is the time of the journey. Each stage's section, as it rises
 * from the bottom of the screen to the top ('top bottom' → 'top top'), is the
 * passage from the place before to this one: the camera turns one image into
 * the next, the progress line and the route advance one stop, and the place
 * left behind recedes. How each passage looks is the stage's own (STAGE_MOTION).
 *
 * Only transform, opacity and clip-path are animated. Scroll-linked tweens
 * scrub; words arrive once (PLAY_ONCE, see lib/gsap.ts).
 */

type Options = { desktop: boolean };

type Parts = {
  section: HTMLElement;
  /** Selects inside the section (its words). */
  q: (selector: string) => Element[];
  /** The stage's camera plate, and selects inside it. */
  plate: HTMLElement;
  p: (selector: string) => Element[];
  /** The plate being left behind (null for the first stage). */
  prev: HTMLElement | null;
  pv: (selector: string) => Element[];
  desktop: boolean;
};

/** The passage into a stage: its section rising through the screen. */
const into = (section: Element, start = 'top bottom', end = 'top top') => ({ trigger: section, start, end, scrub: true });

/** The whole time a stage's image is on camera, until the next has replaced it. */
const across = (section: Element, scrub: boolean | number = 0.6) => ({ trigger: section, start: 'top bottom', end: 'bottom top', scrub });

/** A one-shot arrival as an element comes into view. */
const arrive = (trigger: Element, start = 'top 88%') => ({ trigger, start, toggleActions: PLAY_ONCE });

type Reveal = {
  duration?: number;
  ease?: string;
  /** The name rises out of its mask (off where the stage moves its name its own way). */
  lines?: boolean;
  /** Held stages (Moria, Mount Doom) keep their words in a sticky frame, which
      ScrollTrigger cannot measure: their words arrive at a point in the section instead. */
  at?: string;
};

/** The words of a stage arriving: the name first, then the moment, then the log. */
function reveal({ section, q }: Parts, { duration = 1.6, ease = EASE_OUT, lines = true, at }: Reveal = {}) {
  const head = q('.jr-stage__head')[0];
  const body = q('.jr-stage__body')[0];
  const foot = q('.jr-stage__log')[0];
  const when = (el: Element, start: string) => (at ? arrive(section, at) : arrive(el, start));

  const tl = gsap.timeline({ scrollTrigger: when(head, 'top 90%'), defaults: { ease } });
  if (lines) tl.from(q('.jr-line'), { yPercent: 112, duration: duration * 1.15, stagger: 0.12 }, 0);
  tl.from(q('.jr-stage__count, .jr-stage__sub'), { opacity: 0, y: 10, duration }, 0.15).from(q('.jr-stage__index'), { opacity: 0, duration: duration * 1.4 }, 0.1);

  gsap.from(q('.jr-stage__body > *'), { opacity: 0, y: 20, duration, ease, stagger: 0.14, scrollTrigger: when(body, 'top 92%') });
  gsap.from(q('.jr-stage__entry, .jr-stage__next'), { opacity: 0, y: 8, duration, ease, stagger: 0.08, scrollTrigger: when(foot, 'top 95%') });
}

/* ── The ten passages ─────────────────────────────────────────────────── */

type Motion = (parts: Parts) => void;

/** 00 The Shire — calm, almost still. The opening gives way to the morning. */
const shire: Motion = (parts) => {
  const { section, plate, p } = parts;
  gsap.fromTo(plate, { opacity: 0 }, { opacity: 1, ease: 'power1.in', scrollTrigger: into(section, 'top bottom', 'top 10%') });
  gsap.fromTo(p('.jr-plate__media'), { scale: 1.08 }, { scale: 1, ease: 'none', scrollTrigger: into(section) });
  gsap.fromTo(p('.jr-plate__img'), { scale: 1 }, { scale: 1.04, ease: 'none', scrollTrigger: across(section, 1) });
  // The title of the page is the first thing left behind.
  gsap.to('.jr-hero__inner', { opacity: 0, yPercent: -12, ease: 'none', scrollTrigger: into(section, 'top bottom', 'top 35%') });
  reveal(parts, { duration: 2 });
};

/** 01 Bree — closer, colder. The camera steps in, as if down the street. */
const bree: Motion = (parts) => {
  const { section, plate, p, prev, pv, desktop } = parts;
  gsap.fromTo(plate, { opacity: 0 }, { opacity: 1, ease: 'none', scrollTrigger: into(section, 'top 90%', 'top 5%') });
  gsap.fromTo(p('.jr-plate__media'), { scale: 1.16, xPercent: desktop ? 4 : 0 }, { scale: 1.03, xPercent: 0, ease: 'none', scrollTrigger: into(section) });
  if (desktop) gsap.fromTo(p('.jr-plate__img'), { xPercent: 1.5 }, { xPercent: -1.5, ease: 'none', scrollTrigger: across(section, 0.8) });
  // Home recedes behind the traveller.
  if (prev) {
    gsap.fromTo(prev, { scale: 1 }, { scale: 1.06, ease: 'none', scrollTrigger: into(section) });
    gsap.fromTo(pv('.jr-plate__veil'), { opacity: 0 }, { opacity: 0.35, ease: 'none', scrollTrigger: into(section) });
  }
  reveal(parts, { duration: 1.5 });
};

/** 02 Weathertop — exposure. The sky opens, the contrast hardens. */
const weathertop: Motion = (parts) => {
  const { section, plate, p, pv } = parts;
  gsap.fromTo(plate, { opacity: 0 }, { opacity: 1, ease: 'none', scrollTrigger: into(section) });
  gsap.fromTo(p('.jr-plate__media'), { yPercent: 6, scale: 1.1 }, { yPercent: 0, scale: 1.02, ease: 'none', scrollTrigger: into(section) });
  gsap.fromTo(p('.jr-plate__tone'), { opacity: 0.6 }, { opacity: 0.05, ease: 'none', scrollTrigger: into(section, 'top 60%', 'top -40%') });
  gsap.fromTo(p('.jr-plate__img'), { yPercent: 0 }, { yPercent: -3, ease: 'none', scrollTrigger: across(section, 0.8) });
  gsap.fromTo(pv('.jr-plate__veil'), { opacity: 0 }, { opacity: 0.7, ease: 'none', scrollTrigger: into(section) });
  reveal(parts, { duration: 2.2 });
};

/** 03 Rivendell — arrival. A window opens on light and depth; the layers drift apart. */
const rivendell: Motion = (parts) => {
  const { section, q, plate, p, prev, pv, desktop } = parts;
  gsap.fromTo(
    plate,
    { clipPath: 'inset(34% 36% 34% 36%)' },
    { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.inOut', scrollTrigger: into(section, 'top 90%', 'top top') },
  );
  gsap.fromTo(p('.jr-plate__media'), { scale: 1.3 }, { scale: 1, ease: 'none', scrollTrigger: into(section, 'top 90%', 'top top') });
  gsap.fromTo(p('.jr-plate__img'), { scale: 1 }, { scale: 1.05, ease: 'none', scrollTrigger: across(section, 1) });
  if (prev) {
    gsap.fromTo(prev, { scale: 1 }, { scale: 0.94, ease: 'none', scrollTrigger: into(section) });
    gsap.fromTo(pv('.jr-plate__veil'), { opacity: 0 }, { opacity: 0.85, ease: 'none', scrollTrigger: into(section) });
  }
  // Depth: the name, the moment and the log travel at slightly different speeds.
  const k = desktop ? 1 : 0.3;
  const layer = (selector: string, d: number) =>
    gsap.fromTo(q(selector), { y: d * k }, { y: -d * k, ease: 'none', scrollTrigger: across(section, 0.8) });
  layer('.jr-stage__index', 160);
  layer('.jr-stage__head', 50);
  layer('.jr-stage__body', 100);
  reveal(parts, { duration: 1.8 });
};

/** 04 Moria — descent. The valley rises away; the hall is uncovered from above and keeps sinking. */
const moria: Motion = (parts) => {
  const { section, q, plate, p, prev, pv } = parts;
  if (prev) {
    gsap.fromTo(prev, { yPercent: 0 }, { yPercent: -14, ease: 'power1.in', scrollTrigger: into(section, 'top bottom', 'top 10%') });
    gsap.fromTo(pv('.jr-plate__veil'), { opacity: 0 }, { opacity: 1, ease: 'none', scrollTrigger: into(section, 'top bottom', 'top 30%') });
  }
  gsap.fromTo(plate, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: into(section, 'top 75%', 'top top') });
  gsap.fromTo(p('.jr-plate__media'), { yPercent: -14 }, { yPercent: 0, ease: 'none', scrollTrigger: into(section, 'top 75%', 'top top') });
  // Held (the frame is sticky): further down, and further into the dark.
  const held = { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.8 };
  gsap.fromTo(p('.jr-plate__img'), { yPercent: -3 }, { yPercent: 3, ease: 'none', scrollTrigger: held });
  gsap.fromTo(p('.jr-plate__tone'), { opacity: 0 }, { opacity: 0.5, ease: 'none', scrollTrigger: held });
  // The name comes down from above.
  gsap.fromTo(
    q('.jr-stage__title-inner'),
    { yPercent: -70, opacity: 0 },
    { yPercent: 0, opacity: 1, ease: 'power2.out', scrollTrigger: { trigger: section, start: 'top 55%', end: 'top -25%', scrub: 0.8 } },
  );
  reveal(parts, { duration: 1.8, lines: false, at: 'top -15%' });
};

/** 05 Lothlórien — silence. Out of full dark, slowly, and then hardly anything moves. */
const lothlorien: Motion = (parts) => {
  const { section, plate, p, pv } = parts;
  gsap.fromTo(pv('.jr-plate__veil'), { opacity: 0 }, { opacity: 1, ease: 'none', scrollTrigger: into(section, 'top bottom', 'top 55%') });
  gsap.fromTo(plate, { opacity: 0 }, { opacity: 1, ease: 'power1.inOut', scrollTrigger: into(section, 'top 55%', 'top -25%') });
  gsap.fromTo(p('.jr-plate__media'), { scale: 1.05 }, { scale: 1, ease: 'none', scrollTrigger: into(section, 'top 55%', 'top -25%') });
  gsap.fromTo(p('.jr-plate__img'), { scale: 1 }, { scale: 1.02, ease: 'none', scrollTrigger: across(section, 1.2) });
  reveal(parts, { duration: 2.6, ease: 'power2.out' });
};

/** 06 Rohan — wind and distance. The land sweeps in from the west; land and name drift apart. */
const rohan: Motion = (parts) => {
  const { section, q, plate, p, prev, pv, desktop } = parts;
  gsap.fromTo(plate, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power1.inOut', scrollTrigger: into(section, 'top 85%', 'top top') });
  gsap.fromTo(p('.jr-plate__media'), { xPercent: desktop ? -6 : 0, scale: 1.08 }, { xPercent: 0, scale: 1, ease: 'none', scrollTrigger: into(section, 'top 85%', 'top top') });
  if (prev) {
    gsap.fromTo(prev, { xPercent: 0 }, { xPercent: desktop ? -10 : 0, ease: 'none', scrollTrigger: into(section, 'top 85%', 'top top') });
    gsap.fromTo(pv('.jr-plate__veil'), { opacity: 0 }, { opacity: 0.5, ease: 'none', scrollTrigger: into(section, 'top 85%', 'top top') });
  }
  if (desktop) {
    gsap.fromTo(p('.jr-plate__img'), { xPercent: 3 }, { xPercent: -3, ease: 'none', scrollTrigger: across(section, 0.8) });
    gsap.fromTo(q('.jr-stage__title'), { xPercent: -2 }, { xPercent: 2, ease: 'none', scrollTrigger: across(section, 0.8) });
  }
  gsap.from(q('.jr-stage__rule'), { scaleX: 0, transformOrigin: 'left center', duration: 2.4, ease: 'expo.inOut', scrollTrigger: arrive(q('.jr-stage__head')[0], 'top 85%') });
  reveal(parts, { duration: 1.6 });
};

/** 07 Gondor — order and scale. Stone ground first, then the kings in a measured window, then the rules. */
const gondor: Motion = (parts) => {
  const { section, q, plate, p, pv } = parts;
  gsap.fromTo(plate, { opacity: 0 }, { opacity: 1, ease: 'none', scrollTrigger: into(section, 'top bottom', 'top 45%') });
  gsap.fromTo(pv('.jr-plate__veil'), { opacity: 0 }, { opacity: 1, ease: 'none', scrollTrigger: into(section, 'top bottom', 'top 45%') });
  gsap.fromTo(
    p('.jr-plate__media'),
    { clipPath: 'inset(50% 0% 50% 0%)' },
    { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power3.inOut', scrollTrigger: into(section, 'top 60%', 'top top') },
  );
  gsap.fromTo(p('.jr-plate__img'), { scale: 1.12 }, { scale: 1, ease: 'power2.out', scrollTrigger: into(section, 'top 60%', 'top -30%') });
  gsap.fromTo(p('.jr-plate__rule--top, .jr-plate__rule--bottom'), { scaleX: 0 }, { scaleX: 1, ease: 'power2.inOut', scrollTrigger: into(section, 'top 70%', 'top 5%') });
  gsap.fromTo(p('.jr-plate__rule--left, .jr-plate__rule--right'), { scaleY: 0 }, { scaleY: 1, ease: 'power2.inOut', scrollTrigger: into(section, 'top 65%', 'top 0%') });
  gsap.from(q('.jr-stage__rule'), { scaleX: 0, transformOrigin: 'left center', duration: 1.4, ease: 'power4.inOut', scrollTrigger: arrive(q('.jr-stage__head')[0], 'top 85%') });
  reveal(parts, { duration: 1.2, ease: 'power4.out' });
};

/** 08 Mordor — the light going out. Colour drains; the page keeps only what it needs. */
const mordor: Motion = (parts) => {
  const { section, plate, p, pv } = parts;
  gsap.fromTo(pv('.jr-plate__veil'), { opacity: 0 }, { opacity: 1, ease: 'none', scrollTrigger: into(section, 'top bottom', 'top 40%') });
  gsap.fromTo(plate, { opacity: 0 }, { opacity: 1, ease: 'power1.in', scrollTrigger: into(section, 'top 70%', 'top top') });
  gsap.fromTo(p('.jr-plate__media'), { scale: 1.06 }, { scale: 1, ease: 'none', scrollTrigger: into(section, 'top 70%', 'top top') });
  gsap.fromTo(p('.jr-plate__img'), { scale: 1 }, { scale: 1.04, ease: 'none', scrollTrigger: across(section, 1) });
  gsap.fromTo(p('.jr-plate__tone'), { opacity: 0 }, { opacity: 0.55, ease: 'none', scrollTrigger: across(section, true) });
  reveal(parts, { duration: 2.2, ease: 'power2.out' });
};

/** 09 Mount Doom — the climax. Held long, the mountain slowly nearer, the name rising last. */
const doom: Motion = (parts) => {
  const { section, q, plate, p, pv } = parts;
  gsap.fromTo(pv('.jr-plate__veil'), { opacity: 0 }, { opacity: 1, ease: 'none', scrollTrigger: into(section, 'top bottom', 'top 45%') });
  gsap.fromTo(plate, { opacity: 0 }, { opacity: 1, ease: 'power1.inOut', scrollTrigger: into(section, 'top 60%', 'top -10%') });
  gsap.fromTo(p('.jr-plate__img'), { scale: 1.02 }, { scale: 1.08, ease: 'none', scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom bottom', scrub: 1 } });
  gsap.fromTo(
    q('.jr-stage__title-inner'),
    { yPercent: 35, opacity: 0 },
    { yPercent: 0, opacity: 1, ease: 'power1.out', scrollTrigger: { trigger: section, start: 'top 20%', end: 'top -60%', scrub: 1.2 } },
  );
  reveal(parts, { duration: 2.4, ease: 'power2.out', lines: false, at: 'top -5%' });
  // The end: the line is complete, and the light lowers before the coda.
  gsap.fromTo(q('[data-complete]'), { opacity: 0, y: 12 }, { opacity: 1, y: 0, ease: 'none', scrollTrigger: { trigger: section, start: 'bottom 140%', end: 'bottom 108%', scrub: true } });
  gsap.fromTo(p('.jr-plate__veil'), { opacity: 0 }, { opacity: 0.6, ease: 'none', scrollTrigger: { trigger: section, start: 'bottom 125%', end: 'bottom top', scrub: true } });
};

const STAGE_MOTION: Record<StageId, Motion> = { shire, bree, weathertop, rivendell, moria, lothlorien, rohan, gondor, mordor, doom };

/* ── The whole road ───────────────────────────────────────────────────── */

const last = STAGES.length - 1;

/** Everything scroll-linked on the page. */
export function buildJourney({ desktop }: Options) {
  const sections = STAGES.map((s) => document.getElementById(s.id));
  const plates = STAGES.map((s) => document.querySelector<HTMLElement>(`[data-plate="${s.id}"]`));
  if (sections.some((s) => !s) || plates.some((p) => !p)) return;

  const fill = document.querySelectorAll('[data-rail-fill]');
  const bar = document.querySelectorAll('[data-bar-fill]');
  const route = document.querySelectorAll('[data-route-line="mini"]');
  gsap.set(fill, { scaleY: 0, transformOrigin: 'top center' });
  gsap.set(bar, { scaleX: 0, transformOrigin: 'left center' });
  gsap.set(route, { strokeDashoffset: ROUTE_LENGTH });

  STAGES.forEach((stage, i) => {
    const section = sections[i]!;
    const plate = plates[i]!;
    const prev = plates[i - 1] ?? null;
    STAGE_MOTION[stage.id]({
      section,
      q: gsap.utils.selector(section),
      plate,
      p: gsap.utils.selector(plate),
      prev,
      pv: prev ? gsap.utils.selector(prev) : () => [],
      desktop,
    });

    // A plate is drawn only from the start of its passage until the next has
    // wholly covered it (35% past the next stage's arrival): never earlier,
    // where a starting clip-path window would show, and never longer.
    gsap.set(plate, { visibility: 'hidden' });
    ScrollTrigger.create({
      trigger: section,
      start: 'top bottom',
      onEnter: () => (plate.style.visibility = 'visible'),
      onLeaveBack: () => (plate.style.visibility = 'hidden'),
    });

    if (i === 0) return;

    // One stop further along: the line, the bar and the route advance together.
    const step = { ease: 'none', immediateRender: false, scrollTrigger: into(section) };
    gsap.fromTo(fill, { scaleY: (i - 1) / last }, { scaleY: i / last, ...step });
    gsap.fromTo(bar, { scaleX: (i - 1) / last }, { scaleX: i / last, ...step });
    gsap.fromTo(route, { strokeDashoffset: undrawn(i - 1) }, { strokeDashoffset: undrawn(i), ...step });

    if (prev) {
      ScrollTrigger.create({
        trigger: section,
        start: 'top -35%',
        onEnter: () => (prev.style.visibility = 'hidden'),
        onLeaveBack: () => (prev.style.visibility = 'visible'),
      });
    }
  });
}

/** Reduced motion: nothing travels. The progress marks are set, stage by stage. */
export function buildJourneyStill() {
  const fill = document.querySelectorAll('[data-rail-fill]');
  const bar = document.querySelectorAll('[data-bar-fill]');
  const route = document.querySelectorAll('[data-route-line="mini"]');
  gsap.set(fill, { scaleY: 0, transformOrigin: 'top center' });
  gsap.set(bar, { scaleX: 0, transformOrigin: 'left center' });
  gsap.set(route, { strokeDashoffset: ROUTE_LENGTH });

  STAGES.forEach((stage, i) => {
    const section = document.getElementById(stage.id);
    if (!section) return;
    ScrollTrigger.create({
      trigger: section,
      start: 'top 55%',
      end: 'bottom 55%',
      onToggle: (self) => {
        if (!self.isActive) return;
        gsap.set(fill, { scaleY: i / last });
        gsap.set(bar, { scaleX: i / last });
        gsap.set(route, { strokeDashoffset: undrawn(i) });
      },
    });
  });
}
