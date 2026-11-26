import { MAP_PLACES, type PlaceId } from './mapPlaces';
import { MAP_REGIONS, type RegionId } from './mapRegions';
import { MAP_LINK, REGIONS_LINK } from './sections';

/*
 * The Journey page (journey/index.html): ten stages of one road, in the order
 * they are crossed. The single source for the page — its stages, images,
 * framing, map links and route — so no component holds data of its own.
 *
 * Structure only. Every word (name, tagline, description, status, alt) is in
 * the dictionaries under `journeyPage.stages.<id>` (src/i18n/locales), so it
 * follows the language and the Elvish and Dwarvish script modes.
 */

export type StageId =
  | 'shire'
  | 'bree'
  | 'weathertop'
  | 'rivendell'
  | 'moria'
  | 'lothlorien'
  | 'rohan'
  | 'gondor'
  | 'mordor'
  | 'doom';

/**
 * How a stage feels, which decides how it is staged and moved
 * (components/JourneyPage/stageMotion.ts). The road grows harder in order.
 */
export type StageTheme =
  | 'home' // calm, open, light
  | 'unknown' // closer, colder
  | 'exposed' // danger, sky, isolation
  | 'refuge' // light returns, depth
  | 'deep' // descent, near-black
  | 'still' // silence after the dark
  | 'open' // wind, distance, horizon
  | 'monument' // order, scale, history
  | 'fading' // the light going out
  | 'end'; // the climax

/** Characters the narrative may one day follow stage by stage. Not shown yet. */
export type CharacterId = 'frodo' | 'sam' | 'merry' | 'pippin' | 'aragorn' | 'gandalf' | 'legolas' | 'gimli' | 'boromir' | 'gollum';

export type JourneyStage = {
  id: StageId;
  /** 00–09: the stage's place on the road, as the progress line counts it. */
  index: string;
  /**
   * The still. Source art: the ten images made for this page, kept in
   * /public/images/PageJourney/<Name>Journey.webp (1536×1024), beside a 960px
   * copy for phones.
   */
  image: { src: string; small: string; width: number; height: number };
  /** What must stay in frame when the image is cropped. Phones crop narrower, so they aim tighter. */
  focus: { desktop: string; mobile: string };
  theme: StageTheme;
  /** The atlas region this stage belongs to: /map/?region=<id> flies there. */
  mapRegion: RegionId;
  /** Where the stage sits on the 2D route, in atlas space [x (west→east), z (north→south)]. */
  route: [number, number];
  /** Prepared for a later layer of the page; nothing reads it yet. */
  relatedCharacters: CharacterId[];
};

const still = (name: string) => ({
  src: `/images/PageJourney/${name}Journey.webp`,
  small: `/images/PageJourney/${name}Journey-960.webp`,
  width: 1536,
  height: 1024,
});

/*
 * Route positions are read from the atlas itself (data/mapPlaces.ts and
 * data/mapRegions.ts), never copied: when a place is refined there, the
 * journey's route follows.
 */
const place = (id: PlaceId): [number, number] => {
  const found = MAP_PLACES.find((p) => p.id === id);
  if (!found) throw new Error(`journeyStages: no map place "${id}"`);
  return found.position;
};
const region = (id: RegionId): [number, number] => {
  const found = MAP_REGIONS.find((r) => r.id === id);
  if (!found) throw new Error(`journeyStages: no map region "${id}"`);
  return [found.position[0], found.position[2]];
};

const HOBBITS: CharacterId[] = ['frodo', 'sam', 'merry', 'pippin'];
const FELLOWSHIP: CharacterId[] = [...HOBBITS, 'aragorn', 'legolas', 'gimli', 'boromir'];

export const STAGES: JourneyStage[] = [
  {
    id: 'shire',
    index: '00',
    image: still('Shire'),
    focus: { desktop: '62% 58%', mobile: '72% 60%' },
    theme: 'home',
    mapRegion: 'shire',
    route: place('hobbiton'),
    relatedCharacters: [...HOBBITS, 'gandalf'],
  },
  {
    id: 'bree',
    index: '01',
    image: still('Bree'),
    focus: { desktop: '58% 55%', mobile: '76% 55%' },
    theme: 'unknown',
    mapRegion: 'shire',
    route: place('bree'),
    relatedCharacters: [...HOBBITS, 'aragorn'],
  },
  {
    id: 'weathertop',
    index: '02',
    image: still('Weathertop'),
    focus: { desktop: '60% 45%', mobile: '74% 42%' },
    theme: 'exposed',
    mapRegion: 'shire',
    route: place('weathertop'),
    relatedCharacters: [...HOBBITS, 'aragorn'],
  },
  {
    id: 'rivendell',
    index: '03',
    image: still('Rivendell'),
    focus: { desktop: '55% 45%', mobile: '52% 42%' },
    theme: 'refuge',
    mapRegion: 'rivendell',
    route: region('rivendell'),
    relatedCharacters: [...FELLOWSHIP, 'gandalf'],
  },
  {
    id: 'moria',
    index: '04',
    image: still('Moria'),
    focus: { desktop: '50% 50%', mobile: '42% 50%' },
    theme: 'deep',
    mapRegion: 'moria',
    route: region('moria'),
    relatedCharacters: [...FELLOWSHIP, 'gandalf'],
  },
  {
    id: 'lothlorien',
    index: '05',
    image: still('Lothlorien'),
    focus: { desktop: '55% 50%', mobile: '62% 50%' },
    theme: 'still',
    mapRegion: 'moria',
    route: place('lothlorien'),
    relatedCharacters: FELLOWSHIP,
  },
  {
    id: 'rohan',
    index: '06',
    image: still('Rohan'),
    focus: { desktop: '60% 55%', mobile: '79% 55%' },
    theme: 'open',
    mapRegion: 'rohan',
    route: region('rohan'),
    relatedCharacters: FELLOWSHIP,
  },
  {
    id: 'gondor',
    index: '07',
    image: still('Argonath'),
    focus: { desktop: '60% 40%', mobile: '62% 40%' },
    theme: 'monument',
    mapRegion: 'gondor',
    route: place('argonath'),
    relatedCharacters: FELLOWSHIP,
  },
  {
    id: 'mordor',
    index: '08',
    image: still('DeadMarshes'),
    focus: { desktop: '60% 50%', mobile: '76% 45%' },
    theme: 'fading',
    mapRegion: 'mordor',
    route: place('dead-marshes'),
    relatedCharacters: ['frodo', 'sam', 'gollum'],
  },
  {
    id: 'doom',
    index: '09',
    image: still('MountDoom'),
    focus: { desktop: '64% 40%', mobile: '70% 40%' },
    theme: 'end',
    mapRegion: 'mordor',
    route: place('mount-doom'),
    relatedCharacters: ['frodo', 'sam', 'gollum'],
  },
];

/** How many stages the road has, as the counter shows it: "03 / 10". */
export const STAGE_TOTAL = String(STAGES.length).padStart(2, '0');

/** The atlas, opened on a stage's region. */
export const journeyMapHref = (region: RegionId) => `${MAP_LINK.href}?region=${region}`;

/** Where the coda leads. */
export const JOURNEY_EXITS = { map: MAP_LINK.href, regions: REGIONS_LINK.href } as const;
