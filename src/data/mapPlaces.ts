import type { RegionId } from './mapRegions';

/*
 * The atlas's finer detail: places that appear as the camera comes closer.
 *
 * Regions (mapRegions.ts) are the six chapters of the journey; places are the
 * towns, fortresses and landmarks inside them. They live apart because they
 * behave apart: a region is always on the map, a place only when the camera
 * is near enough for it to matter.
 *
 * ── Coordinates ──────────────────────────────────────────────────────────
 * Atlas space (see mapRegions.ts): x west → east, z north → south.
 * Only [x, z] is stored. The height is read from the terrain itself when the
 * place first appears (a ray straight down through the model), so a place on
 * a mountain stands on the mountain and a place on the plains on the plains.
 *
 * To refine one: open /map/?debug under `npm run dev`, click the terrain, and
 * copy the "MapPlace position: [x, z]" line from the console (Shift+click
 * logs only that line).
 */

export type MapPlaceCategory = 'city' | 'settlement' | 'fortress' | 'landmark' | 'natural' | 'ruin';

/** Which layer a place belongs to: `regional` appears first, `local` only up close. */
export type MapPlaceTier = 'regional' | 'local';

/** Every place has a name in each dictionary (`map.places.<id>.name`); the type keeps them in step. */
export type PlaceId =
  | 'annuminas' | 'old-forest' | 'caras-galadhon' | 'cair-andros' | 'nen-hithoel' | 'henneth-annun' | 'udun'
  | 'hobbiton' | 'buckland' | 'bree' | 'weathertop'
  | 'last-bridge' | 'ford-of-bruinen'
  | 'caradhras' | 'dimrill-dale' | 'lothlorien'
  | 'fangorn' | 'isengard' | 'edoras' | 'helms-deep' | 'dunharrow'
  | 'argonath' | 'amon-hen' | 'minas-tirith' | 'osgiliath' | 'pelargir' | 'dol-amroth'
  | 'dead-marshes' | 'black-gate' | 'minas-morgul' | 'cirith-ungol' | 'mount-doom' | 'barad-dur';

export type MapPlace = {
  id: PlaceId;
  parentRegion: RegionId;
  category: MapPlaceCategory;
  tier: MapPlaceTier;
  /** [x, z] in atlas space. Height comes from the terrain; never store it here. */
  position: [number, number];
  /**
   * Which side of its hairline the name sits on. Only for neighbours close
   * enough that centred names would collide.
   */
  label?: 'left' | 'right';
  /** How the camera frames the place when it is clicked; defaults below. */
  view?: {
    distance?: number;
    elevation?: number;
    azimuth?: number;
    /** Height above the terrain to frame the body of a tall miniature. */
    targetHeight?: number;
  };
};

/* ── Detail levels ─────────────────────────────────────────────────────── */

export type MapDetailLevel = 'overview' | 'regional' | 'local';

/**
 * Camera distance (camera → the point it looks at) at which each layer
 * appears. Region views sit at 3.6–4.2, so choosing a region enters REGIONAL;
 * Explore Region goes to 72% of that (2.6–3.0), so it enters LOCAL.
 * On portrait screens every distance is scaled by the same factor as the
 * region views themselves (mapCamera.ts).
 */
export const DETAIL = {
  regional: 5.2,
  local: 3.1,
  /** A layer leaves only this much further out than it arrived: no flicker at the edge. */
  hysteresis: 0.12,
  /**
   * In free exploration, only places this near the point the camera looks at
   * are shown, so zooming in reveals a neighbourhood, not the whole world.
   * About what those distances show of the land, plus a little for the 0.5
   * grid the look-at point is snapped to.
   */
  radius: { regional: 2.4, local: 1.6 },
} as const;

/** Clicking a place frames it like this, unless the place says otherwise. */
export const PLACE_VIEW = { distance: 2, elevation: 30 } as const;

/* ── Places ─────────────────────────────────────────────────────────────── */

/*
 * Third Age locations registered by eye to the relief, using the Brandywine,
 * Anduin, mountain crests and lakes as control points (Fonstad, regional maps).
 * Coordinates express geographic relationships at the scale of this model.
 */
export const MAP_PLACES: MapPlace[] = [
  /* The Shire / Eriador */
  { id: 'annuminas', parentRegion: 'shire', category: 'ruin', tier: 'local', position: [-2.33, -2.05] },
  { id: 'old-forest', parentRegion: 'shire', category: 'natural', tier: 'local', position: [-1.77, -1.24] },
  { id: 'hobbiton', parentRegion: 'shire', category: 'settlement', tier: 'local', position: [-2.3, -1.52], label: 'left', view: { distance: 1, elevation: 27 } },
  { id: 'buckland', parentRegion: 'shire', category: 'settlement', tier: 'local', position: [-1.83, -1.32], label: 'right' },
  { id: 'bree', parentRegion: 'shire', category: 'settlement', tier: 'regional', position: [-1.6, -1.43] },
  { id: 'weathertop', parentRegion: 'shire', category: 'ruin', tier: 'regional', position: [-1.27, -1.16] },

  /* Rivendell */
  { id: 'last-bridge', parentRegion: 'rivendell', category: 'landmark', tier: 'local', position: [-0.66, -1.38], label: 'left' },
  { id: 'ford-of-bruinen', parentRegion: 'rivendell', category: 'landmark', tier: 'local', position: [-0.38, -1.58], label: 'right' },

  /* Moria / the Misty Mountains */
  { id: 'caras-galadhon', parentRegion: 'moria', category: 'settlement', tier: 'local', position: [0.32, -0.57] },
  { id: 'caradhras', parentRegion: 'moria', category: 'natural', tier: 'local', position: [-0.24, -0.7] },
  { id: 'dimrill-dale', parentRegion: 'moria', category: 'natural', tier: 'local', position: [-0.1, -0.62], label: 'right' },
  { id: 'lothlorien', parentRegion: 'moria', category: 'landmark', tier: 'regional', position: [0.13, -0.68] },

  /* Rohan */
  { id: 'fangorn', parentRegion: 'rohan', category: 'natural', tier: 'local', position: [-0.18, 0.12] },
  { id: 'isengard', parentRegion: 'rohan', category: 'fortress', tier: 'regional', position: [-0.52, 0.43], view: { distance: 1.05, targetHeight: 0.05 } },
  { id: 'edoras', parentRegion: 'rohan', category: 'city', tier: 'regional', position: [0.04, 0.72], view: { distance: 1, elevation: 35 } },
  { id: 'helms-deep', parentRegion: 'rohan', category: 'fortress', tier: 'regional', position: [-0.42, 0.81] },
  { id: 'dunharrow', parentRegion: 'rohan', category: 'landmark', tier: 'local', position: [0.1, 1.04] },

  /* Gondor */
  { id: 'cair-andros', parentRegion: 'gondor', category: 'landmark', tier: 'local', position: [1.53, 1.31], label: 'left' },
  { id: 'nen-hithoel', parentRegion: 'gondor', category: 'natural', tier: 'local', position: [0.96, 0.6], label: 'right' },
  { id: 'henneth-annun', parentRegion: 'gondor', category: 'landmark', tier: 'local', position: [1.64, 1.1] },
  { id: 'argonath', parentRegion: 'gondor', category: 'landmark', tier: 'local', position: [0.94, 0.55], label: 'left' },
  { id: 'amon-hen', parentRegion: 'gondor', category: 'ruin', tier: 'local', position: [0.92, 0.66], label: 'right' },
  { id: 'minas-tirith', parentRegion: 'gondor', category: 'city', tier: 'regional', position: [1.43, 1.53], label: 'left', view: { distance: 1, elevation: 38, azimuth: 35, targetHeight: 0.05 } },
  { id: 'osgiliath', parentRegion: 'gondor', category: 'ruin', tier: 'regional', position: [1.54, 1.42], label: 'right' },
  { id: 'pelargir', parentRegion: 'gondor', category: 'city', tier: 'local', position: [1.16, 2.17] },
  { id: 'dol-amroth', parentRegion: 'gondor', category: 'city', tier: 'local', position: [-0.07, 1.78] },

  /* Mordor */
  { id: 'udun', parentRegion: 'mordor', category: 'natural', tier: 'local', position: [2.04, 0.84] },
  { id: 'dead-marshes', parentRegion: 'mordor', category: 'natural', tier: 'local', position: [1.49, 0.69], label: 'left' },
  { id: 'black-gate', parentRegion: 'mordor', category: 'fortress', tier: 'regional', position: [1.93, 0.74], label: 'right', view: { distance: 1, elevation: 38, targetHeight: 0.035 } },
  { id: 'minas-morgul', parentRegion: 'mordor', category: 'city', tier: 'local', position: [1.78, 1.48], label: 'left' },
  { id: 'cirith-ungol', parentRegion: 'mordor', category: 'fortress', tier: 'local', position: [1.88, 1.45], label: 'right' },
  // Anchor on the southeastern rim: the crater floor is hidden from the regional view.
  { id: 'mount-doom', parentRegion: 'mordor', category: 'natural', tier: 'regional', position: [2.358, 1.207], label: 'left' },
  { id: 'barad-dur', parentRegion: 'mordor', category: 'fortress', tier: 'regional', position: [2.68, 1.1], label: 'right', view: { distance: 1.12, elevation: 28, targetHeight: 0.10 } },
];
