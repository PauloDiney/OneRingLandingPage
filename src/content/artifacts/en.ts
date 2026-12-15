import type { ArtifactsText } from './types';

/*
 * Our own text, summarised from The Hobbit, The Lord of the Rings, The
 * Silmarillion and Unfinished Tales. Where the books are silent, so is the page.
 */
export const artifactsEn: ArtifactsText = {
  kinds: { ring: 'Ring', weapon: 'Weapon', armor: 'Armour', light: 'Light', stone: 'Stone' },

  items: {
    'one-ring': {
      name: 'The One Ring',
      kind: 'Plain band',
      age: 'Second Age',
      material: 'Gold',
      maker: 'Sauron',
      hands: 'Sauron, Isildur, Déagol, Gollum, Bilbo, Frodo, Sam',
      text: 'The smallest piece in the collection threw the longest shadow. No gem, no ornament: a gold band that shows its letters only in fire.',
      remains: 'Nothing. It is the only piece here that no longer exists.',
    },
    anduril: {
      name: 'Andúril',
      kind: 'Longsword',
      age: 'First Age, remade in the Third',
      material: 'Steel',
      maker: 'Telchar, a Dwarf smith. Remade by the Elves of Rivendell',
      hands: 'Elendil, Isildur and his heirs, Aragorn',
      text: 'It was made as Narsil, and broke beneath its king. The shards were kept for three thousand years, father to son, until they were a sword again, under another name.',
      remains: 'The sword of King Elessar.',
    },
    sting: {
      name: 'Sting',
      kind: 'Elven knife',
      age: 'First Age',
      material: 'Elven steel',
      maker: 'Elves of Gondolin',
      hands: 'Bilbo, Frodo, Sam',
      text: 'To an Elf, a knife. To a hobbit, a sword. It shines blue when Orcs are near, and earned its name the day Bilbo used it on the spiders.',
      remains: 'It stayed with Frodo.',
    },
    glamdring: {
      name: 'Glamdring',
      kind: 'Longsword',
      age: 'First Age',
      material: 'Elven steel',
      maker: 'Elves of Gondolin',
      hands: 'Turgon, Gandalf',
      text: 'Made for the king of a hidden city. The city fell, the king died with it, and thousands of years later the sword turned up in the den of three trolls.',
      remains: 'With Gandalf, to the end of the war.',
    },
    mithril: {
      name: 'The mithril coat',
      kind: 'Mail shirt',
      age: 'Older than Smaug’s coming',
      material: 'Mithril, Moria-silver',
      maker: 'Dwarves',
      hands: 'Thorin, Bilbo, Frodo',
      text: 'Light as linen, harder than steel. It was worth more than the whole Shire, and Frodo was already wearing it under his clothes when he found out.',
      remains: 'It came back to Frodo, by Gandalf’s hand.',
    },
    phial: {
      name: 'The Phial of Galadriel',
      kind: 'Crystal phial',
      age: 'Third Age, 3019',
      material: 'Crystal and water',
      maker: 'Galadriel',
      hands: 'Frodo, Sam',
      text: 'It holds water from Galadriel’s fountain, and in the water, the light of Eärendil’s star. It is the only piece here made to see by.',
      remains: 'It went with Frodo into the West.',
    },
    palantir: {
      name: 'The Orthanc-stone',
      kind: 'Palantír, a seeing-stone',
      age: 'Before the count of years',
      material: 'Dark crystal',
      maker: 'The Noldor, perhaps Fëanor',
      hands: 'Elendil, the kings of Gondor, Saruman, Aragorn',
      text: 'One of seven. Whoever looks into it sees far away, and whoever holds another Stone can look back.',
      remains: 'With the King, who uses it to see his realm.',
    },
  },

  narsil: { name: 'Narsil', note: 'Second Age, 3441. Broken.' },

  study: {
    surface: { title: 'Up close, it is only stone.', text: 'Black, smooth, cold to look at. From here there is no telling what it is.' },
    curve: { title: 'Then it bends.', text: 'No seam, no mark of a tool. It looks like a single piece of crystal or glass.' },
    edge: { title: 'And has no beginning.', text: 'A perfect sphere. No one in the Third Age would know how to make another.' },
    whole: {
      title: 'Palantír',
      text: 'In Quenya, “the one that sees from afar”. This one was locked in the tower of Orthanc, in Isengard.',
    },
    within: {
      title: 'It looks, too.',
      text: 'Deep in the stone a light moves. The Stones speak to each other, and in the Third Age Sauron had one.',
    },
  },

  origin: {
    title: 'It came by sea',
    text: [
      'The Stones were made in Aman, across the ocean, and given to the Men of Númenor who were still friends of the Elves.',
      'When Númenor sank, Elendil fled the storm with nine ships. Seven Stones were aboard. Three stayed in the North, four went to Gondor, and one of those was set in the tower of Orthanc.',
    ],
    facts: [
      { label: 'Made in', value: 'Aman, the Blessed Realm' },
      { label: 'By', value: 'The Noldor, perhaps Fëanor himself' },
      { label: 'When', value: 'Unknown. Gandalf says it cannot be measured in years' },
      { label: 'Reached Middle-earth', value: 'Second Age, 3319' },
    ],
  },

  craft: {
    title: 'Object record',
    notes: [
      { label: 'Form', text: 'A perfect sphere. At rest, it looks solid.' },
      { label: 'Surface', text: 'Black and polished. The light inside shows only when someone looks.' },
      { label: 'Size', text: 'The smallest were about a foot across, some 30 centimetres. The largest, one man alone could not lift.' },
      {
        label: 'Strength',
        text: 'Thrown from the height of Orthanc, it snapped the iron rail and cracked the step. It was not scratched.',
      },
      { label: 'Rest', text: 'A low round table of black marble, with a hollow at its centre.' },
      { label: 'Use', text: 'The lesser Stones have a right way round. To look east, you must stand to the west of it.' },
    ],
    drawing: {
      diameter: 'about 30 cm',
      table: 'marble table',
      viewer: 'the one who looks',
      seen: 'what is seen',
      west: 'W',
      east: 'E',
      section: 'Section',
      plan: 'From above',
    },
    sources: 'Sources: The Two Towers, book III, chapters 10 and 11. Unfinished Tales, “The Palantíri”.',
  },

  bearers: {
    elendil: { name: 'Elendil', when: 'S.A. 3319', text: 'Saved seven Stones from the fall of Númenor and shared them with his sons.' },
    gondor: {
      name: 'Gondor',
      when: 'Until T.A. 2759',
      text: 'Locked the tower with the Stone inside. In time, almost everyone forgot it was there.',
    },
    saruman: {
      name: 'Saruman',
      when: 'T.A. 2759 to 3019',
      text: 'Was given the keys of Orthanc and found the Stone. Around the year 3000 he dared to look, and Sauron looked back.',
    },
    grima: { name: 'Wormtongue', when: '5 March 3019', text: 'Threw it from a window of the tower, with no idea what was in his hands.' },
    pippin: {
      name: 'Pippin',
      when: 'That same night',
      text: 'Could not resist, and looked in secret. Sauron saw him and drew the wrong conclusion.',
    },
    aragorn: {
      name: 'Aragorn',
      when: '6 March 3019',
      text: 'Its rightful owner. He showed himself to Sauron, with the sword remade, and bent the Stone to his will.',
    },
  },

  road: {
    aman: { name: 'Aman', when: 'Before the years', text: 'Made by the Noldor, west of every map.' },
    numenor: { name: 'Númenor', when: 'Second Age', text: 'The Elves’ gift to the Faithful. The island sinks, the Stones do not.' },
    orthanc: {
      name: 'Orthanc, in Isengard',
      when: 'For over 3,000 years',
      text: 'It stays in the tower, passes to Saruman, and leaves by the window.',
    },
    hornburg: { name: 'Helm’s Deep', when: '6 March 3019', text: 'In a chamber of the Hornburg, Aragorn looks into it.' },
    'minas-tirith': { name: 'Minas Tirith', when: 'Fourth Age', text: 'The King keeps it, to see what passes in his realm.' },
  },
};
