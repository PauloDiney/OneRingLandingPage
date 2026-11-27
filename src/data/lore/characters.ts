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
  /** object-position of the portrait inside its 4:5 frame, when it needs one. */
  focus?: string;
};

const character = (id: CharacterId, era: EraId, people: PeopleId, focus?: string): Character => ({
  id,
  era,
  people,
  image: images[id],
  focus,
});

export const CHARACTERS: Character[] = [
  // The Third Age: The Hobbit and The Lord of the Rings.
  character('gandalf', 'third', 'ainur'),
  character('gandalf-white', 'third', 'ainur'),
  character('frodo', 'third', 'hobbits'),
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
