import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { gsap, EASE_OUT } from '../../lib/gsap';
import { MQ } from '../../lib/media';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useLanguage } from '../../hooks/useLanguage';
import { T, Text } from '../../i18n';
import { CHARACTERS, CHARACTER_ERAS, CHARACTER_TOTAL, type Character, type CharacterId } from '../../data/lore/characters';
import { useCharactersText } from '../../content/characters';
import { initialOf } from './Portrait';

type Props = {
  onOpen: (id: CharacterId) => void;
};

/** The wall's rows on wide screens: ages and peoples mixed, no two alike side by side. */
const ROWS: CharacterId[][] = [
  ['gandalf', 'arwen', 'gimli', 'smaug', 'faramir', 'luthien', 'saruman', 'beren'],
  ['frodo', 'galadriel', 'boromir', 'treebeard', 'elrond', 'turin', 'morgoth'],
  ['aragorn', 'gollum', 'eowyn', 'sauron', 'thorin', 'legolas', 'feanor', 'annatar'],
  ['sam', 'witch-king', 'bilbo', 'earendil', 'theoden', 'isildur', 'gandalf-white'],
];

/** On phones: the same faces in three longer rows. */
const PHONE_ROWS: CharacterId[][] = (() => {
  const all = ROWS.flat();
  return [all.slice(0, 10), all.slice(10, 20), all.slice(20)];
})();

const byId = (id: CharacterId) => CHARACTERS.find((c) => c.id === id)!;

/** Seconds one row takes to drift by its own length. */
const DRIFT = { desktop: 150, phone: 90 };

/** How far the rows part on leaving the door, in percent of their width. */
const PART = { desktop: 9, phone: 18 };

/**
 * Screen widths a row must still cover once it has drifted by one whole copy:
 * the screen, the slack on its left (20vw, see .ch-wall__drift) and the
 * parting (a share of both), rounded up.
 */
const COVER = 1.45;

type FaceProps = {
  character: Character;
  name: string;
  /** A further copy of a row, there only to fill the width and close the loop. */
  echo: boolean;
  onOpen: () => void;
};

function Face({ character, name, echo, onOpen }: FaceProps) {
  const { t } = useLanguage();
  const [ex, ey] = character.eyes;
  return (
    <button
      type="button"
      className="ch-face"
      onClick={onOpen}
      aria-haspopup="dialog"
      aria-label={t('charactersPage.detail.open', { name })}
      aria-hidden={echo || undefined}
      tabIndex={echo ? -1 : undefined}
      data-cursor={t('cursor.view')}
      style={{ '--ex': ex, '--ey': ey } as CSSProperties}
    >
      {character.image ? (
        <img className="ch-face__img" src={character.image.small} alt="" decoding="async" />
      ) : (
        <span className="ch-face__initial" aria-hidden="true">
          {initialOf(name)}
        </span>
      )}
      <span className="ch-face__name" aria-hidden="true">
        <Text>{name}</Text>
      </span>
    </button>
  );
}

/**
 * The door is the cast itself: a wall of faces cropped to the eyes, grey
 * and dim, with the title on a band of ink across its middle. A face lights
 * up under the pointer and says who it is; pressing it opens the character.
 * The rows drift slowly, in turn one way and the other, and part as the
 * gallery comes up.
 */
export function CharactersHero({ onOpen }: Props) {
  const { t } = useLanguage();
  const text = useCharactersText();
  const phone = useMediaQuery(MQ.mobile);
  const ref = useRef<HTMLElement>(null);

  const rows = phone ? PHONE_ROWS : ROWS;
  const split = phone ? 1 : 2;

  /*
   * Copies of its faces each row holds. Tiles are sized by the row's height,
   * so a wide, short window needs more of them to reach the right edge. Zero
   * until measured (before the first paint); then it only ever grows.
   */
  const [copies, setCopies] = useState(0);
  const measured = copies > 0;
  /** How far along its loop each row is, kept when the number of copies changes. */
  const progress = useRef<number[]>([]);

  useLayoutEffect(() => {
    const row = ref.current?.querySelector<HTMLElement>('.ch-wall__row');
    const track = row?.querySelector<HTMLElement>('.ch-wall__track');
    if (!row || !track) return;
    const shortest = Math.min(...rows.map((ids) => ids.length));

    const measure = () => {
      const copy = (track.offsetWidth / track.childElementCount) * shortest;
      if (!copy) return;
      const needed = 1 + Math.ceil((row.clientWidth * COVER) / copy);
      setCopies((now) => Math.max(now, needed));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    return () => observer.disconnect();
  }, [rows]);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || !measured) return;

    const ctx = gsap.context(() => {
      gsap.matchMedia().add(MQ.motion, () => {
        // The faces come up out of the dark, in no order; then the band.
        gsap.from('.ch-face', { opacity: 0, duration: 1.6, ease: 'power2.out', stagger: { amount: 1.4, from: 'random' }, delay: 0.2 });
        gsap
          .timeline({ delay: 0.5, defaults: { ease: EASE_OUT } })
          .from('.ch-hero__band', { scaleY: 0, duration: 1.4, ease: 'expo.inOut' }, 0)
          .from('.ch-hero__kicker', { opacity: 0, y: 8, duration: 1.2 }, 0.7)
          .from('.ch-hero__line', { yPercent: 110, duration: 1.6 }, 0.75)
          .from('.ch-hero__lead, .ch-hero__meta', { opacity: 0, y: 10, duration: 1.2, stagger: 0.1 }, 1.1);

        // Leaving the door, the rows part: each its own way.
        gsap.utils.toArray<HTMLElement>('.ch-wall__drift', root).forEach((drift, i) => {
          gsap.to(drift, {
            xPercent: (i % 2 ? 1 : -1) * (phone ? PART.phone : PART.desktop),
            ease: 'none',
            scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: 0.8 },
          });
        });

        gsap.to('.ch-wall__row', {
          opacity: 0.35,
          ease: 'none',
          scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true },
        });
        gsap.to('.ch-hero__band-inner', {
          yPercent: -40,
          opacity: 0,
          ease: 'none',
          scrollTrigger: { trigger: root, start: 'top top', end: 'bottom 20%', scrub: true },
        });
      });
    }, root);

    return () => ctx.revert();
  }, [phone, measured]);

  // The slow drift: one copy's length, forever, in turn one way and the other.
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || !copies) return;

    const ctx = gsap.context(() => {
      gsap.matchMedia().add(MQ.motion, () => {
        const undo = gsap.utils.toArray<HTMLElement>('.ch-wall__row', root).map((row, i) => {
          const oneCopy = -100 / copies;
          const loop = gsap.fromTo(
            row.querySelector('.ch-wall__track'),
            { xPercent: i % 2 ? oneCopy : 0 },
            { xPercent: i % 2 ? 0 : oneCopy, duration: phone ? DRIFT.phone : DRIFT.desktop, ease: 'none', repeat: -1 },
          );
          loop.progress(progress.current[i] ?? 0);

          // A face being looked at holds still.
          const hold = (to: number) => gsap.to(loop, { timeScale: to, duration: 0.6, ease: 'power2.out', overwrite: true });
          const still = () => hold(0);
          const go = () => hold(1);
          row.addEventListener('pointerenter', still);
          row.addEventListener('pointerleave', go);
          row.addEventListener('focusin', still);
          row.addEventListener('focusout', go);
          return () => {
            progress.current[i] = loop.progress();
            row.removeEventListener('pointerenter', still);
            row.removeEventListener('pointerleave', go);
            row.removeEventListener('focusin', still);
            row.removeEventListener('focusout', go);
          };
        });
        return () => undo.forEach((off) => off());
      });
    }, root);

    return () => ctx.revert();
  }, [phone, copies]);

  const renderRow = (ids: CharacterId[], key: number) => (
    <div key={key} className="ch-wall__row">
      <div className="ch-wall__drift">
        <div className="ch-wall__track">
          {Array.from({ length: copies || 1 }, (_, copy) =>
            ids.map((id) => (
              <Face key={`${id}-${copy}`} character={byId(id)} name={text[id].name} echo={copy > 0} onOpen={() => onOpen(id)} />
            )),
          )}
        </div>
      </div>
    </div>
  );

  return (
    <section ref={ref} id="characters-top" className="ch-hero" data-tone="dark" aria-labelledby="characters-title">
      <div className="ch-wall ch-wall--top" role="group" aria-label={t('charactersPage.cast')}>
        {rows.slice(0, split).map((ids, i) => renderRow(ids, i))}
      </div>

      <div className="ch-hero__band">
        <div className="ch-hero__band-inner">
          <p className="ch-hero__kicker t-label">
            <span>
              <T k="brand.name" />
            </span>
            <span aria-hidden="true">/</span>
            <span>
              <T k="charactersPage.kicker" />
            </span>
          </p>

          <h1 id="characters-title" className="ch-hero__title">
            <span className="mask">
              <span className="ch-hero__line">
                <span className="t-serif">
                  <T k="charactersPage.titleA" />
                </span>{' '}
                <em className="t-italic">
                  <T k="charactersPage.titleB" />
                </em>
              </span>
            </span>
          </h1>

          <p className="ch-hero__lead">
            <T k="charactersPage.lead" />
          </p>

          <p className="ch-hero__meta t-mono">
            <span>{t('charactersPage.count', { count: String(CHARACTER_TOTAL) })}</span>
            <span aria-hidden="true">·</span>
            <span>{t('charactersPage.ages', { count: String(CHARACTER_ERAS.length) })}</span>
            <span className="ch-hero__hint-dot" aria-hidden="true">
              ·
            </span>
            <span className="ch-hero__hint">
              <T k="charactersPage.hint" />
            </span>
          </p>
        </div>
      </div>

      <div className="ch-wall ch-wall--bottom" role="group" aria-label={t('charactersPage.cast')}>
        {rows.slice(split).map((ids, i) => renderRow(ids, i + split))}
      </div>
    </section>
  );
}
