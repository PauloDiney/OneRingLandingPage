import { useState } from 'react';
import { T, Text } from '../../i18n';
import { CHARACTERS_LINK, CHRONICLE_LINK } from '../../data/sections';
import { SHADOW_CHAPTERS, type ServantId, type ShadowChapter as Chapter } from '../../data/lore/shadow';
import type { ShadowText } from '../../content/shadow';
import type { CharactersText } from '../../content/characters';
import type { ChronicleText } from '../../content/chronicle';

type Props = {
  chapter: Chapter;
  text: ShadowText;
  names: CharactersText;
  annals: ChronicleText;
};

/**
 * One chapter: a screen for the sign (the picture, its name and what is
 * seen), then the words, on the side the Shadow comes from, and the servants
 * born of that time, waiting in the dark until someone asks.
 */
export function ShadowChapter({ chapter, text, names, annals }: Props) {
  const line = text.chapters[chapter.id];
  const number = String(SHADOW_CHAPTERS.indexOf(chapter) + 1).padStart(2, '0');
  const [open, setOpen] = useState<ServantId | null>(null);

  return (
    <section
      id={chapter.id}
      className="sb-chapter"
      data-chapter={chapter.id}
      data-side={chapter.side}
      data-tone={chapter.id === 'deceiver' ? 'light' : 'dark'}
      aria-labelledby={`sb-${chapter.id}`}
    >
      <header className="sb-chapter__open">
        <div className="sb-veil">
          <p className="sb-chapter__when t-label">
            <span className="t-mono">{number}</span>
            <Text>{line.when}</Text>
          </p>
          <h2 id={`sb-${chapter.id}`} className="sb-chapter__title t-serif">
            <span className="mask">
              <span className="sb-chapter__line">
                <Text>{line.title}</Text>
              </span>
            </span>
          </h2>
          <p className="sb-chapter__sign t-lead">
            <Text>{line.sign}</Text>
          </p>
        </div>
      </header>

      <div className="sb-chapter__words sb-veil">
        {line.text.map((paragraph, i) => (
          <p key={i} className="sb-chapter__text">
            <Text>{paragraph}</Text>
          </p>
        ))}

        {line.alone && (
          <p className="sb-alone t-lead">
            <Text>{line.alone}</Text>
          </p>
        )}

        {chapter.servants.length > 0 && (
          <div className="sb-servants">
            <h3 className="sb-sub t-label">
              <T k="shadowPage.servants" />
            </h3>
            <ul>
              {chapter.servants.map((id) => {
                const shown = open === id;
                return (
                  <li key={id} className={`sb-servant${shown ? ' is-open' : ''}`}>
                    <h4>
                      <button
                        type="button"
                        className="sb-servant__name t-serif"
                        aria-expanded={shown}
                        aria-controls={`sb-servant-${id}`}
                        onClick={() => setOpen(shown ? null : id)}
                      >
                        <Text>{text.servants[id].name}</Text>
                        <span className="sb-servant__mark" aria-hidden="true" />
                      </button>
                    </h4>
                    <div id={`sb-servant-${id}`} className="sb-servant__more" inert={!shown}>
                      <p>
                        <Text>{text.servants[id].text}</Text>
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <div className="sb-more">
          <h3 className="sb-sub t-label">
            <T k="shadowPage.meet" />
          </h3>
          <p className="sb-links">
            {chapter.meet.map((id) => (
              <a key={id} className="sb-link" href={`${CHARACTERS_LINK.href}#${id}`}>
                <Text>{names[id].name}</Text>
                <span aria-hidden="true"> ↗</span>
              </a>
            ))}
          </p>
          <h3 className="sb-sub t-label">
            <T k="shadowPage.chronicle" />
          </h3>
          <p className="sb-links">
            {chapter.chronicle.map((id) => (
              <a key={id} className="sb-link" href={`${CHRONICLE_LINK.href}#ano-${id}`}>
                <Text>{annals.entries[id].title}</Text>
                <span aria-hidden="true"> ↗</span>
              </a>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
