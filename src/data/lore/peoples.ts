import images from 'virtual:peoples-images';
import type { CharacterId } from './characters';
import type { ChronicleEntryId } from './chronicle';

/*
 * Povos: the free peoples. This file holds the structure (who made them,
 * who to meet, where they appear in the Chronicle, how long they live, how
 * far each elven kindred went); the words are in src/content/peoples.
 *
 * Pictures live in public/images/Peoples/<id>.webp, with a 960px copy for
 * phones (<id>-960.webp): `hero` (four hands on a map) and one pair of hands
 * per people (its id). A picture shows up as soon as its file is there;
 * until then the band shows the people's colour. Prompts:
 * planejamento/povos-imagens.md.
 */

export type PeopleId = 'elves' | 'men' | 'dwarves' | 'hobbits' | 'ents' | 'eagles';

/** Who made each people. Labels and lines in the content. */
export type MakerId = 'eru' | 'aule' | 'yavanna' | 'manwe';

export type People = {
  id: PeopleId;
  maker: MakerId;
  /** The people's colour: the band before its picture, its marks and its line. */
  tone: string;
  /** Characters to meet: each links to its page on /personagens/. */
  meet: CharacterId[];
  /** Where the people turns up in the Chronicle: each links to its line on /cronica/. */
  chronicle: ChronicleEntryId[];
};

export const PEOPLES: People[] = [
  {
    id: 'elves',
    maker: 'eru',
    tone: '#a9b4e0',
    meet: ['galadriel', 'elrond', 'legolas', 'arwen', 'feanor', 'luthien'],
    chronicle: ['awakening', 'great-journey', 'kinslaying', 'departure'],
  },
  {
    id: 'men',
    maker: 'eru',
    tone: '#d8bf82',
    meet: ['aragorn', 'boromir', 'faramir', 'eowyn', 'theoden', 'isildur', 'beren', 'turin'],
    chronicle: ['sun', 'edain', 'numenor', 'realms'],
  },
  {
    id: 'dwarves',
    maker: 'aule',
    tone: '#d9783c',
    meet: ['thorin', 'gimli'],
    chronicle: ['balrog', 'erebor', 'azanulbizar', 'hobbit'],
  },
  {
    id: 'hobbits',
    maker: 'eru',
    tone: '#9dbb6e',
    meet: ['frodo', 'sam', 'bilbo', 'gollum'],
    chronicle: ['shire', 'smeagol', 'party', 'war'],
  },
  {
    id: 'ents',
    maker: 'yavanna',
    tone: '#b0946a',
    meet: ['treebeard'],
    chronicle: ['war'],
  },
  {
    id: 'eagles',
    maker: 'manwe',
    tone: '#cfdbe4',
    meet: [],
    chronicle: ['wrath', 'hobbit', 'war'],
  },
];

/** The makers, in the order the chart draws them, and the peoples under each. */
export const MAKERS: { id: MakerId; peoples: PeopleId[] }[] = [
  { id: 'eru', peoples: ['elves', 'men', 'hobbits'] },
  { id: 'aule', peoples: ['dwarves'] },
  { id: 'yavanna', peoples: ['ents'] },
  { id: 'manwe', peoples: ['eagles'] },
];

/*
 * How far each elven kindred went on the road west. The road's stages, from
 * where the Elves woke to the Undying Lands; each kindred stops at one of
 * them. The Noldor reached Aman and came back in exile.
 */
export type RoadStage = 'cuivienen' | 'wilderland' | 'mountains' | 'beleriand' | 'coast' | 'aman';

export const ROAD: RoadStage[] = ['cuivienen', 'wilderland', 'mountains', 'beleriand', 'coast', 'aman'];

export type KindredId = 'avari' | 'nandor' | 'sindar' | 'falathrim' | 'teleri' | 'noldor' | 'vanyar';

export type Kindred = {
  id: KindredId;
  /** Where the kindred stopped. */
  stop: RoadStage;
  /** Saw the light of the Two Trees (the Calaquendi). */
  light?: boolean;
  /** Came back to Middle-earth (the Noldor's exile). */
  returned?: boolean;
};

/** Left to right: those who went least far first. */
export const KINDREDS: Kindred[] = [
  { id: 'avari', stop: 'cuivienen' },
  { id: 'nandor', stop: 'mountains' },
  { id: 'sindar', stop: 'beleriand' },
  { id: 'falathrim', stop: 'coast' },
  { id: 'teleri', stop: 'aman', light: true },
  { id: 'noldor', stop: 'aman', light: true, returned: true },
  { id: 'vanyar', stop: 'aman', light: true },
];

/*
 * How long a life lasts, in years: the ordinary span of each people (the
 * Appendices give these as rough figures). Elves and Ents leave the scale.
 */
export type LifespanId = 'men' | 'hobbits' | 'dunedain' | 'dwarves' | 'numenoreans' | 'ents' | 'elves';

export const LIFESPANS: { id: LifespanId; years: number | null; tone: string }[] = [
  { id: 'men', years: 75, tone: '#d8bf82' },
  { id: 'hobbits', years: 100, tone: '#9dbb6e' },
  { id: 'dunedain', years: 200, tone: '#c8b27a' },
  { id: 'dwarves', years: 250, tone: '#d9783c' },
  { id: 'numenoreans', years: 400, tone: '#7fa6c4' },
  { id: 'ents', years: null, tone: '#b0946a' },
  { id: 'elves', years: null, tone: '#a9b4e0' },
];

/** The scale of the lifespans chart, in years. */
export const LIFESPAN_SCALE = 500;

export type PeoplesImage = { src: string; small: string };

/** Four hands on a map (`hero`) and one pair of hands per people, once their files are in public/images/Peoples. */
export const peoplesImage = (id: 'hero' | PeopleId): PeoplesImage | undefined => images[id];
