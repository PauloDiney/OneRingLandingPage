import { JOURNEY_LINK, MAP_LINK, REGIONS_LINK } from '../sections';
import type { EraId } from './eras';

/*
 * "Comece aqui": the whole story in twelve chapters, the spine the rest of
 * the site hangs from. This file holds the structure; the words are in
 * src/content/start/<language>.ts, one file per prose language, so a long
 * text never weighs on the interface dictionaries.
 */

export type StartChapterId =
  | 'music'
  | 'trees'
  | 'silmarils'
  | 'exile'
  | 'beren'
  | 'defeat'
  | 'earendil'
  | 'rings'
  | 'numenor'
  | 'hobbit'
  | 'war'
  | 'havens';

/** Where a chapter leads on the site today. Labels: `startPage.links.<id>`. */
export type StartLinkId = 'journey' | 'regions' | 'map';

export const START_LINKS: Record<StartLinkId, string> = {
  journey: JOURNEY_LINK.href,
  regions: REGIONS_LINK.href,
  map: MAP_LINK.href,
};

/** A picture as it is served: full size and a 960px copy for phones. */
export type StartImage = { src: string; small: string };

const still = (name: string): StartImage => ({
  src: `/images/PageStart/${name}Start.webp`,
  small: `/images/PageStart/${name}Start-960.webp`,
});

/**
 * How a chapter's scene moves beyond the common zoom (StartPage.tsx):
 * - `discord`: a second picture takes over as the reader scrolls (the Music).
 * - `light`: the cursor pulls the light between silver and gold (the Trees).
 * - `darkening`: the scene's light is drained, and a second picture is what is left (the Silmarils).
 * - `crossing`: the picture travels sideways, like the march (the exile).
 * - `sinking`: the world tilts and goes under, to black (Númenor).
 * - `lantern`: the cave is dark; the cursor is a lantern that finds the Ring.
 * - `dawn`: the morning breaks across the field as the reader scrolls (the War).
 * - `departure`: the view draws back from the ship into a golden light (the Havens).
 * - `enchant`: fireflies drift, and at Lúthien's song the scene falls asleep (Beren and Lúthien).
 * - `embers`: sparks rise from the burning city (the fall of Gondolin).
 * - `ascent`: the ship climbs into the sky as the reader scrolls (Eärendil).
 * - `heartbeat`: the Ring's glow beats like a heart (the Rings of Power).
 */
export type SceneEffect =
  | 'discord'
  | 'light'
  | 'darkening'
  | 'crossing'
  | 'sinking'
  | 'lantern'
  | 'dawn'
  | 'departure'
  | 'enchant'
  | 'embers'
  | 'ascent'
  | 'heartbeat';

export type StartScene = {
  image: StartImage;
  /** The second picture of `discord` and `darkening`. */
  after?: StartImage;
  effect?: SceneEffect;
  /** object-position: where the picture is anchored when cropped. */
  focus?: string;
  /** The same on phones, where a tall screen crops far more of a wide picture. */
  focusMobile?: string;
};

export type StartChapter = {
  id: StartChapterId;
  index: string;
  era: EraId;
  /** Pages of the site that take the chapter further. */
  links: StartLinkId[];
  /** The full-screen picture the chapter opens on. Chapters without one open on paper. */
  scene?: StartScene;
};

export const START_CHAPTERS: StartChapter[] = [
  { id: 'music', index: '01', era: 'elder', links: [], scene: { image: still('Music'), after: still('MusicDiscord'), effect: 'discord', focus: '60% 40%' } },
  { id: 'trees', index: '02', era: 'elder', links: [], scene: { image: still('Trees'), effect: 'light', focus: '62% 50%' } },
  { id: 'silmarils', index: '03', era: 'elder', links: [], scene: { image: still('Silmarils'), after: still('Darkening'), effect: 'darkening', focus: '58% 55%' } },
  { id: 'exile', index: '04', era: 'first', links: [], scene: { image: still('Exile'), effect: 'crossing', focus: '40% 55%' } },
  { id: 'beren', index: '05', era: 'first', links: [], scene: { image: still('Beren'), effect: 'enchant', focus: '55% 50%', focusMobile: '52% 50%' } },
  { id: 'defeat', index: '06', era: 'first', links: [], scene: { image: still('Gondolin'), effect: 'embers', focus: '50% 45%', focusMobile: '55% 45%' } },
  { id: 'earendil', index: '07', era: 'first', links: [], scene: { image: still('Earendil'), effect: 'ascent', focus: '65% 40%', focusMobile: '76% 40%' } },
  { id: 'rings', index: '08', era: 'second', links: ['regions'], scene: { image: still('Rings'), effect: 'heartbeat', focus: '60% 50%', focusMobile: '64% 50%' } },
  { id: 'numenor', index: '09', era: 'second', links: ['map'], scene: { image: still('Numenor'), effect: 'sinking', focus: '62% 45%' } },
  { id: 'hobbit', index: '10', era: 'third', links: ['map'], scene: { image: still('LostRing'), effect: 'lantern', focus: '70% 60%', focusMobile: '80% 60%' } },
  { id: 'war', index: '11', era: 'third', links: ['journey', 'regions'], scene: { image: still('War'), effect: 'dawn', focus: '55% 45%', focusMobile: '70% 45%' } },
  { id: 'havens', index: '12', era: 'third', links: ['map'], scene: { image: still('Havens'), effect: 'departure', focus: '40% 50%', focusMobile: '30% 50%' } },
];

export const START_TOTAL = '12';

/** The threads that run through every age. Text: src/content/start/<language>.ts (`threads`). */
export const START_THREADS = ['light', 'blood', 'blades', 'shadow'] as const;
export type StartThreadId = (typeof START_THREADS)[number];

/** A detail for each thread, where one has been made. */
export const START_THREAD_IMAGES: Partial<Record<StartThreadId, StartImage>> = {
  light: still('ThreadLight'),
  blood: still('ThreadBlood'),
  blades: still('ThreadBlades'),
  shadow: still('ThreadShadow'),
};

/** The door's picture: a lone traveller above the whole land, under the Evening Star. */
export const START_HERO: StartScene = { image: still('Hero'), focus: '70% 50%', focusMobile: '86% 50%' };
