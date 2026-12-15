import { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '../../lib/gsap';
import { MQ, prefersReducedMotion } from '../../lib/media';
import { useLanguage } from '../../hooks/useLanguage';
import { T, Text } from '../../i18n';
import { CHARACTERS_LINK } from '../../data/sections';
import { STONE_BEARERS } from '../../data/lore/artifacts';
import type { ArtifactsText } from '../../content/artifacts';

const LAST = STONE_BEARERS.length - 1;
/** Radians between two names on the circle. */
const SPREAD = (Math.PI * 2) / STONE_BEARERS.length;

/**
 * The hands it passed through. The object does not move: the people go round
 * it, each one for a while. Not portraits (that is the Characters' page), only
 * names, and what each did with it.
 */
export function ArtifactBearers({ text }: { text: ArtifactsText }) {
  const { t } = useLanguage();
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    // On a phone the names are simply a list, read one after the other.
    mm.add(MQ.desktop, () => {
      const names = [...root.querySelectorAll<HTMLElement>('.ar-bearer__name')];
      const still = prefersReducedMotion();
      const place = (progress: number) => {
        const at = progress * LAST;
        const near = Math.round(at);
        // Each name rests at the top for a while before the next comes round.
        const lean = at - near;
        const turn = still ? near : near + Math.sign(lean) * 4 * Math.abs(lean) ** 3;
        const rx = Math.min(root.clientWidth * 0.36, 640);
        const ry = window.innerHeight * 0.27;
        names.forEach((name, i) => {
          const angle = (i - turn) * SPREAD;
          const front = Math.max(0, Math.cos(angle));
          name.style.transform = `translate(-50%, -50%) translate(${(Math.sin(angle) * rx).toFixed(1)}px, ${(-Math.cos(angle) * ry).toFixed(1)}px)`;
          name.style.opacity = (0.34 + 0.66 * front ** 3).toFixed(3);
        });
        setActive(near);
      };
      const st = ScrollTrigger.create({
        trigger: root,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => place(self.progress),
        onRefresh: (self) => place(self.progress),
      });
      place(st.progress);
      return () => {
        st.kill();
        names.forEach((name) => name.removeAttribute('style'));
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={ref} id="bearers" className="ar-bearers" data-stage="bearers" data-tone="dark" aria-labelledby="bearers-title">
      <div className="ar-bearers__frame">
        <header className="ar-bearers__head">
          <p className="t-mono">
            <T k="artifactsPage.bearers.label" />
          </p>
          <h2 id="bearers-title" className="t-serif">
            <T k="artifactsPage.bearers.title" />
          </h2>
        </header>
        <ol className="ar-bearers__ring">
          {STONE_BEARERS.map((bearer, i) => {
            const { name, when, text: deed } = text.bearers[bearer.id];
            return (
              <li key={bearer.id} className={`ar-bearer ${i === active ? 'is-on' : ''}`}>
                <h3 className="ar-bearer__name t-serif">
                  <Text>{name}</Text>
                </h3>
                <div className="ar-bearer__deed">
                  <p className="t-mono">
                    <Text>{when}</Text>
                  </p>
                  <p>
                    <Text>{deed}</Text>
                  </p>
                  {'person' in bearer && (
                    <a className="ar-link" href={`${CHARACTERS_LINK.href}#${bearer.person}`}>
                      <Text>{t('artifactsPage.bearers.sheet', { name })}</Text> <span aria-hidden="true">→</span>
                    </a>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
