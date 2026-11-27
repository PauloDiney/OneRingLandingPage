import type { CharacterId } from '../../data/lore/characters';

/** One character, in one prose language. */
export type CharacterText = {
  /** The name as readers of this language know it. */
  name: string;
  /** The name in the original English, only where it differs (Frodo Baggins, Treebeard). */
  original?: string;
  /** A title or byname: "the Grey", "Ring-bearer". */
  epithet: string;
  /** One line: who they are in the story. */
  role: string;
  /** Two or three sentences, for someone who has never read the books. */
  summary: string;
  /** Their people, as precisely as a newcomer needs it. */
  people: string;
  /** Where they live, or lived. */
  home: string;
};

export type CharactersText = Record<CharacterId, CharacterText>;
