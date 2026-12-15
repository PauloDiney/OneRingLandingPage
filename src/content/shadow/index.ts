import { useLanguage } from '../../hooks/useLanguage';
import { shadowEn } from './en';
import { shadowPtBR } from './pt-BR';
import type { ShadowText } from './types';

const TEXT: Record<'en' | 'pt-BR', ShadowText> = { en: shadowEn, 'pt-BR': shadowPtBR };

/** The Shadow's text, in the reader's prose language (the script modes read English). */
export function useShadowText(): ShadowText {
  const { meta } = useLanguage();
  return TEXT[meta.prose];
}

export type { ShadowText, ShadowChapterText } from './types';
