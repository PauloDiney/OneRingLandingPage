import type { CharactersText } from './types';

/* Characters, in English: the source names, so no `original` is needed. */
export const charactersEn: CharactersText = {
  gandalf: {
    name: 'Gandalf',
    epithet: 'the Grey',
    role: 'The wizard who guides the Fellowship of the Ring.',
    summary:
      'One of the Maiar, spirits older than the world, sent to Middle-earth in the shape of an old man to stir the free peoples against Sauron. He pushes Bilbo into the adventure of Erebor and, decades later, learns that the hobbit’s ring is the One Ring. In Moria he faces the Balrog on the bridge of Khazad-dûm and falls with it into the abyss.',
    people: 'Maia, one of the Istari (the Wizards)',
    home: 'No fixed home: he wanders all of Middle-earth',
  },
  'gandalf-white': {
    name: 'Gandalf',
    epithet: 'the White',
    role: 'Gandalf, back from death with greater power.',
    summary:
      'After defeating the Balrog, Gandalf dies and is sent back as the White, in the place Saruman betrayed. He frees Théoden from his spell, breaks Saruman’s staff and leads the defence of Minas Tirith. When the war is over, he sails West with the Ring-bearers.',
    people: 'Maia, one of the Istari (the Wizards)',
    home: 'All of Middle-earth, until he sails West',
  },
  frodo: {
    name: 'Frodo Baggins',
    epithet: 'the Ring-bearer',
    role: 'The hobbit who carries the One Ring to Mordor.',
    summary:
      'Bilbo’s nephew and heir, he inherits the Ring and takes on, at the Council of Elrond, the task of destroying it in the fire where it was made. He crosses Middle-earth with Sam and Gollum, ever more crushed by its weight. At the edge of Mount Doom he cannot let it go, and only Gollum’s fall ends the quest.',
    people: 'Hobbit',
    home: 'Bag End, in the Shire',
  },
  sauron: {
    name: 'Sauron',
    epithet: 'the Dark Lord',
    role: 'The Lord of the Rings, who forged the One Ring.',
    summary:
      'A Maia who served Morgoth and, after his master’s fall, sought to rule Middle-earth alone. He forged the One Ring in Mount Doom and poured much of his own power into it; when Isildur took it, Sauron lost his shape, but did not die. In the Third Age he returns to Mordor, raises Barad-dûr again and, from there, as a lidless Eye that watches everything, searches for the Ring to win back what he lost.',
    people: 'Maia, one of the Ainur',
    home: 'Barad-dûr, in Mordor',
  },
  sam: {
    name: 'Samwise Gamgee',
    epithet: 'the Brave',
    role: 'The gardener who never leaves Frodo.',
    summary:
      'The gardener of Bag End follows Frodo from the Shire and ends up carrying him on his back up the last slope of Mount Doom. He faces Shelob alone and is, for a short while, the Ring-bearer, giving the Ring back without a second thought. Home again, he replants the Shire and is elected Mayor seven times.',
    people: 'Hobbit',
    home: 'The Shire',
  },
  bilbo: {
    name: 'Bilbo Baggins',
    epithet: 'of Bag End',
    role: 'The hobbit who found the One Ring.',
    summary:
      'A comfortable hobbit whom Gandalf pushes into Thorin’s quest with the Dwarves to Erebor. Lost in the dark under the mountains, he finds a ring on the ground and, after a game of riddles, escapes Gollum with it in his pocket. Sixty years later he gives the Ring to Frodo, not without pain, and spends his last years in Rivendell.',
    people: 'Hobbit',
    home: 'Bag End, in the Shire; later Rivendell',
  },
  aragorn: {
    name: 'Aragorn',
    epithet: 'Strider',
    role: 'The heir of Isildur who becomes king.',
    summary:
      'Last descendant of the ancient kings, he lives hidden as a Ranger of the North, and the hobbits meet him in Bree as Strider. He leads the Fellowship after Gandalf’s fall, summons the Dead and reaches Minas Tirith in time for the battle. Crowned King Elessar, he reunites Gondor and Arnor and marries Arwen.',
    people: 'Man, of the Dúnedain',
    home: 'The wild lands of the North; later Minas Tirith',
  },
  arwen: {
    name: 'Arwen Undómiel',
    epithet: 'Evenstar',
    role: 'Elrond’s daughter, who chooses a mortal life.',
    summary:
      'Elrond’s daughter has the beauty of Lúthien, her foremother, and like her she chooses the love of a mortal. Marrying Aragorn, she gives up the endless life of the Elves and stays in Middle-earth when her people leave. She is the living bridge between the tale of Beren and Lúthien and the end of the Third Age.',
    people: 'Half-elven',
    home: 'Rivendell and Lothlórien',
  },
  legolas: {
    name: 'Legolas',
    epithet: 'Greenleaf',
    role: 'The Elven archer of the Fellowship.',
    summary:
      'Son of Thranduil, king of the Elves of Mirkwood, he speaks for his people in the Fellowship of the Ring. He sees for leagues and walks so lightly he barely marks the snow. Wary of Dwarves at first, he ends as Gimli’s closest friend, and the two sail West together.',
    people: 'Elf, of the Sindar',
    home: 'Mirkwood',
  },
  gimli: {
    name: 'Gimli',
    epithet: 'son of Glóin',
    role: 'The Dwarf of the Fellowship of the Ring.',
    summary:
      'Son of Glóin, one of Thorin’s companions, he speaks for the Dwarves in the Fellowship. In Lothlórien, Galadriel’s courtesy wins him over: he asks her for a single hair and is given three. His friendship with Legolas heals an old mistrust between their peoples, and tradition holds he was the only Dwarf to sail West.',
    people: 'Dwarf, of Durin’s Folk',
    home: 'Erebor, the Lonely Mountain',
  },
  boromir: {
    name: 'Boromir',
    epithet: 'son of Denethor',
    role: 'The warrior of Gondor who falls to the Ring.',
    summary:
      'Elder son of the Steward of Gondor, he rides to Rivendell to learn the meaning of a dream and joins the Fellowship. Sure the Ring would save his city, he tries to take it from Frodo by force, and the Fellowship breaks. Repentant, he dies defending Merry and Pippin from the Orcs.',
    people: 'Man of Gondor',
    home: 'Minas Tirith, in Gondor',
  },
  faramir: {
    name: 'Faramir',
    epithet: 'Captain of Ithilien',
    role: 'The captain who refuses the Ring.',
    summary:
      'Boromir’s younger brother leads the rangers of Ithilien and meets Frodo and Sam on their way to Mordor. When he learns what they carry, he lets the Ring go on and helps them, proof of a wisdom his father never saw. After the war he becomes Prince of Ithilien and marries Éowyn.',
    people: 'Man of Gondor',
    home: 'Minas Tirith and the woods of Ithilien',
  },
  galadriel: {
    name: 'Galadriel',
    epithet: 'the Lady of Lórien',
    role: 'The Lady of Lothlórien, who refuses the Ring.',
    summary:
      'One of the last of the Noldor who saw the light of the Two Trees, she stayed in Middle-earth after her people’s exile. She guards Lothlórien with Nenya, one of the Three Rings of the Elves. When Frodo offers her the One Ring, she imagines the terrible queen she would become, refuses, and accepts that she must sail West.',
    people: 'Elf, of the Noldor',
    home: 'Lothlórien',
  },
  elrond: {
    name: 'Elrond',
    epithet: 'Half-elven',
    role: 'The lord of Rivendell, who calls the Council.',
    summary:
      'Son of Eärendil, he chose to be counted among the Elves, while his brother Elros chose to be a Man. He fought in the Last Alliance and saw Isildur refuse to destroy the Ring. His house in Rivendell is a refuge for all, and there he gathers the Council that forms the Fellowship.',
    people: 'Half-elven',
    home: 'Rivendell',
  },
  eowyn: {
    name: 'Éowyn',
    epithet: 'the Lady of Rohan',
    role: 'The Lady of Rohan, who strikes down the Witch-king.',
    summary:
      'Théoden’s niece, tired of being left behind while the men ride to war, rides out disguised as a soldier. On the Pelennor Fields, when the Witch-king threatens the fallen king, she stands against him and, with Merry’s help, strikes him down, fulfilling the prophecy that no man would kill him. She heals in the Houses of Healing and marries Faramir.',
    people: 'Woman of Rohan, of the Rohirrim',
    home: 'Edoras, in Rohan',
  },
  theoden: {
    name: 'Théoden',
    epithet: 'King of Rohan',
    role: 'The king of Rohan who rides again.',
    summary:
      'Aged before his time by the poisoned counsel of Wormtongue, Saruman’s servant, he is freed by Gandalf and takes up his sword again. He holds Helm’s Deep and leads the Rohirrim’s charge on the Pelennor Fields. He dies on that field, beneath his own horse, as a king.',
    people: 'Man of Rohan, of the Rohirrim',
    home: 'Edoras, in Rohan',
  },
  saruman: {
    name: 'Saruman',
    epithet: 'the White',
    role: 'The head of the wizards, who betrays them all.',
    summary:
      'Wisest of the Istari and head of the White Council, he studied Sauron’s arts so long that he came to want the Ring for himself. From Orthanc he raises an army of Orcs and betrays the free peoples. Beaten by the Ents, he still takes his revenge on the Shire, and dies there at the hands of his own servant.',
    people: 'Maia, one of the Istari (the Wizards)',
    home: 'Orthanc, in Isengard',
  },
  gollum: {
    name: 'Gollum',
    epithet: 'Sméagol',
    role: 'The Ring’s former bearer, eaten away by it.',
    summary:
      'Sméagol belonged to a river-folk akin to hobbits, until he killed his friend Déagol to keep the Ring. He lived for centuries in the caves under the mountains, talking to himself and calling the Ring “my precious”. He guides Frodo and Sam to Mordor and, on Mount Doom, seizes the Ring and falls with it into the fire.',
    people: 'Hobbit, of a river-folk',
    home: 'The caves under the Misty Mountains',
  },
  treebeard: {
    name: 'Treebeard',
    epithet: 'Fangorn',
    role: 'The oldest of the Ents.',
    summary:
      'A shepherd of trees in the forest of Fangorn, he is one of the oldest living things in Middle-earth. He speaks slowly, thinks slowly and hates hurry, until Merry and Pippin tell him what Saruman has done to the forests. Then he rouses the Ents, who march on Isengard and bring it down.',
    people: 'Ent',
    home: 'The forest of Fangorn',
  },
  thorin: {
    name: 'Thorin',
    epithet: 'Oakenshield',
    role: 'The Dwarf king who would win back Erebor.',
    summary:
      'Heir to the Dwarf kingdom under the Lonely Mountain, lost to the dragon Smaug, he leads twelve companions and Bilbo on a quest to reclaim it. Once the treasure is won, greed blinds him and almost starts a war with Men and Elves. Wounded in the Battle of Five Armies, he dies reconciled with Bilbo.',
    people: 'Dwarf, of Durin’s Folk',
    home: 'Exile in the Blue Mountains; Erebor, by right',
  },
  smaug: {
    name: 'Smaug',
    epithet: 'the Golden',
    role: 'The dragon who took Erebor.',
    summary:
      'The greatest dragon of his day, he falls on the Dwarves’ kingdom and sleeps for nearly two centuries on the treasure of Erebor. Bilbo finds a bare patch on his breast. Enraged, Smaug attacks Lake-town and is killed by Bard with a single black arrow.',
    people: 'Dragon',
    home: 'Erebor, on the Dwarves’ treasure',
  },
  'witch-king': {
    name: 'The Witch-king',
    epithet: 'Lord of the Nazgûl',
    role: 'The captain of the Ringwraiths.',
    summary:
      'First of the nine Ringwraiths, Men who took rings from Sauron and became his shadows. As king of Angmar he destroyed the northern kingdom; in the War of the Ring he wounds Frodo on Weathertop and leads the assault on Minas Tirith. A prophecy said no man would kill him: it is Éowyn who strikes him down, with a hobbit’s help.',
    people: 'Ringwraith (Nazgûl)',
    home: 'Minas Morgul; before that, Angmar',
  },
  annatar: {
    name: 'Annatar',
    epithet: 'Lord of Gifts',
    role: 'Sauron in disguise, who teaches the Elves to make rings.',
    summary:
      'In the Second Age, Sauron comes to the Elven-smiths of Eregion in a fair shape, under the name Annatar. He teaches them to forge the Rings of Power and, in secret, forges the One Ring in Mount Doom to rule all the others. The Elves see the betrayal in time and hide the Three, which he never touched.',
    people: 'Maia (Sauron)',
    home: 'Eregion, among the Elven-smiths; later Mordor',
  },
  isildur: {
    name: 'Isildur',
    epithet: 'son of Elendil',
    role: 'The king who cut the Ring and did not destroy it.',
    summary:
      'Son of Elendil, he escapes the Downfall of Númenor and helps to found Gondor. At the end of the Last Alliance he cuts the Ring from Sauron’s hand with what is left of Narsil, his father’s sword. He refuses to destroy it and keeps it as his prize; soon after, the Ring betrays him and he dies in the river Anduin.',
    people: 'Man, of the Dúnedain of Númenor',
    home: 'Númenor; later Minas Ithil, in Gondor',
  },
  luthien: {
    name: 'Lúthien',
    epithet: 'Tinúviel',
    role: 'The fairest of the Children of Ilúvatar.',
    summary:
      'Daughter of the Elven king Thingol and of Melian, a Maia, she falls in love with the mortal Beren. With him she enters Morgoth’s hall, sings the Enemy himself to sleep, and together they cut a Silmaril from his iron crown. When Beren dies, she chooses the death of Men to stay with him.',
    people: 'Elf, daughter of a Maia',
    home: 'Doriath',
  },
  beren: {
    name: 'Beren',
    epithet: 'Erchamion, One-hand',
    role: 'The mortal who took a Silmaril.',
    summary:
      'Last survivor of his father’s band, he flees to Doriath and there sees Lúthien dancing in the woods. To deserve her, Thingol asks him for a Silmaril, sure he is sending him to his death. Beren succeeds, loses his hand in the jaws of the wolf Carcharoth, and returns from death with Lúthien.',
    people: 'Man, of the House of Bëor',
    home: 'Dorthonion; later Ossiriand',
  },
  turin: {
    name: 'Túrin',
    epithet: 'Turambar',
    role: 'The tragic hero of the First Age.',
    summary:
      'Son of Húrin, he carries the curse Morgoth laid on his family. Always running from his fate, he kills his best friend by mistake and, unknowing, marries his own sister. He slays the dragon Glaurung, but when he learns the truth he takes his own life with his black sword.',
    people: 'Man, of the House of Hador',
    home: 'Dor-lómin, Doriath and Nargothrond',
  },
  earendil: {
    name: 'Eärendil',
    epithet: 'the Mariner',
    role: 'The mariner who carries the light into the sky.',
    summary:
      'Son of a Man, Tuor, and an Elf, Idril, he survives the fall of Gondolin and becomes the greatest mariner of his age. With Elwing and the Silmaril he reaches Valinor and asks the Valar for help against Morgoth. Ever since he has sailed the sky with the jewel on his brow, and from Middle-earth he is seen as a star.',
    people: 'Half-elven',
    home: 'The sea and the sky, aboard the ship Vingilot',
  },
  feanor: {
    name: 'Fëanor',
    epithet: 'Spirit of Fire',
    role: 'The greatest craftsman of the Elves, maker of the Silmarils.',
    summary:
      'A prince of the Noldor in Valinor, so fiery of mind that his name means “spirit of fire”. He captures the light of the Two Trees in three jewels, the Silmarils. When Morgoth steals them, he and his sons swear to hunt him to the end of the world, and he leads his people into a hopeless war in Middle-earth.',
    people: 'Elf, of the Noldor',
    home: 'Tirion, in Valinor; later Beleriand',
  },
  morgoth: {
    name: 'Morgoth',
    epithet: 'Melkor',
    role: 'The first Dark Lord.',
    summary:
      'Melkor was the mightiest of the Valar, until he wanted the world for himself alone. He destroys the Two Trees, steals the Silmarils and, from his fortress of Angband in the north, wars on Elves and Men through the whole First Age. Overthrown by the Valar, he is thrust out of the world; Sauron was only his servant.',
    people: 'Fallen Vala, one of the Ainur',
    home: 'Angband, in the north',
  },
};
