import type { PeoplesText } from './types';

/* Os Povos Livres em português, com os nomes das traduções brasileiras. */
export const peoplesPtBR: PeoplesText = {
  peoples: {
    elves: {
      name: 'Elfos',
      original: 'Elves · Quendi',
      kicker: 'Os Primogênitos',
      hands: 'Mãos que tecem um fio de luz.',
      intro:
        'Os primeiros Filhos de Ilúvatar despertaram sob as estrelas, antes do Sol. Não envelhecem nem adoecem: vivem enquanto o mundo durar e, se morrem em batalha ou de tristeza, vão para os Salões de Mandos. Amam o mar, as estrelas e as coisas bem-feitas, e passam a história inteira indo embora para o Oeste.',
      facts: {
        maker: 'Eru Ilúvatar',
        woke: 'A.A. 1050, junto ao lago de Cuiviénen',
        tongue: 'Quenya e sindarin; escrevem em tengwar',
        home: 'Valfenda, Lórien, a Floresta das Trevas, os Portos Cinzentos',
        life: 'Imortais, ligados ao mundo',
      },
      groups: [
        {
          name: 'Noldor',
          text: 'O povo de Fëanor e de Galadriel, os artífices mais sábios. Voltaram de Valinor no exílio, atrás das Silmarils.',
        },
        {
          name: 'Sindar, os Elfos-cinzentos',
          text: 'Os que ficaram em Beleriand com o rei Thingol. Celeborn, Thranduil e Legolas são Sindar.',
        },
        {
          name: 'Elfos Silvestres',
          text: 'Elfos da floresta, mais simples e desconfiados. Vivem em Lórien e na Floresta das Trevas, governados por senhores Sindar.',
        },
        {
          name: 'Meio-elfos',
          text: 'Filhos de Elfos e Homens, que escolhem o destino de um ou de outro. Elrond escolheu os Elfos; seu irmão Elros, os Homens.',
        },
      ],
    },
    men: {
      name: 'Homens',
      original: 'Men · Atani',
      kicker: 'Os Seguidores',
      hands: 'Mãos que seguram as rédeas e a espada.',
      intro:
        'Os segundos Filhos de Ilúvatar despertaram no Leste, no primeiro nascer do Sol. Vivem pouco e têm um destino que nem os Valar conhecem: ao morrer, deixam o mundo. Os Elfos chamam isso de Dom dos Homens; os Homens, às vezes, de maldição. São eles que herdam a Terra-média quando os Elfos partem.',
      facts: {
        maker: 'Eru Ilúvatar',
        woke: 'Ano do Sol 1, em Hildórien, no Leste',
        tongue: 'A Língua Comum (westron), o adûnaico de Númenor, a língua de Rohan',
        home: 'Gondor, Rohan, Valle, Bri e as terras do Norte',
        life: 'Cerca de 75 anos; os Dúnedain, bem mais',
      },
      groups: [
        { name: 'Edain', text: 'As Três Casas que lutaram ao lado dos Elfos na Primeira Era. Delas vêm Beren, Húrin e Túrin.' },
        {
          name: 'Númenóreanos',
          text: 'Os Edain que ganharam a ilha de Númenor. Viviam três vezes mais que os outros Homens, até o orgulho afundá-los.',
        },
        { name: 'Dúnedain', text: 'O que restou de Númenor na Terra-média: os reis de Gondor e os Guardiões do Norte, como Aragorn.' },
        { name: 'Rohirrim', text: 'Os Cavaleiros de Rohan, vindos do Norte. Amam os cavalos e cantam os seus mortos.' },
        {
          name: 'Os que serviram à Sombra',
          text: 'Os Haradrim do Sul, os Lestenses, os Corsários de Umbar: nem todos os Homens escolheram o lado livre.',
        },
      ],
    },
    dwarves: {
      name: 'Anões',
      original: 'Dwarves · Khazâd',
      kicker: 'Os filhos de Aulë',
      hands: 'Mãos que martelam o metal em brasa.',
      intro:
        'Aulë, o ferreiro dos Valar, sem paciência para esperar os Filhos de Ilúvatar, fez em segredo os Sete Pais dos Anões. Eru o perdoou e adotou os Anões, mas os pôs para dormir até depois do despertar dos Elfos. Feitos para resistir à Sombra, são teimosos, leais e apaixonados por pedra, metal e ouro.',
      facts: {
        maker: 'Aulë; adotados por Eru',
        woke: 'Depois dos Elfos, cada Pai num lugar das montanhas',
        tongue: 'O khuzdul, uma língua secreta; escrevem em runas',
        home: 'Moria, Erebor, as Montanhas Azuis, as Colinas de Ferro',
        life: 'Cerca de 250 anos',
      },
      groups: [
        {
          name: 'O Povo de Durin',
          text: 'A casa mais velha. Durin, o Imortal, despertou sob o Monte Gundabad e fundou Khazad-dûm, que os outros chamam de Moria. Thorin e Gimli são da sua linhagem.',
        },
        {
          name: 'As outras seis casas',
          text: 'Seus Pais despertaram aos pares, nas Montanhas Azuis e no Leste distante. Quase nada se sabe delas.',
        },
        { name: 'Os Anões-miúdos', text: 'Exilados de Beleriand na Primeira Era, esquecidos e amargos. O último deles foi Mîm.' },
      ],
    },
    hobbits: {
      name: 'Hobbits',
      original: 'Hobbits · Periannath',
      kicker: 'Os Pequenos',
      hands: 'Mãos que plantam uma muda no jardim.',
      intro:
        'Um ramo pequeno e discreto dos Homens, que ninguém sabe ao certo como surgiu. Vieram dos vales do Anduin, atravessaram as montanhas e se assentaram no Condado. Gostam de comer bem, de jardins e de que nada aconteça. Ainda assim, foram dois deles que salvaram o mundo.',
      facts: {
        maker: 'Eru: são aparentados aos Homens',
        woke: 'Aparecem nas crônicas por volta de T.E. 1050',
        tongue: 'A Língua Comum (westron), com palavras próprias',
        home: 'O Condado, e alguns em Bri',
        life: 'Cerca de 100 anos; o Velho Tûk chegou a 130',
      },
      groups: [
        {
          name: 'Pés-Peludos',
          text: 'Os mais numerosos: pequenos, morenos, de tocas nas colinas. Desconfiam de barcos e nunca usam sapatos.',
        },
        {
          name: 'Grados',
          text: 'Mais robustos, de mãos e pés grandes; gostam de rios e de barcos. Sméagol era de um povo aparentado a eles.',
        },
        { name: 'Cascalvas', text: 'Mais altos e claros, os mais aventureiros. Os Tûks e os Brandebuques têm um pouco do seu sangue.' },
      ],
    },
    ents: {
      name: 'Ents',
      original: 'Ents · Onodrim',
      kicker: 'Os Pastores das Árvores',
      hands: 'Uma mão de casca que embala uma árvore pequena.',
      intro:
        'Yavanna, que fez as plantas, temia pelas árvores diante dos machados dos Filhos de Ilúvatar. Eru atendeu ao seu pedido: espíritos viriam morar entre elas e as guardariam. Os Ents são lentos, antiquíssimos e difíceis de irritar. Quando se irritam, derrubam fortalezas.',
      facts: {
        maker: 'Pedidos por Yavanna; Eru lhes deu os espíritos',
        woke: 'Com os Elfos, que os ensinaram a falar',
        tongue: 'O entês, uma língua lenta e longa',
        home: 'A Floresta de Fangorn',
        life: 'Desde os Dias Antigos; Barbárvore é dos seres vivos mais velhos',
      },
      groups: [
        {
          name: 'As Entesposas',
          text: 'Preferiam pomares e campos às florestas. Foram para o Leste e se perderam; os Ents nunca deixaram de procurá-las.',
        },
        {
          name: 'Os Huorns',
          text: 'Árvores meio despertas, sombrias e perigosas, que os Ents pastoreiam. Foram elas que cercaram os Orcs no Abismo de Helm.',
        },
      ],
    },
    eagles: {
      name: 'Águias',
      original: 'Eagles · Thoronath',
      kicker: 'Os mensageiros de Manwë',
      hands: 'Garras que agarram a pedra da montanha.',
      intro:
        'As grandes Águias vigiam o mundo do alto para Manwë, o Rei dos Ventos. Falam, são orgulhosas e quase ninguém lhes dá ordens. Aparecem pouco, sempre no último momento, e quase sempre para salvar alguém.',
      facts: {
        maker: 'Enviadas por Manwë',
        woke: 'Desde os Dias Antigos',
        tongue: 'Falam a língua dos Elfos e dos Homens',
        home: 'Os picos das Montanhas Nevoentas',
        life: 'Ninguém sabe',
      },
      groups: [
        {
          name: 'Thorondor',
          text: 'O maior de todos, na Primeira Era. Resgatou Maedhros, salvou o corpo de Fingolfin e marcou o rosto de Morgoth com as garras.',
        },
        { name: 'Gwaihir', text: 'O Senhor dos Ventos. Tirou Gandalf do alto de Orthanc e, depois, do pico onde ele venceu o Balrog.' },
        { name: 'Gwaihir e Landroval', text: 'Os irmãos que buscaram Frodo e Sam nas encostas da Montanha da Perdição.' },
      ],
    },
  },

  makers: {
    eru: {
      name: 'Eru Ilúvatar',
      role: 'O Único',
      line: 'Os Filhos de Ilúvatar: os Elfos, que vieram primeiro, e os Homens, que vieram depois. Os Hobbits são um ramo dos Homens.',
    },
    aule: { name: 'Aulë', role: 'O Ferreiro, um dos Valar', line: 'Fez os Anões em segredo, por impaciência. Eru os adotou.' },
    yavanna: { name: 'Yavanna', role: 'A que dá frutos, uma das Valar', line: 'Pediu guardiões para as árvores, e vieram os Ents.' },
    manwe: {
      name: 'Manwë',
      role: 'O Rei dos Ventos, o maior dos Valar',
      line: 'Mandou as Águias para vigiar o mundo e socorrer quem luta contra a Sombra.',
    },
  },

  ainur: {
    title: 'Antes dos povos: os Ainur',
    text: 'Os Ainur não são um povo. São espíritos que existiam antes do mundo e cantaram a Música de onde ele veio. Os mais poderosos dos que desceram ao mundo são os Valar; os menores, os Maiar. Gandalf, Saruman, Sauron e os Balrogs são todos Maiar, e por isso aparecem aqui só de passagem.',
  },

  road: {
    stages: {
      cuivienen: 'Cuiviénen, onde despertaram',
      wilderland: 'As terras ermas',
      mountains: 'As Montanhas Nevoentas',
      beleriand: 'Beleriand',
      coast: 'O litoral',
      aman: 'Aman, a luz das Árvores',
    },
    kindreds: {
      avari: { name: 'Avari', text: 'Os Relutantes: recusaram o chamado e nunca saíram do Leste.' },
      nandor: { name: 'Nandor', text: 'Desistiram diante das Montanhas Nevoentas e desceram o Anduin. Deles vêm os Elfos Silvestres.' },
      sindar: { name: 'Sindar', text: 'Ficaram em Beleriand à espera de Elwë, o rei perdido, que virou Thingol.' },
      falathrim: { name: 'Falathrim', text: 'Ficaram no litoral com Círdan, o construtor de navios.' },
      teleri: { name: 'Teleri', text: 'Os últimos a cruzar o mar. Em Valinor, viraram o povo dos navios de Alqualondë.' },
      noldor: { name: 'Noldor', text: 'Chegaram a Aman e viram as Árvores, mas voltaram à Terra-média no exílio, atrás de Morgoth.' },
      vanyar: { name: 'Vanyar', text: 'Os primeiros a partir. Só voltaram à Terra-média uma vez, para a Guerra da Ira.' },
    },
  },

  lifespans: {
    men: { name: 'Homens', label: '70 a 80 anos' },
    hobbits: { name: 'Hobbits', label: 'Cerca de 100 anos' },
    dunedain: { name: 'Dúnedain', label: 'Cerca de 200; Aragorn viveu 210' },
    dwarves: { name: 'Anões', label: 'Cerca de 250 anos' },
    numenoreans: { name: 'Númenóreanos', label: 'Até 400 nos melhores tempos; Elros viveu 500' },
    ents: { name: 'Ents', label: 'Desde os Dias Antigos' },
    elves: { name: 'Elfos', label: 'Enquanto o mundo durar' },
  },

  bombadil: {
    title: 'E Tom Bombadil?',
    text: 'Ele não pertence a nenhum povo, e Tolkien quis assim. Vive na Floresta Velha com Fruta d’Ouro, a Filha do Rio, chama a si mesmo de o Mais Velho e é o único sobre quem o Anel não tem poder. Perguntado sobre quem ele era, Tolkien respondeu que até numa época mítica precisa haver enigmas.',
  },
};
