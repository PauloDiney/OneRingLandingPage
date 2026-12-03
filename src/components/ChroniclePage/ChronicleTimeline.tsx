import type { CSSProperties } from "react";
import { useLanguage } from "../../hooks/useLanguage";
import { T } from "../../i18n";
import { ERAS } from "../../data/lore/eras";
import {
  CHRONICLE,
  CHRONICLE_ERAS,
  CHRONICLE_TOTAL,
  ERA_LIGHT,
  ESSENTIAL_TOTAL,
  rulerPosition,
  rulerSegment,
} from "../../data/lore/chronicle";

type Props = {
  essentialOnly: boolean;
  onEssentialOnly: (value: boolean) => void;
  onGo: (era: string) => void;
};

/**
 * The timeline: every age on one line, each drawn to its length in years of
 * the Sun, with a tick for every entry. Under it, the two ways of counting
 * time, and the switch between the essential and everything.
 */
export function ChronicleTimeline({
  essentialOnly,
  onEssentialOnly,
  onGo,
}: Props) {
  const { t } = useLanguage();

  return (
    <section
      id="linha-do-tempo"
      className="cr-line"
      data-tone="dark"
      aria-labelledby="chronicle-line-title"
    >
      <header className="cr-line__head">
        <p className="cr-line__kicker t-label">
          <T k="chroniclePage.ruler.kicker" />
        </p>
        <h2 id="chronicle-line-title" className="cr-line__title t-serif">
          <T k="chroniclePage.ruler.title" />
        </h2>
        <p className="cr-line__lead">
          <T k="chroniclePage.ruler.lead" />
        </p>
      </header>

      <ol className="cr-scale" aria-label={t("chroniclePage.ruler.label")}>
        {CHRONICLE_ERAS.map((id) => {
          const era = ERAS.find((e) => e.id === id)!;
          const { start, size } = rulerSegment(id);
          const entries = CHRONICLE.filter((c) => c.era === id);
          return (
            <li
              key={id}
              className="cr-scale__age"
              data-era={id}
              style={
                { "--size": size, "--light": ERA_LIGHT[id] } as CSSProperties
              }
            >
              <button
                type="button"
                className="cr-scale__go"
                onClick={() => onGo(id)}
                aria-label={t("chroniclePage.ruler.go", {
                  era: t(`lore.eras.${id}`),
                })}
                data-cursor={t("cursor.explore")}
              >
                <span className="cr-scale__bar" aria-hidden="true">
                  {entries.map((e) => (
                    <i
                      key={e.id}
                      className="cr-scale__tick"
                      data-layer={e.layer}
                      style={
                        {
                          "--x": (rulerPosition(e) - start) / size,
                        } as CSSProperties
                      }
                    />
                  ))}
                </span>
                <span className="cr-scale__label">
                  <span className="cr-scale__mark t-num">{era.mark}</span>
                  <span className="cr-scale__name">
                    <T k={`lore.eras.${id}`} />
                  </span>
                  <span className="cr-scale__span t-mono">
                    <T k={`lore.spans.${id}`} />
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="cr-line__notes">
        <p>
          <span aria-hidden="true">≈ </span>
          <T k="chroniclePage.ruler.elderNote" />
        </p>
        <p>
          <span aria-hidden="true">→ </span>
          <T k="chroniclePage.ruler.fourthNote" />
        </p>
      </div>

      <aside className="cr-reckon" aria-labelledby="chronicle-reckon-title">
        <h3 id="chronicle-reckon-title" className="cr-reckon__title t-label">
          <T k="chroniclePage.reckoning.title" />
        </h3>
        <p className="cr-reckon__col">
          <T k="chroniclePage.reckoning.trees" />
        </p>
        <p className="cr-reckon__col">
          <T k="chroniclePage.reckoning.sun" />
        </p>
        <p className="cr-reckon__note">
          <T k="chroniclePage.reckoning.note" />
        </p>
      </aside>

      <EssentialSwitch
        essentialOnly={essentialOnly}
        onEssentialOnly={onEssentialOnly}
        className="cr-line__switch"
      />
    </section>
  );
}

type SwitchProps = {
  essentialOnly: boolean;
  onEssentialOnly: (value: boolean) => void;
  className?: string;
  compact?: boolean;
};

/** "Essential only" or "everything": a two-way switch, used here and on the rail. */
export function EssentialSwitch({
  essentialOnly,
  onEssentialOnly,
  className = "",
  compact = false,
}: SwitchProps) {
  const { t } = useLanguage();
  const shown = essentialOnly ? ESSENTIAL_TOTAL : CHRONICLE_TOTAL;
  return (
    <div
      className={`cr-switch ${className}`}
      role="group"
      aria-label={t("chroniclePage.filter.label")}
    >
      {!compact && (
        <span className="cr-switch__label t-label">
          <T k="chroniclePage.filter.label" />
        </span>
      )}
      <button
        type="button"
        className="cr-switch__opt t-label"
        aria-pressed={essentialOnly}
        onClick={() => onEssentialOnly(true)}
      >
        <T k="chroniclePage.filter.essential" />
      </button>
      <button
        type="button"
        className="cr-switch__opt t-label"
        aria-pressed={!essentialOnly}
        onClick={() => onEssentialOnly(false)}
      >
        <T k="chroniclePage.filter.all" />
      </button>
      {!compact && (
        <span className="cr-switch__count t-mono" aria-live="polite">
          {t("chroniclePage.filter.showing", {
            shown: String(shown),
            total: String(CHRONICLE_TOTAL),
          })}
        </span>
      )}
    </div>
  );
}
