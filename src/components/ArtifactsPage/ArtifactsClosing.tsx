import { useLanguage } from '../../hooks/useLanguage';
import { T } from '../../i18n';
import { CHARACTERS_LINK, CHRONICLE_LINK, MAP_LINK } from '../../data/sections';

const DOORS = [
  { id: 'characters', href: CHARACTERS_LINK.href },
  { id: 'chronicle', href: CHRONICLE_LINK.href },
  { id: 'atlas', href: MAP_LINK.href },
] as const;

/**
 * The last door. The 3D collection is a page still to come
 * (/artifacts/collection/): announced, and not yet a link.
 */
export function ArtifactsClosing() {
  const { t } = useLanguage();
  return (
    <footer id="artifacts-end" className="ar-end" data-tone="dark" aria-labelledby="artifacts-end-title">
      <div className="ar-end__door" data-rise>
        <p className="t-lead">
          <T k="artifactsPage.end.line" />
        </p>
        <h2 id="artifacts-end-title" className="t-display">
          <span>
            <T k="artifactsPage.end.titleA" />
          </span>{' '}
          <span>
            <T k="artifactsPage.end.titleB" />
          </span>
        </h2>
        <p className="ar-end__soon t-label">
          <T k="artifactsPage.end.soon" />
        </p>
      </div>

      <ul className="ar-end__links">
        {DOORS.map(({ id, href }) => (
          <li key={id}>
            <a href={href} data-cursor={t('cursor.explore')}>
              <span className="t-serif">
                <T k={`artifactsPage.end.doors.${id}`} />
              </span>
              <span className="t-mono">
                <T k={`nav.items.${id}.label`} /> <span aria-hidden="true">→</span>
              </span>
            </a>
          </li>
        ))}
      </ul>

      <p className="ar-end__legal script-exempt">
        <T k="legal.disclaimer" />
      </p>
    </footer>
  );
}
