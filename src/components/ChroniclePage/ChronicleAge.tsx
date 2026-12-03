import type { CSSProperties } from "react";
import { T, Text } from "../../i18n";
import { ERAS, type EraId } from "../../data/lore/eras";
import { CHARACTERS_LINK } from "../../data/sections";
import {
  CHRONICLE_BLOCKS,
  ERA_LIGHT,
  chronicleImage,
  type ChronicleEntry,
} from "../../data/lore/chronicle";
import type { ChronicleText } from "../../content/chronicle";
import type { CharactersText } from "../../content/characters";

type Props = {
  era: EraId;
  entries: ChronicleEntry[];
  text: ChronicleText;
  names: CharactersText;
};

/**
 * One age: its relic floating in the dark, its numeral and name, a breath on
 * what it was; then its annals, a line per event with the year held large to
 * the left. The Third Age is told in its three blocks.
 */
export function ChronicleAge({ era, entries, text, names }: Props) {
  const mark = ERAS.find((e) => e.id === era)!.mark;
  const relic = chronicleImage(era);
  const age = text.eras[era];

  const groups =
    era === "third"
      ? CHRONICLE_BLOCKS.map((block) => ({
          block,
          items: entries.filter((e) => e.block === block),
        })).filter((g) => g.items.length)
      : [{ block: undefined, items: entries }];

  return (
    <section
      id={`era-${era}`}
      className="cr-age"
      data-era={era}
      data-tone="dark"
      aria-labelledby={`cr-age-${era}`}
      style={{ "--light": ERA_LIGHT[era] } as CSSProperties}
    >
      <header className="cr-age__head">
        <figure className="cr-relic">
          <div className={`cr-relic__frame${relic ? "" : " is-empty"}`}>
            <span className="cr-relic__glow" aria-hidden="true" />
            <span className="cr-relic__float">
              {relic ? (
                <picture>
                  <source media="(max-width: 899px)" srcSet={relic.small} />
                  <img
                    className="cr-relic__img"
                    src={relic.src}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
              ) : (
                <span className="cr-relic__mark t-num" aria-hidden="true">
                  {mark}
                </span>
              )}
            </span>
          </div>
          <figcaption className="cr-relic__caption">
            <span className="cr-relic__kicker t-label">
              <T k="chroniclePage.relic" />
            </span>
            <span className="cr-relic__name t-serif">
              <Text>{age.relic}</Text>
            </span>
            <span className="cr-relic__note">
              <Text>{age.relicNote}</Text>
            </span>
          </figcaption>
        </figure>

        <div className="cr-age__title-block">
          <p className="cr-age__mark t-num" aria-hidden="true">
            {mark}
          </p>
          <h2 id={`cr-age-${era}`} className="cr-age__name t-serif">
            <span className="mask">
              <span className="cr-age__line">
                <T k={`lore.eras.${era}`} />
              </span>
            </span>
          </h2>
          <p className="cr-age__span t-mono">
            <T k={`lore.spans.${era}`} />
          </p>
          <p className="cr-age__intro t-lead">
            <Text>{age.intro}</Text>
          </p>
        </div>
      </header>

      {groups.map(({ block, items }) => (
        <div key={block ?? era} className="cr-block">
          {block && (
            <h3 className="cr-block__name">
              <span className="t-serif">
                <Text>{text.blocks[block].name}</Text>
              </span>
              <span className="cr-block__span t-mono">
                <Text>{text.blocks[block].span}</Text>
              </span>
            </h3>
          )}
          <ol className="cr-annals">
            {items.map((e) => {
              const line = text.entries[e.id];
              return (
                <li
                  key={e.id}
                  id={`ano-${e.id}`}
                  className="cr-entry"
                  data-entry={e.id}
                  data-layer={e.layer}
                >
                  <p className="cr-entry__date t-mono">
                    <Text>{line.date}</Text>
                  </p>
                  <div className="cr-entry__body">
                    <h4 className="cr-entry__title t-serif">
                      <Text>{line.title}</Text>
                    </h4>
                    <p className="cr-entry__text">
                      <Text>{line.text}</Text>
                    </p>
                    <p className="cr-entry__meta">
                      <span className="cr-entry__layer t-label">
                        <T k={`chroniclePage.layers.${e.layer}`} />
                      </span>
                      {e.people?.map((id) => (
                        <a
                          key={id}
                          className="cr-entry__who t-label"
                          href={`${CHARACTERS_LINK.href}#${id}`}
                        >
                          <Text>{names[id].name}</Text>
                          <span aria-hidden="true"> ↗</span>
                        </a>
                      ))}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      ))}
    </section>
  );
}
