import { useLanguage } from '../../hooks/useLanguage';
import { artifactsEn } from './en';
import { artifactsPtBR } from './pt-BR';
import type { ArtifactsText } from './types';

const TEXT: Record<'en' | 'pt-BR', ArtifactsText> = { en: artifactsEn, 'pt-BR': artifactsPtBR };

/** The collection's text, in the reader's prose language (the script modes read English). */
export function useArtifactsText(): ArtifactsText {
  const { meta } = useLanguage();
  return TEXT[meta.prose];
}

export type { ArtifactsText, ArtifactText } from './types';
