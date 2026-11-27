import { useState, type CSSProperties, type MouseEvent } from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import { scrollToHash } from '../../lib/scroll';
import { T, Text } from '../../i18n';
import { ERAS } from '../../data/lore/eras';
import { START_CHAPTERS, START_HERO, type StartChapterId } from '../../data/lore/start';
import { useStartText } from '../../content/start';

/** The eras the twelve chapters cross, in order (the Fourth only begins in the last). */
const ERAS_TOLD = ERAS.filter((era) => START_CHAPTERS.some((c) => c.era === era.id));

/** The chapters that open on a picture: the index can show them. */
const SCENES = START_CHAPTERS.filter((c) => c.scene);

const onJump = (e: MouseEvent<HTMLAnchorElement>) => {
  const hash = e.currentTarget.getAttribute('href');
  if (!hash?.startsWith('#')) return;
  e.preventDefault();
  scrollToHash(hash);
};

/**
 * The door. A title, one promise, and the whole book laid out as an index:
 * the ages in order, each with its chapters, so the reader sees the shape of
 * the story before the first line of it.
 */
export function StartHero() {
  const { t } = useLanguage();
  const text = useStartText();
  // The chapter whose scene shows behind the index while it is pointed at.
  const [preview, setPreview] = useState<StartChapterId | null>(null);

  return (
    <section id="start-top" className="st-hero" data-tone="dark" aria-labelledby="start-title">
      {/* The first screen: a lone traveller above the whole land, under the Evening Star. */}
      <div className="st-hero__media" aria-hidden="true">
        <img
          className="st-hero__img"
          src={START_HERO.image.src}
          srcSet={`${START_HERO.image.small} 960w, ${START_HERO.image.src} 1536w`}
          sizes="100vw"
          alt=""
          fetchPriority="high"
          decoding="async"
          style={{ '--focus': START_HERO.focus, '--focus-m': START_HERO.focusMobile } as CSSProperties}
        />
        <span className="st-hero__media-shade" />
      </div>

      {/* A trailer: each chapter's picture, shown while its line in the index is pointed at. */}
      <div className={`st-hero__previews ${preview ? 'is-active' : ''}`} aria-hidden="true">
        {SCENES.map((chapter) => (
          <img
            key={chapter.id}
            className={`st-hero__preview ${preview === chapter.id ? 'is-current' : ''}`}
            src={chapter.scene!.image.small}
            alt=""
            loading="lazy"
            decoding="async"
            style={{ objectPosition: chapter.scene!.focus }}
          />
        ))}
        <span className="st-hero__preview-shade" />
      </div>

      <div className="st-hero__inner">
        <p className="st-hero__kicker t-label">
          <span>
            <T k="brand.name" />
          </span>
          <span aria-hidden="true">/</span>
          <span>
            <T k="startPage.kicker" />
          </span>
        </p>

        <h1 id="start-title" className="st-hero__title">
          <span className="mask">
            <span className="st-hero__line t-display">
              <T k="startPage.titleA" />
            </span>
          </span>
          <span className="mask">
            <span className="st-hero__line st-hero__line--em t-italic">
              <T k="startPage.titleB" />
            </span>
          </span>
        </h1>

        <p className="st-hero__lead t-lead">
          <T k="startPage.lead" />
        </p>

        <p className="st-hero__meta t-mono">
          <span>
            <T k="startPage.count" />
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <T k="startPage.time" />
          </span>
        </p>
      </div>

      <nav className="st-index" aria-label={t('startPage.index')}>
        <ol className="st-index__eras">
          {ERAS_TOLD.map((era) => (
            <li key={era.id} className="st-index__era">
              <p className="st-index__name t-label">
                <span className="st-index__mark t-mono" aria-hidden="true">
                  {era.mark}
                </span>
                <T k={`lore.eras.${era.id}`} />
              </p>
              <ol className="st-index__chapters">
                {START_CHAPTERS.filter((c) => c.era === era.id).map((chapter) => (
                  <li key={chapter.id}>
                    <a
                      className="st-index__link"
                      href={`#${chapter.id}`}
                      onClick={onJump}
                      onPointerEnter={() => chapter.scene && setPreview(chapter.id)}
                      onPointerLeave={() => setPreview(null)}
                      onFocus={() => chapter.scene && setPreview(chapter.id)}
                      onBlur={() => setPreview(null)}
                      data-cursor={t('cursor.explore')}
                    >
                      <span className="st-index__num t-mono">{chapter.index}</span>
                      <span className="st-index__title">
                        <Text>{text.chapters[chapter.id].title}</Text>
                      </span>
                    </a>
                  </li>
                ))}
              </ol>
            </li>
          ))}
        </ol>
      </nav>

      <p className="st-hero__cue t-label" aria-hidden="true">
        <T k="startPage.cue" />
      </p>
    </section>
  );
}
