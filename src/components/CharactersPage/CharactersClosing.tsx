import { useLanguage } from '../../hooks/useLanguage';
import { T } from '../../i18n';
import { JOURNEY_LINK, START_LINK } from '../../data/sections';

const DOORS = [
  { id: 'start', href: START_LINK.href },
  { id: 'journey', href: JOURNEY_LINK.href },
] as const;

/** After the gallery: the way into the story itself, and the note on what this site is not. */
export function CharactersClosing() {
  const { t } = useLanguage();

  return (
    <footer id="characters-end" className="ch-end" data-tone="dark" aria-labelledby="characters-end-title">
      <p className="ch-end__kicker t-label">
        <T k="charactersPage.end.kicker" />
      </p>
      <h2 id="characters-end-title" className="ch-end__title t-serif">
        <span className="mask">
          <span className="ch-end__line">
            <T k="charactersPage.end.line" />
          </span>
        </span>
      </h2>
      <p className="ch-end__sub t-lead">
        <T k="charactersPage.end.sub" />
      </p>

      <ul className="ch-end__doors">
        {DOORS.map((door, i) => (
          <li key={door.id}>
            <a className="ch-end__door" href={door.href} data-cursor={t('cursor.explore')}>
              <span className="ch-end__door-num t-mono">0{i + 1}</span>
              <span className="ch-end__door-name">
                <T k={`charactersPage.end.${door.id}`} />
              </span>
              <span className="ch-end__arrow" aria-hidden="true">
                →
              </span>
            </a>
          </li>
        ))}
      </ul>

      <p className="ch-end__legal script-exempt">
        <T k="legal.disclaimer" />
      </p>
    </footer>
  );
}
