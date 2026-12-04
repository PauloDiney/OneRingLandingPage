import type { CSSProperties } from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import { T, Text } from '../../i18n';
import { KINDREDS, ROAD } from '../../data/lore/peoples';
import type { PeoplesText } from '../../content/peoples';

type Props = { text: PeoplesText };

/**
 * The Sundering: how far each elven kindred went. Seven lines set out
 * together from Cuiviénen and run down the road west; each stops where its
 * kindred stopped. The three that reached the light of the Trees are drawn
 * in gold, and the Noldor's line turns back, as they did, in exile.
 */
export function ElvenRoad({ text }: Props) {
  const { t } = useLanguage();
  const rows = ROAD.length;
  const beleriand = ROAD.indexOf('beleriand');

  return (
    <figure className="pv-road" aria-labelledby="pv-road-title">
      <header className="pv-road__head">
        <p className="pv-road__kicker t-label">
          <T k="peoplesPage.road.kicker" />
        </p>
        <h3 id="pv-road-title" className="pv-road__title t-serif">
          <T k="peoplesPage.road.title" />
        </h3>
        <p className="pv-road__lead">
          <T k="peoplesPage.road.lead" />
        </p>
      </header>

      <div className="pv-road__chart" style={{ '--rows': rows } as CSSProperties} role="img" aria-label={t('peoplesPage.road.label')}>
        <ol className="pv-road__stages" aria-hidden="true">
          {ROAD.map((stage) => (
            <li key={stage} className="pv-road__stage" data-stage={stage}>
              <span className="t-label">
                <Text>{text.road.stages[stage]}</Text>
              </span>
            </li>
          ))}
        </ol>

        <div className="pv-road__cols" aria-hidden="true">
          {KINDREDS.map((k) => {
            const stop = ROAD.indexOf(k.stop);
            return (
              <div
                key={k.id}
                className="pv-road__col"
                data-light={k.light || undefined}
                style={{ '--stop': stop, '--back': beleriand } as CSSProperties}
              >
                <span className="pv-road__name">
                  <Text>{text.road.kindreds[k.id].name}</Text>
                </span>
                <span className="pv-road__track">
                  <span className="pv-road__line" />
                  <span className="pv-road__dot" />
                  {k.returned && <span className="pv-road__return" />}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <ul className="pv-road__legend t-label">
        <li data-key="light">
          <T k="peoplesPage.road.light" />
        </li>
        <li data-key="dark">
          <T k="peoplesPage.road.dark" />
        </li>
        <li data-key="returned">
          <T k="peoplesPage.road.returned" />
        </li>
      </ul>

      <ol className="pv-road__kindreds">
        {KINDREDS.map((k) => (
          <li key={k.id} className="pv-road__kindred" data-light={k.light || undefined}>
            <span className="pv-road__kindred-name t-serif">
              <Text>{text.road.kindreds[k.id].name}</Text>
            </span>
            <span className="pv-road__kindred-stop t-mono">
              <Text>{text.road.stages[k.stop]}</Text>
            </span>
            <span className="pv-road__kindred-text">
              <Text>{text.road.kindreds[k.id].text}</Text>
            </span>
          </li>
        ))}
      </ol>
    </figure>
  );
}
