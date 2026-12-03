import { useLanguage } from "../../hooks/useLanguage";
import { T } from "../../i18n";
import { CHARACTERS_LINK, MAP_LINK, START_LINK } from "../../data/sections";

const DOORS = [
  { id: "start", href: START_LINK.href },
  { id: "characters", href: CHARACTERS_LINK.href },
  { id: "atlas", href: MAP_LINK.href },
] as const;

/** After the annals: what came after the Fourth Age, the doors to the rest of the site, and the note on what this site is not. */
export function ChronicleClosing() {
  const { t } = useLanguage();

  return (
    <footer
      id="chronicle-end"
      className="cr-end"
      data-tone="dark"
      aria-labelledby="chronicle-end-title"
    >
      <div className="cr-epilogue">
        <p className="cr-epilogue__kicker t-label">
          <T k="chroniclePage.epilogue.kicker" />
        </p>
        <h2 className="cr-epilogue__line t-serif">
          <T k="chroniclePage.epilogue.line" />
        </h2>
        <p className="cr-epilogue__text">
          <T k="chroniclePage.epilogue.text" />
        </p>
      </div>

      <p className="cr-end__kicker t-label">
        <T k="chroniclePage.end.kicker" />
      </p>
      <h2 id="chronicle-end-title" className="cr-end__title t-serif">
        <span className="mask">
          <span className="cr-end__line">
            <T k="chroniclePage.end.line" />
          </span>
        </span>
      </h2>
      <p className="cr-end__sub t-lead">
        <T k="chroniclePage.end.sub" />
      </p>

      <ul className="cr-end__doors">
        {DOORS.map((door, i) => (
          <li key={door.id}>
            <a
              className="cr-end__door"
              href={door.href}
              data-cursor={t("cursor.explore")}
            >
              <span className="cr-end__door-num t-mono">0{i + 1}</span>
              <span className="cr-end__door-name">
                <T k={`chroniclePage.end.${door.id}`} />
              </span>
              <span className="cr-end__arrow" aria-hidden="true">
                →
              </span>
            </a>
          </li>
        ))}
      </ul>

      <p className="cr-end__legal script-exempt">
        <T k="legal.disclaimer" />
      </p>
    </footer>
  );
}
