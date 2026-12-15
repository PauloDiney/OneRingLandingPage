import images from 'virtual:shadow-images';
import type { CharacterId } from './characters';
import type { ChronicleEntryId } from './chronicle';

/*
 * A Sombra: one thread through the ages, how the Shadow spread. This file
 * holds the structure (how much of the page the Shadow takes in each
 * chapter, who was born of it); the words are in src/content/shadow.
 *
 * Pictures live in public/images/Shadow/<id>.webp, with a 960px copy for
 * phones (<id>-960.webp): `hero` and one per chapter (its id). A picture
 * shows up as soon as its file is there; until then the chapter shows the
 * colour of its light. Prompts: planejamento/sombra-imagens.md.
 */

export type ShadowChapterId = 'before' | 'servant' | 'deceiver' | 'ring' | 'island' | 'fall' | 'return' | 'mordor' | 'end';

export type ServantId =
  | 'orcs'
  | 'balrogs'
  | 'ungoliant'
  | 'werewolves'
  | 'dragons'
  | 'trolls'
  | 'nazgul'
  | 'black-numenoreans'
  | 'the-ring'
  | 'spiders'
  | 'wargs'
  | 'angmar'
  | 'uruks'
  | 'olog-hai'
  | 'shelob'
  | 'winged-beasts';

export type ShadowChapter = {
  id: ShadowChapterId;
  /** How much of the page the Shadow holds (0 to 1) as the chapter opens, and as it ends. */
  shadow: [from: number, to: number];
  /** The side the words are on, and so the side the Shadow comes from. */
  side: 'left' | 'right';
  /** The light before its picture comes: its colour, the ground around it, where it stands. */
  light: { glow: string; ground: string; at: string };
  /** What a tall screen keeps of the picture: the x of its object-position, in percent. */
  focus: number;
  servants: ServantId[];
  /** Characters to meet: each links to its page on /personagens/. */
  meet: CharacterId[];
  /** Where it is told in the Chronicle: each links to its line on /cronica/. */
  chronicle: ChronicleEntryId[];
};

export const SHADOW_CHAPTERS: ShadowChapter[] = [
  {
    id: 'before',
    shadow: [0.22, 0.86],
    side: 'left',
    light: { glow: '#fff3cf', ground: '#8fa09a', at: '68% 42%' },
    focus: 82,
    servants: ['orcs', 'balrogs', 'ungoliant'],
    meet: ['morgoth', 'feanor'],
    chronicle: ['lamps', 'darkening'],
  },
  {
    id: 'servant',
    shadow: [0.28, 0.62],
    side: 'right',
    light: { glow: '#c9d3d8', ground: '#3f4a50', at: '30% 38%' },
    focus: 23,
    servants: ['werewolves', 'dragons', 'trolls'],
    meet: ['sauron', 'beren', 'luthien'],
    chronicle: ['silmaril-won', 'wrath'],
  },
  {
    // The Shadow dressed as light: the same smoke, painted gold.
    id: 'deceiver',
    shadow: [0.4, 0.5],
    side: 'left',
    light: { glow: '#fff0c2', ground: '#c99f55', at: '70% 40%' },
    focus: 90,
    servants: [],
    meet: ['annatar', 'elrond'],
    chronicle: ['eregion', 'annatar'],
  },
  {
    id: 'ring',
    shadow: [0.34, 0.7],
    side: 'right',
    light: { glow: '#e08a35', ground: '#1c0f08', at: '31% 58%' },
    focus: 19,
    servants: ['nazgul'],
    meet: ['sauron', 'witch-king'],
    chronicle: ['rings', 'eregion-falls'],
  },
  {
    id: 'island',
    shadow: [0.1, 0.84],
    side: 'left',
    light: { glow: '#d99a6a', ground: '#34414a', at: '70% 46%' },
    focus: 92,
    servants: ['black-numenoreans'],
    meet: ['sauron'],
    chronicle: ['pharazon', 'downfall'],
  },
  {
    id: 'fall',
    shadow: [0.7, 0.28],
    side: 'right',
    light: { glow: '#f1d9a4', ground: '#6d675f', at: '30% 52%' },
    focus: 5,
    servants: ['the-ring'],
    meet: ['isildur', 'elrond'],
    chronicle: ['alliance', 'gladden'],
  },
  {
    id: 'return',
    shadow: [0.06, 0.74],
    side: 'left',
    light: { glow: '#a3ab85', ground: '#2b3127', at: '70% 34%' },
    focus: 28,
    servants: ['spiders', 'wargs', 'angmar'],
    meet: ['gandalf', 'witch-king'],
    chronicle: ['dol-guldur', 'angmar', 'hobbit'],
  },
  {
    id: 'mordor',
    shadow: [0.94, 1],
    side: 'right',
    light: { glow: '#a8442a', ground: '#23100c', at: '36% 62%' },
    focus: 39,
    servants: ['uruks', 'olog-hai', 'shelob', 'winged-beasts'],
    meet: ['sauron', 'frodo', 'aragorn'],
    chronicle: ['sauron-returns', 'war'],
  },
  {
    id: 'end',
    shadow: [0.96, 0],
    side: 'left',
    light: { glow: '#fff6dc', ground: '#a9bac0', at: '66% 36%' },
    focus: 77,
    servants: [],
    meet: ['frodo', 'sam', 'gollum'],
    chronicle: ['war', 'departure'],
  },
];

/** How much of the door the Shadow holds, all around the light behind the title. */
export const SHADOW_DOOR = 0.45;

export type ShadowImage = { src: string; small: string };

/** The light behind the title (`hero`) and one picture per chapter, once their files are in public/images/Shadow. */
export const shadowImage = (id: 'hero' | ShadowChapterId): ShadowImage | undefined => images[id];
