/*
 * The ages of Arda: the time axis every part of the site hangs on (the
 * Chronicle, the timeline, the start page). Labels: `lore.eras.<id>`.
 */

export type EraId = 'elder' | 'first' | 'second' | 'third' | 'fourth';

export type Era = {
  id: EraId;
  /** Roman numeral or mark shown beside the name. */
  mark: string;
};

export const ERAS: Era[] = [
  { id: 'elder', mark: '0' },
  { id: 'first', mark: 'I' },
  { id: 'second', mark: 'II' },
  { id: 'third', mark: 'III' },
  { id: 'fourth', mark: 'IV' },
];
