import type { StartChapterId, StartThreadId } from '../../data/lore/start';

/** One chapter of "Comece aqui", in one prose language. */
export type StartChapterText = {
  title: string;
  /** One sentence: what a newcomer must take from the chapter. */
  lead: string;
  /** The story, in short paragraphs. */
  body: string[];
  /** Who matters here, in order of appearance. */
  people: string[];
  /** Where it happens. */
  places: string[];
};

export type StartText = {
  chapters: Record<StartChapterId, StartChapterText>;
  threads: Record<StartThreadId, { title: string; text: string }>;
};
