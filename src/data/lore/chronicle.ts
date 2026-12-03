import images from "virtual:chronicle-images";
import type { EraId } from "./eras";
import type { CharacterId } from "./characters";

/*
 * A Crônica: the ages and the dates that matter. This file holds the
 * structure (which age, how essential, where on the ruler, who is in it); the
 * words are in src/content/chronicle/<language>.ts.
 *
 * Pictures live in public/images/Chronicle/<id>.webp, with a 960px copy for
 * phones (<id>-960.webp): `hero` (the Red Book) and one relic per age (its
 * id). A picture shows up as soon as its file is there; until then the page
 * draws the age's numeral in its place. Prompts: planejamento/cronica-imagens.md.
 */

/** How much an entry matters to someone meeting the story: the "essential only" switch keeps the first. */
export type Layer = "essential" | "important" | "deeper";

/** The Third Age is too long for one list: it is told in three blocks. Labels in the content. */
export type ThirdBlock = "decline" | "shadow" | "war";

export type ChronicleEntryId =
  // The Elder Days
  | "music"
  | "lamps"
  | "trees"
  | "awakening"
  | "great-journey"
  | "silmarils"
  | "darkening"
  | "kinslaying"
  | "feanor-falls"
  | "sun"
  // The First Age
  | "siege"
  | "hidden-cities"
  | "edain"
  | "bragollach"
  | "silmaril-won"
  | "nirnaeth"
  | "nargothrond"
  | "doriath"
  | "gondolin"
  | "sirion"
  | "wrath"
  | "first-ends"
  // The Second Age
  | "numenor"
  | "eregion"
  | "annatar"
  | "rings"
  | "eregion-falls"
  | "pharazon"
  | "downfall"
  | "realms"
  | "alliance"
  | "second-ends"
  // The Third Age
  | "gladden"
  | "arnor-divided"
  | "istari"
  | "dol-guldur"
  | "angmar"
  | "kin-strife"
  | "shire"
  | "plague"
  | "fornost"
  | "balrog"
  | "morgul"
  | "stewards"
  | "smeagol"
  | "rohan"
  | "long-winter"
  | "erebor"
  | "azanulbizar"
  | "hobbit"
  | "sauron-returns"
  | "party"
  | "war"
  | "departure"
  // The Fourth Age
  | "sam-sails"
  | "elessar";

export type ChronicleEntry = {
  id: ChronicleEntryId;
  era: EraId;
  layer: Layer;
  /** The Third Age's block. */
  block?: ThirdBlock;
  /**
   * Where the entry falls in its age, for the ruler: the year in the age's own
   * reckoning (its first year if it spans several). The Elder Days have no
   * solar years worth drawing to scale: their entries are spread evenly.
   */
  year?: number;
  /** Characters the entry is about: each links to its page on /personagens/. */
  people?: CharacterId[];
};

const entry = (
  id: ChronicleEntryId,
  era: EraId,
  layer: Layer,
  rest: Omit<ChronicleEntry, "id" | "era" | "layer"> = {},
): ChronicleEntry => ({
  id,
  era,
  layer,
  ...rest,
});

export const CHRONICLE: ChronicleEntry[] = [
  // The Elder Days: before the Sun, counted in years of the Valar.
  entry("music", "elder", "essential", { people: ["morgoth"] }),
  entry("lamps", "elder", "essential", { people: ["morgoth"] }),
  entry("trees", "elder", "essential"),
  entry("awakening", "elder", "essential"),
  entry("great-journey", "elder", "important"),
  entry("silmarils", "elder", "essential", { people: ["feanor"] }),
  entry("darkening", "elder", "essential", { people: ["morgoth", "feanor"] }),
  entry("kinslaying", "elder", "essential", { people: ["feanor"] }),
  entry("feanor-falls", "elder", "important", { people: ["feanor"] }),
  entry("sun", "elder", "essential"),

  // The First Age: the wars of Beleriand, about 590 years of the Sun.
  entry("siege", "first", "important", { year: 60 }),
  entry("hidden-cities", "first", "important", { year: 102 }),
  entry("edain", "first", "important", { year: 305 }),
  entry("bragollach", "first", "essential", { year: 455, people: ["morgoth"] }),
  entry("silmaril-won", "first", "essential", {
    year: 465,
    people: ["beren", "luthien"],
  }),
  entry("nirnaeth", "first", "essential", { year: 472 }),
  entry("nargothrond", "first", "deeper", { year: 495, people: ["turin"] }),
  entry("doriath", "first", "important", { year: 501, people: ["turin"] }),
  entry("gondolin", "first", "essential", { year: 510, people: ["earendil"] }),
  entry("sirion", "first", "deeper", { year: 538, people: ["earendil"] }),
  entry("wrath", "first", "essential", { year: 545, people: ["earendil"] }),
  entry("first-ends", "first", "essential", { year: 590, people: ["morgoth"] }),

  // The Second Age: Númenor, and the Rings.
  entry("numenor", "second", "essential", { year: 32 }),
  entry("eregion", "second", "important", { year: 750 }),
  entry("annatar", "second", "essential", { year: 1200, people: ["annatar"] }),
  entry("rings", "second", "essential", { year: 1500, people: ["annatar"] }),
  entry("eregion-falls", "second", "essential", {
    year: 1697,
    people: ["elrond"],
  }),
  entry("pharazon", "second", "essential", { year: 3255, people: ["sauron"] }),
  entry("downfall", "second", "essential", { year: 3319 }),
  entry("realms", "second", "essential", { year: 3320, people: ["isildur"] }),
  entry("alliance", "second", "important", {
    year: 3430,
    people: ["elrond", "isildur"],
  }),
  entry("second-ends", "second", "essential", {
    year: 3441,
    people: ["isildur", "sauron"],
  }),

  // The Third Age, in three blocks: the long decline...
  entry("gladden", "third", "essential", {
    block: "decline",
    year: 2,
    people: ["isildur"],
  }),
  entry("arnor-divided", "third", "important", { block: "decline", year: 861 }),
  entry("istari", "third", "essential", {
    block: "decline",
    year: 1000,
    people: ["gandalf", "saruman"],
  }),
  entry("dol-guldur", "third", "important", { block: "decline", year: 1050 }),
  entry("angmar", "third", "important", {
    block: "decline",
    year: 1409,
    people: ["witch-king"],
  }),
  entry("kin-strife", "third", "deeper", { block: "decline", year: 1432 }),
  entry("shire", "third", "essential", { block: "decline", year: 1601 }),
  entry("plague", "third", "deeper", { block: "decline", year: 1636 }),
  entry("fornost", "third", "important", {
    block: "decline",
    year: 1974,
    people: ["witch-king"],
  }),
  entry("balrog", "third", "essential", { block: "decline", year: 1980 }),
  entry("morgul", "third", "important", {
    block: "decline",
    year: 2002,
    people: ["witch-king"],
  }),
  entry("stewards", "third", "essential", { block: "decline", year: 2050 }),
  // ...the Shadow wakes...
  entry("smeagol", "third", "essential", {
    block: "shadow",
    year: 2463,
    people: ["gollum"],
  }),
  entry("rohan", "third", "important", { block: "shadow", year: 2510 }),
  entry("long-winter", "third", "deeper", { block: "shadow", year: 2758 }),
  entry("erebor", "third", "essential", {
    block: "shadow",
    year: 2770,
    people: ["smaug", "thorin"],
  }),
  entry("azanulbizar", "third", "deeper", {
    block: "shadow",
    year: 2799,
    people: ["thorin"],
  }),
  entry("hobbit", "third", "essential", {
    block: "shadow",
    year: 2941,
    people: ["bilbo", "thorin", "smaug"],
  }),
  entry("sauron-returns", "third", "important", {
    block: "shadow",
    year: 2951,
    people: ["sauron"],
  }),
  // ...and the War of the Ring.
  entry("party", "third", "essential", {
    block: "war",
    year: 3001,
    people: ["bilbo", "frodo"],
  }),
  entry("war", "third", "essential", {
    block: "war",
    year: 3018,
    people: ["frodo", "sam", "aragorn", "gandalf-white"],
  }),
  entry("departure", "third", "essential", {
    block: "war",
    year: 3021,
    people: ["frodo", "bilbo", "elrond", "galadriel"],
  }),

  // The Fourth Age: the Dominion of Men.
  entry("sam-sails", "fourth", "important", { year: 61, people: ["sam"] }),
  entry("elessar", "fourth", "essential", {
    year: 120,
    people: ["aragorn", "arwen", "legolas", "gimli"],
  }),
];

export const CHRONICLE_BLOCKS: ThirdBlock[] = ["decline", "shadow", "war"];

/** The ages the Chronicle tells, in order. */
export const CHRONICLE_ERAS: EraId[] = [
  "elder",
  "first",
  "second",
  "third",
  "fourth",
];

/** The light of each age: the page takes it on as the age comes up. */
export const ERA_LIGHT: Record<EraId, string> = {
  // Starlight, before the Sun.
  elder: "#a9bde0",
  // The Silmarils' white gold.
  first: "#ecd9a0",
  // The sea around Númenor.
  second: "#5f93b8",
  // An ember: the Shadow growing.
  third: "#c8622f",
  // A green morning.
  fourth: "#9fc08a",
};

/*
 * The ruler draws each age to its length in years of the Sun: the First Age
 * 590, the Second 3,441, the Third 3,021. The Elder Days are far longer and
 * their length is uncertain (Tolkien changed how many years of the Sun a year
 * of the Valar was worth), so they are drawn shortened, with a break; the
 * Fourth Age has no end and fades out.
 */
export const ERA_SPAN: Record<EraId, number> = {
  elder: 900,
  first: 590,
  second: 3441,
  third: 3021,
  fourth: 520,
};

const RULER_TOTAL = CHRONICLE_ERAS.reduce((sum, id) => sum + ERA_SPAN[id], 0);

/** Where an age starts and how long it is on the ruler, as fractions of the whole. */
export const rulerSegment = (era: EraId) => {
  let start = 0;
  for (const id of CHRONICLE_ERAS) {
    if (id === era)
      return { start: start / RULER_TOTAL, size: ERA_SPAN[id] / RULER_TOTAL };
    start += ERA_SPAN[id];
  }
  return { start: 0, size: 0 };
};

/** Where an entry falls on the ruler, as a fraction of the whole (0 to 1). */
export const rulerPosition = (e: ChronicleEntry) => {
  const { start, size } = rulerSegment(e.era);
  if (e.year === undefined) {
    const sameAge = CHRONICLE.filter((c) => c.era === e.era);
    return start + (size * (sameAge.indexOf(e) + 0.5)) / sameAge.length;
  }
  return start + size * Math.min(e.year / ERA_SPAN[e.era], 1);
};

export type ChronicleImage = { src: string; small: string };

/** The Red Book (`hero`) and one relic per age, once their files are in public/images/Chronicle. */
export const chronicleImage = (
  id: "hero" | EraId,
): ChronicleImage | undefined => images[id];

export const CHRONICLE_TOTAL = CHRONICLE.length;
export const ESSENTIAL_TOTAL = CHRONICLE.filter(
  (c) => c.layer === "essential",
).length;
