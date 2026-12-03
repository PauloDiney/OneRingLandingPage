import type { ChronicleText } from "./types";

/*
 * The Chronicle in English. Dates: Y.T. (Years of the Trees), then F.A.,
 * S.A., T.A. and Fo.A. (the ages of the Sun).
 */
export const chronicleEn: ChronicleText = {
  eras: {
    elder: {
      relic: "The flower and the fruit",
      relicNote:
        "The last flower of Laurelin and the last fruit of Telperion. When the Trees died, they became the Sun and the Moon.",
      intro:
        "Before the Sun and the Moon, the world was sung into being, lit by two Lamps and then by two Trees. The Elves woke under the stars, and Fëanor caught the light of the Trees in three jewels. Everything that comes after begins here.",
    },
    first: {
      relic: "The Silmaril",
      relicNote:
        "One of Fëanor’s three jewels, still set in Morgoth’s iron crown, from which Beren cut it with a knife.",
      intro:
        "About 590 years of war in Beleriand, the land west of the Blue Mountains. The Elves who came back from Valinor besiege Morgoth, lose battle after battle, and are saved only when Eärendil crosses the sea. In the end the land itself sinks.",
    },
    second: {
      relic: "The shards of Narsil",
      relicNote:
        "Elendil’s sword, broken beneath him in the last battle. With what was left of it, Isildur cut the Ring from Sauron’s hand.",
      intro:
        "The age of Númenor, the island given to the Men who fought Morgoth, and the age of the Rings. Sauron deceives the elven-smiths, forges the One Ring and corrupts Númenor until it sinks. The age ends with the Last Alliance and a mistake: Isildur keeps the Ring.",
    },
    third: {
      relic: "The Ring in the mud",
      relicNote:
        "The One Ring lay almost 2,500 years at the bottom of the Anduin, where it fell when Isildur died, until a fisherman found it.",
      intro:
        "The longest age of the story, and the one everyone knows by its end. The kingdoms of Men decline for two thousand years while the Shadow slowly returns. It is told in three parts: the Long Decline, the Shadow Wakes, and the War of the Ring.",
    },
    fourth: {
      relic: "The mallorn nut",
      relicNote:
        "Galadriel’s gift to Sam: earth from her orchard and a silver nut. With it, the Shire heals from the war.",
      intro:
        "The Dominion of Men. The Elves leave for the West, magic fades from the world, and the story passes to those who stay. Tolkien imagined our own times as the sixth or seventh age.",
    },
  },

  blocks: {
    decline: { name: "The Long Decline", span: "T.A. 2 to 2050" },
    shadow: { name: "The Shadow Wakes", span: "T.A. 2463 to 2951" },
    war: { name: "The War of the Ring", span: "T.A. 3001 to 3021" },
  },

  entries: {
    // The Elder Days
    music: {
      date: "Before time",
      title: "The Music of the Ainur",
      text: "Eru Ilúvatar sets a theme before the Ainur, and from their music comes a vision of the world. Melkor brings discord into it. Eru gives the vision being: it is Eä, the World that Is.",
    },
    lamps: {
      date: "Years of the Lamps",
      title: "The two Lamps",
      text: "The Valar come down into the world and light it with two great Lamps. Melkor raises the fortress of Utumno in the North and throws the Lamps down, and the world goes dark again.",
    },
    trees: {
      date: "Y.T. 1",
      title: "The Two Trees",
      text: "In Valinor, the land of the Valar in the West, Yavanna sings and two Trees grow: Telperion, of silver light, and Laurelin, of golden. The Years of the Trees begin.",
    },
    awakening: {
      date: "Y.T. 1050",
      title: "The Elves awake",
      text: "By the lake of Cuiviénen, in the far east, the Elves wake under the stars. To shield them, the Valar make war on Melkor and take him away in chains.",
    },
    "great-journey": {
      date: "c. Y.T. 1105 to 1132",
      title: "The Great Journey",
      text: "Summoned by the Valar, the Elves march west. Many reach Valinor; others stay behind along the way, and from them come the elven peoples of Middle-earth.",
    },
    silmarils: {
      date: "c. Y.T. 1169 to 1450",
      title: "Fëanor and the Silmarils",
      text: "Fëanor is born, the most gifted of the Elves. He catches the light of the Two Trees in three jewels, the Silmarils, and loves them above all things.",
    },
    darkening: {
      date: "c. Y.T. 1495",
      title: "The Darkening of Valinor",
      text: "Melkor, released, returns with the spider Ungoliant and kills the Trees. He steals the Silmarils, kills Finwë, Fëanor’s father, and flees to Middle-earth. Fëanor names him Morgoth, the Black Enemy.",
    },
    kinslaying: {
      date: "Y.T. 1496",
      title: "The Oath and the Kinslaying",
      text: "Fëanor and his sons swear to pursue whoever holds a Silmaril. To take ships, the Noldor kill other Elves at Alqualondë, and Mandos pronounces his Doom on them.",
    },
    "feanor-falls": {
      date: "Before the Sun",
      title: "The death of Fëanor",
      text: "In Middle-earth the Noldor win the Battle-under-Stars. Fëanor rides alone against the Balrogs and dies; his body falls to ash.",
    },
    sun: {
      date: "Y.T. 1500 · Year of the Sun 1",
      title: "The Sun and the Moon",
      text: "From the last flower and the last fruit of the Trees the Valar make the Sun and the Moon. Men wake in the East, and Fingolfin reaches Middle-earth as the Moon rises.",
    },

    // The First Age
    siege: {
      date: "F.A. 60",
      title: "The Siege of Angband",
      text: "The Elves win the Dagor Aglareb, the Glorious Battle, and besiege Morgoth’s fortress. Almost four hundred years of watchful peace begin.",
    },
    "hidden-cities": {
      date: "c. F.A. 102 and 116",
      title: "Nargothrond and Gondolin",
      text: "Finrod completes Nargothrond, a city delved into the rock, and Turgon completes Gondolin, the city hidden in the mountains.",
    },
    edain: {
      date: "c. F.A. 305 to 310",
      title: "Men come to Beleriand",
      text: "The Three Houses of the Edain cross the Blue Mountains and ally with the Elves. From them will come Beren, Túrin, Eärendil and the kings of Númenor.",
    },
    bragollach: {
      date: "F.A. 455",
      title: "The Battle of Sudden Flame",
      text: "Morgoth breaks the siege with rivers of fire. Fingolfin, High King of the Noldor, rides alone to Angband and challenges Morgoth to single combat, in which he dies.",
    },
    "silmaril-won": {
      date: "F.A. 465 to 466",
      title: "Beren and Lúthien",
      text: "A Man and an Elf-maiden go into Angband, put Morgoth to sleep and cut a Silmaril from his crown. Tolkien’s greatest love story.",
    },
    nirnaeth: {
      date: "F.A. 472",
      title: "Unnumbered Tears",
      text: "The Nirnaeth Arnoediad: the great alliance against Morgoth is betrayed on the field and crushed. Húrin is captured and cursed along with his family.",
    },
    nargothrond: {
      date: "F.A. 495",
      title: "The fall of Nargothrond",
      text: "The dragon Glaurung sacks Nargothrond, the city Túrin persuaded to leave its secrecy and fight in the open.",
    },
    doriath: {
      date: "c. F.A. 501 to 506",
      title: "Túrin, and the ruin of Doriath",
      text: "Túrin kills Glaurung and dies on his own sword. The Silmaril draws the Dwarves, and then the sons of Fëanor, to attack Doriath, Thingol’s kingdom.",
    },
    gondolin: {
      date: "F.A. 510",
      title: "The fall of Gondolin",
      text: "Betrayed from within, the hidden city falls to dragons and Balrogs. Among the few who escape is the boy Eärendil.",
    },
    sirion: {
      date: "c. F.A. 538",
      title: "The Havens of Sirion",
      text: "The sons of Fëanor attack the refugees at the mouth of the Sirion for the Silmaril. Elwing casts herself into the sea with the jewel.",
    },
    wrath: {
      date: "F.A. 545 to 587",
      title: "The War of Wrath",
      text: "With the Silmaril on his brow, Eärendil reaches Valinor and pleads for both peoples. The Valar come to war, and Eärendil throws the dragon Ancalagon down from the sky.",
    },
    "first-ends": {
      date: "F.A. 590",
      title: "Morgoth cast out; Beleriand sinks",
      text: "Morgoth is thrust out of the world into the Void. Beleriand sinks under the sea; the Silmarils remain in the earth, in the sea and in the sky, as Eärendil’s star.",
    },

    // The Second Age
    numenor: {
      date: "S.A. 32",
      title: "Elros, first king of Númenor",
      text: "The faithful Men are given an island in the Great Sea. Elros, Elrond’s brother, chooses to be mortal and becomes its first king.",
    },
    eregion: {
      date: "c. S.A. 750",
      title: "Eregion, land of the smiths",
      text: "Noldor Elves found Eregion beside Moria and make friends with the Dwarves. Their master is Celebrimbor, Fëanor’s grandson.",
    },
    annatar: {
      date: "c. S.A. 1200",
      title: "Sauron as Annatar",
      text: "Sauron comes to the Elves in a fair form, as Annatar, the Lord of Gifts, and teaches the smiths of Eregion the secrets of rings.",
    },
    rings: {
      date: "c. S.A. 1500 to 1600",
      title: "The forging of the Rings",
      text: "The Elves forge the Rings of Power; Celebrimbor makes the Three alone. In secret, Sauron forges the One Ring in Orodruin and raises Barad-dûr.",
    },
    "eregion-falls": {
      date: "S.A. 1697",
      title: "Eregion destroyed; Rivendell founded",
      text: "Sauron lays Eregion waste to take the rings, and Celebrimbor dies. Elrond gathers the survivors and founds Rivendell.",
    },
    pharazon: {
      date: "S.A. 3255 to 3262",
      title: "Ar-Pharazôn takes Sauron captive",
      text: "The last king of Númenor lands with an army so great that Sauron yields. Taken away as a prisoner, he becomes the king’s counsellor.",
    },
    downfall: {
      date: "S.A. 3319",
      title: "The Downfall of Númenor",
      text: "Persuaded by Sauron, Ar-Pharazôn assails Valinor. Eru drowns Númenor, removes Valinor from the circles of the world, and the world, once flat, is made round.",
    },
    realms: {
      date: "S.A. 3320",
      title: "Arnor and Gondor",
      text: "Elendil the Faithful and his sons Isildur and Anárion escape the wreck and found two kingdoms in Middle-earth: Arnor in the North and Gondor in the South.",
    },
    alliance: {
      date: "S.A. 3430 to 3434",
      title: "The Last Alliance",
      text: "Elves and Men unite against Sauron, win the battle of Dagorlad and besiege Barad-dûr for seven years.",
    },
    "second-ends": {
      date: "S.A. 3441",
      title: "Sauron overthrown; Isildur keeps the Ring",
      text: "Elendil and Gil-galad die bringing Sauron down. Isildur cuts the Ring from his hand with the shards of Narsil, and refuses to destroy it.",
    },

    // The Third Age: the Long Decline
    gladden: {
      date: "T.A. 2",
      title: "The Ring is lost",
      text: "Orcs ambush Isildur at the Gladden Fields. The Ring slips from his finger in the river, and he dies. The Ring vanishes for almost two and a half thousand years.",
    },
    "arnor-divided": {
      date: "T.A. 861",
      title: "Arnor divided",
      text: "The northern kingdom splits in three: Arthedain, Rhudaur and Cardolan. The three quarrel and grow weak.",
    },
    istari: {
      date: "c. T.A. 1000",
      title: "The Wizards arrive",
      text: "Five Istari land at the Grey Havens in the shape of old men, sent to help against Sauron. Among them are Gandalf and Saruman.",
    },
    "dol-guldur": {
      date: "c. T.A. 1050 to 1100",
      title: "A shadow in Dol Guldur",
      text: "Gondor is at its height. Greenwood the Great comes to be called Mirkwood, and a dark power settles in Dol Guldur. Hobbits first appear in the chronicles.",
    },
    angmar: {
      date: "T.A. 1409",
      title: "The Witch-king strikes the North",
      text: "The lord of Angmar, chief of the Nazgûl, ravages Cardolan and Rhudaur. The tower on Weathertop is burned.",
    },
    "kin-strife": {
      date: "T.A. 1432 to 1448",
      title: "The Kin-strife",
      text: "A civil war against a king with the blood of Northmen. Osgiliath is burned, and the city’s seeing-stone is lost in the river.",
    },
    shire: {
      date: "T.A. 1601",
      title: "The Shire founded",
      text: "The brothers Marcho and Blanco cross the Brandywine with their hobbits, by leave of the king of Arthedain. It is year 1 of the Shire Reckoning.",
    },
    plague: {
      date: "T.A. 1636",
      title: "The Great Plague",
      text: "A plague kills the king of Gondor and much of the people. The White Tree of Minas Anor dies.",
    },
    fornost: {
      date: "T.A. 1974 to 1975",
      title: "The end of the northern kingdom",
      text: "Angmar takes Arthedain. Gondor sends help and the Witch-king is defeated at Fornost, though not by the hand of man. Isildur’s heirs become wandering Rangers.",
    },
    balrog: {
      date: "T.A. 1980",
      title: "Durin’s Bane",
      text: "Delving for mithril, the Dwarves of Moria wake a Balrog. Within a few years the greatest of the Dwarf-cities stands empty.",
    },
    morgul: {
      date: "T.A. 2002",
      title: "Minas Ithil becomes Minas Morgul",
      text: "The Nazgûl take the Tower of the Moon in Gondor and make it their own. From then on it is Minas Morgul, the Tower of Sorcery.",
    },
    stewards: {
      date: "T.A. 2050",
      title: "The end of the kings of Gondor",
      text: "King Eärnur accepts the Witch-king’s challenge, rides into Minas Morgul and never returns. Gondor is ruled by the Stewards, waiting for a king.",
    },

    // The Shadow Wakes
    smeagol: {
      date: "T.A. 2463",
      title: "Sméagol takes the Ring",
      text: "Fishing in the Anduin, Déagol finds the Ring in the mud. His friend Sméagol kills him for it and flees into the mountains, where he becomes Gollum.",
    },
    rohan: {
      date: "T.A. 2510",
      title: "The Field of Celebrant; Rohan is born",
      text: "Eorl the Young rides from the North and saves Gondor from invasion. In gratitude he is given the plains of Calenardhon, which become Rohan.",
    },
    "long-winter": {
      date: "T.A. 2758 to 2759",
      title: "The Long Winter",
      text: "Invaders overrun Rohan, and King Helm Hammerhand holds out in the Deep that bears his name, through a winter that seemed to have no end.",
    },
    erebor: {
      date: "T.A. 2770",
      title: "Smaug takes Erebor",
      text: "The dragon comes down on the Lonely Mountain, drives the Dwarves out and lies on their treasure. The young Thorin escapes.",
    },
    azanulbizar: {
      date: "T.A. 2799",
      title: "The Battle of Azanulbizar",
      text: "The Dwarves avenge their king before the gates of Moria. There Thorin earns the name Oakenshield.",
    },
    hobbit: {
      date: "T.A. 2941",
      title: "The Hobbit",
      text: "Bilbo Baggins sets out with thirteen Dwarves and Gandalf to take back Erebor. Smaug dies, the Five Armies meet, and Bilbo comes home with a ring.",
    },
    "sauron-returns": {
      date: "T.A. 2951",
      title: "Sauron declares himself",
      text: "Driven from Dol Guldur, Sauron returns openly to Mordor and begins to rebuild Barad-dûr.",
    },

    // The War of the Ring
    party: {
      date: "T.A. 3001",
      title: "The farewell party",
      text: "On his eleventy-first birthday Bilbo vanishes in the middle of the party and leaves the Ring to Frodo. Gandalf begins to suspect what it is.",
    },
    war: {
      date: "T.A. 3018 to 3019",
      title: "The War of the Ring",
      text: "Frodo leaves the Shire, the Fellowship is formed in Rivendell, Gondor and Rohan stand. On 25 March 3019 the Ring is destroyed in Mount Doom.",
    },
    departure: {
      date: "T.A. 3021",
      title: "The Ring-bearers depart",
      text: "Frodo, Bilbo, Gandalf, Elrond and Galadriel take ship at the Grey Havens for the West. The Third Age ends.",
    },

    // The Fourth Age
    "sam-sails": {
      date: "Fo.A. 61",
      title: "Sam goes to the Havens",
      text: "After Rose dies, Samwise Gamgee, a Ring-bearer too, follows Frodo into the West.",
    },
    elessar: {
      date: "Fo.A. 120",
      title: "King Elessar dies",
      text: "Aragorn gives up his life, and his son Eldarion becomes king. Arwen will die in Lórien; Legolas and Gimli sail west together.",
    },
  },
};
