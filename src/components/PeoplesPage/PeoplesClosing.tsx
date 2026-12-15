import { useLanguage } from '../../hooks/useLanguage';
import { T, Text } from '../../i18n';
import { CHARACTERS_LINK, CHRONICLE_LINK, REGIONS_LINK, SHADOW_LINK } from '../../data/sections';
import type { PeoplesText } from '../../content/peoples';

const DOORS = [
  { id: 'characters', href: CHARACTERS_LINK.href },
  { id: 'regions', href: REGIONS_LINK.href },
  { id: 'chronicle', href: CHRONICLE_LINK.href },
] as const;

type Props = { text: PeoplesText };

/** The one who belongs to no people, the note on the Shadow's creatures, the doors to the rest of the site. */
export function PeoplesClosing({ text }: Props) {
  const { t } = useLanguage();

  return (
    <footer id="peoples-end" className="pv-end" data-tone="dark" aria-labelledby="peoples-end-title">
      <aside className="pv-tom" aria-labelledby="pv-tom-title">
        <h2 id="pv-tom-title" className="pv-tom__title t-serif">
          <Text>{text.bombadil.title}</Text>
        </h2>
        <p className="pv-tom__text">
          <Text>{text.bombadil.text}</Text>
        </p>
      </aside>

      <p className="pv-end__shadow">
        <T
          k="peoplesPage.end.shadow"
          values={{
            link: (
              <a className="pv-end__shadow-link" href={SHADOW_LINK.href}>
                {t('nav.items.shadow.label')}
              </a>
            ),
          }}
        />
      </p>

      <p className="pv-end__kicker t-label">
        <T k="peoplesPage.end.kicker" />
      </p>
      <h2 id="peoples-end-title" className="pv-end__title t-serif">
        <span className="mask">
          <span className="pv-end__line">
            <T k="peoplesPage.end.line" />
          </span>
        </span>
      </h2>
      <p className="pv-end__sub t-lead">
        <T k="peoplesPage.end.sub" />
      </p>

      <ul className="pv-end__doors">
        {DOORS.map((door, i) => (
          <li key={door.id}>
            <a className="pv-end__door" href={door.href} data-cursor={t('cursor.explore')}>
              <span className="pv-end__door-num t-mono">0{i + 1}</span>
              <span className="pv-end__door-name">
                <T k={`peoplesPage.end.${door.id}`} />
              </span>
              <span className="pv-end__arrow" aria-hidden="true">
                →
              </span>
            </a>
          </li>
        ))}
      </ul>

      <p className="pv-end__legal script-exempt">
        <T k="legal.disclaimer" />
      </p>
    </footer>
  );
}
