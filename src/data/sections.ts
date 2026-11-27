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

/** "Comece aqui": the whole story in twelve chapters, the site's way in (comece/index.html). Label: `nav.start`. */
export const START_LINK = { href: '/comece/', index: '00' } as const;

/** The Journey: a page of its own (journey/index.html). The home page keeps its own Journey chapter. */
export const JOURNEY_LINK = { href: '/journey/' } as const;

/**
 * Primary navigation, in the order the brief asks for. Entries with a `page`
 * lead to a page of their own; the rest are sections of the home page.
 */
export const NAV_LINKS = [
  { href: '#ring', section: 'ring' },
  { href: JOURNEY_LINK.href, section: 'journey', page: 'journey' },
  { href: REGIONS_LINK.href, section: 'regions', page: 'regions' },
  { href: '#mordor', section: 'mordor' },
] as const;

/** The interactive atlas: a page of its own (map/index.html). Label: `nav.map`. */
export const MAP_LINK = { href: '/map/', index: '06' } as const;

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
