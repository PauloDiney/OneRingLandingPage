import { useLanguage } from '../../hooks/useLanguage';
import { T, Text } from '../../i18n';
import { CHARACTERS, CHARACTER_ERAS, CHARACTER_TOTAL, type CharacterId } from '../../data/lore/characters';
import { useCharactersText } from '../../content/characters';

type Props = {
  onOpen: (id: CharacterId) => void;
};

/**
 * The door: a title, one promise, and the whole cast as a running line of
 * names, like the dramatis personae at the front of a play. Each name opens
 * its character.
 */
export function CharactersHero({ onOpen }: Props) {
  const { t } = useLanguage();
  const text = useCharactersText();

  return (
    <section id="characters-top" className="ch-hero" data-tone="dark" aria-labelledby="characters-title">
      <div className="ch-hero__glow" aria-hidden="true" />

      <div className="ch-hero__inner">
        <p className="ch-hero__kicker t-label">
          <span>
            <T k="brand.name" />
          </span>
          <span aria-hidden="true">/</span>
          <span>
            <T k="charactersPage.kicker" />
          </span>
        </p>

        <h1 id="characters-title" className="ch-hero__title">
          <span className="mask">
            <span className="ch-hero__line t-display">
              <T k="charactersPage.titleA" />
            </span>
          </span>
          <span className="mask">
            <span className="ch-hero__line ch-hero__line--em t-italic">
              <T k="charactersPage.titleB" />
            </span>
          </span>
        </h1>

        <p className="ch-hero__lead t-lead">
          <T k="charactersPage.lead" />
        </p>

        <p className="ch-hero__meta t-mono">
          <span>{t('charactersPage.count', { count: String(CHARACTER_TOTAL) })}</span>
          <span aria-hidden="true">·</span>
          <span>{t('charactersPage.ages', { count: String(CHARACTER_ERAS.length) })}</span>
        </p>
      </div>

      <nav className="ch-cast" aria-label={t('charactersPage.cast')}>
        <p className="ch-cast__label t-label" aria-hidden="true">
          <T k="charactersPage.cast" />
        </p>
        <ul className="ch-cast__list">
          {CHARACTERS.map((c) => (
            <li key={c.id} className="ch-cast__item">
              <button type="button" className="ch-cast__name" aria-haspopup="dialog" onClick={() => onOpen(c.id)} data-cursor={t('cursor.view')}>
                <Text>{text[c.id].name}</Text>
                {/* Two Gandalfs: the byname tells them apart. */}
                {c.id.startsWith('gandalf') && (
                  <span className="ch-cast__epithet">
                    {' '}
                    <Text>{text[c.id].epithet}</Text>
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
