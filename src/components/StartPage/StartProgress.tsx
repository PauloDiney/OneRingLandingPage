import { useLanguage } from '../../hooks/useLanguage';
import { Text } from '../../i18n';
import { START_CHAPTERS, START_TOTAL } from '../../data/lore/start';
import { useStartText } from '../../content/start';

type Props = {
  /** Index of the chapter being read (-1 before the first). */
  active: number;
  shown: boolean;
};

/**
 * Where the reader is in the book: a quiet line at the foot of the screen
 * with the chapter's number and name, and twelve ticks that fill as the
 * chapters pass. The fill itself is driven by scroll (StartPage.tsx), never
 * by React state.
 */
export function StartProgress({ active, shown }: Props) {
  const { t } = useLanguage();
  const text = useStartText();
  const current = START_CHAPTERS[Math.max(active, 0)];
  const title = text.chapters[current.id].title;

  return (
    <div className={`st-progress ${shown ? 'is-shown' : ''}`} aria-hidden={!shown}>
      <p className="st-progress__now">
        <span className="st-progress__count t-mono">
          {current.index} <span className="st-progress__total">/ {START_TOTAL}</span>
        </span>
        <span className="st-progress__title">
          <Text>{title}</Text>
        </span>
      </p>
      <p className="sr-only" aria-live="polite">
        {shown ? t('startPage.labels.progress', { current: current.index, total: START_TOTAL, title }) : ''}
      </p>
      <ol className="st-progress__ticks" aria-hidden="true">
        {START_CHAPTERS.map((chapter, i) => (
          <li key={chapter.id} className={i <= active ? 'is-read' : ''} />
        ))}
      </ol>
      <span className="st-progress__track" aria-hidden="true">
        <span className="st-progress__fill" data-progress-fill />
      </span>
    </div>
  );
}
