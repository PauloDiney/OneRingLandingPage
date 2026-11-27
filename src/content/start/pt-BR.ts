import type { StartText } from './types';

/*
 * A história inteira, em doze capítulos, para quem nunca leu Tolkien.
 * Texto próprio, resumido a partir de O Silmarillion, O Hobbit, O Senhor dos
 * Anéis e seus Apêndices (veja reports/ e planejamento/). Nomes na forma
 * tradicional brasileira (Anões, Orcs, Floresta das Trevas).
 */
export const startPtBR: StartText = {
  chapters: {
    music: {
      title: 'A Música que criou o mundo',
      lead: 'Antes de tudo havia Eru, e o mundo nasceu de uma canção.',
      body: [
        'No princípio existe Eru, o Único, a quem os Elfos chamam Ilúvatar. Do seu pensamento nascem os Ainur, espíritos imensos, e a eles Eru propõe um tema para que o desenvolvam juntos, numa grande música.',
        'Melkor, o mais poderoso dos Ainur, quer criar sozinho e mistura à Música temas próprios, cheios de orgulho. A harmonia se rompe. Eru responde com novos temas e mostra que nem a discórdia escapa ao seu desígnio: tudo o que Melkor faz contra ela acabará servindo a algo maior.',
        'Então Eru mostra aos Ainur uma Visão do que tinham cantado e, com uma palavra, Eä, faz o mundo existir de verdade. Muitos Ainur descem a ele por amor. Os maiores passam a ser chamados Valar, os Poderes do mundo; os menores, Maiar. Melkor desce também, e desde o primeiro dia quer o mundo só para si.',
      ],
      people: ['Eru Ilúvatar', 'Os Ainur', 'Melkor'],
      places: ['Eä', 'Arda'],
    },
    trees: {
      title: 'A luz das Árvores e o despertar dos Elfos',
      lead: 'Os Valar iluminam o mundo, Melkor o escurece, e os Elfos despertam sob as estrelas.',
      body: [
        'Os Valar dão forma à Terra e a iluminam com duas grandes Lâmpadas. Melkor as derruba, e o mundo se parte no escuro. Os Valar se retiram para Aman, no extremo Oeste, e ali, em Valinor, Yavanna faz crescer as Duas Árvores: Telperion, de luz prateada, e Laurelin, de luz dourada.',
        'A Terra-média fica na sombra. Para os que ainda vão chegar, Varda acende as estrelas, e é sob elas que os Elfos, os Primogênitos de Ilúvatar, despertam às margens do lago Cuiviénen. Para protegê-los, os Valar fazem guerra a Melkor, o derrotam e o acorrentam por três longas eras.',
        'Os Valar convidam os Elfos a viver com eles na luz das Árvores. Muitos aceitam e fazem a Grande Jornada para o Oeste: os Vanyar, os Noldor e os Teleri. Outros ficam pelo caminho, como os Elfos de Doriath, governados pelo rei Thingol e por Melian, uma Maia. Outros ainda recusam o convite. Dessa separação nascem os vários povos élficos.',
      ],
      people: ['Os Valar', 'Yavanna', 'Varda', 'Os Elfos', 'Thingol', 'Melian'],
      places: ['Valinor', 'Cuiviénen', 'Doriath'],
    },
    silmarils: {
      title: 'Fëanor e as Silmarils',
      lead: 'O maior dos artesãos élficos guarda a luz das Árvores em três joias, e o mundo inteiro vai disputá-las.',
      body: [
        'Em Valinor vive Fëanor, filho do rei Finwë e o mais talentoso dos Noldor. Ele captura a luz misturada das Duas Árvores em três joias perfeitas, as Silmarils, e as ama acima de tudo.',
        'Depois de cumprir sua pena, Melkor finge arrependimento e é solto. Em segredo, espalha mentiras entre os Noldor e põe Fëanor contra os próprios irmãos. Então se alia a Ungoliant, uma aranha monstruosa que devora a luz, e os dois envenenam as Árvores. Valinor mergulha na escuridão.',
        'Na mesma noite, Melkor mata o rei Finwë e rouba as Silmarils. Foge para a Terra-média e se instala em Angband, sua fortaleza no Norte. Fëanor o amaldiçoa e lhe dá o nome pelo qual será lembrado: Morgoth, o Inimigo Sombrio do Mundo. A luz das Árvores agora só existe nas joias.',
      ],
      people: ['Fëanor', 'Finwë', 'Melkor (Morgoth)', 'Ungoliant'],
      places: ['Valinor', 'Angband'],
    },
    exile: {
      title: 'O Juramento e o exílio dos Noldor',
      lead: 'Fëanor jura recuperar as joias a qualquer preço, e esse juramento arrasta os Elfos para a guerra.',
      body: [
        'Fëanor e seus sete filhos fazem um juramento terrível: perseguir quem quer que guarde uma Silmaril. Ele convence a maior parte dos Noldor a deixar Valinor. No porto de Alqualondë, para tomar os navios dos Elfos marinheiros, os Noldor matam os próprios parentes. Os Valar lançam sobre eles a Sentença de Mandos: o que começaram em sangue terminará em ruína.',
        'Fëanor queima os navios e abandona a hoste de seu meio-irmão Fingolfin, que precisa atravessar a pé o gelo mortal do Helcaraxë. Pouco depois de chegar à Terra-média, Fëanor morre em combate contra os Balrogs, demônios de fogo a serviço de Morgoth.',
        'Das Árvores mortas os Valar salvam um último fruto e uma última flor, que viram o Sol e a Lua. Com o primeiro nascer do Sol, os Homens despertam no Leste. Os Elfos cercam Angband por quase quatro séculos, até que Morgoth rompe o cerco com rios de fogo. Fingolfin desafia Morgoth para um duelo e cai diante dos portões.',
      ],
      people: ['Fëanor e seus filhos', 'Fingolfin', 'Os Noldor', 'Os Homens'],
      places: ['Alqualondë', 'Helcaraxë', 'Beleriand', 'Angband'],
    },
    beren: {
      title: 'Beren e Lúthien',
      lead: 'Um homem mortal e uma princesa élfica arrancam uma Silmaril da coroa de Morgoth.',
      body: [
        'Beren, um homem mortal que perdeu tudo na guerra, chega a Doriath e se apaixona por Lúthien, filha de Thingol e Melian, a mais bela de todos os Filhos de Ilúvatar. Para afastá-lo, Thingol exige um dote impossível: uma Silmaril da coroa de ferro de Morgoth.',
        'Beren parte, e Lúthien vai atrás dele. Juntos, com a ajuda do grande cão Huan, vencem Sauron, o principal servo de Morgoth. Depois entram disfarçados em Angband. Lúthien canta até Morgoth adormecer, e Beren corta uma joia da coroa. Na fuga, o lobo Carcharoth arranca com uma mordida a mão de Beren, e com ela a Silmaril.',
        'Beren morre na caçada ao lobo. Lúthien morre de tristeza e canta diante de Mandos, o senhor dos mortos, com tanta dor que ele se comove. Os dois voltam à vida, e Lúthien escolhe a mortalidade para ficar com Beren. É a primeira união de Elfos e Homens, e dela descendem, milhares de anos depois, Elrond, Arwen e Aragorn.',
      ],
      people: ['Beren', 'Lúthien', 'Thingol', 'Huan', 'Sauron', 'Morgoth'],
      places: ['Doriath', 'Angband'],
    },
    defeat: {
      title: 'A longa derrota',
      lead: 'Os reinos dos Elfos caem um a um, e as Silmarils só trazem desgraça a quem as toca.',
      body: [
        'Elfos, Homens e Anões se unem num grande ataque a Morgoth, mas são traídos e esmagados na Batalha das Lágrimas Inumeráveis. Húrin, um dos heróis humanos, é capturado, e Morgoth amaldiçoa toda a sua família.',
        'A maldição persegue Túrin, filho de Húrin. Corajoso e orgulhoso, ele leva desgraça aonde quer que vá: a cidade élfica de Nargothrond cai pelo dragão Glaurung. Túrin mata o dragão, mas descobre que se casou, sem saber, com a própria irmã, Nienor. Os dois tiram a própria vida.',
        'Doriath é arruinada pela cobiça da Silmaril de Lúthien. Por fim, Gondolin, a cidade escondida do rei Turgon, é traída por dentro e destruída. Dela escapam Tuor, Idril e o filho dos dois, Eärendil. Só restam os sobreviventes junto ao mar.',
      ],
      people: ['Húrin', 'Túrin', 'Nienor', 'Glaurung', 'Turgon', 'Tuor', 'Idril'],
      places: ['Nargothrond', 'Doriath', 'Gondolin'],
    },
    earendil: {
      title: 'Eärendil e a Guerra da Ira',
      lead: 'Um navegante leva a luz de volta ao Oeste, e os Valar finalmente vêm à guerra.',
      body: [
        'Eärendil, filho de um homem e de uma elfa, se casa com Elwing, que guarda a Silmaril de Beren e Lúthien. Com a luz da joia, ele atravessa mares que ninguém conseguia cruzar e chega a Valinor, onde pede aos Valar perdão e socorro para Elfos e Homens.',
        'Os Valar enviam a Hoste do Oeste. Na Guerra da Ira, Morgoth é derrotado de vez e lançado para fora do mundo, no Vazio. A guerra é tão violenta que a maior parte de Beleriand afunda no mar. Eärendil passa a navegar pelo céu com a Silmaril, que os povos da Terra-média veem como a Estrela da Tarde.',
        'As outras duas Silmarils também se perdem: uma no fogo da terra, outra no fundo do mar. Os filhos de Eärendil, Elrond e Elros, recebem uma escolha. Elrond fica entre os Elfos. Elros escolhe ser homem e se torna o primeiro rei de Númenor.',
      ],
      people: ['Eärendil', 'Elwing', 'Os Valar', 'Elrond', 'Elros'],
      places: ['Valinor', 'Beleriand', 'o céu'],
    },
    rings: {
      title: 'Os Anéis de Poder',
      lead: 'Sauron engana os Elfos, e todos os anéis passam a depender de um só.',
      body: [
        'Morgoth se foi, mas Sauron, seu servo mais poderoso, ficou na Terra-média. Na Segunda Era, ele aparece disfarçado de Annatar, o Senhor dos Presentes, e se oferece para ensinar os ferreiros élficos de Eregion, liderados por Celebrimbor, neto de Fëanor. Juntos, eles forjam os Anéis de Poder.',
        'Em segredo, Sauron forja o Um Anel no fogo da Montanha da Perdição, em Mordor, para controlar todos os outros. No instante em que ele o coloca no dedo, os Elfos percebem a armadilha e escondem os Três Anéis que Celebrimbor fizera sozinho, sem a mão de Sauron.',
        'Furioso, Sauron arrasa Eregion e mata Celebrimbor. Distribui os Sete Anéis aos senhores dos Anões e os Nove aos reis dos Homens, que aos poucos viram os Nazgûl, os Espectros do Anel. Elrond, sobrevivente da guerra, funda o refúgio de Valfenda.',
      ],
      people: ['Sauron (Annatar)', 'Celebrimbor', 'Elrond', 'Os Nazgûl'],
      places: ['Eregion', 'Mordor', 'Montanha da Perdição', 'Valfenda'],
    },
    numenor: {
      title: 'A Queda de Númenor e a Última Aliança',
      lead: 'O maior reino dos Homens afunda por querer a imortalidade, e o Anel é tirado de Sauron.',
      body: [
        'Os Homens que lutaram ao lado dos Elfos recebem dos Valar a ilha de Númenor, no meio do mar. Ela se torna o reino humano mais poderoso que já existiu, com uma única proibição: não navegar até as Terras Imortais. Com os séculos, o medo da morte corrói os númenorianos.',
        'O rei Ar-Pharazôn humilha Sauron e o leva cativo para a ilha, mas Sauron o domina por dentro. Convence o rei a atacar Valinor para conquistar a vida eterna. Eru intervém: Númenor afunda no oceano, o mundo é feito redondo e as Terras Imortais são retiradas do mundo.',
        'Escapam Elendil, o Fiel, e seus filhos Isildur e Anárion, que fundam na Terra-média os reinos de Arnor e Gondor. Com o rei élfico Gil-galad, eles formam a Última Aliança e derrotam Sauron. Isildur corta o Anel da mão dele com a espada quebrada Narsil, mas se recusa a destruí-lo.',
      ],
      people: ['Ar-Pharazôn', 'Sauron', 'Elendil', 'Isildur', 'Gil-galad'],
      places: ['Númenor', 'Gondor', 'Arnor', 'Mordor'],
    },
    hobbit: {
      title: 'O Anel perdido e O Hobbit',
      lead: 'O Anel some por milênios, até cair no bolso de um hobbit.',
      body: [
        'Isildur é atacado por Orcs, e o Anel escorrega do seu dedo para o rio Anduin. Por quase três mil anos o mundo muda: o reino do Norte cai diante do Rei-bruxo de Angmar, Gondor fica sem reis, os Anões perdem Moria para um Balrog e o dragão Smaug toma a Montanha Solitária. Para enfrentar a sombra que volta, chegam do Oeste os Magos, entre eles Gandalf e Saruman.',
        'O Anel é achado por Sméagol, que mata o amigo para ficar com ele e se transforma aos poucos em Gollum, escondido nas raízes das montanhas. Séculos depois, o hobbit Bilbo Bolseiro, levado por Gandalf numa aventura com Thorin e doze anões, se perde nos túneis e encontra o anel.',
        'Bilbo ajuda os anões a retomar a Montanha Solitária. Smaug morre, abatido pelo arqueiro Bard, e Thorin cai na Batalha dos Cinco Exércitos. Bilbo volta para casa com o anelzinho mágico no bolso. Ninguém, nem mesmo Gandalf, sabe ainda o que ele é.',
      ],
      people: ['Isildur', 'Sméagol (Gollum)', 'Gandalf', 'Bilbo Bolseiro', 'Thorin', 'Smaug', 'Bard'],
      places: ['Anduin', 'Montanhas Sombrias', 'Montanha Solitária', 'O Condado'],
    },
    war: {
      title: 'A Guerra do Anel',
      lead: 'Para salvar o mundo, o Anel precisa ser destruído no único fogo que pode desfazê-lo.',
      body: [
        'Gandalf descobre que o anel de Bilbo é o Um Anel, e Sauron, de volta a Mordor, está à procura dele. O sobrinho de Bilbo, Frodo, foge do Condado com Sam, Merry e Pippin, perseguido pelos Cavaleiros Negros. Em Valfenda, nove companheiros formam a Sociedade do Anel para levá-lo à Montanha da Perdição.',
        'Gandalf cai em Moria enfrentando um Balrog, e a Sociedade se desfaz. Enquanto Aragorn, herdeiro de Isildur, luta ao lado de Rohan e Gondor contra os exércitos de Saruman e de Sauron, Frodo e Sam atravessam Mordor guiados por Gollum. Gandalf volta, mais poderoso, como o Branco.',
        'Na beira do fogo, Frodo não consegue abrir mão do Anel e o coloca no dedo. Gollum o ataca, arranca o Anel junto com o dedo de Frodo e cai com ele nas chamas. O Anel é destruído, e com ele o poder de Sauron.',
      ],
      people: ['Frodo', 'Sam', 'Gandalf', 'Aragorn', 'Gollum', 'Saruman', 'Sauron'],
      places: ['O Condado', 'Valfenda', 'Moria', 'Rohan', 'Gondor', 'Mordor'],
    },
    havens: {
      title: 'O Expurgo do Condado e os Portos Cinzentos',
      lead: 'Os Homens herdam o mundo, e os últimos Elfos partem para o Oeste.',
      body: [
        'Aragorn é coroado rei de Gondor e de Arnor e se casa com Arwen, filha de Elrond, que, como Lúthien, escolhe ser mortal. Os hobbits voltam para casa e encontram o Condado dominado pelos homens de Saruman. Desta vez, eles mesmos libertam sua terra.',
        'Frodo, ferido de um jeito que nunca cura, não consegue mais viver em paz no Condado. Dois anos depois, ele parte dos Portos Cinzentos rumo ao Oeste, junto com Bilbo, Gandalf, Elrond e Galadriel.',
        'Começa a Quarta Era, o tempo dos Homens. A magia vai sumindo do mundo, e os Elfos que restam vão partindo. Tolkien imaginava toda essa história como o passado esquecido do nosso próprio mundo.',
      ],
      people: ['Aragorn', 'Arwen', 'Frodo', 'Sam', 'Bilbo', 'Galadriel'],
      places: ['Gondor', 'O Condado', 'Portos Cinzentos'],
    },
  },
  threads: {
    light: {
      title: 'A luz',
      text: 'Das Lâmpadas às Duas Árvores, das Árvores às Silmarils, da Silmaril à Estrela de Eärendil. O frasco que Galadriel dá a Frodo guarda a luz dessa estrela: no escuro do covil de Laracna, ele brilha com a luz original do mundo.',
    },
    blood: {
      title: 'O sangue',
      text: 'Beren e Lúthien, Eärendil e Elwing, Elrond e Elros. Aragorn descende de Elros, Arwen descende de Elrond, e a união dos dois repete, na Terceira Era, a escolha que Lúthien fez na Primeira.',
    },
    blades: {
      title: 'As espadas',
      text: 'Narsil, a espada de Elendil, se quebra quando ele cai diante de Sauron, e é forjada de novo como Andúril para Aragorn. Glamdring e Orcrist foram feitas em Gondolin e reaparecem n’O Hobbit, milhares de anos depois.',
    },
    shadow: {
      title: 'A Sombra',
      text: 'Ungoliant é a mãe de Laracna. Morgoth cria os dragões e os Orcs e corrompe os Balrogs. Sauron começa como seu servo e herda seu papel. É o mesmo mal, mudando de forma ao longo das Eras.',
    },
  },
};
