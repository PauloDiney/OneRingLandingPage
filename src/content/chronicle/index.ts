import { useLanguage } from "../../hooks/useLanguage";
import { chronicleEn } from "./en";
import { chroniclePtBR } from "./pt-BR";
import type { ChronicleText } from "./types";

const TEXT: Record<"en" | "pt-BR", ChronicleText> = {
  en: chronicleEn,
  "pt-BR": chroniclePtBR,
};

/** The Chronicle's text, in the reader's prose language (the script modes read English). */
export function useChronicleText(): ChronicleText {
  const { meta } = useLanguage();
  return TEXT[meta.prose];
}

export type {
  ChronicleText,
  ChronicleEntryText,
  ChronicleEraText,
} from "./types";
