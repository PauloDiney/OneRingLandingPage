import { useLanguage } from '../../hooks/useLanguage';
import { T, Text } from '../../i18n';
import { CHARACTERS_LINK, CHRONICLE_LINK, PEOPLES_LINK } from '../../data/sections';
import type { ShadowText } from '../../content/shadow';

const DOORS = [
  { id: 'peoples', href: PEOPLES_LINK.href },
  { id: 'characters', href: CHARACTERS_LINK.href },
  { id: 'chronicle', href: CHRONICLE_LINK.href },
] as const;

/** After the wind: paper, daylight, what the victory cost, and the doors to the rest of the site. */
export function ShadowClosing({ text }: { text: ShadowText }) {
  const { t } = useLanguage();

  return (
    <footer id="shadow-end" className="sb-end" aria-labelledby="shadow-end-title">
      <div className="sb-end__paper" data-tone="light">
        <h2 id="shadow-end-title" className="sb-end__title t-serif">
          <Text>{text.end.title}</Text>
        </h2>
        <div className="sb-end__text">
          {text.end.text.map((paragraph, i) => (
            <p key={i}>
              <Text>{paragraph}</Text>
            </p>
          ))}
        </div>

        <ul className="sb-end__doors">
          {DOORS.map((door, i) => (
            <li key={door.id}>
              <a className="sb-end__door" href={door.href} data-cursor={t('cursor.explore')}>
                <span className="sb-end__door-num t-mono">0{i + 1}</span>
                <span className="sb-end__door-name">
                  <T k={`nav.items.${door.id}.label`} />
                </span>
                <span className="sb-end__arrow" aria-hidden="true">
                  →
                </span>
              </a>
            </li>
          ))}
        </ul>

        <p className="sb-end__legal script-exempt">
          <T k="legal.disclaimer" />
        </p>
      </div>
    </footer>
  );
}
