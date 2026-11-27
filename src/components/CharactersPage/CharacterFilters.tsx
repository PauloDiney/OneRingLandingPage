import { forwardRef, type ReactNode } from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import { T } from '../../i18n';
import type { EraId } from '../../data/lore/eras';
import { CHARACTERS, CHARACTER_ERAS, CHARACTER_TOTAL, PEOPLES, type PeopleId } from '../../data/lore/characters';

export type EraFilter = EraId | 'all';
export type PeopleFilter = PeopleId | 'all';

type Props = {
  era: EraFilter;
  people: PeopleFilter;
  shown: number;
  onEra: (era: EraFilter) => void;
  onPeople: (people: PeopleFilter) => void;
};

const count = (era: EraFilter, people: PeopleFilter) =>
  CHARACTERS.filter((c) => (era === 'all' || c.era === era) && (people === 'all' || c.people === people)).length;

type ChipProps = { pressed: boolean; total: number; onClick: () => void; children: ReactNode };

/** A choice in the filter bar. A choice that would leave the gallery empty is shown but cannot be taken. */
function Chip({ pressed, total, onClick, children }: ChipProps) {
  return (
    <li>
      <button type="button" className="ch-chip t-label" aria-pressed={pressed} disabled={!pressed && total === 0} onClick={onClick}>
        {children}
        <span className="ch-chip__count t-mono" aria-hidden="true">
          {total}
        </span>
      </button>
    </li>
  );
}

/**
 * Two rows of choices over the gallery, by age and by people. Each choice
 * carries the number of characters it would show, given the other row.
 */
export const CharacterFilters = forwardRef<HTMLDivElement, Props>(function CharacterFilters(
  { era, people, shown, onEra, onPeople },
  ref,
) {
  const { t } = useLanguage();

  return (
    <div ref={ref} className="ch-filters" role="group" aria-label={t('charactersPage.filters.label')}>
      <div className="ch-filters__inner">
        <div className="ch-filters__row">
          <p className="ch-filters__label t-label" id="ch-filter-era">
            <T k="charactersPage.filters.era" />
          </p>
          <ul className="ch-filters__chips" aria-labelledby="ch-filter-era">
            <Chip pressed={era === 'all'} total={count('all', people)} onClick={() => onEra('all')}>
              <T k="charactersPage.filters.allEras" />
            </Chip>
            {CHARACTER_ERAS.map((id) => (
              <Chip key={id} pressed={era === id} total={count(id, people)} onClick={() => onEra(id)}>
                <T k={`lore.eras.${id}`} />
              </Chip>
            ))}
          </ul>
        </div>

        <div className="ch-filters__row">
          <p className="ch-filters__label t-label" id="ch-filter-people">
            <T k="charactersPage.filters.people" />
          </p>
          <ul className="ch-filters__chips" aria-labelledby="ch-filter-people">
            <Chip pressed={people === 'all'} total={count(era, 'all')} onClick={() => onPeople('all')}>
              <T k="charactersPage.filters.allPeoples" />
            </Chip>
            {PEOPLES.map((id) => (
              <Chip key={id} pressed={people === id} total={count(era, id)} onClick={() => onPeople(id)}>
                <T k={`charactersPage.peoples.${id}`} />
              </Chip>
            ))}
          </ul>
        </div>
      </div>

      <p className="ch-filters__count t-mono" aria-live="polite">
        {t('charactersPage.filters.showing', { shown: String(shown), total: String(CHARACTER_TOTAL) })}
      </p>
    </div>
  );
});
