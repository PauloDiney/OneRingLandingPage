import type { EraId } from '../../data/lore/eras';
import type { ChronicleEntryId, ThirdBlock } from '../../data/lore/chronicle';

/** One line of the annals, in one prose language. */
export type ChronicleEntryText = {
  /** The date as this language writes it: "P.E. 455", "c. T.E. 1000", "Antes do tempo". */
  date: string;
  title: string;
  /** One or two sentences, for someone who has never read the books. */
  text: string;
};

/** How an age opens: its relic and a few lines on what the age was. */
export type ChronicleEraText = {
  /** The relic's name, under the picture. */
  relic: string;
  /** What the relic is and why it stands for the age. */
  relicNote: string;
  /** Two or three sentences: the age in a breath. */
  intro: string;
};

export type ChronicleText = {
  entries: Record<ChronicleEntryId, ChronicleEntryText>;
  eras: Record<EraId, ChronicleEraText>;
  blocks: Record<ThirdBlock, { name: string; span: string }>;
};
