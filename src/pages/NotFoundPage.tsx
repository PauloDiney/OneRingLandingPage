import { useLayoutEffect, useRef } from 'react';
import { gsap, EASE_OUT } from '../lib/gsap';
import { MQ } from '../lib/media';
import { T } from '../i18n';
import { useLanguage } from '../hooks/useLanguage';
import { CHARACTERS_LINK, MAP_LINK, START_LINK } from '../data/sections';
import { Navbar } from '../components/Navbar/Navbar';
import { Cursor } from '../components/Cursor/Cursor';
import '../components/NotFoundPage/NotFoundPage.css';

const DOORS = [
  { id: 'home', href: '/' },
  { id: 'start', href: START_LINK.href },
  { id: 'atlas', href: MAP_LINK.href },
  { id: 'characters', href: CHARACTERS_LINK.href },
] as const;

/**
 * 404: off the map. A road drawn in dashes that stops short, the line every
 * wanderer knows, and the ways back.
 */
export function NotFoundPage() {
  const ref = useRef<HTMLElement>(null);
  const { t } = useLanguage();

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const ctx = gsap.context(() => {
      gsap.matchMedia().add(MQ.motion, () => {
        gsap
          .timeline({ defaults: { ease: EASE_OUT } })
          .from('.nf-road__path', { strokeDashoffset: 1, duration: 2.4, ease: 'power2.inOut' }, 0)
          .from('.nf-road__end', { opacity: 0, scale: 0.4, transformOrigin: '50% 50%', duration: 0.8 }, 2.1)
          .from('.nf__kicker', { opacity: 0, duration: 1.2 }, 0.2)
          .from('.nf__line', { yPercent: 110, duration: 1.8, stagger: 0.12 }, 0.3)
          .from('.nf__lead, .nf__doors > li', { opacity: 0, y: 14, duration: 1.2, stagger: 0.08 }, 0.9);
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <>
      <a className="skip-link script-exempt" href="#caminhos">
        <T k="notFoundPage.skip" />
      </a>

      <Navbar page="notFound" />

      <main ref={ref} className="nf">
        {/* The road: it wanders in from the left and stops in the middle of nowhere. */}
        <svg className="nf-road" viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <defs>
            <mask id="nf-road-mask">
              <path
                className="nf-road__path"
                d="M-40 330 C 120 300, 180 210, 320 230 S 520 330, 640 250 S 760 110, 880 150"
                pathLength={1}
                fill="none"
                stroke="#fff"
                strokeWidth={40}
                strokeDasharray="1"
              />
            </mask>
          </defs>
          <path
            className="nf-road__dash"
            d="M-40 330 C 120 300, 180 210, 320 230 S 520 330, 640 250 S 760 110, 880 150"
            fill="none"
            vectorEffect="non-scaling-stroke"
            mask="url(#nf-road-mask)"
          />
          <g className="nf-road__end" transform="translate(880 150)">
            <path d="M-16 -16 L16 16 M16 -16 L-16 16" vectorEffect="non-scaling-stroke" />
          </g>
        </svg>

        <div className="nf__inner">
          <p className="nf__kicker t-label">
            <span className="t-mono">404</span>
            <span aria-hidden="true">·</span>
            <T k="notFoundPage.kicker" />
          </p>
          <h1 className="nf__title t-serif">
            <span className="mask">
              <span className="nf__line">
                <T k="notFoundPage.titleA" />
              </span>
            </span>{' '}
            <span className="mask">
              <span className="nf__line t-italic">
                <T k="notFoundPage.titleB" />
              </span>
            </span>
          </h1>
          <p className="nf__lead t-lead">
            <T k="notFoundPage.lead" />
          </p>

          <ul id="caminhos" className="nf__doors">
            {DOORS.map((door, i) => (
              <li key={door.id}>
                <a className="nf__door" href={door.href} data-cursor={t('cursor.explore')}>
                  <span className="nf__door-num t-mono">0{i + 1}</span>
                  <span className="nf__door-name">
                    <T k={`notFoundPage.doors.${door.id}`} />
                  </span>
                  <span className="nf__arrow" aria-hidden="true">
                    →
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </main>

      <Cursor />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
