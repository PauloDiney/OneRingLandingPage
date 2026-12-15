import { T, Text } from '../../i18n';
import type { ArtifactsText } from '../../content/artifacts';

/**
 * Material and craft: the lights come on. A sheet of paper with the object
 * measured and drawn, as a conservator would: in section on its table, and
 * from above, with the side to stand on. The lines draw themselves.
 */
export function ArtifactCraft({ text }: { text: ArtifactsText }) {
  const { craft } = text;
  const d = craft.drawing;
  return (
    <section id="craft" className="ar-craft" data-tone="light" aria-labelledby="craft-title">
      <header className="ar-craft__head" data-rise>
        <p className="t-mono">
          <T k="artifactsPage.craft" />
        </p>
        <h2 id="craft-title" className="t-serif">
          <Text>{craft.title}</Text>
        </h2>
      </header>

      {/* The notes beside it say everything the drawing shows. */}
      <div className="ar-craft__plates" aria-hidden="true">
        <figure className="ar-plate">
          <svg viewBox="0 0 640 560" fill="none">
            <path className="ar-plate__line" pathLength={1000} d="M60 420H196Q320 540 444 420H580V452L560 468H80L60 452Z" data-draw />
            <path className="ar-plate__line" pathLength={1000} d="M118 468L132 536M522 468L508 536" data-draw />
            <circle className="ar-plate__line ar-plate__line--main" pathLength={1000} cx="320" cy="326" r="152" data-draw />
            <path className="ar-plate__axis" d="M320 120V548M120 326H520" />
            <path
              className="ar-plate__line"
              pathLength={1000}
              d="M168 326V92M472 326V92M168 104H472M168 104l12-5v10zM472 104l-12-5v10z"
              data-draw
            />
            <path className="ar-plate__line" pathLength={1000} d="M222 242A130 130 0 0 1 292 200" data-draw />
          </svg>
          <span className="ar-plate__word ar-plate__word--width t-mono">
            <Text>{d.diameter}</Text>
          </span>
          <span className="ar-plate__word ar-plate__word--table t-mono">
            <Text>{d.table}</Text>
          </span>
          <figcaption className="t-mono">
            <Text>{d.section}</Text>
          </figcaption>
        </figure>

        <figure className="ar-plate">
          <svg viewBox="0 0 640 560" fill="none">
            <circle className="ar-plate__line" pathLength={1000} cx="320" cy="290" r="176" data-draw />
            <circle className="ar-plate__line ar-plate__line--main" pathLength={1000} cx="320" cy="290" r="96" data-draw />
            <path className="ar-plate__axis" d="M320 84V496" />
            <path className="ar-plate__line" pathLength={1000} d="M74 290H590M590 290l-14-6v12z" data-draw />
            <path className="ar-plate__line" pathLength={1000} d="M416 290L606 196M416 290L606 384" data-draw />
            <circle className="ar-plate__line" pathLength={1000} cx="56" cy="290" r="14" data-draw />
          </svg>
          <span className="ar-plate__word ar-plate__word--west t-mono">
            <b>
              <Text>{d.west}</Text>
            </b>
            <Text>{d.viewer}</Text>
          </span>
          <span className="ar-plate__word ar-plate__word--east t-mono">
            <b>
              <Text>{d.east}</Text>
            </b>
            <Text>{d.seen}</Text>
          </span>
          <figcaption className="t-mono">
            <Text>{d.plan}</Text>
          </figcaption>
        </figure>
      </div>

      <dl className="ar-craft__notes">
        {craft.notes.map(({ label, text: note }, i) => (
          <div key={label} data-rise>
            <dt>
              <span className="t-mono">0{i + 1}</span>
              <span className="t-serif">
                <Text>{label}</Text>
              </span>
            </dt>
            <dd>
              <Text>{note}</Text>
            </dd>
          </div>
        ))}
      </dl>
      <p className="ar-craft__sources">
        <Text>{craft.sources}</Text>
      </p>
    </section>
  );
}
