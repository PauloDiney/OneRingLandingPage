import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react';
import { gsap, EASE_OUT } from '../../lib/gsap';
import { MQ, matches, prefersReducedMotion } from '../../lib/media';
import { useLanguage } from '../../hooks/useLanguage';
import { T, Text } from '../../i18n';
import { ERAS } from '../../data/lore/eras';
import { CHARACTERS, type Character, type CharacterId } from '../../data/lore/characters';
import { useCharactersText } from '../../content/characters';
import { Portrait } from './Portrait';

type Props = {
  /** The character shown, or null when the panel is closed. */
  id: CharacterId | null;
  /** The characters the gallery shows now: Previous and Next walk through them. */
  list: Character[];
  onSelect: (id: CharacterId) => void;
  onClose: () => void;
  /** What opened the sheet: focus goes back there when it closes. */
  opener: RefObject<HTMLElement | null>;
};

/**
 * A character in full: a sheet that slides over the gallery (from the
 * right on wide screens, from below on phones). A modal dialog: the page
 * behind is inert, Tab stays inside, Esc closes, ← and → walk the list, and
 * focus goes back to the card it came from.
 */
export function CharacterDetail({ id, list, onSelect, onClose, opener }: Props) {
  const { t } = useLanguage();
  const text = useCharactersText();
  const rootRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const ctx = useRef<gsap.Context | null>(null);
  // What is on the sheet: stays while it slides away after closing.
  const [shown, setShown] = useState<CharacterId | null>(id);
  // The character the sheet opened on.
  const first = useRef<CharacterId | null>(null);
  const wasOpen = useRef(false);
  const open = id !== null;

  if (id && id !== shown) setShown(id);

  useLayoutEffect(() => {
    ctx.current = gsap.context(() => {}, rootRef.current ?? undefined);
    return () => ctx.current?.revert();
  }, []);

  // Opening and closing.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || open === wasOpen.current) return;
    wasOpen.current = open;
    const reduced = prefersReducedMotion();
    const phone = matches(MQ.mobile);
    const sheet = root.querySelector('.ch-detail__sheet');
    const backdrop = root.querySelector('.ch-detail__backdrop');
    const html = document.documentElement;

    ctx.current?.add(() => {
      gsap.killTweensOf([root, sheet, backdrop]);
      if (open) {
        first.current = shown;
        html.classList.add('ch-detail-open');
        gsap.set(root, { autoAlpha: 1 });
        gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: reduced ? 0.15 : 0.6, ease: 'power2.out' });
        if (reduced) gsap.fromTo(sheet, { opacity: 0 }, { opacity: 1, duration: 0.2 });
        else
          gsap.fromTo(
            sheet,
            phone ? { yPercent: 100, xPercent: 0 } : { xPercent: 100, yPercent: 0 },
            { xPercent: 0, yPercent: 0, duration: 1, ease: 'expo.out' },
          );
        closeRef.current?.focus({ preventScroll: true });
      } else {
        html.classList.remove('ch-detail-open');
        const done = () => gsap.set(root, { autoAlpha: 0 });
        gsap.to(backdrop, { opacity: 0, duration: reduced ? 0.15 : 0.45, ease: 'power2.in' });
        if (reduced) gsap.to(sheet, { opacity: 0, duration: 0.15, onComplete: done });
        else gsap.to(sheet, { ...(phone ? { yPercent: 100 } : { xPercent: 100 }), duration: 0.55, ease: 'power3.in', onComplete: done });
        // Back to whatever opened the sheet; after walking the list, to the
        // card of the character last shown, when the gallery has it.
        const card = shown !== first.current && document.querySelector<HTMLElement>(`[data-character="${shown}"] .ch-card__open`);
        const target = card || (opener.current?.isConnected ? opener.current : null);
        target?.focus({ preventScroll: !card });
      }
    });
  }, [open, shown, opener]);

  // Walking the list: the new character's words come in, the old ones are gone.
  const previous = useRef(shown);
  useLayoutEffect(() => {
    if (previous.current === shown) return;
    const was = previous.current;
    previous.current = shown;
    if (!open || !was || prefersReducedMotion()) return;
    ctx.current?.add(() => {
      gsap.fromTo(
        '.ch-detail__portrait, .ch-detail__text > *',
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.7, ease: EASE_OUT, stagger: 0.04, overwrite: true },
      );
    });
  }, [shown, open]);

  // The page behind does not scroll while the sheet is open (Navbar.css has the gutter).
  useEffect(() => () => document.documentElement.classList.remove('ch-detail-open'), []);

  const index = shown ? list.findIndex((c) => c.id === shown) : -1;
  const step = (by: number) => {
    if (index < 0 || list.length < 2) return;
    onSelect(list[(index + by + list.length) % list.length].id);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      step(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      step(-1);
    } else if (e.key === 'Tab' && rootRef.current) {
      // Focus stays inside the sheet.
      const focusables = [...rootRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex="0"]')];
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  const character = shown ? CHARACTERS.find((c) => c.id === shown) : undefined;
  const words = shown ? text[shown] : undefined;
  const era = character ? ERAS.find((e) => e.id === character.era) : undefined;

  return (
    <div
      ref={rootRef}
      className="ch-detail"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ch-detail-name"
      inert={!open}
      onKeyDown={onKeyDown}
      data-tone="dark"
    >
      <div className="ch-detail__backdrop" onClick={onClose} aria-hidden="true" />

      <div className="ch-detail__sheet">
        <div className="ch-detail__bar script-exempt">
          <p className="ch-detail__position t-mono">
            {index >= 0 && t('charactersPage.detail.position', { current: String(index + 1), total: String(list.length) })}
          </p>
          <div className="ch-detail__controls">
            <button type="button" className="ch-detail__step t-label" onClick={() => step(-1)} disabled={list.length < 2}>
              <span aria-hidden="true">←</span>
              <span className="ch-detail__step-label">{t('charactersPage.detail.prev')}</span>
            </button>
            <button type="button" className="ch-detail__step t-label" onClick={() => step(1)} disabled={list.length < 2}>
              <span className="ch-detail__step-label">{t('charactersPage.detail.next')}</span>
              <span aria-hidden="true">→</span>
            </button>
            <button ref={closeRef} type="button" className="ch-detail__close t-label" onClick={onClose} data-cursor="none">
              {t('charactersPage.detail.close')}
            </button>
          </div>
        </div>

        {character && words && era && (
          <div className="ch-detail__body">
            <div className="ch-detail__portrait">
              <Portrait character={character} name={words.name} sizes="(max-width: 899px) 100vw, 32vw" eager />
            </div>

            <div className="ch-detail__text">
              <p className="ch-detail__kicker t-label">
                <span className="t-mono">{era.mark}</span>
                <T k={`lore.eras.${era.id}`} />
              </p>
              <h2 id="ch-detail-name" className="ch-detail__name">
                <Text>{words.name}</Text>
              </h2>
              <p className="ch-detail__epithet t-lead">
                <Text>{words.epithet}</Text>
              </p>
              <p className="ch-detail__role">
                <Text>{words.role}</Text>
              </p>
              <p className="ch-detail__summary">
                <Text>{words.summary}</Text>
              </p>
              <dl className="ch-detail__facts">
                <div>
                  <dt className="t-label">
                    <T k="charactersPage.detail.people" />
                  </dt>
                  <dd>
                    <Text>{words.people}</Text>
                  </dd>
                </div>
                <div>
                  <dt className="t-label">
                    <T k="charactersPage.detail.home" />
                  </dt>
                  <dd>
                    <Text>{words.home}</Text>
                  </dd>
                </div>
                {words.original && (
                  <div>
                    <dt className="t-label">
                      <T k="charactersPage.detail.original" />
                    </dt>
                    <dd lang="en">
                      <Text>{words.original}</Text>
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
