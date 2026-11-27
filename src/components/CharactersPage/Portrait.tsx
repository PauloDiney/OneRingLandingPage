import { useLanguage } from '../../hooks/useLanguage';
import type { Character } from '../../data/lore/characters';

/** The letter a placeholder shows: the name without its article (O Rei-bruxo → R, The Witch-king → W). */
export const initialOf = (name: string) => name.replace(/^(o|a|the)\s+/i, '').charAt(0).toUpperCase();

type Props = {
  character: Character;
  name: string;
  /** The `sizes` of the responsive image. */
  sizes: string;
  eager?: boolean;
};

/**
 * A 4:5 portrait, or, until its file exists, a dark frame holding the
 * character's initial. Both fill the frame they are put in.
 */
export function Portrait({ character, name, sizes, eager = false }: Props) {
  const { t } = useLanguage();
  const image = character.image;

  if (image) {
    return (
      <img
        className="ch-portrait__img"
        src={image.small}
        srcSet={image.small === image.src ? undefined : `${image.small} 768w, ${image.src} 1122w`}
        sizes={image.small === image.src ? undefined : sizes}
        alt=""
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        style={character.focus ? { objectPosition: character.focus } : undefined}
      />
    );
  }

  return (
    <span className="ch-portrait__empty">
      <span className="ch-portrait__initial" aria-hidden="true">
        {initialOf(name)}
      </span>
      <span className="ch-portrait__soon t-mono">{t('charactersPage.portraitSoon')}</span>
    </span>
  );
}
