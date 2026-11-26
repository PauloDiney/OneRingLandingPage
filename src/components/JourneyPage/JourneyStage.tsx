import { Fragment, type CSSProperties } from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import { T, Text } from '../../i18n';
import { STAGES, STAGE_TOTAL, type JourneyStage as Stage } from '../../data/journeyStages';

/*
 * One moment of the road. Every stage says the same small set of things —
 * where the road is, what happens there, how the journey stands, where it goes
 * next — and the stylesheet sets each in its own composition
 * (`.jr-stage--<id>`). The image is not here: it is on the camera behind
 * (JourneyBackdrop.tsx); its description is, in reading order.
 */

type Field = 'name' | 'sub' | 'tagline' | 'description' | 'status' | 'alt';

/**
 * A name set as display lines. Short words stay with the word after them, so
 * "Montanha / da Perdição" and "Mount / Doom" break where a typesetter would.
 */
function splitLines(text: string) {
  const lines: string[] = [];
  for (const word of text.split(' ')) {
    const last = lines.length - 1;
    if (last >= 0 && lines[last].length <= 3) lines[last] += ` ${word}`;
    else lines.push(word);
  }
  return lines;
}

function Lines({ text }: { text: string }) {
  const lines = splitLines(text);
  return (
    <>
      {lines.map((line, i) => (
        // Keyed by position: a new language patches the words in place.
        <Fragment key={i}>
          {i > 0 && ' '}
          <span className="mask">
            <span className="jr-line">
              <Text>{line}</Text>
            </span>
          </span>
        </Fragment>
      ))}
    </>
  );
}

export function JourneyStage({ stage, i }: { stage: Stage; i: number }) {
  const { t } = useLanguage();
  const { id, index } = stage;
  const key = (field: Field) => `journeyPage.stages.${id}.${field}` as const;
  const prev = STAGES[i - 1];
  const next = STAGES[i + 1];
  const sub = t(key('sub'));
  const name = t(key('name'));
  // The longest line decides how large the name can be set (JourneyPage.css).
  const chars = Math.max(...splitLines(name).map((line) => line.length));
  const titleId = `${id}-title`;

  return (
    <section id={id} className={`jr-stage jr-stage--${id}`} data-stage={id} data-theme={stage.theme} aria-labelledby={titleId}>
      <div className="jr-stage__frame">
        <p className="jr-stage__index t-num" aria-hidden="true">
          {index}
        </p>

        <div className="jr-stage__head">
          <p className="jr-stage__count t-mono">
            <span className="sr-only">{t('journeyPage.labels.stage')} </span>
            {index} <span aria-hidden="true">/</span> {STAGE_TOTAL}
          </p>
          <h2 id={titleId} className="jr-stage__title t-display" style={{ '--chars': chars } as CSSProperties}>
            <span className="jr-stage__title-inner">
              <Lines text={name} />
            </span>
          </h2>
          {/* Rohan's horizon, Gondor's measure: a hairline the stylesheet shows where it belongs. */}
          <span className="jr-stage__rule" aria-hidden="true" />
          {sub && (
            <p className="jr-stage__sub t-italic">
              <T k={key('sub')} />
            </p>
          )}
        </div>

        <div className="jr-stage__body">
          <p className="jr-stage__tagline">
            <T k={key('tagline')} />
          </p>
          <p className="jr-stage__text t-lead">
            <T k={key('description')} />
          </p>
        </div>

        <dl className="jr-stage__log">
          {prev && (
            <div className="jr-stage__entry">
              <dt className="t-label">
                <T k="journeyPage.labels.from" />
              </dt>
              <dd>
                <T k={`journeyPage.stages.${prev.id}.name` as const} />
              </dd>
            </div>
          )}
          {prev && (
            <div className="jr-stage__entry">
              <dt className="t-label">
                <T k="journeyPage.labels.to" />
              </dt>
              <dd>
                <T k={key('name')} />
              </dd>
            </div>
          )}
          <div className="jr-stage__entry">
            <dt className="t-label">
              <T k="journeyPage.labels.status" />
            </dt>
            <dd>
              <T k={key('status')} />
            </dd>
          </div>
        </dl>

        <p className="jr-stage__next t-label">
          {next ? (
            <>
              <span className="jr-stage__next-label">
                <T k="journeyPage.labels.next" />
              </span>
              <span className="jr-stage__next-rule" aria-hidden="true" />
              <span className="jr-stage__next-name">
                <T k={`journeyPage.stages.${next.id}.name` as const} />
              </span>
            </>
          ) : (
            <span className="jr-stage__next-name">
              <T k="journeyPage.labels.end" />
            </span>
          )}
        </p>

        {id === 'doom' && (
          <p className="jr-stage__complete t-label" data-complete>
            <span className="t-mono">
              {STAGE_TOTAL} / {STAGE_TOTAL}
            </span>
            <span className="jr-stage__complete-rule" aria-hidden="true" />
            <T k="journeyPage.complete" />
          </p>
        )}

        <p className="sr-only">
          {t('journeyPage.labels.image')}: {t(key('alt'))}
        </p>
      </div>
    </section>
  );
}
