import { STUDY_LOOKS } from '../../data/lore/artifacts';

/*
 * What the page tells the studio, and nothing more. The page writes here as
 * it scrolls (ArtifactStage.tsx); the scene reads it when it draws
 * (scene/ArtifactScene.tsx). Plain values: nothing per frame goes through React.
 */

/**
 * The sets the one canvas can show:
 *   dark   the door: silhouettes crossing a narrow strip of light
 *   ring   the One Ring, small, and its shadow, long
 *   stone  the Palantír under study
 *   and one for each sword, from its steel to the whole of it
 */
export type StageSet = 'dark' | 'ring' | 'stone' | SwordSet;
export type SwordSet = keyof typeof SWORD_SHOTS;

/** How many looks each sword gets, and by what share of its section the last one is there. */
export const SWORD_SHOTS = {
  anduril: { looks: 5, by: 0.68 },
  sting: { looks: 4, by: 0.66 },
  glamdring: { looks: 5, by: 0.85 },
} as const;

export const swordSet = (name: string | null | undefined): SwordSet | null => (name && name in SWORD_SHOTS ? (name as SwordSet) : null);

/** The stone's shots, in order: the study's looks, then the sea behind it, then the hands around it. */
export const SHOT = { origin: STUDY_LOOKS.length, bearers: STUDY_LOOKS.length + 1 } as const;

export const stage = {
  /** Null: no set is on screen, so nothing is drawn. */
  set: 'dark' as StageSet | null,
  /** How far the section on screen has been scrolled (0–1). */
  along: 0,
  /** The shot of the stone or of a sword, as a number between two of them. */
  shot: 0,
  /** How far the object has been carried up with its words, as a share of the screen's height. */
  lift: 0,
  /** The cursor, −1 to 1 from the centre. Zero on touch screens. */
  pointer: { x: 0, y: 0 },
  /** Object inspection: how far the reader has turned it, in degrees. */
  inspect: { on: false, az: 0, el: 0 },
};

/** How far the inspection may turn the object. Elegant limits: never under the table, never behind. */
export const INSPECT_LIMITS = { az: 55, minEl: -8, maxEl: 34 } as const;
