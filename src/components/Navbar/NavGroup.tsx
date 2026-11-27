import { useEffect, useLayoutEffect, useRef, type FocusEvent, type KeyboardEvent, type PointerEvent } from 'react';
import { gsap } from '../../lib/gsap';
import { prefersReducedMotion } from '../../lib/media';
import { useLanguage } from '../../hooks/useLanguage';
import type { NavGroup as Group, NavPage } from '../../data/sections';
import { T } from '../../i18n';

type Props = {
  group: Group;
  page: NavPage;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
};

/** How long the pointer may be away (crossing to the panel, say) before the panel closes. */
const LEAVE_DELAY = 180;

/**
 * One group of the primary navigation: a label that opens a dark panel of
 * pages, each with one line on what it holds. Opens on hover, on keyboard
 * focus, on click or with ArrowDown; Esc closes it and hands focus back to
 * the label. Pages still to come are listed, dimmed, without a link.
 */
export function NavGroup({ group, page, open, onOpen, onClose }: Props) {
  const { t } = useLanguage();
  const rootRef = useRef<HTMLLIElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const leaveTimer = useRef<number | undefined>(undefined);
  // Focus handed back by Esc must not open the panel again.
  const quietFocus = useRef(false);
  const panelId = `nav-panel-${group.id}`;
  const current = group.items.some((item) => item.page === page);

  // Built once, then played and reversed, like the language popover.
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const ctx = gsap.context(() => {
      const reduced = prefersReducedMotion();
      tl.current = gsap
        .timeline({ paused: true, defaults: { ease: 'power2.out' } })
        .fromTo(panel, { autoAlpha: 0, y: reduced ? 0 : -8 }, { autoAlpha: 1, y: 0, duration: reduced ? 0.12 : 0.28 })
        .fromTo(
          '.nav-panel__item',
          { opacity: 0, y: reduced ? 0 : -6 },
          { opacity: 1, y: 0, duration: 0.22, stagger: 0.03 },
          reduced ? 0 : 0.05,
        );
    }, panel);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const timeline = tl.current;
    if (!timeline) return;
    if (open) timeline.timeScale(1).play();
    else timeline.timeScale(1.4).reverse();
  }, [open]);

  useEffect(() => () => window.clearTimeout(leaveTimer.current), []);

  // A press anywhere else closes the panel (touch screens have no "leave").
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: globalThis.PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) onClose();
    };
    // Esc with focus elsewhere (the panel opened by hover) closes it too.
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape' && !rootRef.current?.contains(document.activeElement)) onClose();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const links = () => [...(panelRef.current?.querySelectorAll<HTMLAnchorElement>('a.nav-panel__item') ?? [])];

  const focusLink = (index: number) => {
    const list = links();
    if (!list.length) return;
    // The panel may not have drawn its first frame yet: it must be visible to take focus.
    if (panelRef.current) gsap.set(panelRef.current, { visibility: 'inherit' });
    list[(index + list.length) % list.length].focus({ preventScroll: true });
  };

  const closeToTrigger = () => {
    onClose();
    quietFocus.current = true;
    triggerRef.current?.focus({ preventScroll: true });
    quietFocus.current = false;
  };

  const onPointerEnter = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    window.clearTimeout(leaveTimer.current);
    onOpen();
  };

  const onPointerLeave = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    window.clearTimeout(leaveTimer.current);
    // Keyboard focus inside the panel keeps it open.
    if (rootRef.current?.contains(document.activeElement) && document.activeElement?.matches(':focus-visible')) return;
    leaveTimer.current = window.setTimeout(onClose, LEAVE_DELAY);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && open) {
      e.preventDefault();
      e.stopPropagation();
      closeToTrigger();
      return;
    }
    const inPanel = panelRef.current?.contains(document.activeElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) onOpen();
      const index = inPanel ? links().indexOf(document.activeElement as HTMLAnchorElement) + 1 : 0;
      // The panel is in the DOM already (only hidden): it can take focus once open.
      window.setTimeout(() => focusLink(index));
    } else if (e.key === 'ArrowUp' && inPanel) {
      e.preventDefault();
      const index = links().indexOf(document.activeElement as HTMLAnchorElement);
      if (index <= 0) triggerRef.current?.focus({ preventScroll: true });
      else focusLink(index - 1);
    }
  };

  // Tabbing out of the group closes it.
  const onBlur = (e: FocusEvent) => {
    const next = e.relatedTarget as Node | null;
    if (open && next && !rootRef.current?.contains(next)) onClose();
  };

  return (
    <li
      ref={rootRef}
      className={`nav__group ${open ? 'is-open' : ''}`}
      data-nav-item
      data-group={group.id}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onKeyDown={onKeyDown}
      onBlur={onBlur}
    >
      <button
        ref={triggerRef}
        type="button"
        className={`nav__link nav__trigger t-label ${current ? 'is-current' : ''}`}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => (open ? onClose() : onOpen())}
        onFocus={(e) => {
          // Keyboard focus opens the panel; a click is handled by onClick.
          if (!quietFocus.current && e.currentTarget.matches(':focus-visible')) onOpen();
        }}
        data-cursor="none"
      >
        {/* The twin that rolls up on hover reads in plain letters in a script mode (Navbar.css). */}
        <span className="nav__roll" data-text={t(`nav.groups.${group.id}`)}>
          <span>
            <T k={`nav.groups.${group.id}`} />
          </span>
        </span>
        <span className="nav__caret" aria-hidden="true" />
      </button>

      <div id={panelId} ref={panelRef} className="nav-panel" data-tone="dark">
        <p className="nav-panel__heading t-label" aria-hidden="true">
          <span className="t-mono">{group.index}</span>
          <T k={`nav.groups.${group.id}`} />
        </p>
        <ul className="nav-panel__list">
          {group.items.map((item) => (
            <li key={item.id}>
              {item.href ? (
                <a
                  className="nav-panel__item"
                  href={item.href}
                  aria-current={item.page === page ? 'page' : undefined}
                  data-cursor={t('cursor.explore')}
                >
                  <span className="nav-panel__name">
                    <T k={`nav.items.${item.id}.label`} />
                  </span>
                  <span className="nav-panel__desc">
                    <T k={`nav.items.${item.id}.desc`} />
                  </span>
                </a>
              ) : (
                <div className="nav-panel__item is-soon">
                  <span className="nav-panel__name">
                    <T k={`nav.items.${item.id}.label`} />
                    <span className="nav-panel__soon t-mono">
                      <T k="nav.soon" />
                    </span>
                  </span>
                  <span className="nav-panel__desc">
                    <T k={`nav.items.${item.id}.desc`} />
                  </span>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}
