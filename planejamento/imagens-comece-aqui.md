# Comece aqui: imagens, animações e interações

A página deixa de ser um texto bem diagramado e vira um filme que se assiste rolando. Cada capítulo **abre com uma imagem em tela cheia**, que se mexe com a rolagem e reage ao mouse. Por cima dela entram o número e o título, e depois o texto sobe como uma página de papel deslizando sobre a cena.

Este documento lista as **18 imagens**. Para cada uma diz onde entra, o que mostra, como se anima e qual prompt usar na IA.

## Como gerar

- **Formato:** paisagem **3:2**, no mínimo **1536 × 1024**, de preferência 2048 × 1365 ou maior. As quatro imagens dos "fios" são **quadradas** (1024 × 1024 ou mais).
- **Prompts em inglês:** os geradores de imagem entendem melhor inglês. Copie o prompt da imagem e cole em seguida o **bloco de estilo**. Se a ferramenta tiver campo de prompt negativo, use o **bloco negativo**.
- **Espaço para o texto:** cada prompt diz onde deixar uma área mais escura e vazia, para o título caber sem brigar com a imagem.
- **Nomes dos arquivos:** salve com o nome indicado (por exemplo `00-hero.png`) e me mande. Eu converto para WebP, crio as versões para celular e encaixo.
- **Direitos:** nada de rostos de atores, cenas ou figurinos dos filmes, nem a inscrição do Anel. As pessoas aparecem pequenas, de costas ou em silhueta. É também o que dá a escala épica.

### Bloco de estilo (cole no fim de todo prompt)

> cinematic matte painting, photorealistic, epic sense of scale, volumetric light, atmospheric haze and drifting mist, muted earthy palette with restrained warm highlights, deep soft shadows, high dynamic range, subtle 35mm film grain, wide establishing shot, original design not based on any film adaptation, no text

### Bloco negativo

> text, letters, runes, inscription, logo, watermark, signature, frame, border, cartoon, anime, illustration style, oversaturated colors, neon, glow bloom, modern objects, recognizable actors, film still, close-up of faces

## Como a página se move

Estes são os mecanismos que valem para todos os capítulos. Os efeitos próprios de cada um estão na ficha da imagem.

- **Abertura de capítulo:** a imagem fica presa na tela. Com a rolagem, ela aproxima devagar (de 100% a cerca de 108%) e escurece um pouco, enquanto o número e o título sobem. Depois o papel com o texto desliza por cima, como uma página virando.
- **Profundidade com o mouse:** no desktop, a imagem se desloca alguns pixels na direção oposta ao cursor, o que dá sensação de profundidade. Não acontece no celular nem com movimento reduzido.
- **Transição de Era:** entre as Eras, a última imagem perde cor e se apaga até o preto, e o numeral dourado da nova Era surge do escuro.
- **Índice vivo:** na abertura da página, passar o mouse sobre um capítulo do índice troca o fundo pela imagem dele, como um trailer.
- **Movimento reduzido:** as imagens entram paradas, sem zoom nem deslocamento, e o texto aparece direto.

## As imagens

### 00 · Abertura da página

- **Arquivo:** `00-hero.png` (3:2)
- **Mostra:** um viajante solitário, minúsculo e encapuzado, de costas, na beira de um penhasco. Ele olha para uma paisagem imensa em camadas (montanhas, um rio sinuoso, florestas, o mar distante) sob o último brilho do crepúsculo. Uma única estrela muito brilhante no céu, a Estrela da Tarde.
- **Espaço para o texto:** céu escuro e vazio na metade esquerda.
- **Movimento:** a imagem começa aproximada e se abre enquanto o título "A história inteira" aparece. Ao rolar, a câmera "mergulha" na paisagem até o preto.

> A lone tiny cloaked traveler seen from behind standing on the edge of a high cliff, overlooking an immense layered landscape of mountain ranges, a winding river, dark forests and a distant sea glowing with the last light of dusk, a single brilliant white evening star high in the sky, vast empty darkening sky on the left half of the frame

### 01 · A Música que criou o mundo

- **Arquivo:** `01-music.png` (3:2)
- **Mostra:** o vazio antes do mundo. Correntes de luz dourada e prateada se entrelaçam como ondas de música e começam a formar a silhueta de um mundo. Um fio vermelho-escuro atravessa a harmonia, a discórdia de Melkor.
- **Espaço para o texto:** escuridão na parte de baixo.
- **Interação:** fios de luz desenhados por código seguem o cursor por cima da imagem. Ao rolar, o fio vermelho invade a cena e a imagem treme por um instante: a discórdia.

> Cosmic void before creation, flowing ribbons of golden and silver light weaving together like visible music, sound waves made of light spiralling and slowly shaping the faint luminous outline of a new world, one dark crimson discordant ribbon cutting violently through the harmony, deep black space, sense of sacred vastness, darkness at the bottom of the frame

### 02 · A luz das Árvores

- **Arquivo:** `02-trees.png` (3:2)
- **Mostra:** as Duas Árvores de Valinor numa colina verde ao entardecer. Telperion tem folhas prateadas e luz branca, Laurelin tem flores douradas e luz quente. As duas luzes se misturam no ar.
- **Espaço para o texto:** campo escuro em primeiro plano, à esquerda.
- **Interação:** a luz da cena pulsa devagar entre prata e ouro, como as horas de Valinor. O mouse para um lado puxa a luz prateada, para o outro, a dourada.

> Two colossal sacred trees on a gentle green hill at twilight, one with silver leaves radiating soft white dew-like light, the other with golden blossoms pouring warm honey-gold light, their lights mingling in the air between them, a serene elven land below with faint white towers in the distance, dark meadow in the lower left foreground

### 03 · Fëanor e as Silmarils

- **Arquivo:** `03-silmarils.png` (3:2)
- **Mostra:** as três Silmarils sobre uma bancada de ourives élfico, numa oficina escura iluminada só por elas. A luz que sai delas mistura prata e ouro.
- **Espaço para o texto:** oficina escura à esquerda.
- **Movimento:** as três joias brilham mais forte quando o capítulo entra, e o brilho acompanha o cursor.

> Three flawless radiant crystal jewels resting on a dark elven goldsmith workbench, each glowing from within with mingled silver and golden light, fine jeweller tools scattered around, the dark workshop lit only by the jewels, light rays and floating dust, darkness on the left side of the frame, intimate still-life composition

### 03b · A escuridão de Valinor

- **Arquivo:** `03b-darkening.png` (3:2)
- **Mostra:** as Duas Árvores mortas e negras, cobertas de teias, sem nenhuma luz. Uma sombra imensa de aranha paira sobre elas. Valinor apagada.
- **Movimento:** é a transição dentro do capítulo 3. Ao rolar, a imagem da oficina se apaga e esta toma o lugar, como se a luz fosse sugada.

> The same two colossal trees now dead, withered and black, drained of all light, draped in vast shadowy webs, an enormous shapeless spider-like darkness looming over the hill, the whole land plunged into unlight and choking gloom, last faint grey glow on the horizon, desolate and terrifying

### 04 · O Juramento e o exílio

- **Arquivo:** `04-exile.png` (3:2)
- **Mostra:** uma fila longa de figuras minúsculas com tochas atravessa um mar de gelo sob as estrelas. Ao fundo, no horizonte, navios queimam.
- **Espaço para o texto:** céu estrelado em cima.
- **Movimento:** a imagem desliza na horizontal com a rolagem, como a travessia.

> A long thin line of tiny cloaked figures carrying torches crossing a vast field of jagged grinding ice under a starry sky, freezing mist and blowing snow, far on the horizon the orange glow of ships burning on a dark shore, bitter cold blue palette with small warm torch lights, dark starry sky in the upper part

### 05 · Beren e Lúthien

- **Arquivo:** `05-beren-luthien.png` (3:2)
- **Mostra:** numa clareira de bosque ao luar, uma figura feminina élfica de manto escuro e cabelos negros dança entre flores brancas. Entre as árvores, um homem a observa, meio escondido. Os dois aparecem pequenos e sem rosto visível.
- **Espaço para o texto:** árvores escuras à esquerda.
- **Interação:** pequenas luzes como vaga-lumes acompanham a rolagem. Quando o texto chega ao momento do canto, a imagem desfoca e escurece, como um sono.

> A moonlit forest glade among tall dark trees, a slender elven maiden with long black hair and a dark cloak dancing among white flowers, seen small and from a distance, her face not visible, a mortal man half hidden behind a tree trunk watching her, silver moonbeams through the branches, mist over the grass, enchanted and quiet mood, dark trees on the left

### 06 · A longa derrota

- **Arquivo:** `06-fall-gondolin.png` (3:2)
- **Mostra:** uma cidade branca dentro de um anel de montanhas queima à noite. Rios de fogo descem pelos muros, e criaturas de fogo e um dragão colossal aparecem em silhueta contra as chamas.
- **Espaço para o texto:** montanhas escuras em primeiro plano.
- **Movimento:** brasas sobem pela tela com a rolagem, e a imagem treme levemente.

> A great white walled city on a hill inside a ring of mountains burning at night, rivers of fire pouring down its white walls, a colossal dragon and fiery demon shapes silhouetted against the flames, smoke filling the sky, survivors' tiny torches fleeing through a mountain pass in the foreground, dark mountains in the lower foreground

### 07 · Eärendil e a Guerra da Ira

- **Arquivo:** `07-earendil.png` (3:2)
- **Mostra:** um navio branco élfico navegando pelo céu noturno entre as estrelas, com uma joia radiante presa à proa. Abaixo, o mar escuro e terras afundando.
- **Espaço para o texto:** céu escuro à esquerda.
- **Movimento:** o navio sobe na tela com a rolagem, enquanto a terra embaixo afunda.

> A slender white elven ship with swan-like prow sailing through the night sky among stars, a single radiant white jewel blazing on its prow like a star, far below a dark stormy sea and broken lands sinking beneath the waves, lightning in distant clouds, majestic and hopeful, dark sky on the left

### 08 · Os Anéis de Poder

- **Arquivo:** `08-rings.png` (3:2)
- **Mostra:** um anel de ouro liso, sem nenhuma inscrição, incandescente, segurado por uma tenaz sobre a lava de uma forja vulcânica. Faíscas e calor.
- **Espaço para o texto:** escuridão à esquerda.
- **Interação:** o calor faz a imagem ondular perto do anel (distorção sutil). Ao rolar, o brilho do anel pulsa como um coração.

> A plain gold ring with no inscription, glowing white-hot, held in iron tongs above a river of molten lava inside a volcanic forge, sparks and heat haze, deep red and orange light, dark basalt rock, ominous and powerful, darkness on the left of the frame

### 09 · A Queda de Númenor

- **Arquivo:** `09-numenor.png` (3:2)
- **Mostra:** uma onda colossal, do tamanho de uma montanha, prestes a engolir uma cidade branca numa ilha com um pico alto ao centro. Céu negro de tempestade. Poucos navios fogem pela borda da imagem.
- **Espaço para o texto:** céu de tempestade em cima.
- **Movimento:** com a rolagem, a imagem inclina, a onda cresce (zoom e máscara) e a tela escurece até o preto. É o naufrágio do mundo.

> A colossal mountain-sized ocean wave rising over a magnificent white city on an island with a tall solitary sacred mountain at its center, black storm clouds and lightning, the sea tilting, a few small ships with dark sails fleeing at the edge of the frame, apocalyptic grandeur, stormy sky in the upper part

### 10 · O Anel perdido

- **Arquivo:** `10-lost-ring.png` (3:2)
- **Mostra:** uma caverna subterrânea com um lago negro e parado. Sobre uma pedra na margem há um pequeno anel de ouro que reflete a única luz da cena.
- **Espaço para o texto:** caverna escura ao redor.
- **Interação:** a caverna fica no escuro, e o cursor funciona como uma lanterna que revela a imagem. O anel brilha quando a luz passa por ele.

> A deep underground cave with a still black lake, wet rocks, stalactites, total silence, a tiny plain gold ring lying on a stone at the water's edge catching the only faint beam of light in the scene, reflections on the dark water, mysterious and lonely, mostly darkness around

### 11 · A Guerra do Anel

- **Arquivo:** `11-war.png` (3:2)
- **Mostra:** ao amanhecer, uma grande cavalaria surge no alto de uma colina diante de uma planície. Lá embaixo, uma cidade branca cercada por exércitos sombrios. O sol rompe as nuvens negras.
- **Espaço para o texto:** céu escuro em cima, à esquerda.
- **Movimento:** a luz do sol avança pela imagem com a rolagem, da esquerda para a direita, como a manhã chegando.

> At dawn a vast host of horsemen with spears and banners cresting a hill above a wide plain, below them a white city on a mountainside besieged by dark armies and siege fires, the sun breaking through black storm clouds and casting golden rays across the field, epic and hopeful, figures small, dark clouds in the upper left

### 12 · Os Portos Cinzentos

- **Arquivo:** `12-havens.png` (3:2)
- **Mostra:** um navio branco élfico parte de um porto de pedra cinzenta ao pôr do sol, rumo a um horizonte dourado. No cais, figuras minúsculas ficam olhando.
- **Espaço para o texto:** céu à esquerda.
- **Movimento:** o navio se afasta e diminui com a rolagem até sumir na luz. A página termina em claro, não em preto.

> A white elven ship with grey sails departing from an ancient grey stone harbour at sunset, sailing toward a luminous golden western horizon, gentle sea, a few tiny figures standing on the quay watching it go, melancholic and peaceful, soft golden light, open sky on the left

### Os quatro fios (imagens quadradas)

Aparecem na seção "Quatro fios atravessam todas as Eras". Cada fio é um cartão escuro que revela sua imagem ao passar o mouse (no celular, ao rolar).

#### F1 · A luz

- **Arquivo:** `f1-light.png` (1:1)

> A small crystal phial held up in a dark rocky passage, glowing with pure white starlight that pushes back the darkness, light rays on wet stone, close still-life, mostly darkness around

#### F2 · O sangue

- **Arquivo:** `f2-blood.png` (1:1)

> Two hands gently clasped, one pale and elegant elven hand, one weathered mortal hand, a silver ring with two small green gems on one finger, soft warm candlelight, dark background, intimate and tender, no faces

#### F3 · As espadas

- **Arquivo:** `f3-blades.png` (1:1)

> The shards of a broken ancient sword lying on dark cloth beside an anvil, firelight from a forge glinting on the steel, embers in the air, solemn mood, dark background

#### F4 · A Sombra

- **Arquivo:** `f4-shadow.png` (1:1)

> Thick ancient spider webs across a narrow dark mountain pass, an enormous menacing shadow moving behind them, cold faint light, dread, mostly darkness, no visible creature details

## Ordem sugerida

Se quiser gerar aos poucos, comece pelas que mais mudam a página:

1. `00-hero`
2. `01-music`
3. `02-trees`
4. `03-silmarils` e `03b-darkening`
5. `09-numenor`
6. `12-havens`
7. Os demais capítulos.
8. Os quatro fios.

Com as cinco primeiras já dá para construir toda a mecânica: a abertura, a imagem presa, a transição de Era, a interação com o cursor e o efeito de escurecer.
