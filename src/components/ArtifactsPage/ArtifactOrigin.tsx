import { T, Text } from '../../i18n';
import type { ArtifactsText } from '../../content/artifacts';

/** Where it came from: the stone stays in front, and behind it there is only a line of sea. */
export function ArtifactOrigin({ text }: { text: ArtifactsText }) {
  const { origin } = text;
  return (
    <section id="origin" className="ar-origin" data-stage="origin" data-tone="dark" aria-labelledby="origin-title">
      <div className="ar-origin__words" data-rise>
        <p className="t-mono">
          <T k="artifactsPage.origin" />
        </p>
        <h2 id="origin-title" className="ar-origin__title t-serif">
          <Text>{origin.title}</Text>
        </h2>
        {origin.text.map((paragraph, i) => (
          <p key={i} className="ar-origin__text">
            <Text>{paragraph}</Text>
          </p>
        ))}
      </div>
      <dl className="ar-origin__facts" data-rise>
        {origin.facts.map(({ label, value }) => (
          <div key={label}>
            <dt className="t-mono">
              <Text>{label}</Text>
            </dt>
            <dd className="t-serif">
              <Text>{value}</Text>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
