import type { ChronicleText } from "./types";

/*
 * A Crônica em português, com os nomes das traduções brasileiras.
 * Datas: A.A. (Anos das Árvores), P.E., S.E., T.E. e Q.E. (as Eras do Sol).
 */
export const chroniclePtBR: ChronicleText = {
  eras: {
    elder: {
      relic: "A flor e o fruto",
      relicNote:
        "A última flor de Laurelin e o último fruto de Telperion. Quando as Árvores morreram, viraram o Sol e a Lua.",
      intro:
        "Antes do Sol e da Lua, o mundo foi cantado, iluminado por duas Lâmpadas e depois por duas Árvores. Os Elfos despertaram sob as estrelas, e Fëanor prendeu a luz das Árvores em três joias. É aqui que começa tudo o que vem depois.",
    },
    first: {
      relic: "A Silmaril",
      relicNote:
        "Uma das três joias de Fëanor, ainda presa na coroa de ferro de Morgoth, de onde Beren a cortou com uma faca.",
      intro:
        "Cerca de 590 anos de guerra em Beleriand, a terra a oeste das Montanhas Azuis. Os Elfos que voltaram de Valinor cercam Morgoth, perdem batalha após batalha e só são salvos quando Eärendil cruza o mar. No fim, a própria terra afunda.",
    },
    second: {
      relic: "Os pedaços de Narsil",
      relicNote:
        "A espada de Elendil, quebrada sob ele na última batalha. Com o que restou dela, Isildur cortou o Anel da mão de Sauron.",
      intro:
        "A Era de Númenor, a ilha dada aos Homens que lutaram contra Morgoth, e a Era dos Anéis. Sauron engana os ferreiros élficos, forja o Um Anel e corrompe Númenor até ela afundar. A Era termina com a Última Aliança e um erro: Isildur fica com o Anel.",
    },
    third: {
      relic: "O Anel no lodo",
      relicNote:
        "O Um Anel passou quase 2.500 anos no fundo do Anduin, onde caiu quando Isildur morreu, até ser achado por um pescador.",
      intro:
        "A Era mais longa da história contada e a que todo mundo conhece pelo fim. Os reinos dos Homens declinam por dois milênios enquanto a Sombra volta devagar. Ela se conta em três blocos: o Longo Declínio, o Despertar da Sombra e a Guerra do Anel.",
    },
    fourth: {
      relic: "A noz do mallorn",
      relicNote:
        "O presente de Galadriel a Sam: terra do jardim dela e uma noz prateada. Com ela, o Condado se cura da guerra.",
      intro:
        "O Domínio dos Homens. Os Elfos partem para o Oeste, a magia se apaga do mundo e a história passa aos que ficam. Tolkien imaginava que os nossos tempos seriam a sexta ou a sétima Era.",
    },
  },

  blocks: {
    decline: { name: "O Longo Declínio", span: "T.E. 2 a 2050" },
    shadow: { name: "O Despertar da Sombra", span: "T.E. 2463 a 2951" },
    war: { name: "A Guerra do Anel", span: "T.E. 3001 a 3021" },
  },

  entries: {
    // Os Dias Antigos
    music: {
      date: "Antes do tempo",
      title: "A Música dos Ainur",
      text: "Eru Ilúvatar propõe um tema aos Ainur, e da música deles nasce a visão do mundo. Melkor introduz a discórdia. Eru dá existência à visão: é Eä, o Mundo que É.",
    },
    lamps: {
      date: "Anos das Lâmpadas",
      title: "As duas Lâmpadas",
      text: "Os Valar descem ao mundo e o iluminam com duas grandes Lâmpadas. Melkor ergue a fortaleza de Utumno no Norte e derruba as Lâmpadas, e o mundo volta à escuridão.",
    },
    trees: {
      date: "A.A. 1",
      title: "As Duas Árvores",
      text: "Em Valinor, a terra dos Valar no Oeste, Yavanna canta e nascem Telperion, de luz prateada, e Laurelin, de luz dourada. Começam os Anos das Árvores.",
    },
    awakening: {
      date: "A.A. 1050",
      title: "Os Elfos despertam",
      text: "Junto ao lago de Cuiviénen, no extremo leste, os Elfos acordam sob as estrelas. Para protegê-los, os Valar fazem guerra a Melkor e o levam acorrentado.",
    },
    "great-journey": {
      date: "c. A.A. 1105 a 1132",
      title: "A Grande Jornada",
      text: "Chamados pelos Valar, os Elfos marcham para o Oeste. Muitos chegam a Valinor; outros ficam pelo caminho, e daí vêm os povos élficos da Terra-média.",
    },
    silmarils: {
      date: "c. A.A. 1169 a 1450",
      title: "Fëanor e as Silmarils",
      text: "Nasce Fëanor, o mais talentoso dos Elfos. Ele prende a luz das Duas Árvores em três joias, as Silmarils, e as ama acima de tudo.",
    },
    darkening: {
      date: "c. A.A. 1495",
      title: "O Escurecimento de Valinor",
      text: "Melkor, solto, volta com a aranha Ungoliant e mata as Árvores. Rouba as Silmarils, mata Finwë, o pai de Fëanor, e foge para a Terra-média. Fëanor o chama de Morgoth, o Inimigo Negro.",
    },
    kinslaying: {
      date: "A.A. 1496",
      title: "O Juramento e o Fratricídio",
      text: "Fëanor e seus filhos juram perseguir quem tiver uma Silmaril. Para tomar navios, os Noldor matam outros Elfos em Alqualondë, e Mandos lança sobre eles a sua Sentença.",
    },
    "feanor-falls": {
      date: "Antes do Sol",
      title: "A morte de Fëanor",
      text: "Na Terra-média, os Noldor vencem a Batalha-sob-as-Estrelas. Fëanor avança sozinho contra os Balrogs e morre; seu corpo vira cinza.",
    },
    sun: {
      date: "A.A. 1500 · Ano do Sol 1",
      title: "O Sol e a Lua",
      text: "Da última flor e do último fruto das Árvores, os Valar fazem o Sol e a Lua. Os Homens despertam no Leste, e Fingolfin chega à Terra-média enquanto a Lua nasce.",
    },

    // A Primeira Era
    siege: {
      date: "P.E. 60",
      title: "O Longo Cerco de Angband",
      text: "Os Elfos vencem a Dagor Aglareb, a Batalha Gloriosa, e cercam a fortaleza de Morgoth. Começam quase quatrocentos anos de paz vigiada.",
    },
    "hidden-cities": {
      date: "c. P.E. 102 e 116",
      title: "Nargothrond e Gondolin",
      text: "Finrod termina Nargothrond, cidade escavada nas rochas, e Turgon termina Gondolin, a cidade escondida nas montanhas.",
    },
    edain: {
      date: "c. P.E. 305 a 310",
      title: "Os Homens chegam a Beleriand",
      text: "As Três Casas dos Edain atravessam as Montanhas Azuis e se aliam aos Elfos. Deles descenderão Beren, Túrin, Eärendil e os reis de Númenor.",
    },
    bragollach: {
      date: "P.E. 455",
      title: "A Batalha da Chama Súbita",
      text: "Morgoth rompe o cerco com rios de fogo. Fingolfin, Grande Rei dos Noldor, cavalga sozinho até Angband e desafia Morgoth para um duelo, em que morre.",
    },
    "silmaril-won": {
      date: "P.E. 465 a 466",
      title: "Beren e Lúthien",
      text: "Um Homem e uma Elfa entram em Angband, fazem Morgoth dormir e cortam uma Silmaril da coroa dele. A maior história de amor de Tolkien.",
    },
    nirnaeth: {
      date: "P.E. 472",
      title: "As Lágrimas Inumeráveis",
      text: "A Nirnaeth Arnoediad: a grande aliança contra Morgoth é traída no campo e esmagada. Húrin é capturado e amaldiçoado junto com a família.",
    },
    nargothrond: {
      date: "P.E. 495",
      title: "A queda de Nargothrond",
      text: "O dragão Glaurung saqueia Nargothrond, a cidade que Túrin convenceu a sair da sombra e lutar em campo aberto.",
    },
    doriath: {
      date: "c. P.E. 501 a 506",
      title: "Túrin e a ruína de Doriath",
      text: "Túrin mata Glaurung e morre pela própria espada. A Silmaril leva os Anões e depois os filhos de Fëanor a atacar Doriath, o reino de Thingol.",
    },
    gondolin: {
      date: "P.E. 510",
      title: "A queda de Gondolin",
      text: "Traída por dentro, a cidade escondida cai sob dragões e Balrogs. Entre os poucos que escapam está o menino Eärendil.",
    },
    sirion: {
      date: "c. P.E. 538",
      title: "Os Portos do Sirion",
      text: "Os filhos de Fëanor atacam os refugiados na foz do Sirion pela Silmaril. Elwing se lança ao mar com a joia.",
    },
    wrath: {
      date: "P.E. 545 a 587",
      title: "A Guerra da Ira",
      text: "Com a Silmaril na testa, Eärendil chega a Valinor e pede ajuda pelos dois povos. Os Valar vêm em guerra, e Eärendil derruba o dragão Ancalagon do céu.",
    },
    "first-ends": {
      date: "P.E. 590",
      title: "Morgoth expulso; Beleriand afunda",
      text: "Morgoth é lançado para fora do mundo, no Vazio. Beleriand afunda no mar; restam as Silmarils na terra, no mar e no céu, como a estrela de Eärendil.",
    },

    // A Segunda Era
    numenor: {
      date: "S.E. 32",
      title: "Elros, primeiro rei de Númenor",
      text: "Os Homens leais recebem uma ilha no Grande Mar. Elros, irmão de Elrond, escolhe ser mortal e se torna o primeiro rei.",
    },
    eregion: {
      date: "c. S.E. 750",
      title: "Eregion, terra dos ferreiros",
      text: "Elfos Noldor fundam Eregion junto a Moria e fazem amizade com os Anões. Seu mestre é Celebrimbor, neto de Fëanor.",
    },
    annatar: {
      date: "c. S.E. 1200",
      title: "Sauron como Annatar",
      text: "Sauron se apresenta aos Elfos com rosto belo, como Annatar, o Senhor dos Presentes, e ensina aos ferreiros de Eregion os segredos dos anéis.",
    },
    rings: {
      date: "c. S.E. 1500 a 1600",
      title: "A forja dos Anéis",
      text: "Os Elfos forjam os Anéis de Poder; Celebrimbor faz sozinho os Três. Em segredo, Sauron forja o Um Anel em Orodruin e ergue Barad-dûr.",
    },
    "eregion-falls": {
      date: "S.E. 1697",
      title: "Eregion destruída; Valfenda fundada",
      text: "Sauron arrasa Eregion para tomar os anéis, e Celebrimbor morre. Elrond reúne os sobreviventes e funda Valfenda.",
    },
    pharazon: {
      date: "S.E. 3255 a 3262",
      title: "Ar-Pharazôn leva Sauron cativo",
      text: "O último rei de Númenor desembarca com um exército tão grande que Sauron se rende. Levado como prisioneiro, ele se torna conselheiro do rei.",
    },
    downfall: {
      date: "S.E. 3319",
      title: "A Queda de Númenor",
      text: "Persuadido por Sauron, Ar-Pharazôn ataca Valinor. Eru afunda Númenor, tira Valinor dos caminhos do mundo e o mundo, que era plano, fica redondo.",
    },
    realms: {
      date: "S.E. 3320",
      title: "Arnor e Gondor",
      text: "Elendil, o Fiel, e seus filhos Isildur e Anárion escapam do naufrágio e fundam dois reinos na Terra-média: Arnor no Norte e Gondor no Sul.",
    },
    alliance: {
      date: "S.E. 3430 a 3434",
      title: "A Última Aliança",
      text: "Elfos e Homens se unem contra Sauron, vencem a batalha de Dagorlad e cercam Barad-dûr por sete anos.",
    },
    "second-ends": {
      date: "S.E. 3441",
      title: "Sauron derrotado; Isildur fica com o Anel",
      text: "Elendil e Gil-galad morrem derrubando Sauron. Isildur corta o Anel da mão dele com os pedaços de Narsil e se recusa a destruí-lo.",
    },

    // A Terceira Era: o Longo Declínio
    gladden: {
      date: "T.E. 2",
      title: "O Anel se perde",
      text: "Orcs emboscam Isildur nos Campos de Lis. O Anel escorrega do dedo dele no rio, e ele morre. O Anel some por quase dois milênios e meio.",
    },
    "arnor-divided": {
      date: "T.E. 861",
      title: "Arnor se divide",
      text: "O reino do Norte se parte em três: Arthedain, Rhudaur e Cardolan. Os três brigam entre si e enfraquecem.",
    },
    istari: {
      date: "c. T.E. 1000",
      title: "Os Magos chegam",
      text: "Cinco Istari desembarcam nos Portos Cinzentos, em forma de velhos, enviados para ajudar contra Sauron. Entre eles, Gandalf e Saruman.",
    },
    "dol-guldur": {
      date: "c. T.E. 1050 a 1100",
      title: "Uma sombra em Dol Guldur",
      text: "Gondor está no auge. A Grande Floresta passa a se chamar Floresta das Trevas, e um poder sombrio se instala em Dol Guldur. Os hobbits aparecem pela primeira vez nas crônicas.",
    },
    angmar: {
      date: "T.E. 1409",
      title: "O Rei-bruxo ataca o Norte",
      text: "O senhor de Angmar, chefe dos Nazgûl, devasta Cardolan e Rhudaur. A Torre do Topo do Vento é queimada.",
    },
    "kin-strife": {
      date: "T.E. 1432 a 1448",
      title: "A Contenda-de-Família",
      text: "Uma guerra civil contra um rei que tinha sangue dos Homens do Norte. Osgiliath é queimada, e a pedra-vidente da cidade se perde no rio.",
    },
    shire: {
      date: "T.E. 1601",
      title: "Fundação do Condado",
      text: "Os irmãos Marcho e Blanco atravessam o rio Brandevin com os seus hobbits, com a licença do rei de Arthedain. É o ano 1 do Calendário do Condado.",
    },
    plague: {
      date: "T.E. 1636",
      title: "A Grande Peste",
      text: "Uma praga mata o rei de Gondor e boa parte do povo. A Árvore Branca de Minas Anor morre.",
    },
    fornost: {
      date: "T.E. 1974 a 1975",
      title: "O fim do reino do Norte",
      text: "Angmar toma Arthedain. Gondor manda ajuda, e o Rei-bruxo é derrotado em Fornost, mas não por mão de homem. Os herdeiros de Isildur viram Guardiões errantes.",
    },
    balrog: {
      date: "T.E. 1980",
      title: "O Flagelo de Durin",
      text: "Cavando atrás de mithril, os Anões de Moria despertam um Balrog. Em poucos anos, a maior cidade dos Anões fica vazia.",
    },
    morgul: {
      date: "T.E. 2002",
      title: "Minas Ithil vira Minas Morgul",
      text: "Os Nazgûl tomam a Torre da Lua, em Gondor, e a fazem sua. A partir daí ela se chama Minas Morgul, a Torre da Feitiçaria.",
    },
    stewards: {
      date: "T.E. 2050",
      title: "O fim dos reis de Gondor",
      text: "O rei Eärnur aceita o desafio do Rei-bruxo, entra em Minas Morgul e não volta. Gondor passa a ser governada pelos Regentes, à espera de um rei.",
    },

    // O Despertar da Sombra
    smeagol: {
      date: "T.E. 2463",
      title: "Sméagol fica com o Anel",
      text: "Pescando no Anduin, Déagol acha o Anel no lodo. O amigo Sméagol o mata para ficar com ele e foge para as montanhas, onde se torna Gollum.",
    },
    rohan: {
      date: "T.E. 2510",
      title: "O Campo de Celebrant; nasce Rohan",
      text: "Eorl, o Jovem, cavalga do Norte e salva Gondor de uma invasão. Em gratidão, recebe as planícies de Calenardhon, que se tornam Rohan.",
    },
    "long-winter": {
      date: "T.E. 2758 a 2759",
      title: "O Longo Inverno",
      text: "Invasores tomam Rohan, e o rei Helm Mão-de-Martelo resiste no Abismo que leva o seu nome, num inverno que parecia não ter fim.",
    },
    erebor: {
      date: "T.E. 2770",
      title: "Smaug toma Erebor",
      text: "O dragão desce sobre a Montanha Solitária, expulsa os Anões e deita sobre o tesouro deles. O jovem Thorin escapa.",
    },
    azanulbizar: {
      date: "T.E. 2799",
      title: "A Batalha de Azanulbizar",
      text: "Os Anões vingam seu rei diante dos portões de Moria. Thorin ganha ali o nome de Escudo-de-Carvalho.",
    },
    hobbit: {
      date: "T.E. 2941",
      title: "O Hobbit",
      text: "Bilbo Bolseiro parte com treze Anões e Gandalf para retomar Erebor. Smaug morre, os Cinco Exércitos se enfrentam e Bilbo volta para casa com um anel.",
    },
    "sauron-returns": {
      date: "T.E. 2951",
      title: "Sauron se declara",
      text: "Expulso de Dol Guldur, Sauron volta abertamente a Mordor e começa a reconstruir Barad-dûr.",
    },

    // A Guerra do Anel
    party: {
      date: "T.E. 3001",
      title: "A festa de despedida",
      text: "No dia em que faz 111 anos, Bilbo some no meio da festa e deixa o Anel para Frodo. Gandalf começa a desconfiar do que ele é.",
    },
    war: {
      date: "T.E. 3018 a 3019",
      title: "A Guerra do Anel",
      text: "Frodo sai do Condado, a Sociedade se forma em Valfenda, Gondor e Rohan resistem. Em 25 de março de 3019, o Anel é destruído na Montanha da Perdição.",
    },
    departure: {
      date: "T.E. 3021",
      title: "Os Portadores do Anel partem",
      text: "Frodo, Bilbo, Gandalf, Elrond e Galadriel embarcam nos Portos Cinzentos rumo ao Oeste. Termina a Terceira Era.",
    },

    // A Quarta Era
    "sam-sails": {
      date: "Q.E. 61",
      title: "Sam vai aos Portos",
      text: "Depois da morte de Rosinha, Samwise Gamgi, também Portador do Anel, segue Frodo para o Oeste.",
    },
    elessar: {
      date: "Q.E. 120",
      title: "Morre o rei Elessar",
      text: "Aragorn entrega a vida, e seu filho Eldarion se torna rei. Arwen vai morrer em Lórien; Legolas e Gimli navegam juntos para o Oeste.",
    },
  },
};
