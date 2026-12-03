import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { gsap } from "../../lib/gsap";
import { prefersReducedMotion } from "../../lib/media";
import { useLanguage } from "../../hooks/useLanguage";
import { T, Text } from "../../i18n";
import { ERAS } from "../../data/lore/eras";
import {
  CHRONICLE,
  CHRONICLE_ERAS,
  ERA_LIGHT,
  rulerPosition,
  rulerSegment,
  type ChronicleEntryId,
} from "../../data/lore/chronicle";
import type { ChronicleText } from "../../content/chronicle";
import { EssentialSwitch } from "./ChronicleTimeline";

type Props = {
  current: ChronicleEntryId | null;
  visible: boolean;
  text: ChronicleText;
  essentialOnly: boolean;
  onEssentialOnly: (value: boolean) => void;
  onGo: (era: string) => void;
};

/**
 * The ruler, docked: while the annals are read it stays beside them (at the
 * foot of the screen on phones), the ages to scale, a gold mark at the year
 * being read and the date itself above, rolling over as it changes.
 */
export function ChronicleRail({
  current,
  visible,
  text,
  essentialOnly,
  onEssentialOnly,
  onGo,
}: Props) {
  const { t } = useLanguage();
  const dateRef = useRef<HTMLSpanElement>(null);
  const entry = current ? CHRONICLE.find((c) => c.id === current)! : null;
  const at = entry ? rulerPosition(entry) : 0;
  const era = entry?.era ?? "elder";

  // The date rolls up into place, like the wheel of a counter.
  useLayoutEffect(() => {
    const el = dateRef.current;
    if (!el || prefersReducedMotion()) return;
    gsap.fromTo(
      el,
      { yPercent: 70, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        duration: 0.6,
        ease: "expo.out",
        overwrite: true,
      },
    );
  }, [current]);

  return (
    <aside
      className={`cr-rail${visible ? " is-on" : ""}`}
      aria-label={t("chroniclePage.ruler.label")}
      style={{ "--at": at, "--light": ERA_LIGHT[era] } as CSSProperties}
    >
      <p className="cr-rail__now" aria-hidden="true">
        <span className="cr-rail__kicker t-label">
          <T k="chroniclePage.now" />
        </span>
        <span className="cr-rail__date-mask">
          <span ref={dateRef} className="cr-rail__date t-mono">
            <Text>{entry ? text.entries[entry.id].date : "—"}</Text>
          </span>
        </span>
        <span className="cr-rail__era">
          <T k={`lore.eras.${era}`} />
        </span>
      </p>

      <ol className="cr-rail__scale">
        {CHRONICLE_ERAS.map((id) => {
          const { start, size } = rulerSegment(id);
          const mark = ERAS.find((e) => e.id === id)!.mark;
          return (
            <li
              key={id}
              className="cr-rail__age"
              data-era={id}
              data-current={id === era || undefined}
              style={
                {
                  "--start": start,
                  "--size": size,
                  "--light": ERA_LIGHT[id],
                } as CSSProperties
              }
            >
              <button
                type="button"
                className="cr-rail__go"
                onClick={() => onGo(id)}
                aria-label={t("chroniclePage.ruler.go", {
                  era: t(`lore.eras.${id}`),
                })}
                tabIndex={visible ? undefined : -1}
              >
                <span className="cr-rail__mark t-num" aria-hidden="true">
                  {mark}
                </span>
              </button>
            </li>
          );
        })}
        <li className="cr-rail__here" aria-hidden="true" />
      </ol>

      <EssentialSwitch
        essentialOnly={essentialOnly}
        onEssentialOnly={onEssentialOnly}
        className="cr-rail__switch"
        compact
      />
    </aside>
  );
}
