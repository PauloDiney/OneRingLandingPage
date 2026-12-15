import { Component, Suspense, lazy, useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { gsap } from '../../lib/gsap';
import { MQ, matches, prefersReducedMotion } from '../../lib/media';
import { STUDY_LOOKS, artifactImage } from '../../data/lore/artifacts';
import { ArtifactDrawing } from './ArtifactDrawing';
import { SHOT, SWORD_SHOTS, stage, swordSet, type StageSet } from './stage';

/** three.js and the studio arrive on their own, after the page: the words never wait for them. */
const ArtifactScene = lazy(async () => {
  // The runes are cut with the site's rune face: it has to be here before the swords are engraved.
  const [scene] = await Promise.all([import('./scene/ArtifactScene'), document.fonts?.load('40px "Runes Display"', 'A').catch(() => null)]);
  return scene;
});

export const webgl = () => {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
};

/** Whatever goes wrong in the studio (a driver, a lost chunk), the page goes on with its drawings. */
class StudioBoundary extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn('[artifacts] The studio could not be shown:', error);
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** Along a section taller than the screen: 0 when its top reaches the top, 1 when its bottom reaches the bottom. */
const through = (box: DOMRect, view: number) => clamp01(-box.top / Math.max(1, box.height - view));

/** Along a list of looks: each one holds, then moves on, so the eye gets time to rest. */
function look(along: number, last: number, rest: number) {
  const at = along * (last + 0.999);
  const i = Math.min(last, Math.floor(at));
  const t = clamp01((at - i - rest) / (1 - rest));
  return Math.min(last, i + t * t * (3 - 2 * t));
}

type Props = {
  /** The page: its `[data-stage]` sections are windows onto the studio. */
  page: RefObject<HTMLElement | null>;
  /** True once the studio is drawing; false when there is none. */
  onLive: (live: boolean) => void;
  supported: boolean;
};

/**
 * The fixed stage behind the page. It finds which section is a window onto
 * the studio right now and tells the scene how far along it is; everything
 * opaque simply scrolls over it. Without WebGL, a drawing stands in.
 */
export function ArtifactStage({ page, onLive, supported }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const draw = useRef<(() => void) | null>(null);
  const [setup] = useState(() => ({ compact: matches(MQ.mobile), still: prefersReducedMotion() }));

  const onReady = useCallback(
    (invalidate: () => void) => {
      draw.current = invalidate;
      onLive(true);
    },
    [onLive],
  );
  const onFail = useCallback(() => {
    draw.current = null;
    onLive(false);
  }, [onLive]);

  useEffect(() => {
    const root = page.current;
    const el = ref.current;
    if (!root || !el) return;
    const windows = [...root.querySelectorAll<HTMLElement>('[data-stage]')];
    const sting = root.querySelector<HTMLElement>('.ar-sting .ar-record');
    const leans = matches(MQ.finePointer) && !setup.still;
    let said = '';

    const onPointer = (e: PointerEvent) => {
      stage.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      stage.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    // A resized canvas is blank until it is drawn again.
    const onResize = () => {
      said = '';
    };

    const tick = () => {
      const view = window.innerHeight;
      let best = 0;
      let name: string | undefined;
      let box: DOMRect | null = null;
      for (const section of windows) {
        const b = section.getBoundingClientRect();
        const overlap = Math.min(b.bottom, view) - Math.max(b.top, 0);
        if (overlap > best) {
          best = overlap;
          name = section.dataset.stage;
          box = b;
        }
      }

      const sword = swordSet(name);
      stage.set = !name ? null : name === 'dark' || name === 'ring' || sword ? (name as StageSet) : 'stone';
      if (box) {
        stage.along = through(box, view);
        if (name === 'study') stage.shot = look(stage.along, STUDY_LOOKS.length - 1, 0.45);
        else if (sword) stage.shot = look(Math.min(1, stage.along / SWORD_SHOTS[sword].by), SWORD_SHOTS[sword].looks - 1, 0.12);
        else if (name === 'origin') stage.shot = SHOT.origin;
        else if (name === 'bearers') stage.shot = SHOT.bearers;
      }
      // Sting lies across the page, over its own words: when they move on, it goes with them.
      const words = name === 'sting' && view < window.innerWidth ? sting : null;
      stage.lift = words ? Math.max(0, 0.5 - words.getBoundingClientRect().top / view) : 0;
      // The photograph that stands in for the stone changes sides with the last look, as the camera does.
      el.toggleAttribute('data-within', name === 'study' && stage.shot > STUDY_LOOKS.length - 1.5);
      if (el.dataset.set !== (name ?? 'none')) el.dataset.set = name ?? 'none';

      const { set, along, shot, lift, pointer, inspect } = stage;
      const now = `${set} ${along.toFixed(4)} ${shot.toFixed(4)} ${lift.toFixed(4)} ${pointer.x.toFixed(2)} ${pointer.y.toFixed(2)} ${inspect.on} ${inspect.az.toFixed(1)} ${inspect.el.toFixed(1)}`;
      if (now === said || !draw.current) return;
      said = now;
      if (set) draw.current();
    };

    if (leans) window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('resize', onResize);
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('resize', onResize);
      stage.set = null;
    };
    // The windows change with what the page can show.
  }, [page, setup, supported]);

  const photo = artifactImage('palantir');
  return (
    <div ref={ref} className="ar-stage" data-set="dark" aria-hidden="true">
      {supported ? (
        <StudioBoundary onFail={onFail}>
          <Suspense fallback={null}>
            <ArtifactScene compact={setup.compact} still={setup.still} onReady={onReady} onFail={onFail} />
          </Suspense>
        </StudioBoundary>
      ) : (
        <div className="ar-stage__fallback">
          <span className="ar-stage__sword">
            <ArtifactDrawing id="anduril" />
          </span>
          <span className="ar-stage__band">
            <ArtifactDrawing id="one-ring" />
          </span>
          {photo ? <img className="ar-stage__photo" src={photo.small} alt="" /> : <span className="ar-stage__sphere" />}
        </div>
      )}
    </div>
  );
}
