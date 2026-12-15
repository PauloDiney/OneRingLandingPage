import type { ArtifactId } from '../../data/lore/artifacts';

/*
 * Contour drawings, as in an excavation record: what stands for an object
 * until its photograph arrives, and behind its name in the index. Plain
 * outlines from what the books say, and no ornament the books do not give.
 *
 * Each drawing follows the object's own proportions: swords are tall, Sting
 * lies on its side, the mail is a texture with no edge.
 */

const BOXES: Record<ArtifactId, string> = {
  'one-ring': '0 0 400 400',
  anduril: '0 0 200 1200',
  sting: '0 0 1200 220',
  glamdring: '0 0 220 1200',
  mithril: '0 0 1200 640',
  phial: '0 0 260 640',
  palantir: '0 0 400 400',
};

/** Rows of rings, each linked to its neighbours. */
const MAIL = Array.from({ length: 11 }, (_, row) =>
  Array.from({ length: 21 }, (_, col) => ({ x: col * 60 + (row % 2) * 30, y: row * 60 + 20, flip: row % 2 === 1 })),
).flat();

function Shape({ id }: { id: ArtifactId }) {
  switch (id) {
    case 'one-ring':
      return (
        <>
          <ellipse cx="200" cy="180" rx="150" ry="62" />
          <ellipse cx="200" cy="180" rx="132" ry="46" />
          <path d="M50 180v40c0 34 67 62 150 62s150-28 150-62v-40" />
        </>
      );
    case 'anduril':
      return (
        <>
          {/* Blade, fuller, guard, grip, pommel. */}
          <path d="M78 350 84 1110 100 1180 116 1110 122 350" />
          <path d="M100 830V1150" className="ar-drawing__fine" />
          <path d="M94 372V820M106 372V820" className="ar-drawing__fine" />
          <path d="M10 318c30 10 60 12 78 12h24c18 0 48-2 78-12l4 22c-32 12-66 16-82 16H88c-16 0-50-4-82-16z" />
          <path d="M90 330 88 100M110 330 112 100" />
          <path d="M89 130h22M89 160h22M89 190h22M89 220h22M89 250h22M89 280h22" className="ar-drawing__fine" />
          <circle cx="100" cy="68" r="33" />
          <circle cx="100" cy="68" r="13" className="ar-drawing__fine" />
          {/* Where it was once broken. */}
          <path d="M80 600 92 586 98 612 108 590 120 606" className="ar-drawing__scar" />
        </>
      );
    case 'sting':
      return (
        <>
          <path d="M330 84c150-20 330-30 520-6 130 16 230 24 310 34-80 12-180 22-310 36-190 20-370 10-520-10" />
          <path d="M330 111h740" className="ar-drawing__fine" />
          <path d="M318 46c14 20 18 44 18 65s-4 46-18 66l-20-8c10-18 14-38 14-58s-4-40-14-57z" />
          <path d="M306 92 92 88M306 130 92 134" />
          <path d="M270 92v38M235 91v40M200 90v42M165 90v42M130 89v44" className="ar-drawing__fine" />
          <path d="M92 82c-30 0-52 12-52 29s22 29 52 29z" />
        </>
      );
    case 'glamdring':
      return (
        <>
          <path d="M72 372c-6 180-2 418 10 608 6 90 14 160 28 200 14-40 22-110 28-200 12-190 16-428 10-608" />
          <path d="M110 380v740" className="ar-drawing__fine" />
          <path d="M18 300c20 26 52 40 92 40s72-14 92-40c8 30-10 66-54 72-24 4-52 4-76 0-44-6-62-42-54-72z" />
          <path d="M97 340 94 112M123 340 126 112" />
          <path d="M95 140l30 14M95 176l30 14M96 212l28 14M96 248l28 14M97 284l26 14" className="ar-drawing__fine" />
          <path d="M110 24 144 70 110 112 76 70z" />
        </>
      );
    case 'mithril':
      return (
        <>
          {MAIL.map(({ x, y, flip }, i) => (
            <ellipse key={i} cx={x} cy={y} rx="39" ry="33" transform={`rotate(${flip ? -24 : 24} ${x} ${y})`} />
          ))}
        </>
      );
    case 'phial':
      return (
        <>
          <path d="M116 150c-4 90-30 140-58 200-30 64-40 120-20 170 18 46 52 66 92 66s74-20 92-66c20-50 10-106-20-170-28-60-54-110-58-200" />
          <path d="M60 440c30 16 110 16 140 0" className="ar-drawing__fine" />
          <path d="M106 150h48M110 118h40l4 32h-48zM118 118c-6-20-4-44 12-64 16 20 18 44 12 64" />
        </>
      );
    case 'palantir':
      return (
        <>
          <circle cx="200" cy="200" r="150" />
          <path d="M108 120c22-30 56-48 92-50" className="ar-drawing__fine" />
        </>
      );
  }
}

type Props = {
  id: ArtifactId;
  /** Said to screen readers. Without it the drawing is decoration. */
  label?: string;
};

export function ArtifactDrawing({ id, label }: Props) {
  return (
    <svg
      className={`ar-drawing ar-drawing--${id}`}
      viewBox={BOXES[id]}
      fill="none"
      focusable="false"
      {...(id === 'mithril' ? { preserveAspectRatio: 'xMidYMid slice' } : {})}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      <Shape id={id} />
    </svg>
  );
}
