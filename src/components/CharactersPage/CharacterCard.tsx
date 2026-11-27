import { useLanguage } from '../../hooks/useLanguage';
import { T, Text } from '../../i18n';
import { CHARACTERS, type Character } from '../../data/lore/characters';
import type { CharacterText } from '../../content/characters';
import { Portrait } from './Portrait';

type Props = {
  character: Character;
  text: CharacterText;
  onOpen: () => void;
};

/**
 * One character in the gallery: the portrait, then the name, the byname and
 * one line on who they are. The name is the control (a button inside the
 * heading); its hit area covers the whole card.
 */
export function CharacterCard({ character, text, onOpen }: Props) {
  const { t } = useLanguage();
  const number = String(CHARACTERS.indexOf(character) + 1).padStart(2, '0');

  return (
    <li className="ch-card" data-character={character.id}>
      {/* GSAP reveals the inner block; the li carries the column's offset. */}
      <article className="ch-card__inner">
        <div className="ch-card__frame">
          <Portrait character={character} name={text.name} sizes="(max-width: 899px) 50vw, 25vw" />
        </div>
        <p className="ch-card__meta">
          <span className="ch-card__num t-mono">{number}</span>
          <span className="ch-card__people t-label">
            <T k={`charactersPage.peoples.${character.people}`} />
          </span>
        </p>
        <h3 className="ch-card__name">
          <button
            type="button"
            className="ch-card__open"
            aria-haspopup="dialog"
            aria-label={t('charactersPage.detail.open', { name: `${text.name}, ${text.epithet}` })}
            onClick={onOpen}
            data-cursor={t('cursor.view')}
          >
            <Text>{text.name}</Text>
          </button>
        </h3>
        <p className="ch-card__epithet">
          <Text>{text.epithet}</Text>
        </p>
        <p className="ch-card__role">
          <Text>{text.role}</Text>
        </p>
      </article>
    </li>
  );
}
