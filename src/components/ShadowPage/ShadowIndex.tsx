import type { MouseEvent } from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import { scrollToHash } from '../../lib/scroll';
import { Text } from '../../i18n';
import { SHADOW_CHAPTERS } from '../../data/lore/shadow';
import type { ShadowText } from '../../content/shadow';

type Props = { active: number; text: ShadowText };

/** Nine small lights down the edge, one per chapter: they go dim as the Shadow passes them. */
export function ShadowIndex({ active, text }: Props) {
  const { t } = useLanguage();

  const onGo = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    scrollToHash(e.currentTarget.hash);
  };

  return (
    <nav
      className="sb-index"
      aria-label={t('shadowPage.index')}
      data-at-door={active < 0 || undefined}
      data-chapter-tone={SHADOW_CHAPTERS[active]?.id === 'deceiver' ? 'light' : 'dark'}
    >
      <ol>
        {SHADOW_CHAPTERS.map((chapter, i) => (
          <li key={chapter.id}>
            <a
              href={`#${chapter.id}`}
              className={`sb-index__go${i < active ? ' is-past' : ''}`}
              aria-current={i === active ? 'step' : undefined}
              onClick={onGo}
            >
              <span className="sb-index__name t-mono">
                <Text>{text.chapters[chapter.id].title}</Text>
              </span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
