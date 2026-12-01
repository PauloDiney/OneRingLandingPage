import type { CharactersText } from './types';

/*
 * Personagens, em português. Os nomes seguem as formas brasileiras
 * tradicionais (Bolseiro, Gamgi, Passolargo, Barbárvore, Anões, Orcs,
 * Floresta das Trevas); nomes élficos e de Rohan ficam como no original.
 */
export const charactersPtBR: CharactersText = {
  gandalf: {
    name: 'Gandalf',
    epithet: 'o Cinzento',
    role: 'O mago que guia a Sociedade do Anel.',
    summary:
      'Um dos Maiar, espíritos mais antigos que o mundo, mandado à Terra-média na forma de um velho para despertar a coragem dos povos livres contra Sauron. Empurra Bilbo para a aventura de Erebor e, décadas depois, descobre que o anel do hobbit é o Um Anel. Em Moria, enfrenta o Balrog na ponte de Khazad-dûm e cai com ele no abismo.',
    people: 'Maia, um dos Istari (os Magos)',
    home: 'Nenhuma morada fixa: anda por toda a Terra-média',
  },
  'gandalf-white': {
    name: 'Gandalf',
    epithet: 'o Branco',
    role: 'Gandalf, de volta da morte com mais poder.',
    summary:
      'Depois de vencer o Balrog, Gandalf morre e é mandado de volta, agora como o Branco, no lugar que Saruman traiu. Liberta Théoden do feitiço, quebra o cajado de Saruman e comanda a defesa de Minas Tirith. Terminada a guerra, parte para o Oeste com os Portadores do Anel.',
    people: 'Maia, um dos Istari (os Magos)',
    home: 'Toda a Terra-média, até partir para o Oeste',
  },
  frodo: {
    name: 'Frodo Bolseiro',
    original: 'Frodo Baggins',
    epithet: 'o Portador do Anel',
    role: 'O hobbit que leva o Um Anel até Mordor.',
    summary:
      'Sobrinho e herdeiro de Bilbo, recebe o Anel e aceita, no Conselho de Elrond, a tarefa de destruí-lo no fogo onde foi forjado. Atravessa a Terra-média com Sam e Gollum, cada vez mais esmagado pelo peso do Anel. Na beira da Montanha da Perdição não consegue largá-lo, e só a queda de Gollum termina a missão.',
    people: 'Hobbit',
    home: 'Bolsão, no Condado',
  },
  sauron: {
    name: 'Sauron',
    epithet: 'o Senhor do Escuro',
    role: 'O Senhor dos Anéis, que forjou o Um Anel.',
    summary:
      'Um Maia que serviu a Morgoth e, depois da queda do mestre, quis dominar a Terra-média sozinho. Forjou o Um Anel na Montanha da Perdição e pôs nele boa parte do próprio poder; quando Isildur o tomou, Sauron perdeu a forma, mas não morreu. Na Terceira Era volta a Mordor, ergue de novo Barad-dûr e, de lá, como um Olho sem pálpebra que tudo vigia, procura o Anel para recuperar o que perdeu.',
    people: 'Maia, um dos Ainur',
    home: 'Barad-dûr, em Mordor',
  },
  sam: {
    name: 'Samwise Gamgi',
    original: 'Samwise Gamgee',
    epithet: 'o Bravo',
    role: 'O jardineiro que nunca abandona Frodo.',
    summary:
      'Jardineiro de Bolsão, segue Frodo desde o Condado e chega a carregá-lo nas costas na subida final da Montanha da Perdição. Enfrenta Laracna sozinho e é, por pouco tempo, o portador do Anel, que devolve sem hesitar. De volta para casa, replanta o Condado e é eleito prefeito sete vezes.',
    people: 'Hobbit',
    home: 'O Condado',
  },
  bilbo: {
    name: 'Bilbo Bolseiro',
    original: 'Bilbo Baggins',
    epithet: 'de Bolsão',
    role: 'O hobbit que achou o Um Anel.',
    summary:
      'Um hobbit pacato que Gandalf empurra para a aventura de Thorin e dos Anões rumo a Erebor. Perdido no escuro das montanhas, acha um anel no chão e escapa de Gollum, depois de um jogo de charadas, com ele no bolso. Sessenta anos depois entrega o Anel a Frodo, não sem dor, e vai viver os últimos anos em Valfenda.',
    people: 'Hobbit',
    home: 'Bolsão, no Condado; depois Valfenda',
  },
  aragorn: {
    name: 'Aragorn',
    original: 'Aragorn, Strider',
    epithet: 'Passolargo',
    role: 'O herdeiro de Isildur que se torna rei.',
    summary:
      'Último descendente dos antigos reis, vive escondido como Guardião nas terras ermas do Norte, onde os hobbits o conhecem como Passolargo, em Bri. Guia a Sociedade depois da queda de Gandalf, convoca os Mortos e chega a Minas Tirith a tempo da batalha. Coroado Rei Elessar, reúne Gondor e Arnor e se casa com Arwen.',
    people: 'Homem, dos Dúnedain',
    home: 'As terras ermas do Norte; depois Minas Tirith',
  },
  arwen: {
    name: 'Arwen Undómiel',
    epithet: 'a Estrela Vespertina',
    role: 'A filha de Elrond que escolhe a vida mortal.',
    summary:
      'Filha de Elrond, tem a beleza de Lúthien, sua antepassada, e como ela escolhe o amor de um mortal. Ao se casar com Aragorn, renuncia à vida sem fim dos Elfos e fica na Terra-média quando seu povo parte. É a ponte viva entre a história de Beren e Lúthien e o fim da Terceira Era.',
    people: 'Meio-elfa',
    home: 'Valfenda e Lothlórien',
  },
  legolas: {
    name: 'Legolas',
    epithet: 'Folha Verde',
    role: 'O arqueiro élfico da Sociedade.',
    summary:
      'Filho de Thranduil, rei dos Elfos da Floresta das Trevas, representa seu povo na Sociedade do Anel. Enxerga a léguas de distância e anda tão leve que mal deixa marca na neve. Começa desconfiado dos Anões e termina como o maior amigo de Gimli, com quem navega para o Oeste.',
    people: 'Elfo, dos Sindar',
    home: 'Floresta das Trevas',
  },
  gimli: {
    name: 'Gimli',
    epithet: 'filho de Glóin',
    role: 'O anão da Sociedade do Anel.',
    summary:
      'Filho de Glóin, um dos companheiros de Thorin, representa os Anões na Sociedade. Em Lothlórien, a cortesia de Galadriel o conquista: ele lhe pede um único fio de cabelo e ganha três. Sua amizade com Legolas cura uma desconfiança antiga entre os dois povos, e a tradição conta que ele foi o único Anão a navegar para o Oeste.',
    people: 'Anão, do Povo de Durin',
    home: 'Erebor, a Montanha Solitária',
  },
  boromir: {
    name: 'Boromir',
    epithet: 'filho de Denethor',
    role: 'O guerreiro de Gondor que cede ao Anel.',
    summary:
      'Filho mais velho do regente de Gondor, vai a Valfenda atrás do sentido de um sonho e acaba entrando na Sociedade. Convencido de que o Anel salvaria sua cidade, tenta tomá-lo de Frodo à força, e a Sociedade se desfaz. Arrependido, morre defendendo Merry e Pippin dos Orcs.',
    people: 'Homem de Gondor',
    home: 'Minas Tirith, em Gondor',
  },
  faramir: {
    name: 'Faramir',
    epithet: 'Capitão de Ithilien',
    role: 'O capitão que recusa o Anel.',
    summary:
      'Irmão mais novo de Boromir, comanda os patrulheiros de Ithilien e encontra Frodo e Sam a caminho de Mordor. Ao descobrir o que eles carregam, deixa o Anel seguir e os ajuda, prova de uma sabedoria que o pai nunca reconheceu. Depois da guerra torna-se Príncipe de Ithilien e se casa com Éowyn.',
    people: 'Homem de Gondor',
    home: 'Minas Tirith e as florestas de Ithilien',
  },
  galadriel: {
    name: 'Galadriel',
    epithet: 'a Senhora de Lórien',
    role: 'A Senhora de Lothlórien, que recusa o Anel.',
    summary:
      'Uma das últimas dos Noldor que viram a luz das Duas Árvores, ficou na Terra-média depois do exílio de seu povo. Guarda Lothlórien com Nenya, um dos Três Anéis dos Elfos. Quando Frodo lhe oferece o Um Anel, ela imagina a rainha terrível que seria, recusa e aceita partir para o Oeste.',
    people: 'Elfa, dos Noldor',
    home: 'Lothlórien',
  },
  elrond: {
    name: 'Elrond',
    epithet: 'o Meio-elfo',
    role: 'O senhor de Valfenda, que convoca o Conselho.',
    summary:
      'Filho de Eärendil, escolheu ser contado entre os Elfos, enquanto o irmão, Elros, escolheu ser homem. Lutou na Última Aliança e viu Isildur se recusar a destruir o Anel. Sua casa em Valfenda é refúgio para todos, e é lá que ele reúne o Conselho que forma a Sociedade.',
    people: 'Meio-elfo',
    home: 'Valfenda',
  },
  eowyn: {
    name: 'Éowyn',
    epithet: 'a Senhora de Rohan',
    role: 'A Senhora de Rohan, que derruba o Rei-bruxo.',
    summary:
      'Sobrinha de Théoden, cansada de ficar para trás enquanto os homens vão à guerra, cavalga disfarçada de soldado. Nos Campos do Pelennor, quando o Rei-bruxo ameaça o rei caído, ela o enfrenta e, com a ajuda de Merry, o derruba, cumprindo a profecia de que nenhum homem o mataria. Depois se cura nas Casas de Cura e se casa com Faramir.',
    people: 'Mulher de Rohan, dos Rohirrim',
    home: 'Edoras, em Rohan',
  },
  theoden: {
    name: 'Théoden',
    epithet: 'Rei de Rohan',
    role: 'O rei de Rohan que volta a cavalgar.',
    summary:
      'Envelhecido antes do tempo pelos conselhos venenosos de Língua-de-Cobra, servo de Saruman, é libertado por Gandalf e retoma a espada. Defende o Abismo de Helm e leva os Rohirrim à carga nos Campos do Pelennor. Morre nesse campo, sob o próprio cavalo, como um rei.',
    people: 'Homem de Rohan, dos Rohirrim',
    home: 'Edoras, em Rohan',
  },
  saruman: {
    name: 'Saruman',
    epithet: 'o Branco',
    role: 'O chefe dos magos, que trai a todos.',
    summary:
      'O mais sábio dos Istari e chefe do Conselho Branco, estudou tanto as artes de Sauron que passou a querer o Anel para si. De Orthanc, ergue um exército de Orcs e trai os povos livres. Vencido pelos Ents, ainda se vinga no Condado, e morre ali, pelas mãos do próprio servo.',
    people: 'Maia, um dos Istari (os Magos)',
    home: 'Orthanc, em Isengard',
  },
  gollum: {
    name: 'Gollum',
    epithet: 'Sméagol',
    role: 'O antigo portador do Anel, consumido por ele.',
    summary:
      'Sméagol era de um povo aparentado aos hobbits, até matar o amigo Déagol para ficar com o Anel. Viveu séculos nas cavernas sob as montanhas, falando sozinho e chamando o Anel de "meu precioso". Guia Frodo e Sam até Mordor e, na Montanha da Perdição, arranca o Anel e cai com ele no fogo.',
    people: 'Hobbit, de um povo ribeirinho',
    home: 'As cavernas sob as Montanhas Sombrias',
  },
  treebeard: {
    name: 'Barbárvore',
    original: 'Treebeard',
    epithet: 'Fangorn',
    role: 'O mais velho dos Ents.',
    summary:
      'Pastor de árvores da floresta de Fangorn, é um dos seres vivos mais antigos da Terra-média. Fala devagar, pensa devagar e detesta pressa, até que Merry e Pippin lhe contam o que Saruman fez com as florestas. Então reúne os Ents, que marcham sobre Isengard e a derrubam.',
    people: 'Ent',
    home: 'A floresta de Fangorn',
  },
  thorin: {
    name: 'Thorin',
    original: 'Thorin Oakenshield',
    epithet: 'Escudo-de-Carvalho',
    role: 'O rei anão que quer reconquistar Erebor.',
    summary:
      'Herdeiro do reino dos Anões sob a Montanha Solitária, perdido para o dragão Smaug, lidera doze companheiros e Bilbo numa expedição para retomá-lo. Recuperado o tesouro, a cobiça o cega e quase provoca uma guerra contra Homens e Elfos. Ferido na Batalha dos Cinco Exércitos, morre reconciliado com Bilbo.',
    people: 'Anão, do Povo de Durin',
    home: 'O exílio nas Montanhas Azuis; Erebor, por direito',
  },
  smaug: {
    name: 'Smaug',
    epithet: 'o Dourado',
    role: 'O dragão que tomou Erebor.',
    summary:
      'O maior dragão de seu tempo, desce sobre o reino dos Anões e dorme quase dois séculos sobre o tesouro de Erebor. Bilbo descobre no peito dele um ponto sem proteção. Furioso, Smaug ataca a Cidade do Lago e é morto por Bard com uma única flecha negra.',
    people: 'Dragão',
    home: 'Erebor, sobre o tesouro dos Anões',
  },
  'witch-king': {
    name: 'O Rei-bruxo',
    original: 'the Witch-king of Angmar',
    epithet: 'Senhor dos Nazgûl',
    role: 'O capitão dos Espectros do Anel.',
    summary:
      'O primeiro dos nove Espectros do Anel, homens que aceitaram anéis de Sauron e viraram suas sombras. Como rei de Angmar destruiu o reino do Norte; na Guerra do Anel fere Frodo no Topo do Vento e comanda o ataque a Minas Tirith. Uma profecia dizia que nenhum homem o mataria: quem o derruba é Éowyn, com a ajuda de um hobbit.',
    people: 'Espectro do Anel (Nazgûl)',
    home: 'Minas Morgul; antes, Angmar',
  },
  annatar: {
    name: 'Annatar',
    epithet: 'o Senhor dos Presentes',
    role: 'Sauron disfarçado, que ensina os Elfos a forjar anéis.',
    summary:
      'Na Segunda Era, Sauron se apresenta aos Elfos ferreiros de Eregion numa forma bela, com o nome de Annatar. Ensina-lhes a forjar os Anéis de Poder e, em segredo, forja o Um Anel na Montanha da Perdição para dominar todos os outros. Os Elfos percebem a traição a tempo e escondem os Três, que ele nunca tocou.',
    people: 'Maia (Sauron)',
    home: 'Eregion, entre os Elfos ferreiros; depois Mordor',
  },
  isildur: {
    name: 'Isildur',
    epithet: 'filho de Elendil',
    role: 'O rei que cortou o Anel e não o destruiu.',
    summary:
      'Filho de Elendil, escapa da queda de Númenor e ajuda a fundar Gondor. No fim da Última Aliança, corta o Anel da mão de Sauron com o que restou de Narsil, a espada do pai. Recusa-se a destruí-lo e o guarda como prêmio; pouco depois o Anel o trai, e ele morre no rio Anduin.',
    people: 'Homem, dos Dúnedain de Númenor',
    home: 'Númenor; depois Minas Ithil, em Gondor',
  },
  luthien: {
    name: 'Lúthien',
    epithet: 'Tinúviel',
    role: 'A mais bela dos Filhos de Ilúvatar.',
    summary:
      'Filha do rei elfo Thingol e de Melian, uma Maia, apaixona-se pelo mortal Beren. Com ele entra no salão de Morgoth, faz o próprio Inimigo adormecer com seu canto, e juntos arrancam uma Silmaril da coroa de ferro. Quando Beren morre, ela escolhe a morte dos homens para ficar com ele.',
    people: 'Elfa, filha de uma Maia',
    home: 'Doriath',
  },
  beren: {
    name: 'Beren',
    epithet: 'Erchamion, o Maneta',
    role: 'O mortal que arrancou uma Silmaril.',
    summary:
      'Último sobrevivente do bando do pai, foge para Doriath e ali vê Lúthien dançando na floresta. Para merecê-la, Thingol lhe pede uma Silmaril, certo de que o manda para a morte. Beren consegue, perde a mão na boca do lobo Carcharoth e volta da morte com Lúthien.',
    people: 'Homem, da Casa de Bëor',
    home: 'Dorthonion; depois Ossiriand',
  },
  turin: {
    name: 'Túrin',
    epithet: 'Turambar',
    role: 'O herói trágico da Primeira Era.',
    summary:
      'Filho de Húrin, carrega a maldição que Morgoth lançou sobre sua família. Vive fugindo do próprio destino, mata por engano o melhor amigo e, sem saber, casa-se com a irmã. Mata o dragão Glaurung, mas, ao descobrir a verdade, tira a própria vida com sua espada negra.',
    people: 'Homem, da Casa de Hador',
    home: 'Dor-lómin, Doriath e Nargothrond',
  },
  earendil: {
    name: 'Eärendil',
    epithet: 'o Navegante',
    role: 'O navegante que leva a luz ao céu.',
    summary:
      'Filho de um homem, Tuor, e de uma elfa, Idril, sobrevive à queda de Gondolin e se torna o maior marinheiro de seu tempo. Com Elwing e a Silmaril, alcança Valinor e pede aos Valar ajuda contra Morgoth. Desde então navega pelo céu com a joia na testa, e da Terra-média é visto como uma estrela.',
    people: 'Meio-elfo',
    home: 'O mar e o céu, no navio Vingilot',
  },
  feanor: {
    name: 'Fëanor',
    epithet: 'Espírito de Fogo',
    role: 'O maior artesão dos Elfos, criador das Silmarils.',
    summary:
      'Príncipe dos Noldor em Valinor, de gênio tão ardente que seu nome quer dizer "espírito de fogo". Prende a luz das Duas Árvores em três joias, as Silmarils. Quando Morgoth as rouba, jura com os filhos persegui-lo até o fim do mundo e leva seu povo a uma guerra perdida na Terra-média.',
    people: 'Elfo, dos Noldor',
    home: 'Tirion, em Valinor; depois Beleriand',
  },
  morgoth: {
    name: 'Morgoth',
    epithet: 'Melkor',
    role: 'O primeiro Senhor do Escuro.',
    summary:
      'Melkor era o mais poderoso dos Valar, até querer o mundo só para si. Destrói as Duas Árvores, rouba as Silmarils e, de sua fortaleza de Angband, no norte, guerreia contra Elfos e Homens durante toda a Primeira Era. Vencido pelos Valar, é lançado para fora do mundo; Sauron era apenas seu servo.',
    people: 'Vala caído, um dos Ainur',
    home: 'Angband, no norte',
  },
};
