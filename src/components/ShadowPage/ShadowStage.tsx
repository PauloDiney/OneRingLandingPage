import { useEffect, useRef, type CSSProperties, type RefObject } from 'react';
import { gsap } from '../../lib/gsap';
import { MQ, matches, prefersReducedMotion } from '../../lib/media';
import { SHADOW_CHAPTERS, SHADOW_DOOR, shadowImage } from '../../data/lore/shadow';
import { createSmoke, type SmokeState } from './smoke';

type Props = {
  /** The page: its chapters (`[data-chapter]`) say where the story is. */
  page: RefObject<HTMLElement | null>;
  /** The chapter on screen, or -1 at the door. */
  active: number;
  onChapter: (index: number) => void;
};

const INK: SmokeState['color'] = [0.014, 0.014, 0.016];
/** The Deceiver's: the same smoke, dressed as light. */
const GOLD: SmokeState['color'] = [0.957, 0.886, 0.706];

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * The fixed stage behind the words: one picture per chapter, each fading in
 * over the last, and the smoke over them. The smoke follows the scroll at its
 * own pace, so it creeps forward and draws back rather than jumping.
 */
export function ShadowStage({ page, active, onChapter }: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fallbackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = page.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const fallback = fallbackRef.current;
    if (!root || !stage || !canvas || !fallback) return;

    const still = prefersReducedMotion();
    const finePointer = matches(MQ.finePointer);
    const sections = [...root.querySelectorAll<HTMLElement>('[data-chapter]')];
    const scenes = [...stage.querySelectorAll<HTMLElement>('[data-scene]')];

    let smoke = createSmoke(canvas);
    // Shown first: a hidden canvas has no size to measure.
    stage.classList.toggle('has-smoke', !!smoke);
    smoke?.resize();

    const state: SmokeState = { phase: 4, amount: 1, side: 0, door: 1, wind: 0, color: [...INK], gaze: [0.36, 0.5, 0] };
    const pointer = { x: 0.36, y: 0.5, at: -Infinity };
    let current = -2;
    let drawn = '';

    const onPointer = (e: PointerEvent) => {
      pointer.x = e.clientX / window.innerWidth;
      pointer.y = 1 - e.clientY / window.innerHeight;
      pointer.at = performance.now();
    };
    const onResize = () => {
      smoke?.resize();
      drawn = '';
    };
    const onLost = () => {
      smoke = null;
      stage.classList.remove('has-smoke');
    };

    const tick = (_time: number, delta: number) => {
      const view = window.innerHeight;
      const dt = Math.min(delta, 60) / 1000;

      // Which chapter holds the middle of the screen, and how far along it is.
      let index = -1;
      let along = 0;
      const boxes = sections.map((section) => section.getBoundingClientRect());
      boxes.forEach(({ top, height }, i) => {
        if (top <= view / 2) {
          index = i;
          along = clamp01((view / 2 - top) / height);
        }
        // Each picture comes in over the last while its chapter climbs the screen.
        const shown = clamp01((view * 0.85 - top) / (view * 0.6));
        const scene = scenes[i];
        scene.style.opacity = shown.toFixed(3);
        scene.style.visibility = shown > 0 ? 'visible' : 'hidden';
        if (!still) scene.style.setProperty('--drift', clamp01((view - top) / (height + view)).toFixed(4));
      });
      if (index !== current) {
        current = index;
        onChapter(index);
      }

      const chapter = SHADOW_CHAPTERS[index];
      const golden = chapter?.id === 'deceiver';
      // The last of the smoke goes late: it holds on under the words, then the wind takes it.
      const last = chapter?.id === 'end';
      const amount = chapter ? mix(chapter.shadow[0], chapter.shadow[1], last ? along * along : along) : SHADOW_DOOR;
      const wind = last ? clamp01(along * 2) : 0;
      const color = golden ? GOLD : INK;

      const ease = (rate: number) => (still ? 1 : 1 - Math.exp(-rate * dt));
      state.amount = mix(state.amount, amount, ease(1.9));
      state.side = mix(state.side, chapter?.side === 'right' ? 1 : 0, ease(1.5));
      state.door = mix(state.door, chapter ? 0 : 1, ease(1.8));
      state.wind = mix(state.wind, wind, ease(1.2));
      state.color = state.color.map((c, i) => mix(c, color[i], ease(2.2))) as SmokeState['color'];
      if (!still) state.phase += dt * (0.045 + state.wind * 0.42);

      // In Mordor something searches: it follows the cursor, or wanders on its own.
      const now = performance.now();
      const led = finePointer && now - pointer.at < 4000;
      const gazeX = still ? 0.4 : led ? pointer.x : 0.38 + Math.sin(now * 0.00031) * 0.2;
      const gazeY = still ? 0.6 : led ? pointer.y : 0.58 + Math.sin(now * 0.00047 + 1) * 0.16;
      state.gaze = [
        mix(state.gaze[0], gazeX, ease(2.4)),
        mix(state.gaze[1], gazeY, ease(2.4)),
        mix(state.gaze[2], chapter?.id === 'mordor' ? 0.9 : 0, ease(1.4)),
      ];

      if (!smoke) {
        fallback.style.opacity = state.amount.toFixed(3);
        fallback.style.background = golden ? '#f4e2b4' : '#050505';
        return;
      }
      // With reduced motion the smoke stands still: draw only what the scroll has changed.
      if (still) {
        const key = JSON.stringify(state);
        if (key === drawn) return;
        drawn = key;
      }
      smoke.draw(state);
    };

    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('resize', onResize);
    canvas.addEventListener('webglcontextlost', onLost);
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', onLost);
    };
  }, [page, onChapter]);

  const hero = shadowImage('hero');

  return (
    <div ref={stageRef} className="sb-stage" aria-hidden="true">
      <div className="sb-scene sb-scene--door">
        <span className="sb-scene__glow" />
        {hero && (
          <picture>
            <source media="(max-width: 899px)" srcSet={hero.small} />
            <img className="sb-scene__img" src={hero.src} alt="" decoding="async" fetchPriority="high" />
          </picture>
        )}
      </div>

      {SHADOW_CHAPTERS.map((chapter, i) => {
        // Every picture sits on the same fixed stage, so "lazy" would fetch them all:
        // only the chapter on screen and its neighbours get theirs.
        const image = Math.abs(i - active) <= 1 ? shadowImage(chapter.id) : undefined;
        const { glow, ground, at } = chapter.light;
        return (
          <div
            key={chapter.id}
            className="sb-scene"
            data-scene={chapter.id}
            style={{ '--glow': glow, '--ground': ground, '--at': at, '--focus': `${chapter.focus}%` } as CSSProperties}
          >
            {image && (
              <picture>
                <source media="(max-width: 899px)" srcSet={image.small} />
                <img className="sb-scene__img" src={image.src} alt="" decoding="async" />
              </picture>
            )}
          </div>
        );
      })}

      <div ref={fallbackRef} className="sb-stage__fallback" />
      <canvas ref={canvasRef} className="sb-stage__smoke" />
    </div>
  );
}
