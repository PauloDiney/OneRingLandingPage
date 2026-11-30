import { MAP_PLACES, type PlaceId } from './mapPlaces';
import { MAP_REGIONS } from './mapRegions';

/*
 * What grows on the atlas beyond the four great forests baked into the model
 * (Mirkwood, Fangorn, Lothlórien and the Old Forest): the lesser woods of the
 * maps of the Third Age, the groves and lone trees of the open country, the
 * pines on the foothills and the stones on the slopes.
 *
 * Coordinates are atlas space [x, z] (x west → east, z north → south), as in
 * mapPlaces.ts. Heights come from the relief. To place a wood, open
 * /map/?debug under `npm run dev` and Shift+click its outline.
 */

export type WoodKind = 'broadleaf' | 'conifer' | 'mixed';

export type Wood = {
  id: string;
  kind: WoodKind;
  /** Outline, clockwise or not. */
  outline: [number, number][];
  /** Trees per square atlas unit at full cover. */
  density: number;
};

/** The named woods, after the maps of the Third Age. */
export const WOODS: Wood[] = [
  // Eriador.
  { id: 'old-forest', kind: 'broadleaf', density: 5200, outline: [[-1.96, -1.33], [-1.78, -1.37], [-1.64, -1.3], [-1.66, -1.13], [-1.8, -1.09], [-1.95, -1.16]] },
  { id: 'woody-end', kind: 'broadleaf', density: 3600, outline: [[-2.24, -1.46], [-2.08, -1.47], [-2.03, -1.38], [-2.13, -1.33], [-2.24, -1.37]] },
  { id: 'bindbole-wood', kind: 'broadleaf', density: 3400, outline: [[-2.4, -1.72], [-2.27, -1.73], [-2.25, -1.65], [-2.37, -1.63]] },
  { id: 'chetwood', kind: 'mixed', density: 4200, outline: [[-1.58, -1.6], [-1.42, -1.62], [-1.36, -1.52], [-1.44, -1.45], [-1.56, -1.48]] },
  { id: 'trollshaws', kind: 'conifer', density: 4400, outline: [[-0.66, -1.72], [-0.44, -1.78], [-0.34, -1.68], [-0.4, -1.52], [-0.58, -1.48], [-0.68, -1.58]] },
  { id: 'hollin', kind: 'mixed', density: 1600, outline: [[-0.7, -0.95], [-0.42, -0.98], [-0.33, -0.78], [-0.46, -0.6], [-0.66, -0.66], [-0.74, -0.8]] },
  { id: 'minhiriath', kind: 'broadleaf', density: 900, outline: [[-2.2, -0.55], [-1.6, -0.7], [-1.25, -0.4], [-1.45, 0.0], [-2.05, -0.05]] },
  // Rohan and Gondor.
  { id: 'firien-wood', kind: 'mixed', density: 4000, outline: [[0.66, 1.12], [0.84, 1.1], [0.88, 1.2], [0.76, 1.26], [0.64, 1.21]] },
  { id: 'druadan-forest', kind: 'broadleaf', density: 4200, outline: [[1.06, 1.34], [1.28, 1.3], [1.36, 1.42], [1.26, 1.5], [1.08, 1.47]] },
  { id: 'north-ithilien', kind: 'broadleaf', density: 3800, outline: [[1.57, 0.94], [1.72, 0.92], [1.77, 1.15], [1.74, 1.36], [1.62, 1.36], [1.58, 1.15]] },
  { id: 'south-ithilien', kind: 'broadleaf', density: 3400, outline: [[1.6, 1.58], [1.74, 1.6], [1.76, 1.82], [1.7, 1.98], [1.6, 1.92], [1.58, 1.75]] },
  { id: 'lebennin', kind: 'broadleaf', density: 900, outline: [[0.55, 1.7], [1.1, 1.75], [1.2, 2.05], [0.75, 2.1], [0.5, 1.95]] },
  // The great forests (until Etapa 3 they were baked into the GLB as 3D trees; the
  // outlines are the ones scripts/remodel-map.py paints into the land cover).
  { id: 'mirkwood', kind: 'mixed', density: 1500, outline: [[0.72, -2.69], [1.24, -2.77], [1.47, -2.54], [1.54, -2.27], [1.78, -2.05], [1.82, -1.58], [1.66, -1.28], [1.43, -1.24], [1.48, -1.08], [1.69, -1.1], [1.71, -0.84], [1.56, -0.57], [1.19, -0.49], [0.79, -0.58], [0.67, -0.73], [0.89, -1.09], [0.94, -1.37], [0.81, -1.7], [0.7, -2.05], [0.61, -2.43]] },
  { id: 'fangorn', kind: 'broadleaf', density: 3600, outline: [[-0.46, -0.05], [-0.31, -0.18], [-0.08, -0.2], [0.11, -0.13], [0.16, 0.08], [0.1, 0.26], [-0.08, 0.3], [-0.19, 0.4], [-0.4, 0.38], [-0.51, 0.18]] },
  { id: 'lothlorien', kind: 'broadleaf', density: 4200, outline: [[-0.1, -0.75], [0.1, -0.83], [0.32, -0.79], [0.41, -0.69], [0.35, -0.55], [0.23, -0.56], [0.06, -0.61], [-0.1, -0.65]] },
  // Rhovanion.
  { id: 'east-bight-edge', kind: 'mixed', density: 1200, outline: [[0.55, -1.0], [0.68, -1.05], [0.72, -0.62], [0.6, -0.55]] },
];

/** Open country with no trees, or nearly none (each with the share of trees it keeps). */
export const OPEN: { id: string; keep: number; outline: [number, number][] }[] = [
  { id: 'rohan', keep: 0.12, outline: [[-0.54, 0.45], [-0.2, 0.28], [0.72, -0.06], [0.98, 0.14], [0.89, 0.76], [1.02, 1.01], [0.48, 0.91], [-0.08, 0.87], [-0.49, 0.72]] },
  { id: 'brown-lands', keep: 0, outline: [[0.61, -0.46], [1.63, -0.39], [1.86, -0.14], [1.5, 0.24], [0.93, 0.16], [0.76, -0.1]] },
  { id: 'dead-marshes', keep: 0, outline: [[1.23, 0.72], [1.39, 0.55], [1.67, 0.53], [1.78, 0.66], [1.65, 0.83], [1.36, 0.85]] },
  { id: 'dagorlad', keep: 0, outline: [[1.6, 0.4], [1.95, 0.35], [2.05, 0.62], [1.8, 0.72], [1.6, 0.6]] },
  { id: 'mordor', keep: 0, outline: [[1.8, 0.7], [2.05, 0.57], [2.82, 0.76], [3.51, 0.71], [4.32, 0.49], [4.41, 1.75], [4.0, 2.37], [3.12, 2.65], [2.06, 2.46], [1.8, 2.19]] },
];

/** Room kept clear around every place and landmark, in atlas units. */
export const CLEARING = 0.045;

// These miniatures extend beyond the standard clearing (the mill, Bree-hill,
// city walls or gate towers). Radii include the outermost masonry and roofs.
const footprints: Partial<Record<PlaceId, number>> = {
  hobbiton: 0.062, bree: 0.072, 'minas-tirith': 0.082, 'barad-dur': 0.056, 'black-gate': 0.064,
};
export const CLEARINGS = [
  ...MAP_PLACES.map(({ id, position: [x, z] }) => ({ x, z, radius: footprints[id] ?? CLEARING })),
  ...MAP_REGIONS.map(({ position: [x, , z] }) => ({ x, z, radius: CLEARING })),
];
