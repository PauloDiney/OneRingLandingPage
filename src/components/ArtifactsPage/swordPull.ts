import { gsap } from '../../lib/gsap';

/*
 * Andúril, in one take: the camera starts on the engraved steel and backs
 * away to the guard, and from the guard to the whole sword. The three
 * photographs are three focal lengths of the same object, so they are laid
 * over each other in one space (the pixels of the whole sword's photograph)
 * and the camera moves through it, changing lens on the way.
 */

/** Width of the whole sword's photograph: the unit of this space. */
const SPACE = 941;

/** A close-up: how big its pixels are in the space, and which of its points sits on which point there. */
const LENS = {
  'anduril-blade': { width: 1672, height: 941, k: 0.055, own: [837, 215], at: [470.5, 514.7] },
  'anduril-hilt': { width: 1672, height: 941, k: 0.2138, own: [838, 470], at: [470.5, 432] },
} as const;

/** Screen = scale × space + offset. */
type View = { s: number; x: number; y: number };

const ease = gsap.parseEase('sine.inOut');
const ramp = (t: number, from: number, to: number) => gsap.utils.clamp(0, 1, (t - from) / (to - from));

/** Between two views, zooming towards the one point they share: a dolly, not a pan. */
function between(a: View, b: View, t: number): View {
  const s = a.s * Math.pow(b.s / a.s, t);
  const part = Math.abs(b.s - a.s) < 1e-6 ? t : (s - a.s) / (b.s - a.s);
  return { s, x: a.x + (b.x - a.x) * part, y: a.y + (b.y - a.y) * part };
}

/** Wires the take to the scroll. Without the three photographs there is nothing to pull back from. */
export function swordPull(section: HTMLElement) {
  const frame = section.querySelector<HTMLElement>('.ar-sword__view')!;
  const whole = section.querySelector<HTMLImageElement>('.ar-sword__whole img');
  const blade = section.querySelector<HTMLImageElement>('[data-close="anduril-blade"] img');
  const hilt = section.querySelector<HTMLImageElement>('[data-close="anduril-hilt"] img');
  if (!whole || !blade || !hilt) return;

  let rest: View = { s: 1, x: 0, y: 0 };
  let keys: { t: number; view: View }[] = [];
  let width = 1;
  let margin = 0;

  const measure = () => {
    whole.style.transform = '';
    const f = frame.getBoundingClientRect();
    const box = whole.getBoundingClientRect();
    rest = { s: box.width / SPACE, x: box.left - f.left, y: box.top - f.top };
    width = window.innerWidth;
    margin = f.left;
    const cx = width / 2 - f.left;
    const cy = f.height / 2;

    /** The lens filling the screen, `closer` than it has to be. */
    const shot = (id: keyof typeof LENS, closer: number): View => {
      const lens = LENS[id];
      const s = (Math.max(width / lens.width, f.height / lens.height) / lens.k) * closer;
      const focus = [lens.at[0] + lens.k * (lens.width / 2 - lens.own[0]), lens.at[1] + lens.k * (lens.height / 2 - lens.own[1])];
      return { s, x: cx - s * focus[0], y: cy - s * focus[1] };
    };
    keys = [
      { t: 0, view: shot('anduril-blade', 1.5) },
      { t: 0.18, view: shot('anduril-blade', 1.12) },
      { t: 0.38, view: shot('anduril-hilt', 1.12) },
      { t: 0.46, view: shot('anduril-hilt', 1.02) },
      { t: 0.74, view: rest },
    ];
  };

  const lay = (img: HTMLImageElement, id: keyof typeof LENS, { s, x, y }: View) => {
    const { k, own, at, width: pixels } = LENS[id];
    const scale = (s * k * pixels) / width; // the close-up is laid out as wide as the screen
    const left = s * (at[0] - k * own[0]) + x + margin; // and from the screen's edge, not the column's
    img.style.transform = `translate(${left.toFixed(2)}px, ${(s * (at[1] - k * own[1]) + y).toFixed(2)}px) scale(${scale.toFixed(5)})`;
  };

  const draw = (t: number) => {
    const last = keys.length - 1;
    const i = Math.min(last - 1, Math.max(0, keys.findIndex((key) => key.t > t) - 1));
    const view = t >= keys[last].t ? rest : between(keys[i].view, keys[i + 1].view, ease(ramp(t, keys[i].t, keys[i + 1].t)));

    // Each lens is already there when the one over it lets go.
    blade.style.opacity = String(1 - ramp(t, 0.2, 0.26));
    hilt.style.opacity = String(ramp(t, 0.16, 0.2) * (1 - ramp(t, 0.58, 0.64)));
    whole.style.opacity = String(ramp(t, 0.53, 0.58));
    if (t < 0.27) lay(blade, 'anduril-blade', view);
    if (t > 0.15 && t < 0.65) lay(hilt, 'anduril-hilt', view);
    whole.style.transform =
      view === rest
        ? 'none'
        : `translate(${(view.x - rest.x).toFixed(2)}px, ${(view.y - rest.y).toFixed(2)}px) scale(${(view.s / rest.s).toFixed(5)})`;
  };

  const take = { t: 0 };
  const redo = () => {
    measure();
    draw(take.t);
  };
  measure();
  draw(0);
  gsap.to(take, {
    t: 1,
    ease: 'none',
    onUpdate: () => draw(take.t),
    scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 1, onRefresh: redo },
  });

  return () => {
    for (const img of [whole, blade, hilt]) img.removeAttribute('style');
  };
}
