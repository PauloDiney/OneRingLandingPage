import type { ServantId, ShadowChapterId } from '../../data/lore/shadow';

export type ShadowChapterText = {
  /** When it happens. */
  when: string;
  title: string;
  /** What is seen: a sign of the Shadow, never Sauron himself. */
  sign: string;
  text: string[];
  /** Said where a chapter has no servants to show. */
  alone?: string;
};

export type ShadowText = {
  chapters: Record<ShadowChapterId, ShadowChapterText>;
  servants: Record<ServantId, { name: string; text: string }>;
  end: { title: string; text: string[] };
};
