import type { ArtifactId, ArtifactKind, StoneBearerId, StoneStopId, StudyLook } from '../../data/lore/artifacts';

export type ArtifactText = {
  name: string;
  /** What it is, in a few words. */
  kind: string;
  /** When it was made. */
  age: string;
  material: string;
  maker: string;
  /** Whose hands it passed through, as one line. */
  hands: string;
  text: string;
  /** The page's question, answered: what remained of it. */
  remains: string;
};

export type ArtifactsText = {
  kinds: Record<ArtifactKind, string>;
  items: Record<ArtifactId, ArtifactText>;
  /** Andúril's two lives. */
  narsil: { name: string; note: string };
  study: Record<StudyLook, { title: string; text: string }>;
  origin: { title: string; text: string[]; facts: { label: string; value: string }[] };
  craft: {
    title: string;
    notes: { label: string; text: string }[];
    /** Written on the drawing. */
    drawing: { diameter: string; table: string; viewer: string; seen: string; west: string; east: string; section: string; plan: string };
    sources: string;
  };
  bearers: Record<StoneBearerId, { name: string; when: string; text: string }>;
  road: Record<StoneStopId, { name: string; when: string; text: string }>;
};
