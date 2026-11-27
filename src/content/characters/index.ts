import { useLanguage } from '../../hooks/useLanguage';
import { charactersEn } from './en';
import { charactersPtBR } from './pt-BR';
import type { CharactersText } from './types';

const TEXT: Record<'en' | 'pt-BR', CharactersText> = { en: charactersEn, 'pt-BR': charactersPtBR };

/** The characters' text, in the reader's prose language (the script modes read English). */
export function useCharactersText(): CharactersText {
  const { meta } = useLanguage();
  return TEXT[meta.prose];
}

export type { CharactersText, CharacterText } from './types';
