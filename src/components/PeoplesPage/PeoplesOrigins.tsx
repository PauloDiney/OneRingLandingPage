import type { CSSProperties } from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import { T, Text } from '../../i18n';
import { MAKERS, PEOPLES, type PeopleId } from '../../data/lore/peoples';
import type { PeoplesText } from '../../content/peoples';

type Props = {
  text: PeoplesText;
  onGo: (id: PeopleId) => void;
};

const tone = (id: PeopleId) => PEOPLES.find((p) => p.id === id)!.tone;

/**
 * Who made them: a family tree of the world. The Ainur first, who are not a
 * people; then each maker with a line down to the peoples they made. Every
 * people is a door to its chapter.
 */
export function PeoplesOrigins({ text, onGo }: Props) {
  const { t } = useLanguage();

  return (
    <section id="quem-os-fez" className="pv-origins" data-tone="dark" aria-labelledby="peoples-origins-title">
      <header className="pv-origins__head">
        <p className="pv-origins__kicker t-label">
          <T k="peoplesPage.origins.kicker" />
        </p>
        <h2 id="peoples-origins-title" className="pv-origins__title t-serif">
          <T k="peoplesPage.origins.title" />
        </h2>
        <p className="pv-origins__lead">
          <T k="peoplesPage.origins.lead" />
        </p>
      </header>

      <aside className="pv-ainur">
        <h3 className="pv-ainur__title t-serif">
          <Text>{text.ainur.title}</Text>
        </h3>
        <p className="pv-ainur__text">
          <Text>{text.ainur.text}</Text>
        </p>
      </aside>

      <ol className="pv-makers">
        {MAKERS.map((m) => {
          const maker = text.makers[m.id];
          return (
            <li key={m.id} className="pv-maker" data-maker={m.id}>
              <p className="pv-maker__role t-label">
                <Text>{maker.role}</Text>
              </p>
              <h3 className="pv-maker__name t-serif">
                <Text>{maker.name}</Text>
              </h3>
              <span className="pv-maker__stem" aria-hidden="true" />
              <ul className="pv-maker__peoples">
                {m.peoples.map((id) => (
                  <li key={id} className="pv-maker__people" data-branch={id === 'hobbits' || undefined}>
                    <button
                      type="button"
                      className="pv-maker__go"
                      style={{ '--tone': tone(id) } as CSSProperties}
                      onClick={() => onGo(id)}
                      aria-label={t('peoplesPage.origins.go', { people: text.peoples[id].name })}
                      data-cursor={t('cursor.explore')}
                    >
                      <span className="pv-maker__people-name">
                        <Text>{text.peoples[id].name}</Text>
                      </span>
                      <span className="pv-maker__people-kicker t-label">
                        <Text>{text.peoples[id].kicker}</Text>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <p className="pv-maker__line">
                <Text>{maker.line}</Text>
              </p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
