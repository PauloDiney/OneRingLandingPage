import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { gsap } from '../../lib/gsap';
import { useLanguage } from '../../hooks/useLanguage';
import { T, Text } from '../../i18n';
import { ARTIFACTS, STUDY_LOOKS, artifactById } from '../../data/lore/artifacts';
import type { ArtifactsText } from '../../content/artifacts';
import { INSPECT_LIMITS, stage } from './stage';

type Props = {
  text: ArtifactsText;
  /** The studio is drawing: the object can be picked up. */
  live: boolean;
};

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const total = String(ARTIFACTS.length).padStart(2, '0');

/** Turns the object in hand, within limits (degrees, from its resting view). */
function turn(az: number, el: number) {
  stage.inspect.az = clamp(stage.inspect.az + az, -INSPECT_LIMITS.az, INSPECT_LIMITS.az);
  stage.inspect.el = clamp(stage.inspect.el + el, INSPECT_LIMITS.minEl, INSPECT_LIMITS.maxEl);
}

/**
 * The object study. The scroll is the camera: it starts so close to the
 * Palantír that there is only black stone, and backs away until the stone
 * turns out to be a sphere, and the sphere turns out to be looking.
 */
export function ArtifactStudy({ text, live }: Props) {
  const { t } = useLanguage();
  const panel = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const grab = useRef<{ x: number; y: number } | null>(null);
  const [look, setLook] = useState(0);
  const [inspecting, setInspecting] = useState(false);
  const item = text.items.palantir;

  // Which caption belongs to the shot on screen: state changes only when it does.
  useEffect(() => {
    let current = 0;
    const tick = () => {
      if (stage.set !== 'stone') return;
      const next = Math.min(STUDY_LOOKS.length - 1, Math.round(stage.shot));
      if (next !== current) setLook((current = next));
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);

  const leave = useCallback(() => {
    setInspecting(false);
    button.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const el = panel.current;
    if (!inspecting || !el) return;
    const root = document.documentElement;
    stage.inspect = { on: true, az: 0, el: 0 };
    root.classList.add('ar-inspecting');
    el.focus({ preventScroll: true });
    // The page holds still while the object is in hand.
    const hold = (e: Event) => e.preventDefault();
    el.addEventListener('wheel', hold, { passive: false });
    el.addEventListener('touchmove', hold, { passive: false });
    return () => {
      stage.inspect.on = false;
      root.classList.remove('ar-inspecting');
      el.removeEventListener('wheel', hold);
      el.removeEventListener('touchmove', hold);
    };
  }, [inspecting]);

  // The studio went away mid-inspection (a lost context): so does the panel.
  useEffect(() => {
    if (!live) setInspecting(false);
  }, [live]);

  const onKey = (e: KeyboardEvent) => {
    const step = ({ ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, 4], ArrowDown: [0, -4] } as Record<string, [number, number]>)[
      e.key
    ];
    const exit = panel.current?.querySelector('button');
    if (step) {
      e.preventDefault();
      turn(...step);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      leave();
    } else if (e.key === 'Tab') {
      // One control in the panel: focus stays between it and the panel itself.
      e.preventDefault();
      (document.activeElement === exit ? panel.current : exit)?.focus();
    } else if ([' ', 'PageDown', 'PageUp', 'Home', 'End'].includes(e.key) && e.target !== exit) e.preventDefault();
  };
  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    grab.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: ReactPointerEvent) => {
    if (!grab.current) return;
    turn((grab.current.x - e.clientX) * 0.22, (e.clientY - grab.current.y) * 0.16);
    grab.current = { x: e.clientX, y: e.clientY };
  };
  const onUp = () => {
    grab.current = null;
  };

  return (
    <section id="palantir" className="ar-study" data-stage="study" data-tone="dark" aria-labelledby="study-title">
      <div className="ar-study__frame" data-look={STUDY_LOOKS[look]}>
        <p className="ar-study__label t-mono">
          <T k="artifactsPage.study.label" />
          <span>
            {artifactById('palantir').index} / {total}
          </span>
        </p>

        <h2 id="study-title" className="ar-study__name t-serif">
          <Text>{item.name}</Text>
        </h2>

        {STUDY_LOOKS.map((id, i) => (
          <div key={id} className={`ar-look ar-look--${id} ${i === look ? 'is-on' : ''}`}>
            <h3 className="ar-look__title t-serif">
              <Text>{text.study[id].title}</Text>
            </h3>
            <p className="ar-look__text">
              <Text>{text.study[id].text}</Text>
            </p>
            {id === 'whole' && (
              <>
                <dl className="ar-look__facts">
                  {(
                    [
                      ['artifactsPage.collection.material', item.material],
                      ['artifactsPage.collection.age', item.age],
                      ['artifactsPage.collection.maker', item.maker],
                      ['artifactsPage.collection.remains', item.remains],
                    ] as const
                  ).map(([k, value], n) => (
                    <div key={k}>
                      <dt className="t-mono">
                        0{n + 1} / <T k={k} />
                      </dt>
                      <dd>
                        <Text>{value}</Text>
                      </dd>
                    </div>
                  ))}
                </dl>
                {live && (
                  <button
                    ref={button}
                    type="button"
                    className="ar-explore t-label"
                    onClick={() => setInspecting(true)}
                    tabIndex={i === look ? 0 : -1}
                  >
                    <T k="artifactsPage.study.explore" /> <span aria-hidden="true">→</span>
                  </button>
                )}
              </>
            )}
          </div>
        ))}
      </div>

      {inspecting && (
        <div
          ref={panel}
          className="ar-inspect"
          role="dialog"
          aria-modal="true"
          aria-label={t('artifactsPage.study.dialog')}
          tabIndex={-1}
          onKeyDown={onKey}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        >
          <p className="ar-inspect__hint t-mono">
            <T k="artifactsPage.study.hint" />
          </p>
          <button type="button" className="ar-inspect__exit t-label" onClick={leave}>
            <span aria-hidden="true">×</span> <T k="artifactsPage.study.exit" />
          </button>
        </div>
      )}
    </section>
  );
}
