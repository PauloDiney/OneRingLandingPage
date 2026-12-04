import { useLanguage } from '../../hooks/useLanguage';
import { peoplesEn } from './en';
import { peoplesPtBR } from './pt-BR';
import type { PeoplesText } from './types';

const TEXT: Record<'en' | 'pt-BR', PeoplesText> = { en: peoplesEn, 'pt-BR': peoplesPtBR };

/** The peoples' text, in the reader's prose language (the script modes read English). */
export function usePeoplesText(): PeoplesText {
  const { meta } = useLanguage();
  return TEXT[meta.prose];
}

export type { PeoplesText, PeopleText } from './types';
