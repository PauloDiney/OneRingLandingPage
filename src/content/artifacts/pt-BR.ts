import type { ArtifactsText } from './types';

/*
 * Texto próprio, resumido a partir de O Hobbit, O Senhor dos Anéis, O
 * Silmarillion e Contos Inacabados. O que os livros não dizem, a página não diz.
 */
export const artifactsPtBR: ArtifactsText = {
  kinds: { ring: 'Anel', weapon: 'Arma', armor: 'Armadura', light: 'Luz', stone: 'Pedra' },

  items: {
    'one-ring': {
      name: 'O Um Anel',
      kind: 'Aliança lisa',
      age: 'Segunda Era',
      material: 'Ouro',
      maker: 'Sauron',
      hands: 'Sauron, Isildur, Déagol, Gollum, Bilbo, Frodo, Sam',
      text: 'A menor peça do acervo é a que fez a maior sombra. Sem pedra, sem enfeite: uma aliança de ouro que só mostra as letras no fogo.',
      remains: 'Nada. É a única peça daqui que não existe mais.',
    },
    anduril: {
      name: 'Andúril',
      kind: 'Espada longa',
      age: 'Primeira Era, refeita na Terceira',
      material: 'Aço',
      maker: 'Telchar, ferreiro anão. Refeita pelos Elfos de Valfenda',
      hands: 'Elendil, Isildur e seus herdeiros, Aragorn',
      text: 'Nasceu Narsil e quebrou-se debaixo do seu rei. Os pedaços foram guardados por três mil anos, passando de pai para filho, até virarem espada outra vez, com outro nome.',
      remains: 'A espada do Rei Elessar.',
    },
    sting: {
      name: 'Ferroada',
      kind: 'Faca élfica',
      age: 'Primeira Era',
      material: 'Aço élfico',
      maker: 'Elfos de Gondolin',
      hands: 'Bilbo, Frodo, Sam',
      text: 'Para um Elfo, uma faca. Para um hobbit, uma espada. Brilha azul quando há Orcs por perto, e ganhou o nome no dia em que Bilbo a usou contra as aranhas.',
      remains: 'Ficou com Frodo.',
    },
    glamdring: {
      name: 'Glamdring',
      kind: 'Espada longa',
      age: 'Primeira Era',
      material: 'Aço élfico',
      maker: 'Elfos de Gondolin',
      hands: 'Turgon, Gandalf',
      text: 'Feita para o rei de uma cidade escondida. A cidade caiu, o rei morreu com ela, e milhares de anos depois a espada apareceu na toca de três trolls.',
      remains: 'Com Gandalf, até o fim da guerra.',
    },
    mithril: {
      name: 'A cota de mithril',
      kind: 'Cota de malha',
      age: 'Anterior a Smaug',
      material: 'Mithril, a prata de Moria',
      maker: 'Anões',
      hands: 'Thorin, Bilbo, Frodo',
      text: 'Leve como linho e mais dura que aço. Valia mais que o Condado inteiro, e Frodo já a usava escondida debaixo da roupa quando descobriu.',
      remains: 'Voltou para Frodo, pelas mãos de Gandalf.',
    },
    phial: {
      name: 'O Frasco de Galadriel',
      kind: 'Frasco de cristal',
      age: 'Terceira Era, 3019',
      material: 'Cristal e água',
      maker: 'Galadriel',
      hands: 'Frodo, Sam',
      text: 'Dentro dele há água da fonte de Galadriel, e na água, a luz da estrela de Eärendil. É a única peça do acervo que se usa para enxergar.',
      remains: 'Foi com Frodo para o Oeste.',
    },
    palantir: {
      name: 'A Pedra de Orthanc',
      kind: 'Palantír, pedra que vê',
      age: 'Antes da contagem dos anos',
      material: 'Cristal escuro',
      maker: 'Os Noldor, talvez Fëanor',
      hands: 'Elendil, os reis de Gondor, Saruman, Aragorn',
      text: 'Uma de sete. Quem olha dentro dela vê longe, e quem tem outra Pedra pode olhar de volta.',
      remains: 'Com o Rei, que a usa para ver o reino.',
    },
  },

  narsil: { name: 'Narsil', note: 'Segunda Era, 3441. Quebrada.' },

  study: {
    surface: { title: 'De perto, é só pedra.', text: 'Preta, lisa, fria de aparência. Daqui não dá para saber o que é.' },
    curve: {
      title: 'Depois, ela se curva.',
      text: 'Nenhuma emenda, nenhuma marca de ferramenta. Parece uma peça única de cristal ou de vidro.',
    },
    edge: { title: 'E não tem começo.', text: 'Uma esfera perfeita. Ninguém na Terceira Era saberia fazer outra.' },
    whole: { title: 'Palantír', text: 'Em quenya, “a que vê de longe”. Esta ficava trancada na torre de Orthanc, em Isengard.' },
    within: {
      title: 'Ela também olha.',
      text: 'No fundo da pedra, uma luz se move. As Pedras conversam entre si, e na Terceira Era uma delas estava com Sauron.',
    },
  },

  origin: {
    title: 'Veio pelo mar',
    text: [
      'As Pedras foram feitas em Aman, do outro lado do oceano, e dadas aos Homens de Númenor que ainda eram amigos dos Elfos.',
      'Quando Númenor afundou, Elendil fugiu da tempestade com nove navios. Sete Pedras vinham a bordo. Três ficaram no Norte, quatro em Gondor, e uma dessas foi posta na torre de Orthanc.',
    ],
    facts: [
      { label: 'Feita em', value: 'Aman, o Reino Abençoado' },
      { label: 'Por', value: 'Os Noldor, talvez o próprio Fëanor' },
      { label: 'Quando', value: 'Não se sabe. Gandalf diz que não dá para medir em anos' },
      { label: 'Chegou à Terra-média', value: 'Segunda Era, 3319' },
    ],
  },

  craft: {
    title: 'Ficha da peça',
    notes: [
      { label: 'Forma', text: 'Esfera perfeita. Em repouso, parece maciça.' },
      { label: 'Superfície', text: 'Preta e polida. O brilho de dentro só aparece quando alguém olha.' },
      {
        label: 'Tamanho',
        text: 'As menores tinham cerca de um pé de diâmetro, uns 30 centímetros. As maiores, um homem sozinho não levantava.',
      },
      { label: 'Resistência', text: 'Atirada do alto de Orthanc, partiu o corrimão de ferro e rachou o degrau. Saiu sem um arranhão.' },
      { label: 'Apoio', text: 'Uma mesa baixa e redonda de mármore preto, com um côncavo no centro.' },
      { label: 'Uso', text: 'As Pedras menores têm lado certo. Para ver o leste, é preciso ficar a oeste dela.' },
    ],
    drawing: {
      diameter: 'cerca de 30 cm',
      table: 'mesa de mármore',
      viewer: 'quem olha',
      seen: 'o que se vê',
      west: 'O',
      east: 'L',
      section: 'Corte',
      plan: 'Vista de cima',
    },
    sources: 'Fontes: As Duas Torres, livro III, capítulos 10 e 11. Contos Inacabados, “As Palantíri”.',
  },

  bearers: {
    elendil: { name: 'Elendil', when: 'S.E. 3319', text: 'Salvou sete Pedras da queda de Númenor e as dividiu com os filhos.' },
    gondor: {
      name: 'Gondor',
      when: 'Até T.E. 2759',
      text: 'Trancou a torre com a Pedra dentro. Com o tempo, quase todos esqueceram que ela estava lá.',
    },
    saruman: {
      name: 'Saruman',
      when: 'T.E. 2759 a 3019',
      text: 'Recebeu as chaves de Orthanc e achou a Pedra. Por volta do ano 3000 ousou olhar, e Sauron olhou de volta.',
    },
    grima: {
      name: 'Língua de Cobra',
      when: '5 de março de 3019',
      text: 'Jogou-a pela janela da torre, sem fazer ideia do que tinha nas mãos.',
    },
    pippin: { name: 'Pippin', when: 'Na mesma noite', text: 'Não resistiu e olhou escondido. Sauron o viu e tirou a conclusão errada.' },
    aragorn: {
      name: 'Aragorn',
      when: '6 de março de 3019',
      text: 'O dono por direito. Mostrou-se a Sauron, com a espada refeita, e dobrou a Pedra à sua vontade.',
    },
  },

  road: {
    aman: { name: 'Aman', when: 'Antes dos anos', text: 'Feita pelos Noldor, a oeste de todo mapa.' },
    numenor: { name: 'Númenor', when: 'Segunda Era', text: 'Presente dos Elfos aos Fiéis. A ilha afunda, as Pedras não.' },
    orthanc: { name: 'Orthanc, em Isengard', when: 'Por mais de 3.000 anos', text: 'Fica na torre, passa a Saruman e sai pela janela.' },
    hornburg: { name: 'Abismo de Helm', when: '6 de março de 3019', text: 'Numa sala do Forte da Trombeta, Aragorn olha dentro dela.' },
    'minas-tirith': { name: 'Minas Tirith', when: 'Quarta Era', text: 'O Rei fica com ela, para ver o que acontece no reino.' },
  },
};
