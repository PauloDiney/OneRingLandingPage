import { useState } from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import { T, Text } from '../../i18n';
import { ARTIFACTS, artifactImage, type ArtifactId } from '../../data/lore/artifacts';
import type { ArtifactsText } from '../../content/artifacts';
import { ArtifactDrawing } from './ArtifactDrawing';

/** The collection as an index: one line a piece. Under the cursor, the piece itself shows faintly behind. */
export function ArtifactIndex({ text }: { text: ArtifactsText }) {
  const { t } = useLanguage();
  const [near, setNear] = useState<ArtifactId | null>(null);

  return (
    <section id="index" className="ar-index" data-tone="dark" aria-labelledby="index-title">
      <h2 id="index-title" className="t-mono" data-rise>
        <T k="artifactsPage.index.title" />
      </h2>

      <div className="ar-index__ghosts" aria-hidden="true">
        {ARTIFACTS.map(({ id }) => {
          const photo = artifactImage(id);
          return (
            <span key={id} className={`ar-index__ghost ${near === id ? 'is-on' : ''}`} data-ghost={id}>
              {photo ? near === id && <img src={photo.small} alt="" /> : <ArtifactDrawing id={id} />}
            </span>
          );
        })}
      </div>

      <ol className="ar-index__list" onMouseLeave={() => setNear(null)}>
        {ARTIFACTS.map(({ id, index, kind }) => (
          <li key={id} data-rise>
            <a
              href={`#${id}`}
              className="ar-index__row"
              aria-label={t('artifactsPage.index.go', { name: text.items[id].name })}
              onMouseEnter={() => setNear(id)}
              onFocus={() => setNear(id)}
              onBlur={() => setNear(null)}
            >
              <span className="t-mono">{index}</span>
              <span className="ar-index__name t-serif">
                <Text>{text.items[id].name}</Text>
              </span>
              <span className="ar-index__kind t-mono">
                <Text>{text.kinds[kind]}</Text>
                <span>
                  <Text>{text.items[id].age}</Text>
                </span>
              </span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}
