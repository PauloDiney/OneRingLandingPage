import type { CSSProperties } from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import { T, Text } from '../../i18n';
import type { Era } from '../../data/lore/eras';
import { START_LINKS, START_TOTAL, type StartChapter as Chapter, type StartImage } from '../../data/lore/start';
import { useStartText } from '../../content/start';

/** Where an age begins: a dark band with its name, between two chapters on paper. */
export function StartEra({ era }: { era: Era }) {
  return (
    <header className="st-era" data-tone="dark" data-era={era.id}>
      <p className="st-era__mark t-num" aria-hidden="true">
        {era.mark}
      </p>
      <h2 className="st-era__name t-italic">
        <span className="mask">
          <span className="st-era__line">
            <T k={`lore.eras.${era.id}`} />
          </span>
        </span>
      </h2>
      <p className="st-era__span t-mono">
        <T k={`lore.spans.${era.id}`} />
      </p>
    </header>
  );
}

/** The picture a chapter opens on, held full-screen while the title rises over it. */
function Scene({ chapter, titleId }: { chapter: Chapter; titleId: string }) {
  const { t } = useLanguage();
  const text = useStartText().chapters[chapter.id];
  const scene = chapter.scene!;
  const img = (image: StartImage, className: string, alt: string) => (
    <img
      className={className}
      src={image.src}
      srcSet={`${image.small} 960w, ${image.src} 1536w`}
      sizes="100vw"
      alt={alt}
      loading="lazy"
      decoding="async"
      style={{ '--focus': scene.focus, '--focus-m': scene.focusMobile ?? scene.focus } as CSSProperties}
    />
  );

  return (
    <div className="st-scene" data-tone="dark" data-effect={scene.effect}>
      <div className="st-scene__media" data-scene-media>
        <div className="st-scene__drift">
          {img(scene.image, 'st-scene__img', '')}
          {scene.after && img(scene.after, 'st-scene__img st-scene__img--after', '')}
        </div>
      </div>
      {scene.effect === 'light' && (
        <div className="st-scene__glows" aria-hidden="true">
          <span className="st-scene__glow st-scene__glow--silver" />
          <span className="st-scene__glow st-scene__glow--gold" />
        </div>
      )}
      {scene.effect === 'darkening' && <span className="st-scene__spot" aria-hidden="true" />}
      {scene.effect === 'lantern' && <span className="st-scene__lantern" aria-hidden="true" />}
      {scene.effect === 'dawn' && <span className="st-scene__sun" aria-hidden="true" />}
      {scene.effect === 'departure' && <span className="st-scene__gold" aria-hidden="true" />}
      <span className="st-scene__shade" aria-hidden="true" />

      <div className="st-scene__title">
        <p className="st-scene__count t-mono">
          <span className="sr-only">{t('startPage.labels.chapter')} </span>
          {chapter.index} <span aria-hidden="true">/</span> {START_TOTAL}
        </p>
        <h2 id={titleId} className="st-scene__heading t-serif">
          <span className="mask">
            <span className="st-scene__line">
              <Text>{text.title}</Text>
            </span>
          </span>
        </h2>
        <p className="st-scene__lead t-lead">
          <Text>{text.lead}</Text>
        </p>
      </div>
    </div>
  );
}

/**
 * One chapter. With a picture, it opens on the scene; then the page of paper
 * slides up over it. Without one, it opens straight on the paper: its number
 * held beside the reading, who and where in the margin, the story in a single
 * comfortable column.
 */
export function StartChapter({ chapter }: { chapter: Chapter }) {
  const { t } = useLanguage();
  const text = useStartText().chapters[chapter.id];
  const titleId = `${chapter.id}-title`;
  const scene = chapter.scene;

  return (
    <article
      id={chapter.id}
      className={`st-chapter ${scene ? 'st-chapter--scene' : ''}`}
      data-chapter={chapter.index}
      aria-labelledby={titleId}
    >
      {scene && <Scene chapter={chapter} titleId={titleId} />}
      {scene && <div className="st-scene__hold" aria-hidden="true" />}

      <div className="st-chapter__page" data-tone="light">
        <aside className="st-chapter__aside">
          <p className="st-chapter__num t-num" aria-hidden="true">
            {chapter.index}
          </p>
          <p className="st-chapter__count t-mono" aria-hidden={scene ? true : undefined}>
            {!scene && <span className="sr-only">{t('startPage.labels.chapter')} </span>}
            {chapter.index} <span aria-hidden="true">/</span> {START_TOTAL}
          </p>

          <dl className="st-chapter__facts">
            <div>
              <dt className="t-label">
                <T k="startPage.labels.who" />
              </dt>
              <dd>
                <Text>{text.people.join(' · ')}</Text>
              </dd>
            </div>
            <div>
              <dt className="t-label">
                <T k="startPage.labels.where" />
              </dt>
              <dd>
                <Text>{text.places.join(' · ')}</Text>
              </dd>
            </div>
          </dl>
        </aside>

        <div className="st-chapter__main">
          {!scene && (
            <>
              <h2 id={titleId} className="st-chapter__title t-serif">
                <span className="mask">
                  <span className="st-chapter__title-line">
                    <Text>{text.title}</Text>
                  </span>
                </span>
              </h2>
              <p className="st-chapter__lead t-lead">
                <Text>{text.lead}</Text>
              </p>
            </>
          )}

          <div className="st-chapter__body">
            {text.body.map((paragraph, i) => (
              // Keyed by position: a new language patches the words in place.
              <p key={i}>
                <Text>{paragraph}</Text>
              </p>
            ))}
          </div>

          {chapter.links.length > 0 && (
            <nav className="st-chapter__links" aria-label={t('startPage.labels.next')}>
              <p className="t-label">
                <T k="startPage.labels.next" />
              </p>
              <ul>
                {chapter.links.map((link) => (
                  <li key={link}>
                    <a className="st-chapter__link" href={START_LINKS[link]} data-cursor={t('cursor.explore')}>
                      <span>
                        <T k={`startPage.links.${link}`} />
                      </span>
                      <span className="st-chapter__arrow" aria-hidden="true">
                        →
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </div>
    </article>
  );
}
