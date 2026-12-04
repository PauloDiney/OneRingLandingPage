import type { CSSProperties } from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import { T, Text } from '../../i18n';
import { LIFESPANS, LIFESPAN_SCALE } from '../../data/lore/peoples';
import type { PeoplesText } from '../../content/peoples';

type Props = { text: PeoplesText };

const TICKS = [0, 100, 200, 300, 400, 500];

/** How long a life lasts: each people's ordinary span, side by side; the Elves and the Ents run off the scale. */
export function PeoplesLifespans({ text }: Props) {
  const { t } = useLanguage();

  return (
    <section id="quanto-vivem" className="pv-life" data-tone="dark" aria-labelledby="peoples-life-title">
      <header className="pv-life__head">
        <p className="pv-life__kicker t-label">
          <T k="peoplesPage.lifespans.kicker" />
        </p>
        <h2 id="peoples-life-title" className="pv-life__title t-serif">
          <T k="peoplesPage.lifespans.title" />
        </h2>
        <p className="pv-life__lead">
          <T k="peoplesPage.lifespans.lead" />
        </p>
      </header>

      <div className="pv-life__chart">
        <ol className="pv-life__ticks t-mono" aria-hidden="true">
          {TICKS.map((y) => (
            <li key={y} style={{ '--x': y / LIFESPAN_SCALE } as CSSProperties}>
              {y}
            </li>
          ))}
        </ol>

        <ul className="pv-life__rows">
          {LIFESPANS.map((l) => (
            <li
              key={l.id}
              className="pv-life__row"
              data-beyond={l.years === null || undefined}
              style={{ '--w': l.years === null ? 1 : l.years / LIFESPAN_SCALE, '--tone': l.tone } as CSSProperties}
            >
              <span className="pv-life__name t-serif">
                <Text>{text.lifespans[l.id].name}</Text>
              </span>
              <span className="pv-life__track">
                <span
                  className="pv-life__bar"
                  aria-label={
                    l.years === null ? t('peoplesPage.lifespans.beyond') : t('peoplesPage.lifespans.years', { years: String(l.years) })
                  }
                />
              </span>
              <span className="pv-life__label">
                <Text>{text.lifespans[l.id].label}</Text>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
