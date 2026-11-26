import type { CSSProperties } from 'react';
import { STAGES, type StageId } from '../../data/journeyStages';

/*
 * The camera: one held screen behind the whole journey. The ten stills are
 * stacked here, in order, and each stage's scroll turns the one before into
 * the next (journeyMotion.ts) — the road is never shown as a list of
 * pictures, always as one view changing.
 *
 * Each plate has three layers the motion can own separately, so no two
 * scrubbed tweens ever fight over a property:
 *   .jr-plate         its arrival (opacity or clip-path) and, later, how it
 *                     is left behind (transform)
 *   .jr-plate__media  the arrival's camera move (transform)
 *   .jr-plate__img    the slow drift while the stage is on screen
 *   .jr-plate__tone   the stage's own light (opacity)
 *   .jr-plate__veil   the dark it falls into as the road moves on (opacity)
 *
 * Decorative here: each stage section carries its image's description in
 * reading order (JourneyStage.tsx).
 */

/** How wide each still is drawn: Argonath sits in a window on wide screens. */
const SIZES: Partial<Record<StageId, string>> = {
  gondor: '(max-width: 899px) 100vw, 62vw',
};

type Props = {
  /** Stages up to this index have their image requested; the rest wait. */
  reach: number;
  /** The stage on screen. Only reduced motion reads it (a simple cross-fade). */
  active: number;
};

export function JourneyBackdrop({ reach, active }: Props) {
  return (
    <div className="jr-backdrop" aria-hidden="true">
      {STAGES.map(({ id, image, focus }, i) => (
        <div key={id} className={`jr-plate jr-plate--${id} ${i === active ? 'is-current' : ''}`} data-plate={id}>
          <div className="jr-plate__media">
            {/* Always in the document (the motion is built on it from the start);
                only its source waits until the road comes near. */}
            <img
              className="jr-plate__img"
              src={i <= reach ? image.src : undefined}
              srcSet={i <= reach ? `${image.small} 960w, ${image.src} ${image.width}w` : undefined}
              sizes={SIZES[id] ?? '100vw'}
              width={image.width}
              height={image.height}
              alt=""
              decoding="async"
              fetchPriority={i === 0 ? 'high' : 'auto'}
              style={{ '--focus': focus.desktop, '--focus-m': focus.mobile } as CSSProperties}
            />
          </div>
          {id === 'gondor' && (
            <div className="jr-plate__rules">
              <span className="jr-plate__rule jr-plate__rule--top" />
              <span className="jr-plate__rule jr-plate__rule--bottom" />
              <span className="jr-plate__rule jr-plate__rule--left" />
              <span className="jr-plate__rule jr-plate__rule--right" />
            </div>
          )}
          <div className="jr-plate__tone" />
          <div className="jr-plate__veil" />
        </div>
      ))}
    </div>
  );
}
