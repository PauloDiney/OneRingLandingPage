/*
 * Structure only. Every label is looked up in the dictionaries
 * (src/i18n/locales), so it follows the selected language.
 */

/** Top-level chapters of the page, in scroll order. Drives the side indicator. Labels: `sections.<id>`. */
export const SECTIONS = [
  { id: 'film', index: '01' },
  { id: 'journey', index: '02' },
  { id: 'regions', index: '03' },
  { id: 'ring', index: '04' },
  { id: 'mordor', index: '05' },
] as const;

/** Regions of Middle-earth: a page of its own (regions/index.html). */
export const REGIONS_LINK = { href: '/regions/' } as const;

/** "Comece aqui": the whole story in twelve chapters, the site's way in (comece/index.html). */
export const START_LINK = { href: '/comece/' } as const;

/** The Journey: a page of its own (journey/index.html). The home page keeps its own Journey chapter. */
export const JOURNEY_LINK = { href: '/journey/' } as const;

/** The interactive atlas: a page of its own (map/index.html). */
export const MAP_LINK = { href: '/map/' } as const;

/** Who is who: a page of its own (personagens/index.html). */
export const CHARACTERS_LINK = { href: '/personagens/' } as const;

/** The Chronicle: the ages and the dates that matter (cronica/index.html). */
export const CHRONICLE_LINK = { href: '/cronica/' } as const;

/** The timeline: every age on one line, at the head of the Chronicle. */
export const TIMELINE_LINK = { href: '/cronica/#linha-do-tempo' } as const;

/** The free peoples: who made them, how far they went, what their hands do (povos/index.html). */
export const PEOPLES_LINK = { href: '/povos/' } as const;

/** The Shadow: how evil spread through the ages, by the signs it left (sombra/index.html). */
export const SHADOW_LINK = { href: '/sombra/' } as const;

/** Weapons and artifacts: what remained of the ages (artifacts/index.html). */
export const ARTIFACTS_LINK = { href: '/artifacts/' } as const;

/** The pages a navigation entry can stand for (marked as current there). */
export type NavPage = 'home' | 'map' | 'regions' | 'journey' | 'start' | 'characters' | 'chronicle' | 'peoples' | 'shadow' | 'artifacts' | 'notFound';

export type NavGroupId = 'history' | 'world' | 'compendium';

export type NavItemId =
  | 'start'
  | 'journey'
  | 'chronicle'
  | 'timeline'
  | 'atlas'
  | 'regions'
  | 'peoples'
  | 'characters'
  | 'powers'
  | 'shadow'
  | 'artifacts'
  | 'languages';

/** An entry of a navigation group. Without `href` it is a page still to come, shown dimmed. */
export type NavItem = { id: NavItemId; href?: string; page?: NavPage };

export type NavGroup = { id: NavGroupId; index: string; items: NavItem[] };

/**
 * The primary navigation: three groups, the site's three questions — the
 * story (when), the world (where), the compendium (who and what). Labels:
 * `nav.groups.<id>`; each entry `nav.items.<id>.label` and `.desc`.
 */
export const NAV_GROUPS: NavGroup[] = [
  {
    id: 'history',
    index: '01',
    items: [
      { id: 'start', href: START_LINK.href, page: 'start' },
      { id: 'journey', href: JOURNEY_LINK.href, page: 'journey' },
      { id: 'chronicle', href: CHRONICLE_LINK.href, page: 'chronicle' },
      { id: 'timeline', href: TIMELINE_LINK.href },
    ],
  },
  {
    id: 'world',
    index: '02',
    items: [
      { id: 'atlas', href: MAP_LINK.href, page: 'map' },
      { id: 'regions', href: REGIONS_LINK.href, page: 'regions' },
      { id: 'peoples', href: PEOPLES_LINK.href, page: 'peoples' },
    ],
  },
  {
    id: 'compendium',
    index: '03',
    items: [
      { id: 'characters', href: CHARACTERS_LINK.href, page: 'characters' },
      { id: 'powers' },
      { id: 'shadow', href: SHADOW_LINK.href, page: 'shadow' },
      { id: 'artifacts', href: ARTIFACTS_LINK.href, page: 'artifacts' },
      { id: 'languages' },
    ],
  },
];

/** Labels, values and notes: `specs.items.<id>`. */
export const SPECS = [
  { id: 'object', index: '01' },
  { id: 'material', index: '02' },
  { id: 'origin', index: '03' },
  { id: 'destination', index: '04' },
] as const;

/** Journey figures. Labels and notes: `journey.stats.<id>`; numbers are formatted per locale. */
export const STATS = [
  { id: 'miles', value: 1779 },
  { id: 'months', value: 6 },
  { id: 'companions', value: 9 },
  { id: 'ring', value: 1 },
] as const;
