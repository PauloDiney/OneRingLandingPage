import type { ReactNode } from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import { T, Text } from '../../i18n';
import { NARSIL_SHARDS, PHIAL_IN_HAND, artifactById, artifactImage, type ArtifactId } from '../../data/lore/artifacts';
import type { ArtifactsText } from '../../content/artifacts';
import { ArtifactDrawing } from './ArtifactDrawing';

type Props = {
  text: ArtifactsText;
  /** The studio draws the swords: their sections are windows onto it. */
  studio: boolean;
};

/** A photograph, in the size the screen needs. */
function Photo({ picture, alt }: { picture: { src: string; small: string }; alt: string }) {
  return (
    <picture className="ar-photo">
      <source media="(max-width: 899px)" srcSet={picture.small} />
      <img src={picture.src} alt={alt} loading="lazy" decoding="async" />
    </picture>
  );
}

/** The object's record: what it is made of, who made it, whose it was, and what remained. */
function Record({ id, text, children }: { id: ArtifactId; text: ArtifactsText; children?: ReactNode }) {
  const item = text.items[id];
  const rows = [
    ['artifactsPage.collection.material', item.material],
    ['artifactsPage.collection.age', item.age],
    ['artifactsPage.collection.maker', item.maker],
    ['artifactsPage.collection.hands', item.hands],
  ] as const;
  return (
    <div className="ar-record" data-rise>
      <p className="ar-record__num t-mono">
        {artifactById(id).index} <span aria-hidden="true">/</span> <Text>{item.kind}</Text>
      </p>
      <h3 id={`${id}-name`} className="ar-record__name t-serif">
        <Text>{item.name}</Text>
      </h3>
      <p className="ar-record__text">
        <Text>{item.text}</Text>
      </p>
      {children}
      <dl className="ar-record__facts">
        {rows.map(([k, value]) => (
          <div key={k}>
            <dt className="t-mono">
              <T k={k} />
            </dt>
            <dd>
              <Text>{value}</Text>
            </dd>
          </div>
        ))}
      </dl>
      <p className="ar-record__remains">
        <span className="t-mono">
          <T k="artifactsPage.collection.remains" />
        </span>
        <span className="t-lead">
          <Text>{item.remains}</Text>
        </span>
      </p>
    </div>
  );
}

/**
 * The first objects of the collection. There are no cards: the shape of each
 * piece lays out its own page. A ring is small and its shadow is not; a long
 * sword takes the height; a knife cuts across; mail has no edge at all.
 */
export function ArtifactCollection({ text, studio }: Props) {
  const { t } = useLanguage();

  /** Its photograph, or else its drawing. */
  const picture = (id: ArtifactId) => {
    const photo = artifactImage(id);
    const name = text.items[id].name;
    return photo ? (
      <Photo picture={photo} alt={t('artifactsPage.collection.photo', { name })} />
    ) : (
      <ArtifactDrawing id={id} label={t('artifactsPage.collection.drawing', { name })} />
    );
  };

  const closeUps = (['anduril-blade', 'anduril-hilt'] as const).filter((id) => artifactImage(id));

  return (
    <section id="collection" className="ar-collection" aria-labelledby="collection-title" tabIndex={-1}>
      {/* 01: on the studio's floor, with the sun going down behind it. */}
      <div className="ar-ring" data-stage="ring" data-tone="dark">
        <header className="ar-ring__intro" data-rise>
          <h2 id="collection-title" className="t-serif">
            <T k="artifactsPage.collection.title" />
          </h2>
          <p>
            <T k="artifactsPage.collection.lead" />
          </p>
        </header>
        <article id="one-ring" className="ar-ring__item" aria-labelledby="one-ring-name">
          <Record id="one-ring" text={text} />
        </article>
      </div>

      {/* 02: as tall as the page allows. The view starts on the steel and backs away. */}
      <article
        id="anduril"
        className="ar-sword"
        data-tone="dark"
        data-stage={studio ? 'anduril' : undefined}
        aria-labelledby="anduril-name"
      >
        {!studio && (
          <div className="ar-sword__view">
            <div className="ar-sword__whole">{picture('anduril')}</div>
            {closeUps.map((id) => (
              <div key={id} className="ar-sword__close" data-close={id}>
                <Photo picture={artifactImage(id)} alt="" />
              </div>
            ))}
          </div>
        )}
        <div className="ar-sword__words">
          <Record id="anduril" text={text}>
            <figure className="ar-sword__narsil">
              <Photo picture={NARSIL_SHARDS} alt={t('artifactsPage.collection.photo', { name: text.narsil.name })} />
              <figcaption className="t-mono">
                <Text>{text.narsil.name}</Text>
                <span>
                  <Text>{text.narsil.note}</Text>
                </span>
              </figcaption>
            </figure>
          </Record>
        </div>
      </article>

      {/* 03: a blade drawn across the page. */}
      <article id="sting" className="ar-sting" data-tone="dark" data-stage={studio ? 'sting' : undefined} aria-labelledby="sting-name">
        {!studio && (
          <div className="ar-sting__blade" data-slide>
            {picture('sting')}
          </div>
        )}
        <Record id="sting" text={text} />
      </article>

      {/* 04: the other sword hangs point down, off-centre. */}
      <article
        id="glamdring"
        className="ar-glamdring"
        data-tone="dark"
        data-stage={studio ? 'glamdring' : undefined}
        aria-labelledby="glamdring-name"
      >
        <Record id="glamdring" text={text} />
        {!studio && (
          <div className="ar-glamdring__blade" data-drop>
            {picture('glamdring')}
          </div>
        )}
      </article>

      {/* 05: no outline, only texture, from edge to edge. */}
      <article id="mithril" className="ar-mithril" data-tone="dark" aria-labelledby="mithril-name">
        <div className="ar-mithril__cloth" data-cloth>
          {picture('mithril')}
        </div>
        <Record id="mithril" text={text} />
      </article>

      {/* 06: the only piece that gives light instead of taking it. */}
      <article id="phial" className="ar-phial" data-tone="dark" aria-labelledby="phial-name">
        <div className="ar-phial__light" data-open>
          <Photo
            picture={artifactImage('phial') ?? PHIAL_IN_HAND}
            alt={t('artifactsPage.collection.photo', { name: text.items.phial.name })}
          />
        </div>
        <Record id="phial" text={text} />
      </article>
    </section>
  );
}
