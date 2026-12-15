import artifactImages from 'virtual:artifact-images';
import { MAP_PLACES, type PlaceId } from '../mapPlaces';

/*
 * The collection: what the objects are, who held them and where one of them
 * went. Structure only; the words live in src/content/artifacts.
 *
 * Fields left out are left out on purpose: the books do not say, so neither
 * does the page.
 */

export type ArtifactId = 'one-ring' | 'anduril' | 'sting' | 'glamdring' | 'mithril' | 'phial' | 'palantir';

/** Ready for filters when the collection grows; for now only a label. */
export type ArtifactKind = 'ring' | 'weapon' | 'armor' | 'light' | 'stone';

export type Artifact = {
  id: ArtifactId;
  index: string;
  kind: ArtifactKind;
  /** The character sheets its bearers have (/personagens/#<id>). */
  people: string[];
};

export const ARTIFACTS: Artifact[] = [
  { id: 'one-ring', index: '01', kind: 'ring', people: ['sauron', 'isildur', 'gollum', 'bilbo', 'frodo'] },
  { id: 'anduril', index: '02', kind: 'weapon', people: ['isildur', 'aragorn'] },
  { id: 'sting', index: '03', kind: 'weapon', people: ['bilbo', 'frodo', 'sam'] },
  { id: 'glamdring', index: '04', kind: 'weapon', people: ['gandalf'] },
  { id: 'mithril', index: '05', kind: 'armor', people: ['thorin', 'bilbo', 'frodo'] },
  { id: 'phial', index: '06', kind: 'light', people: ['galadriel', 'frodo', 'sam'] },
  { id: 'palantir', index: '07', kind: 'stone', people: ['saruman', 'aragorn'] },
];

export const artifactById = (id: ArtifactId) => ARTIFACTS.find((a) => a.id === id)!;

/**
 * The photographs. Besides one per object, Andúril has two close-ups
 * (`anduril-blade`, `anduril-hilt`) and Narsil's shards come from the
 * Chronicle. Each is optional: without it, the object is a contour drawing.
 * The swords' are only shown where the studio's models cannot be (no WebGL).
 */
export type ArtifactPicture = ArtifactId | 'anduril-blade' | 'anduril-hilt';

export const artifactImage = (id: ArtifactPicture) => artifactImages[id];

/** Already on the site, and true to the objects: shown until (or beside) their own photographs. */
export const NARSIL_SHARDS = { src: '/images/Chronicle/second.webp', small: '/images/Chronicle/second-960.webp' } as const;
export const PHIAL_IN_HAND = {
  src: '/images/PageStart/ThreadLightStart.webp',
  small: '/images/PageStart/ThreadLightStart-960.webp',
} as const;

/* ── The object under study: the Palantír of Orthanc ─────────────────── */

/** The five looks of the study, from the surface outwards. One caption each. */
export const STUDY_LOOKS = ['surface', 'curve', 'edge', 'whole', 'within'] as const;
export type StudyLook = (typeof STUDY_LOOKS)[number];

/** Whose hands the Stone passed through, in order. `person`: has a character sheet. */
export const STONE_BEARERS = [
  { id: 'elendil' },
  { id: 'gondor' },
  { id: 'saruman', person: 'saruman' },
  { id: 'grima' },
  { id: 'pippin' },
  { id: 'aragorn', person: 'aragorn' },
] as const;
export type StoneBearerId = (typeof STONE_BEARERS)[number]['id'];

/** The atlas's own coordinates for a place, so the two can never disagree. */
const place = (id: PlaceId) => {
  const found = MAP_PLACES.find((p) => p.id === id)!;
  return { at: found.position, region: found.parentRegion };
};

/**
 * The Stone's road. The first two stops lie off the atlas, across the sea:
 * they have no coordinates there, only a side from which the line comes in.
 */
export const STONE_ROAD = [
  { id: 'aman', at: [-3.5, -0.15] as [number, number], offMap: true },
  { id: 'numenor', at: [-2.55, 1.85] as [number, number], offMap: true },
  { id: 'orthanc', ...place('isengard') },
  { id: 'hornburg', ...place('helms-deep') },
  { id: 'minas-tirith', ...place('minas-tirith') },
] as const;
export type StoneStopId = (typeof STONE_ROAD)[number]['id'];
