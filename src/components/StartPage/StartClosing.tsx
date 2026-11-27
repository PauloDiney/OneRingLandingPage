import { useLanguage } from '../../hooks/useLanguage';
import { T, Text } from '../../i18n';
import { START_LINKS, START_THREAD_IMAGES, START_THREADS, type StartLinkId } from '../../data/lore/start';
import { useStartText } from '../../content/start';

const DOORS: StartLinkId[] = ['map', 'regions', 'journey'];

/**
 * After the twelfth chapter: the four threads that make it one story, then
 * the doors to the rest of the site, and the note on what this site is not.
 */
export function StartClosing() {
  const { t } = useLanguage();
  const { threads } = useStartText();

  return (
    <>
      <section id="start-threads" className="st-threads" data-tone="dark" aria-labelledby="start-threads-title">
        <p className="st-threads__kicker t-label">
          <T k="startPage.threads.kicker" />
        </p>
        <h2 id="start-threads-title" className="st-threads__title t-serif">
          <span className="mask">
            <span className="st-threads__line">
              <T k="startPage.threads.title" />
            </span>
          </span>
        </h2>
        <ol className="st-threads__list">
          {START_THREADS.map((id, i) => (
            <li key={id} className="st-thread">
              {/* Until a thread has its picture, an empty frame keeps the row aligned. */}
              {!START_THREAD_IMAGES[id] && <div className="st-thread__media st-thread__media--empty" aria-hidden="true" />}
              {START_THREAD_IMAGES[id] && (
                <div className="st-thread__media" aria-hidden="true">
                  <img
                    src={START_THREAD_IMAGES[id]!.small}
                    srcSet={`${START_THREAD_IMAGES[id]!.small} 960w, ${START_THREAD_IMAGES[id]!.src} 1536w`}
                    sizes="(max-width: 899px) 100vw, 25vw"
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              )}
              <span className="st-thread__num t-mono">0{i + 1}</span>
              <h3 className="st-thread__title t-italic">
                <Text>{threads[id].title}</Text>
              </h3>
              <p className="st-thread__text">
                <Text>{threads[id].text}</Text>
              </p>
            </li>
          ))}
        </ol>
      </section>

      <footer id="start-end" className="st-end" data-tone="dark" aria-labelledby="start-end-title">
        <p className="st-end__kicker t-label">
          <T k="startPage.end.kicker" />
        </p>
        <h2 id="start-end-title" className="st-end__title t-serif">
          <span className="mask">
            <span className="st-end__line">
              <T k="startPage.end.line" />
            </span>
          </span>
        </h2>
        <p className="st-end__sub t-lead">
          <T k="startPage.end.sub" />
        </p>

        <ul className="st-end__doors">
          {DOORS.map((door, i) => (
            <li key={door}>
              <a className="st-end__door" href={START_LINKS[door]} data-cursor={t('cursor.explore')}>
                <span className="st-end__door-num t-mono">0{i + 1}</span>
                <span className="st-end__door-name">
                  <T k={`startPage.links.${door}`} />
                </span>
                <span className="st-end__arrow" aria-hidden="true">
                  →
                </span>
              </a>
            </li>
          ))}
        </ul>

        <p className="st-end__legal script-exempt">
          <T k="legal.disclaimer" />
        </p>
      </footer>
    </>
  );
}
