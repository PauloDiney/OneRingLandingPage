import { useLayoutEffect, useRef } from "react";
import { gsap, EASE_OUT } from "../../lib/gsap";
import { MQ } from "../../lib/media";
import { useLanguage } from "../../hooks/useLanguage";
import { T } from "../../i18n";
import {
  CHRONICLE_ERAS,
  CHRONICLE_TOTAL,
  chronicleImage,
} from "../../data/lore/chronicle";

const hero = chronicleImage("hero");

/**
 * The door: the Red Book open by candlelight, where the annals were first
 * written down. Until its picture comes, a red glow and the years of the
 * story stand in for it.
 */
export function ChronicleHero() {
  const { t } = useLanguage();
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const ctx = gsap.context(() => {
      gsap.matchMedia().add(MQ.motion, () => {
        gsap
          .timeline({ defaults: { ease: EASE_OUT } })
          .from(
            ".cr-hero__media",
            { scale: 1.14, opacity: 0, duration: 3.2, ease: "power2.out" },
            0,
          )
          .from(".cr-hero__kicker", { opacity: 0, y: 8, duration: 1.2 }, 0.6)
          .from(
            ".cr-hero__line",
            { yPercent: 110, duration: 1.8, stagger: 0.12 },
            0.7,
          )
          .from(
            ".cr-hero__lead, .cr-hero__meta",
            { opacity: 0, y: 12, duration: 1.2, stagger: 0.1 },
            1.2,
          );

        // Leaving the door: the book recedes, the words lift away.
        gsap.to(".cr-hero__media", {
          yPercent: 12,
          scale: 1.06,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
        gsap.to(".cr-hero__inner", {
          yPercent: -30,
          opacity: 0,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom 25%",
            scrub: true,
          },
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={ref}
      id="chronicle-top"
      className="cr-hero"
      data-tone="dark"
      aria-labelledby="chronicle-title"
    >
      <div
        className={`cr-hero__media${hero ? "" : " is-empty"}`}
        aria-hidden="true"
      >
        {hero ? (
          <picture>
            <source media="(max-width: 899px)" srcSet={hero.small} />
            <img
              className="cr-hero__img"
              src={hero.src}
              alt=""
              decoding="async"
              fetchPriority="high"
            />
          </picture>
        ) : (
          <p className="cr-hero__years t-num">
            <span>3019</span>
            <span>3441</span>
            <span>590</span>
          </p>
        )}
      </div>

      <div className="cr-hero__inner">
        <p className="cr-hero__kicker t-label">
          <span>
            <T k="brand.name" />
          </span>
          <span aria-hidden="true">/</span>
          <span>
            <T k="chroniclePage.kicker" />
          </span>
        </p>

        <h1 id="chronicle-title" className="cr-hero__title">
          <span className="mask">
            <span className="cr-hero__line t-serif">
              <T k="chroniclePage.titleA" />
            </span>
          </span>
          <span className="mask">
            <em className="cr-hero__line t-italic">
              <T k="chroniclePage.titleB" />
            </em>
          </span>
        </h1>

        <p className="cr-hero__lead t-lead">
          <T k="chroniclePage.lead" />
        </p>

        <p className="cr-hero__meta t-mono">
          <span>
            {t("chroniclePage.count", { count: String(CHRONICLE_TOTAL) })}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {t("chroniclePage.ages", { count: String(CHRONICLE_ERAS.length) })}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <T k="chroniclePage.hint" />
          </span>
        </p>
      </div>
    </section>
  );
}
