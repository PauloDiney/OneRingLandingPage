import type { PeoplesText } from './types';

/* The Free Peoples in English. */
export const peoplesEn: PeoplesText = {
  peoples: {
    elves: {
      name: 'Elves',
      original: 'Quendi · Eldar',
      kicker: 'The Firstborn',
      hands: 'Hands weaving a thread of light.',
      intro:
        'The first Children of Ilúvatar woke under the stars, before the Sun. They neither age nor sicken: they live as long as the world lasts and, if they die in battle or of grief, go to the Halls of Mandos. They love the sea, the stars and things well made, and they spend the whole story leaving for the West.',
      facts: {
        maker: 'Eru Ilúvatar',
        woke: 'Y.T. 1050, by the lake of Cuiviénen',
        tongue: 'Quenya and Sindarin; they write in tengwar',
        home: 'Rivendell, Lórien, Mirkwood, the Grey Havens',
        life: 'Immortal, bound to the world',
      },
      groups: [
        {
          name: 'Noldor',
          text: 'The people of Fëanor and of Galadriel, the wisest of craftsmen. They came back from Valinor in exile, after the Silmarils.',
        },
        {
          name: 'Sindar, the Grey-elves',
          text: 'Those who stayed in Beleriand with King Thingol. Celeborn, Thranduil and Legolas are Sindar.',
        },
        { name: 'Silvan Elves', text: 'Wood-elves, simpler and warier. They live in Lórien and Mirkwood, ruled by Sindarin lords.' },
        {
          name: 'Half-elven',
          text: 'Children of Elves and Men, who choose the fate of one or the other. Elrond chose the Elves; his brother Elros, Men.',
        },
      ],
    },
    men: {
      name: 'Men',
      original: 'Atani · Edain',
      kicker: 'The Followers',
      hands: 'Hands holding the reins and the sword.',
      intro:
        'The second Children of Ilúvatar woke in the East at the first sunrise. Their lives are short and their fate is unknown even to the Valar: when they die, they leave the world. The Elves call it the Gift of Men; Men sometimes call it a curse. They inherit Middle-earth when the Elves depart.',
      facts: {
        maker: 'Eru Ilúvatar',
        woke: 'Year of the Sun 1, in Hildórien, in the East',
        tongue: 'The Common Speech (Westron), the Adûnaic of Númenor, the tongue of Rohan',
        home: 'Gondor, Rohan, Dale, Bree and the North',
        life: 'About 75 years; the Dúnedain, far longer',
      },
      groups: [
        { name: 'Edain', text: 'The Three Houses that fought beside the Elves in the First Age. From them come Beren, Húrin and Túrin.' },
        {
          name: 'Númenóreans',
          text: 'The Edain who were given the island of Númenor. They lived three times as long as other Men, until pride drowned them.',
        },
        {
          name: 'Dúnedain',
          text: 'What was left of Númenor in Middle-earth: the kings of Gondor and the Rangers of the North, like Aragorn.',
        },
        { name: 'Rohirrim', text: 'The Riders of Rohan, come from the North. They love horses and sing of their dead.' },
        {
          name: 'Those who served the Shadow',
          text: 'The Haradrim of the South, the Easterlings, the Corsairs of Umbar: not all Men chose the free side.',
        },
      ],
    },
    dwarves: {
      name: 'Dwarves',
      original: 'Khazâd',
      kicker: 'The children of Aulë',
      hands: 'Hands hammering the glowing metal.',
      intro:
        'Aulë, the smith of the Valar, too impatient to wait for the Children of Ilúvatar, made the Seven Fathers of the Dwarves in secret. Eru forgave him and adopted them, but set them to sleep until after the Elves had woken. Made to withstand the Shadow, they are stubborn, loyal and in love with stone, metal and gold.',
      facts: {
        maker: 'Aulë; adopted by Eru',
        woke: 'After the Elves, each Father in his place in the mountains',
        tongue: 'Khuzdul, a secret tongue; they write in runes',
        home: 'Moria, Erebor, the Blue Mountains, the Iron Hills',
        life: 'About 250 years',
      },
      groups: [
        {
          name: 'Durin’s Folk',
          text: 'The eldest house. Durin the Deathless woke beneath Mount Gundabad and founded Khazad-dûm, which others call Moria. Thorin and Gimli are of his line.',
        },
        {
          name: 'The other six houses',
          text: 'Their Fathers woke in pairs, in the Blue Mountains and the far East. Almost nothing is known of them.',
        },
        { name: 'The Petty-dwarves', text: 'Exiles in Beleriand in the First Age, forgotten and bitter. The last of them was Mîm.' },
      ],
    },
    hobbits: {
      name: 'Hobbits',
      original: 'Periannath · Halflings',
      kicker: 'The Little Folk',
      hands: 'Hands planting a seedling in the garden.',
      intro:
        'A small, unobtrusive branch of Men, and no one quite knows how it began. They came from the vales of the Anduin, crossed the mountains and settled in the Shire. They like good food, gardens and nothing happening. Even so, it was two of them who saved the world.',
      facts: {
        maker: 'Eru: they are akin to Men',
        woke: 'They appear in the chronicles around T.A. 1050',
        tongue: 'The Common Speech (Westron), with words of their own',
        home: 'The Shire, and a few in Bree',
        life: 'About 100 years; the Old Took reached 130',
      },
      groups: [
        { name: 'Harfoots', text: 'The most numerous: small, brown, living in holes in the hills. Wary of boats, and never wear shoes.' },
        { name: 'Stoors', text: 'Stockier, with larger hands and feet; fond of rivers and boats. Sméagol came of a people akin to them.' },
        {
          name: 'Fallohides',
          text: 'Taller and fairer, the most adventurous. The Tooks and the Brandybucks have a strain of their blood.',
        },
      ],
    },
    ents: {
      name: 'Ents',
      original: 'Onodrim',
      kicker: 'The Shepherds of the Trees',
      hands: 'A hand of bark cradling a young tree.',
      intro:
        'Yavanna, who made all growing things, feared for the trees before the axes of the Children of Ilúvatar. Eru granted her plea: spirits would come to dwell among them and guard them. Ents are slow, ancient and hard to rouse. Roused, they bring down fortresses.',
      facts: {
        maker: 'Asked for by Yavanna; Eru gave them their spirits',
        woke: 'With the Elves, who taught them to speak',
        tongue: 'Entish, a slow and lengthy tongue',
        home: 'Fangorn Forest',
        life: 'Since the Elder Days; Treebeard is among the oldest living things',
      },
      groups: [
        {
          name: 'The Entwives',
          text: 'They loved orchards and fields more than forests. They went east and were lost; the Ents never stopped looking for them.',
        },
        {
          name: 'The Huorns',
          text: 'Half-woken trees, dark and dangerous, herded by the Ents. It was they who closed on the Orcs at Helm’s Deep.',
        },
      ],
    },
    eagles: {
      name: 'Eagles',
      original: 'Thoronath',
      kicker: 'The messengers of Manwë',
      hands: 'Talons gripping the mountain rock.',
      intro:
        'The great Eagles watch the world from on high for Manwë, the King of the Winds. They speak, they are proud and almost no one gives them orders. They come seldom, always at the last moment, and almost always to save someone.',
      facts: {
        maker: 'Sent by Manwë',
        woke: 'Since the Elder Days',
        tongue: 'They speak the tongues of Elves and Men',
        home: 'The peaks of the Misty Mountains',
        life: 'No one knows',
      },
      groups: [
        {
          name: 'Thorondor',
          text: 'The greatest of all, in the First Age. He rescued Maedhros, saved Fingolfin’s body and marred Morgoth’s face with his talons.',
        },
        {
          name: 'Gwaihir',
          text: 'The Windlord. He bore Gandalf from the top of Orthanc and, later, from the peak where he overcame the Balrog.',
        },
        { name: 'Gwaihir and Landroval', text: 'The brothers who carried Frodo and Sam from the slopes of Mount Doom.' },
      ],
    },
  },

  makers: {
    eru: {
      name: 'Eru Ilúvatar',
      role: 'The One',
      line: 'The Children of Ilúvatar: the Elves, who came first, and Men, who came after. Hobbits are a branch of Men.',
    },
    aule: { name: 'Aulë', role: 'The Smith, one of the Valar', line: 'Made the Dwarves in secret, out of impatience. Eru adopted them.' },
    yavanna: { name: 'Yavanna', role: 'Giver of Fruits, one of the Valar', line: 'Asked for guardians for the trees, and the Ents came.' },
    manwe: {
      name: 'Manwë',
      role: 'King of the Winds, chief of the Valar',
      line: 'Sent the Eagles to watch over the world and help those who fight the Shadow.',
    },
  },

  ainur: {
    title: 'Before the peoples: the Ainur',
    text: 'The Ainur are not a people. They are spirits who were before the world and sang the Music it came from. The mightiest of those who came down into the world are the Valar; the lesser, the Maiar. Gandalf, Saruman, Sauron and the Balrogs are all Maiar, which is why they only pass through this page.',
  },

  road: {
    stages: {
      cuivienen: 'Cuiviénen, where they woke',
      wilderland: 'The wild lands',
      mountains: 'The Misty Mountains',
      beleriand: 'Beleriand',
      coast: 'The coast',
      aman: 'Aman, the light of the Trees',
    },
    kindreds: {
      avari: { name: 'Avari', text: 'The Unwilling: they refused the summons and never left the East.' },
      nandor: {
        name: 'Nandor',
        text: 'They turned back before the Misty Mountains and went down the Anduin. From them come the Silvan Elves.',
      },
      sindar: { name: 'Sindar', text: 'They stayed in Beleriand waiting for Elwë, their lost king, who became Thingol.' },
      falathrim: { name: 'Falathrim', text: 'They stayed on the coast with Círdan the Shipwright.' },
      teleri: { name: 'Teleri', text: 'The last to cross the sea. In Valinor they became the shipfolk of Alqualondë.' },
      noldor: { name: 'Noldor', text: 'They reached Aman and saw the Trees, but came back to Middle-earth in exile, after Morgoth.' },
      vanyar: { name: 'Vanyar', text: 'The first to set out. They came back to Middle-earth only once, for the War of Wrath.' },
    },
  },

  lifespans: {
    men: { name: 'Men', label: '70 to 80 years' },
    hobbits: { name: 'Hobbits', label: 'About 100 years' },
    dunedain: { name: 'Dúnedain', label: 'About 200; Aragorn lived 210' },
    dwarves: { name: 'Dwarves', label: 'About 250 years' },
    numenoreans: { name: 'Númenóreans', label: 'Up to 400 in their best days; Elros lived 500' },
    ents: { name: 'Ents', label: 'Since the Elder Days' },
    elves: { name: 'Elves', label: 'As long as the world lasts' },
  },

  bombadil: {
    title: 'And Tom Bombadil?',
    text: 'He belongs to no people, and Tolkien meant it so. He lives in the Old Forest with Goldberry, the River-daughter, calls himself the Eldest, and is the one being the Ring has no power over. Asked who he was, Tolkien answered that even in a mythical age there must be some enigmas.',
  },
};
