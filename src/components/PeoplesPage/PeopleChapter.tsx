import type { CSSProperties } from 'react';
import { T, Text } from '../../i18n';
import { CHARACTERS_LINK, CHRONICLE_LINK } from '../../data/sections';
import { PEOPLES, peoplesImage, type People } from '../../data/lore/peoples';
import type { PeoplesText } from '../../content/peoples';
import type { CharactersText } from '../../content/characters';
import type { ChronicleText } from '../../content/chronicle';
import { ElvenRoad } from './ElvenRoad';

type Props = {
  people: People;
  text: PeoplesText;
  names: CharactersText;
  annals: ChronicleText;
};

const FACTS = ['maker', 'woke', 'tongue', 'home', 'life'] as const;

/**
 * One people: a band of hands opening across the screen, the name crossing
 * its lower edge; then its card (who made them, when they woke, their
 * tongue, where and how long they live), a few lines on who they are, their
 * branches, who to meet and where they turn up in the Chronicle.
 */
export function PeopleChapter({ people, text, names, annals }: Props) {
  const line = text.peoples[people.id];
  const image = peoplesImage(people.id);
  const number = String(PEOPLES.indexOf(people) + 1).padStart(2, '0');

  return (
    <section
      id={people.id}
      className="pv-people"
      data-people={people.id}
      data-tone="dark"
      aria-labelledby={`pv-people-${people.id}`}
      style={{ '--tone': people.tone } as CSSProperties}
    >
      <div className={`pv-band${image ? '' : ' is-empty'}`}>
        {image ? (
          <picture>
            <source media="(max-width: 899px)" srcSet={image.small} />
            <img className="pv-band__img" src={image.src} alt="" loading="lazy" decoding="async" />
          </picture>
        ) : (
          <span className="pv-band__weave" aria-hidden="true" />
        )}
        <p className="pv-band__hands t-mono">
          <Text>{line.hands}</Text>
        </p>
      </div>

      <header className="pv-people__head">
        <p className="pv-people__kicker t-label">
          <span className="pv-people__num t-mono">
            {number} / {String(PEOPLES.length).padStart(2, '0')}
          </span>
          <Text>{line.kicker}</Text>
        </p>
        <h2 id={`pv-people-${people.id}`} className="pv-people__name t-serif">
          <span className="mask">
            <span className="pv-people__line">
              <Text>{line.name}</Text>
            </span>
          </span>
        </h2>
        <p className="pv-people__original t-mono">
          <Text>{line.original}</Text>
        </p>
      </header>

      <div className="pv-people__body">
        <dl className="pv-facts">
          {FACTS.map((f) => (
            <div key={f} className="pv-facts__row">
              <dt className="t-label">
                <T k={`peoplesPage.facts.${f}`} />
              </dt>
              <dd>
                <Text>{line.facts[f]}</Text>
              </dd>
            </div>
          ))}
        </dl>

        <div className="pv-people__text">
          <p className="pv-people__intro t-lead">
            <Text>{line.intro}</Text>
          </p>

          <h3 className="pv-people__sub t-label">
            <T k="peoplesPage.groups" />
          </h3>
          <ul className="pv-groups">
            {line.groups.map((g) => (
              <li key={g.name} className="pv-group">
                <span className="pv-group__name t-serif">
                  <Text>{g.name}</Text>
                </span>
                <span className="pv-group__text">
                  <Text>{g.text}</Text>
                </span>
              </li>
            ))}
          </ul>

          {people.meet.length > 0 && (
            <>
              <h3 className="pv-people__sub t-label">
                <T k="peoplesPage.meet" />
              </h3>
              <p className="pv-links">
                {people.meet.map((id) => (
                  <a key={id} className="pv-link" href={`${CHARACTERS_LINK.href}#${id}`}>
                    <Text>{names[id].name}</Text>
                    <span aria-hidden="true"> ↗</span>
                  </a>
                ))}
              </p>
            </>
          )}

          <h3 className="pv-people__sub t-label">
            <T k="peoplesPage.chronicle" />
          </h3>
          <p className="pv-links">
            {people.chronicle.map((id) => (
              <a key={id} className="pv-link pv-link--year" href={`${CHRONICLE_LINK.href}#ano-${id}`}>
                <span className="t-mono">
                  <Text>{annals.entries[id].date}</Text>
                </span>
                <Text>{annals.entries[id].title}</Text>
              </a>
            ))}
          </p>
        </div>
      </div>

      {people.id === 'elves' && <ElvenRoad text={text} />}
    </section>
  );
}
