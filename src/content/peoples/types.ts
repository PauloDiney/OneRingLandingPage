import type { KindredId, LifespanId, MakerId, PeopleId, RoadStage } from '../../data/lore/peoples';

/** One people, in one prose language. */
export type PeopleText = {
  name: string;
  /** The name in English and in the people's own (or the Elves') tongue. */
  original: string;
  /** A byname: "the Firstborn". */
  kicker: string;
  /** What the hands in the picture are doing. */
  hands: string;
  /** Three or four sentences, for someone who has never read the books. */
  intro: string;
  facts: { maker: string; woke: string; tongue: string; home: string; life: string };
  /** Its branches: houses, kindreds, breeds, or the few who have names. */
  groups: { name: string; text: string }[];
};

export type PeoplesText = {
  peoples: Record<PeopleId, PeopleText>;
  makers: Record<MakerId, { name: string; role: string; line: string }>;
  ainur: { title: string; text: string };
  road: {
    stages: Record<RoadStage, string>;
    kindreds: Record<KindredId, { name: string; text: string }>;
  };
  lifespans: Record<LifespanId, { name: string; label: string }>;
  bombadil: { title: string; text: string };
};
