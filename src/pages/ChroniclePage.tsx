import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { gsap, ScrollTrigger, EASE_OUT, PLAY_ONCE } from "../lib/gsap";
import { MQ, prefersReducedMotion } from "../lib/media";
import { T } from "../i18n";
import {
  CHRONICLE,
  CHRONICLE_ERAS,
  ERA_LIGHT,
  type ChronicleEntryId,
} from "../data/lore/chronicle";
import { useChronicleText } from "../content/chronicle";
import { useCharactersText } from "../content/characters";
import { Navbar } from "../components/Navbar/Navbar";
import { Cursor } from "../components/Cursor/Cursor";
import { ChronicleHero } from "../components/ChroniclePage/ChronicleHero";
import { ChronicleTimeline } from "../components/ChroniclePage/ChronicleTimeline";
import { ChronicleAge } from "../components/ChroniclePage/ChronicleAge";
import { ChronicleRail } from "../components/ChroniclePage/ChronicleRail";
import { ChronicleClosing } from "../components/ChroniclePage/ChronicleClosing";
import "../components/ChroniclePage/ChroniclePage.css";

/**
 * A Crônica: the ages and the dates that matter, told as annals. The years
 * lead; each age opens with the one thing that survived it, and the page
 * takes on that age's light. The timeline at the head draws the ages to
 * scale, then docks beside the annals to say where in time the reader is.
 */
export function ChroniclePage() {
  const ref = useRef<HTMLElement>(null);
  const lightRef = useRef<HTMLDivElement>(null);
  const annalsRef = useRef<HTMLDivElement>(null);
  const [essentialOnly, setEssentialOnly] = useState(false);
  const [current, setCurrent] = useState<ChronicleEntryId | null>(null);
  const [railOn, setRailOn] = useState(false);
  const text = useChronicleText();
  const names = useCharactersText();

  const shown = useMemo(
    () => CHRONICLE.filter((c) => !essentialOnly || c.layer === "essential"),
    [essentialOnly],
  );

  const go = useCallback((era: string) => {
    const target = document.getElementById(`era-${era}`);
    if (!target) return;
    const y = target.getBoundingClientRect().top + window.scrollY;
    gsap.to(window, {
      scrollTo: { y, autoKill: true },
      duration: prefersReducedMotion() ? 0 : 1.4,
      ease: "power3.inOut",
      overwrite: "auto",
    });
  }, []);

  // ---- Built once: the light of the ages, the rail, the way out -------------
  useLayoutEffect(() => {
    const root = ref.current;
    const light = lightRef.current;
    const annals = annalsRef.current;
    if (!root || !light || !annals) return;

    const ctx = gsap.context(() => {
      // The rail is there while the annals are.
      ScrollTrigger.create({
        trigger: annals,
        start: "top 60%",
        end: "bottom 40%",
        onToggle: (self) => setRailOn(self.isActive),
      });

      // Each age brings its light into the page.
      root.querySelectorAll<HTMLElement>(".cr-age").forEach((age) => {
        const color = ERA_LIGHT[age.dataset.era as keyof typeof ERA_LIGHT];
        ScrollTrigger.create({
          trigger: age,
          start: "top 60%",
          end: "bottom 60%",
          onToggle: (self) => {
            if (!self.isActive) return;
            gsap.to(light, {
              "--light": color,
              duration: prefersReducedMotion() ? 0 : 1.6,
              ease: "power2.out",
              overwrite: "auto",
            });
          },
        });
      });
      ScrollTrigger.create({
        trigger: annals,
        start: "top 60%",
        end: "bottom 60%",
        onToggle: (self) =>
          gsap.to(light, {
            opacity: self.isActive ? 1 : 0,
            duration: prefersReducedMotion() ? 0 : 1.2,
            overwrite: "auto",
          }),
      });

      gsap.matchMedia().add(MQ.motion, () => {
        gsap
          .timeline({
            scrollTrigger: {
              trigger: ".cr-line",
              start: "top 70%",
              toggleActions: PLAY_ONCE,
            },
            defaults: { ease: EASE_OUT },
          })
          .from(
            ".cr-line__head > *",
            { opacity: 0, y: 16, duration: 1.2, stagger: 0.08 },
            0,
          )
          .from(
            ".cr-scale__bar",
            {
              scaleX: 0,
              transformOrigin: "0 50%",
              duration: 1.8,
              stagger: 0.12,
              ease: "expo.inOut",
            },
            0.2,
          )
          .from(
            ".cr-scale__tick",
            { scaleY: 0, duration: 0.8, stagger: { amount: 1.2 } },
            0.9,
          )
          .from(
            ".cr-scale__label",
            { opacity: 0, y: 10, duration: 1, stagger: 0.08 },
            0.8,
          );

        // The ages: the relic turns slowly as it passes; the title rises.
        root.querySelectorAll<HTMLElement>(".cr-age").forEach((age) => {
          gsap
            .timeline({
              scrollTrigger: {
                trigger: age,
                start: "top 75%",
                toggleActions: PLAY_ONCE,
              },
              defaults: { ease: EASE_OUT },
            })
            .from(
              age.querySelector(".cr-age__mark"),
              { opacity: 0, y: 40, duration: 1.8 },
              0,
            )
            .from(
              age.querySelector(".cr-age__line"),
              { yPercent: 110, duration: 1.6 },
              0.1,
            )
            .from(
              age.querySelectorAll(".cr-age__span, .cr-age__intro"),
              { opacity: 0, y: 14, duration: 1.2, stagger: 0.1 },
              0.4,
            )
            .from(
              age.querySelector(".cr-relic__frame"),
              { opacity: 0, scale: 0.86, duration: 2.2 },
              0,
            )
            .from(
              age.querySelector(".cr-relic__caption"),
              { opacity: 0, duration: 1.2 },
              0.8,
            );

          gsap.fromTo(
            age.querySelector(".cr-relic__float"),
            { rotate: -5, yPercent: 8 },
            {
              rotate: 5,
              yPercent: -8,
              ease: "none",
              scrollTrigger: {
                trigger: age.querySelector(".cr-age__head"),
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        });

        gsap
          .timeline({
            scrollTrigger: {
              trigger: ".cr-end",
              start: "top 70%",
              toggleActions: PLAY_ONCE,
            },
            defaults: { ease: EASE_OUT },
          })
          .from(
            ".cr-epilogue > *",
            { opacity: 0, y: 14, duration: 1.2, stagger: 0.1 },
            0,
          );
        gsap
          .timeline({
            scrollTrigger: {
              trigger: ".cr-end__title",
              start: "top 80%",
              toggleActions: PLAY_ONCE,
            },
            defaults: { ease: EASE_OUT },
          })
          .from(".cr-end__kicker", { opacity: 0, duration: 1.2 }, 0)
          .from(".cr-end__line", { yPercent: 110, duration: 1.8 }, 0.1)
          .from(
            ".cr-end__sub, .cr-end__doors > li, .cr-end__legal",
            { opacity: 0, y: 14, duration: 1.2, stagger: 0.08 },
            0.5,
          );
      });
    }, root);

    return () => ctx.revert();
  }, []);

  // ---- Rebuilt with the switch: which year is being read --------------------
  useLayoutEffect(() => {
    const annals = annalsRef.current;
    if (!annals) return;

    const ctx = gsap.context(() => {
      annals.querySelectorAll<HTMLElement>(".cr-entry").forEach((row) => {
        ScrollTrigger.create({
          trigger: row,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) =>
            self.isActive && setCurrent(row.dataset.entry as ChronicleEntryId),
        });
      });

      gsap.matchMedia().add(MQ.motion, () => {
        // Lines rise in as they reach the screen, a few at a time; shown on any
        // crossing, so a line jumped past is never left hidden.
        const rows = gsap.utils.toArray<HTMLElement>(".cr-entry", annals);
        gsap.set(rows, { opacity: 0, y: 36 });
        const show = (batch: Element[]) =>
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: 1.2,
            ease: EASE_OUT,
            stagger: 0.08,
            overwrite: true,
          });
        ScrollTrigger.batch(rows, {
          start: "top 92%",
          onEnter: show,
          onEnterBack: show,
          onLeave: show,
        });
      });
    }, annals);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [essentialOnly]);

  // Fonts change line lengths, so heights: measure again once they are in.
  // Arriving with a place in the URL (/cronica/#era-third), re-seat it.
  useEffect(() => {
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (cancelled) return;
      ScrollTrigger.refresh();
      const target =
        window.location.hash &&
        document.getElementById(
          decodeURIComponent(window.location.hash.slice(1)),
        );
      if (target) {
        window.scrollTo(0, target.getBoundingClientRect().top + window.scrollY);
        ScrollTrigger.update();
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <a className="skip-link script-exempt" href="#chronicle-annals">
        <T k="chroniclePage.skip" />
      </a>

      <Navbar page="chronicle" />

      <div ref={lightRef} className="cr-light" aria-hidden="true" />

      <main ref={ref} className="cr">
        <ChronicleHero />
        <ChronicleTimeline
          essentialOnly={essentialOnly}
          onEssentialOnly={setEssentialOnly}
          onGo={go}
        />

        <div
          id="chronicle-annals"
          ref={annalsRef}
          className="cr-annals-wrap"
          tabIndex={-1}
        >
          {CHRONICLE_ERAS.map((era) => (
            <ChronicleAge
              key={era}
              era={era}
              entries={shown.filter((c) => c.era === era)}
              text={text}
              names={names}
            />
          ))}
        </div>

        <ChronicleClosing />
      </main>

      <ChronicleRail
        current={current}
        visible={railOn}
        text={text}
        essentialOnly={essentialOnly}
        onEssentialOnly={setEssentialOnly}
        onGo={go}
      />
      <Cursor />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
