import { useLanguage } from '../../hooks/useLanguage';
import { startEn } from './en';
import { startPtBR } from './pt-BR';
import type { StartText } from './types';

const TEXT: Record<'en' | 'pt-BR', StartText> = { en: startEn, 'pt-BR': startPtBR };

/** The start page's long text, in the reader's prose language (the script modes read English). */
export function useStartText(): StartText {
  const { meta } = useLanguage();
  return TEXT[meta.prose];
}

export type { StartText, StartChapterText } from './types';
