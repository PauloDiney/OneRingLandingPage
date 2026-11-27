import type { StartText } from './types';

/*
 * The whole story, in twelve chapters, for someone who has never read
 * Tolkien. Our own words, summarised from The Silmarillion, The Hobbit, The
 * Lord of the Rings and its Appendices. Also read by the Elvish and Dwarvish
 * modes, which draw English text in their scripts.
 */
export const startEn: StartText = {
  chapters: {
    music: {
      title: 'The Music that made the world',
      lead: 'Before everything there was Eru, and the world was born from a song.',
      body: [
        'In the beginning there is Eru, the One, whom the Elves call Ilúvatar. From his thought come the Ainur, vast spirits, and Eru gives them a theme to unfold together in a great music.',
        'Melkor, the mightiest of the Ainur, wants to create on his own and weaves proud themes of his own into the Music. The harmony breaks. Eru answers with new themes and shows that even discord cannot escape his design: whatever Melkor does against it will end up serving something greater.',
        'Then Eru shows the Ainur a Vision of what they have sung and, with a word, Eä, makes the world truly exist. Many Ainur go down into it out of love. The greatest are called the Valar, the Powers of the world; the lesser, the Maiar. Melkor goes down too, and from the first day he wants the world for himself.',
      ],
      people: ['Eru Ilúvatar', 'The Ainur', 'Melkor'],
      places: ['Eä', 'Arda'],
    },
    trees: {
      title: 'The light of the Trees and the waking of the Elves',
      lead: 'The Valar light the world, Melkor darkens it, and the Elves wake beneath the stars.',
      body: [
        'The Valar shape the Earth and light it with two great Lamps. Melkor throws them down, and the world breaks in the dark. The Valar withdraw to Aman in the far West, and there, in Valinor, Yavanna sings into being the Two Trees: Telperion, of silver light, and Laurelin, of golden light.',
        'Middle-earth is left in shadow. For those still to come, Varda kindles the stars, and beneath them the Elves, the Firstborn of Ilúvatar, wake beside the lake of Cuiviénen. To protect them the Valar go to war against Melkor, defeat him and chain him for three long ages.',
        'The Valar invite the Elves to live with them in the light of the Trees. Many accept and make the Great Journey west: the Vanyar, the Noldor and the Teleri. Some stop along the way, like the Elves of Doriath, ruled by King Thingol and Melian, a Maia. Others refuse. From that parting come the many peoples of the Elves.',
      ],
      people: ['The Valar', 'Yavanna', 'Varda', 'The Elves', 'Thingol', 'Melian'],
      places: ['Valinor', 'Cuiviénen', 'Doriath'],
    },
    silmarils: {
      title: 'Fëanor and the Silmarils',
      lead: 'The greatest of Elven craftsmen holds the light of the Trees in three jewels, and the whole world will fight for them.',
      body: [
        'In Valinor lives Fëanor, son of King Finwë and the most gifted of the Noldor. He captures the mingled light of the Two Trees in three flawless jewels, the Silmarils, and loves them above all things.',
        'His sentence served, Melkor feigns repentance and is set free. In secret he spreads lies among the Noldor and turns Fëanor against his own brothers. Then he joins Ungoliant, a monstrous spider who devours light, and together they poison the Trees. Valinor falls into darkness.',
        'That same night Melkor kills King Finwë and steals the Silmarils. He flees to Middle-earth and settles in Angband, his fortress in the North. Fëanor curses him and gives him the name he will be remembered by: Morgoth, the Black Foe of the World. The light of the Trees now lives only in the jewels.',
      ],
      people: ['Fëanor', 'Finwë', 'Melkor (Morgoth)', 'Ungoliant'],
      places: ['Valinor', 'Angband'],
    },
    exile: {
      title: 'The Oath and the exile of the Noldor',
      lead: 'Fëanor swears to win back the jewels at any cost, and his oath drags the Elves into war.',
      body: [
        'Fëanor and his seven sons swear a terrible oath: to pursue anyone who keeps a Silmaril. He persuades most of the Noldor to leave Valinor. At the haven of Alqualondë, to seize the ships of the sea-Elves, the Noldor slay their own kin. The Valar lay on them the Doom of Mandos: what began in blood will end in ruin.',
        'Fëanor burns the ships and abandons the host of his half-brother Fingolfin, who must cross the deadly ice of the Helcaraxë on foot. Soon after reaching Middle-earth, Fëanor dies fighting the Balrogs, demons of fire in Morgoth’s service.',
        'From the dying Trees the Valar save one last fruit and one last flower, which become the Sun and the Moon. At the first sunrise, Men awake in the East. The Elves besiege Angband for almost four centuries, until Morgoth breaks the siege with rivers of fire. Fingolfin challenges Morgoth to single combat and falls before his gates.',
      ],
      people: ['Fëanor and his sons', 'Fingolfin', 'The Noldor', 'Men'],
      places: ['Alqualondë', 'Helcaraxë', 'Beleriand', 'Angband'],
    },
    beren: {
      title: 'Beren and Lúthien',
      lead: 'A mortal man and an Elven princess cut a Silmaril from Morgoth’s crown.',
      body: [
        'Beren, a mortal man who has lost everything in the war, comes to Doriath and falls in love with Lúthien, daughter of Thingol and Melian, the fairest of all the Children of Ilúvatar. To be rid of him, Thingol asks an impossible bride-price: a Silmaril from Morgoth’s iron crown.',
        'Beren sets out, and Lúthien follows him. Together, with the help of the great hound Huan, they overcome Sauron, Morgoth’s chief servant. Then they enter Angband in disguise. Lúthien sings until Morgoth falls asleep, and Beren cuts a jewel from the crown. As they flee, the wolf Carcharoth bites off Beren’s hand, and the Silmaril with it.',
        'Beren dies in the hunt for the wolf. Lúthien dies of grief and sings before Mandos, lord of the dead, with such sorrow that he is moved. Both return to life, and Lúthien chooses mortality to stay with Beren. It is the first union of Elves and Men, and from it, thousands of years later, come Elrond, Arwen and Aragorn.',
      ],
      people: ['Beren', 'Lúthien', 'Thingol', 'Huan', 'Sauron', 'Morgoth'],
      places: ['Doriath', 'Angband'],
    },
    defeat: {
      title: 'The long defeat',
      lead: 'The Elven kingdoms fall one by one, and the Silmarils bring only grief to those who touch them.',
      body: [
        'Elves, Men and Dwarves join in a great assault on Morgoth, but they are betrayed and crushed in the Battle of Unnumbered Tears. Húrin, one of the human heroes, is captured, and Morgoth curses his whole family.',
        'The curse hunts Túrin, Húrin’s son. Brave and proud, he brings ruin wherever he goes: the Elven city of Nargothrond falls to the dragon Glaurung. Túrin slays the dragon, but learns that he has married, unknowing, his own sister, Nienor. Both take their own lives.',
        'Doriath is ruined by greed for Lúthien’s Silmaril. At last Gondolin, the hidden city of King Turgon, is betrayed from within and destroyed. Tuor, Idril and their son Eärendil escape. Only the survivors by the sea remain.',
      ],
      people: ['Húrin', 'Túrin', 'Nienor', 'Glaurung', 'Turgon', 'Tuor', 'Idril'],
      places: ['Nargothrond', 'Doriath', 'Gondolin'],
    },
    earendil: {
      title: 'Eärendil and the War of Wrath',
      lead: 'A mariner carries the light back to the West, and the Valar at last come to war.',
      body: [
        'Eärendil, son of a man and an Elf, marries Elwing, who keeps the Silmaril of Beren and Lúthien. With the jewel’s light he crosses seas no one could cross and reaches Valinor, where he asks the Valar for pardon and help for Elves and Men.',
        'The Valar send the Host of the West. In the War of Wrath, Morgoth is defeated for good and thrust out of the world into the Void. The war is so violent that most of Beleriand sinks beneath the sea. Eärendil sails the sky with the Silmaril, which the peoples of Middle-earth see as the Evening Star.',
        'The other two Silmarils are lost as well: one in the fire of the earth, one in the depths of the sea. Eärendil’s sons, Elrond and Elros, are given a choice. Elrond stays among the Elves. Elros chooses to be a man and becomes the first king of Númenor.',
      ],
      people: ['Eärendil', 'Elwing', 'The Valar', 'Elrond', 'Elros'],
      places: ['Valinor', 'Beleriand', 'the sky'],
    },
    rings: {
      title: 'The Rings of Power',
      lead: 'Sauron deceives the Elves, and every ring comes to depend on one.',
      body: [
        'Morgoth is gone, but Sauron, his mightiest servant, remains in Middle-earth. In the Second Age he appears disguised as Annatar, the Lord of Gifts, and offers to teach the Elven smiths of Eregion, led by Celebrimbor, grandson of Fëanor. Together they forge the Rings of Power.',
        'In secret, Sauron forges the One Ring in the fire of Mount Doom, in Mordor, to rule all the others. The moment he puts it on, the Elves see the trap and hide the Three Rings Celebrimbor had made alone, untouched by Sauron.',
        'In his fury Sauron lays Eregion waste and kills Celebrimbor. He gives the Seven Rings to the lords of the Dwarves and the Nine to kings of Men, who slowly become the Nazgûl, the Ringwraiths. Elrond, a survivor of the war, founds the refuge of Rivendell.',
      ],
      people: ['Sauron (Annatar)', 'Celebrimbor', 'Elrond', 'The Nazgûl'],
      places: ['Eregion', 'Mordor', 'Mount Doom', 'Rivendell'],
    },
    numenor: {
      title: 'The Fall of Númenor and the Last Alliance',
      lead: 'The greatest kingdom of Men drowns for wanting immortality, and the Ring is taken from Sauron.',
      body: [
        'The Men who fought beside the Elves receive from the Valar the island of Númenor, out in the sea. It becomes the mightiest human kingdom that ever was, under a single ban: never to sail to the Undying Lands. Over the centuries, the fear of death eats at the Númenóreans.',
        'King Ar-Pharazôn humbles Sauron and takes him captive to the island, but Sauron masters him from within. He persuades the king to attack Valinor and seize eternal life. Eru intervenes: Númenor sinks beneath the ocean, the world is made round, and the Undying Lands are taken out of it.',
        'Elendil the Faithful escapes with his sons Isildur and Anárion, and they found the kingdoms of Arnor and Gondor in Middle-earth. With the Elven king Gil-galad they form the Last Alliance and defeat Sauron. Isildur cuts the Ring from his hand with the broken sword Narsil, but refuses to destroy it.',
      ],
      people: ['Ar-Pharazôn', 'Sauron', 'Elendil', 'Isildur', 'Gil-galad'],
      places: ['Númenor', 'Gondor', 'Arnor', 'Mordor'],
    },
    hobbit: {
      title: 'The lost Ring and The Hobbit',
      lead: 'The Ring vanishes for millennia, until it falls into a hobbit’s pocket.',
      body: [
        'Isildur is ambushed by Orcs, and the Ring slips from his finger into the river Anduin. For nearly three thousand years the world changes: the northern kingdom falls to the Witch-king of Angmar, Gondor is left without kings, the Dwarves lose Moria to a Balrog and the dragon Smaug seizes the Lonely Mountain. To face the returning shadow, the Wizards come from the West, Gandalf and Saruman among them.',
        'The Ring is found by Sméagol, who kills his friend to keep it and slowly becomes Gollum, hidden in the roots of the mountains. Centuries later the hobbit Bilbo Baggins, taken by Gandalf on an adventure with Thorin and twelve dwarves, gets lost in the tunnels and finds the ring.',
        'Bilbo helps the dwarves win back the Lonely Mountain. Smaug dies, shot down by the archer Bard, and Thorin falls in the Battle of Five Armies. Bilbo goes home with the magic little ring in his pocket. No one, not even Gandalf, yet knows what it is.',
      ],
      people: ['Isildur', 'Sméagol (Gollum)', 'Gandalf', 'Bilbo Baggins', 'Thorin', 'Smaug', 'Bard'],
      places: ['Anduin', 'Misty Mountains', 'Lonely Mountain', 'The Shire'],
    },
    war: {
      title: 'The War of the Ring',
      lead: 'To save the world, the Ring must be destroyed in the one fire that can unmake it.',
      body: [
        'Gandalf learns that Bilbo’s ring is the One Ring, and Sauron, back in Mordor, is searching for it. Bilbo’s nephew Frodo flees the Shire with Sam, Merry and Pippin, hunted by the Black Riders. In Rivendell, nine companions form the Fellowship of the Ring to carry it to Mount Doom.',
        'Gandalf falls in Moria facing a Balrog, and the Fellowship breaks. While Aragorn, Isildur’s heir, fights beside Rohan and Gondor against the armies of Saruman and Sauron, Frodo and Sam cross Mordor guided by Gollum. Gandalf returns, more powerful, as the White.',
        'At the edge of the fire, Frodo cannot give up the Ring and puts it on. Gollum attacks him, tears the Ring away with Frodo’s finger and falls with it into the flames. The Ring is destroyed, and with it the power of Sauron.',
      ],
      people: ['Frodo', 'Sam', 'Gandalf', 'Aragorn', 'Gollum', 'Saruman', 'Sauron'],
      places: ['The Shire', 'Rivendell', 'Moria', 'Rohan', 'Gondor', 'Mordor'],
    },
    havens: {
      title: 'The Scouring of the Shire and the Grey Havens',
      lead: 'Men inherit the world, and the last Elves sail into the West.',
      body: [
        'Aragorn is crowned king of Gondor and Arnor and marries Arwen, Elrond’s daughter, who, like Lúthien, chooses to be mortal. The hobbits go home to find the Shire ruled by Saruman’s men. This time they free their land themselves.',
        'Frodo, wounded in a way that never heals, can no longer live in peace in the Shire. Two years later he sails from the Grey Havens into the West, with Bilbo, Gandalf, Elrond and Galadriel.',
        'The Fourth Age begins, the age of Men. Magic fades from the world, and the Elves who remain depart one by one. Tolkien imagined this whole story as the forgotten past of our own world.',
      ],
      people: ['Aragorn', 'Arwen', 'Frodo', 'Sam', 'Bilbo', 'Galadriel'],
      places: ['Gondor', 'The Shire', 'Grey Havens'],
    },
  },
  threads: {
    light: {
      title: 'The light',
      text: 'From the Lamps to the Two Trees, from the Trees to the Silmarils, from a Silmaril to the star of Eärendil. The phial Galadriel gives Frodo holds that star’s light: in the dark of Shelob’s lair, it shines with the first light of the world.',
    },
    blood: {
      title: 'The blood',
      text: 'Beren and Lúthien, Eärendil and Elwing, Elrond and Elros. Aragorn descends from Elros, Arwen from Elrond, and their marriage repeats, in the Third Age, the choice Lúthien made in the First.',
    },
    blades: {
      title: 'The blades',
      text: 'Narsil, Elendil’s sword, breaks when he falls before Sauron, and is forged anew as Andúril for Aragorn. Glamdring and Orcrist were made in Gondolin and turn up again in The Hobbit, thousands of years later.',
    },
    shadow: {
      title: 'The Shadow',
      text: 'Ungoliant is the mother of Shelob. Morgoth breeds the dragons and the Orcs and corrupts the Balrogs. Sauron begins as his servant and inherits his part. It is the same evil, changing shape through the Ages.',
    },
  },
};
