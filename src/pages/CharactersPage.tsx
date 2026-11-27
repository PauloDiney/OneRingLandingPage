import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { gsap, ScrollTrigger, EASE_OUT, PLAY_ONCE } from '../lib/gsap';
import { MQ, prefersReducedMotion } from '../lib/media';
import { useLanguage } from '../hooks/useLanguage';
import { T } from '../i18n';
import { ERAS } from '../data/lore/eras';
import { CHARACTERS, CHARACTER_ERAS, type CharacterId } from '../data/lore/characters';
import { useCharactersText } from '../content/characters';
import { Navbar } from '../components/Navbar/Navbar';
import { Cursor } from '../components/Cursor/Cursor';
import { CharactersHero } from '../components/CharactersPage/CharactersHero';
import { CharacterFilters, type EraFilter, type PeopleFilter } from '../components/CharactersPage/CharacterFilters';
import { CharacterCard } from '../components/CharactersPage/CharacterCard';
import { CharacterDetail } from '../components/CharactersPage/CharacterDetail';
import { CharactersClosing } from '../components/CharactersPage/CharactersClosing';
import '../components/CharactersPage/CharactersPage.css';

const isCharacter = (id: string): id is CharacterId => CHARACTERS.some((c) => c.id === id);

/** The character named in the address (/personagens/#frodo), if any. */
const fromHash = (): CharacterId | null => {
  const id = decodeURIComponent(window.location.hash.slice(1));
  return isCharacter(id) ? id : null;
};

/**
 * Personagens: who is who. An art book's gallery of portraits, age by age
 * (from the story everyone knows back to the legends behind it), filtered by
 * age and by people; each portrait opens its character in full.
 */
export function CharactersPage() {
  const ref = useRef<HTMLElement>(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const filtersRef = useRef<HTMLDivElement>(null);
  const [era, setEra] = useState<EraFilter>('all');
  const [people, setPeople] = useState<PeopleFilter>('all');
  const [selected, setSelected] = useState<CharacterId | null>(null);
  const { t } = useLanguage();
  const text = useCharactersText();

  const shown = useMemo(
    () => CHARACTERS.filter((c) => (era === 'all' || c.era === era) && (people === 'all' || c.people === people)),
    [era, people],
  );
  const groups = CHARACTER_ERAS.map((id) => ({ era: ERAS.find((e) => e.id === id)!, items: shown.filter((c) => c.era === id) })).filter(
    (g) => g.items.length,
  );

  // ---- The address follows the open character -------------------------------
  // Whatever opened the sheet gets focus back when it closes.
  const opener = useRef<HTMLElement | null>(null);
  const select = useCallback((id: CharacterId | null) => {
    if (id && !document.documentElement.classList.contains('ch-detail-open')) opener.current = document.activeElement as HTMLElement | null;
    setSelected(id);
    const url = id ? `#${id}` : window.location.pathname + window.location.search;
    history.replaceState(null, '', url);
  }, []);

  useEffect(() => {
    const id = fromHash();
    if (id) setSelected(id);
  }, []);

  // ---- A new filter: back to the top of the gallery if the reader is past it --
  const filterKey = `${era}|${people}`;
  const firstFilter = useRef(true);
  useEffect(() => {
    if (firstFilter.current) {
      firstFilter.current = false;
      return;
    }
    const gallery = galleryRef.current;
    const bar = filtersRef.current;
    // Only where the bar stays on screen (wide screens); on phones the reader is at the bar already.
    if (!gallery || !bar || getComputedStyle(bar).position !== 'sticky') return;
    const top = gallery.getBoundingClientRect().top + window.scrollY - bar.getBoundingClientRect().top - bar.offsetHeight;
    if (window.scrollY > top + 4) {
      gsap.to(window, { scrollTo: { y: top, autoKill: true }, duration: prefersReducedMotion() ? 0 : 0.8, ease: 'power3.inOut', overwrite: 'auto' });
    }
  }, [filterKey]);

  // ---- The page: the door and the way out, built once ------------------------
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      gsap.matchMedia().add(MQ.motion, () => {
        gsap
          .timeline({ delay: 0.35, defaults: { ease: EASE_OUT } })
          .from('.ch-hero__glow', { opacity: 0, scale: 0.8, duration: 3, ease: 'power2.out' }, 0)
          .from('.ch-hero__kicker', { opacity: 0, y: 10, duration: 1.4 }, 0)
          .from('.ch-hero__line', { yPercent: 110, duration: 1.9, stagger: 0.12 }, 0.15)
          .from('.ch-hero__lead, .ch-hero__meta', { opacity: 0, y: 14, duration: 1.4, stagger: 0.1 }, 0.8)
          .from('.ch-cast__label, .ch-cast__item', { opacity: 0, y: 10, duration: 1.1, stagger: 0.025 }, 1)
          .from('.ch-filters', { opacity: 0, duration: 1.2 }, 1.2);

        gsap
          .timeline({ scrollTrigger: { trigger: '.ch-end', start: 'top 70%', toggleActions: PLAY_ONCE }, defaults: { ease: EASE_OUT } })
          .from('.ch-end__kicker', { opacity: 0, duration: 1.2 }, 0)
          .from('.ch-end__line', { yPercent: 110, duration: 1.8 }, 0.1)
          .from('.ch-end__sub, .ch-end__doors > li, .ch-end__legal', { opacity: 0, y: 14, duration: 1.2, stagger: 0.08 }, 0.5);
      });
    }, root);

    return () => ctx.revert();
  }, []);

  // ---- The gallery: rebuilt with every filter, so new cards come in too -------
  useLayoutEffect(() => {
    const gallery = galleryRef.current;
    if (!gallery) return;

    const ctx = gsap.context(() => {
      gsap.matchMedia().add(MQ.motion, () => {
        gallery.querySelectorAll<HTMLElement>('.ch-era').forEach((section) => {
          gsap
            .timeline({ scrollTrigger: { trigger: section, start: 'top 80%', toggleActions: PLAY_ONCE }, defaults: { ease: EASE_OUT } })
            .from(section.querySelector('.ch-era__mark'), { opacity: 0, y: 30, duration: 1.6 }, 0)
            .from(section.querySelector('.ch-era__line'), { yPercent: 110, duration: 1.6 }, 0.1)
            .from(section.querySelector('.ch-era__span'), { opacity: 0, duration: 1.2 }, 0.5);
        });

        // Cards rise in as they reach the screen, a few at a time. Shown on
        // any crossing, so a card jumped past is never left hidden.
        const cards = gsap.utils.toArray<HTMLElement>('.ch-card__inner', gallery);
        gsap.set(cards, { opacity: 0, y: 48 });
        const show = (batch: Element[]) =>
          gsap.to(batch, { opacity: 1, y: 0, duration: 1.3, ease: EASE_OUT, stagger: 0.09, overwrite: true });
        ScrollTrigger.batch(cards, { start: 'top 94%', onEnter: show, onEnterBack: show, onLeave: show });
      });
    }, gallery);

    // The gallery's height changed: everything measured below it moves.
    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [filterKey]);

  // Fonts change line lengths, so heights: measure again once they are in.
  useEffect(() => {
    let cancelled = false;
    document.fonts?.ready.then(() => !cancelled && ScrollTrigger.refresh());
    return () => {
      cancelled = true;
    };
  }, []);

  const reset = () => {
    setEra('all');
    setPeople('all');
  };

  return (
    <>
      <a className="skip-link script-exempt" href="#characters-gallery">
        <T k="charactersPage.skip" />
      </a>

      <Navbar page="characters" />

      <main ref={ref} className="ch" inert={selected !== null}>
        <CharactersHero onOpen={select} />

        <CharacterFilters ref={filtersRef} era={era} people={people} shown={shown.length} onEra={setEra} onPeople={setPeople} />

        <div id="characters-gallery" ref={galleryRef} className="ch-gallery" tabIndex={-1}>
          {groups.map(({ era: e, items }) => (
            <section key={e.id} className="ch-era" aria-labelledby={`ch-era-${e.id}`}>
              <header className="ch-era__head">
                <p className="ch-era__mark t-num" aria-hidden="true">
                  {e.mark}
                </p>
                <h2 id={`ch-era-${e.id}`} className="ch-era__name t-serif">
                  <span className="mask">
                    <span className="ch-era__line">
                      <T k={`lore.eras.${e.id}`} />
                    </span>
                  </span>
                </h2>
                <p className="ch-era__span t-mono">
                  <span>
                    <T k={`lore.spans.${e.id}`} />
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {items.length === 1
                      ? t('charactersPage.countOne')
                      : t('charactersPage.count', { count: String(items.length) })}
                  </span>
                </p>
              </header>

              <ol className="ch-grid">
                {items.map((c) => (
                  <CharacterCard key={c.id} character={c} text={text[c.id]} onOpen={() => select(c.id)} />
                ))}
              </ol>
            </section>
          ))}

          {!groups.length && (
            <div className="ch-empty">
              <p className="t-lead">
                <T k="charactersPage.filters.empty" />
              </p>
              <button type="button" className="ch-chip t-label" onClick={reset}>
                <T k="charactersPage.filters.reset" />
              </button>
            </div>
          )}
        </div>

        <CharactersClosing />
      </main>

      <CharacterDetail id={selected} list={shown.some((c) => c.id === selected) ? shown : CHARACTERS} onSelect={select} onClose={() => select(null)} opener={opener} />
      <Cursor />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
