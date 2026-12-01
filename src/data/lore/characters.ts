import images from 'virtual:character-images';
import type { EraId } from './eras';

/*
 * Personagens: who is who. This file holds the structure; the words are in
 * src/content/characters/<language>.ts, one file per prose language.
 *
 * Portraits live in public/images/Characters/<id>.webp, with a 960px copy
 * for phones (<id>-960.webp). A portrait shows up as soon as its file is
 * there (vite.config.ts lists them); until then the card shows an initial.
 */

export type CharacterId =
  | 'gandalf'
  | 'gandalf-white'
  | 'frodo'
  | 'sam'
  | 'bilbo'
  | 'aragorn'
  | 'arwen'
  | 'legolas'
  | 'gimli'
  | 'boromir'
  | 'faramir'
  | 'galadriel'
  | 'elrond'
  | 'eowyn'
  | 'theoden'
  | 'saruman'
  | 'gollum'
  | 'treebeard'
  | 'thorin'
  | 'smaug'
  | 'witch-king'
  | 'sauron'
  | 'feanor'
  | 'luthien'
  | 'beren'
  | 'turin'
  | 'earendil'
  | 'morgoth'
  | 'annatar'
  | 'isildur';

/** The peoples the gallery can be filtered by. Labels: `charactersPage.peoples.<id>`. */
export type PeopleId = 'hobbits' | 'men' | 'elves' | 'dwarves' | 'ainur' | 'others';

export const PEOPLES: PeopleId[] = ['hobbits', 'men', 'elves', 'dwarves', 'ainur', 'others'];

/**
 * The ages in the order the gallery tells them: from the story everyone
 * knows back to the legends behind it.
 */
export const CHARACTER_ERAS: EraId[] = ['third', 'second', 'first', 'elder'];

/** A portrait as it is served: full size and a 960px copy for phones. */
export type CharacterImage = { src: string; small: string };

export type Character = {
  id: CharacterId;
  /** The age the character belongs to in the gallery (where their story is told). */
  era: EraId;
  people: PeopleId;
  /** Present once public/images/Characters/<id>.webp exists. */
  image?: CharacterImage;
  /** Where the eyes are in the portrait, in percent of its width and height: the hero's wall crops to them. */
  eyes: [number, number];
  /** object-position of the portrait inside its 4:5 frame, when it needs one. */
  focus?: string;
};

/** Where the eyes sit in each portrait (measured on the files in public/images/Characters). */
const EYES: Record<CharacterId, [number, number]> = {
  annatar: [60, 15],
  aragorn: [60, 22],
  arwen: [58, 21],
  beren: [55, 19],
  bilbo: [55, 20],
  boromir: [60, 20],
  earendil: [65, 15],
  elrond: [66, 17],
  eowyn: [52, 19],
  faramir: [60, 23],
  feanor: [56, 16],
  frodo: [55, 22],
  galadriel: [58, 22],
  gandalf: [55, 26],
  'gandalf-white': [55, 22],
  gimli: [56, 18],
  gollum: [60, 18],
  isildur: [62, 20],
  legolas: [60, 21],
  luthien: [58, 17],
  morgoth: [57, 16],
  sam: [54, 23],
  saruman: [60, 18],
  smaug: [57, 20],
  theoden: [52, 19],
  thorin: [60, 19],
  treebeard: [55, 22],
  turin: [55, 22],
  'witch-king': [70, 16],
  sauron: [50, 20],
};

const character = (id: CharacterId, era: EraId, people: PeopleId, focus?: string): Character => ({
  id,
  era,
  people,
  image: images[id],
  eyes: EYES[id],
  focus,
});

export const CHARACTERS: Character[] = [
  // The Third Age: The Hobbit and The Lord of the Rings.
  character('gandalf', 'third', 'ainur'),
  character('gandalf-white', 'third', 'ainur'),
  character('frodo', 'third', 'hobbits'),
  character('sauron', 'third', 'ainur'),
  character('sam', 'third', 'hobbits'),
  character('bilbo', 'third', 'hobbits'),
  character('aragorn', 'third', 'men'),
  character('arwen', 'third', 'elves'),
  character('legolas', 'third', 'elves'),
  character('gimli', 'third', 'dwarves'),
  character('boromir', 'third', 'men'),
  character('faramir', 'third', 'men'),
  character('galadriel', 'third', 'elves'),
  character('elrond', 'third', 'elves'),
  character('eowyn', 'third', 'men'),
  character('theoden', 'third', 'men'),
  character('saruman', 'third', 'ainur'),
  character('gollum', 'third', 'hobbits'),
  character('treebeard', 'third', 'others'),
  character('thorin', 'third', 'dwarves'),
  character('smaug', 'third', 'others'),
  character('witch-king', 'third', 'others'),
  // The Second Age.
  character('annatar', 'second', 'ainur'),
  character('isildur', 'second', 'men'),
  // The First Age.
  character('luthien', 'first', 'elves'),
  character('beren', 'first', 'men'),
  character('turin', 'first', 'men'),
  character('earendil', 'first', 'elves'),
  // The Elder Days.
  character('feanor', 'elder', 'elves'),
  character('morgoth', 'elder', 'ainur'),
];

export const CHARACTER_TOTAL = CHARACTERS.length;
