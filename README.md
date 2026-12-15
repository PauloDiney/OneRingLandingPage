# The One Ring — A Journey Across Middle-earth

Um site editorial sobre a Terra-média, em dez páginas, onde o scroll conduz a narrativa.
Na página inicial, ele é a linha do tempo de um filme: o vídeo nunca toca sozinho. Rolar
para baixo avança os frames, e rolar para cima volta.

**Stack:** React 19 · TypeScript · Vite 6 · GSAP 3.15 (ScrollTrigger, SplitText, ScrollToPlugin)
· three.js + React Three Fiber (no mapa e nos artefatos) · WebGL.

## Rodando o projeto

Requer Node 20.15+.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + bundle de produção
npm run preview    # serve o build
npm run typecheck  # só o tsc
```

> **Viu uma versão “parada”?** Se o Windows estiver com *Configurações → Acessibilidade →
> Efeitos visuais → Efeitos de animação* desligado, o navegador reporta
> `prefers-reduced-motion: reduce`. O site então entra, de propósito, na versão com
> movimento reduzido: sem trilha horizontal, sem parallax e sem cursor customizado. Para
> ver a experiência completa, ligue essa opção ou emule `no-preference` no DevTools
> (*Rendering → Emulate CSS media feature*).

---

## Páginas

O projeto é um app Vite multipágina. Cada página tem seu próprio HTML e entry
(`vite.config.ts → build.rollupOptions.input`), então o three.js só pesa no mapa e nos artefatos
(onde chega sob demanda, depois da página).

| Rota | Entry | O que é |
|---|---|---|
| `/` | `index.html` → `src/main.tsx` | **O filme.** Landing page com o vídeo controlado pelo scroll, seguido das seções editoriais. |
| `/map/` | `map/index.html` → `src/map.tsx` | **O atlas.** Mapa 3D interativo (`public/Models/Mapa3D.glb`), com 6 regiões e 33 lugares marcados. Aceita `?region=<id>` para voar direto a uma região. |
| `/regions/` | `regions/index.html` → `src/regions.tsx` | **As regiões.** Um capítulo por região (Condado, Valfenda, Moria, Rohan, Gondor e Mordor), cada um com composição e movimento próprios. |
| `/journey/` | `journey/index.html` → `src/journey.tsx` | **A jornada.** Narrativa contínua em 10 etapas, do Condado à Montanha da Perdição, com linha de progresso e rota desenhada pelo scroll. |
| `/comece/` | `comece/index.html` → `src/start.tsx` | **Comece aqui.** A história inteira em doze capítulos de tela cheia, da Música dos Ainur à partida dos últimos Elfos. |
| `/personagens/` | `personagens/index.html` → `src/characters.tsx` | **Personagens.** Um mural de 30 rostos, com filtros por povo e por Era e uma ficha para cada um. |
| `/cronica/` | `cronica/index.html` → `src/chronicle.tsx` | **A Crônica.** As Eras e as datas que importam, com a linha do tempo (`#linha-do-tempo`) no alto e uma relíquia para cada Era. |
| `/povos/` | `povos/index.html` → `src/peoples.tsx` | **Os Povos Livres.** Quem fez cada povo, um capítulo com mãos em ação para cada um, até onde foi cada povo élfico e quanto vive cada povo. |
| `/sombra/` | `sombra/index.html` → `src/shadow.tsx` | **A Sombra.** Como o mal se espalhou pelas Eras, em nove capítulos de sinais. A fumaça (um shader WebGL, `src/components/ShadowPage/smoke.ts`) toma a página conforme a história avança, e o vento a leva no fim. |
| `/artifacts/` | `artifacts/index.html` → `src/artifacts.tsx` | **Artefatos.** O que restou: sete objetos, do material para fora. Cada peça dita o layout da própria seção. Um estúdio 3D (`src/components/ArtifactsPage/scene/`) fica fixo atrás da página, desenha só quando algo muda e, sem WebGL, dá lugar a desenhos. As fotos entram em `public/images/Artifacts/` e substituem os desenhos sozinhas (`planejamento/artefatos-imagens.md`). |
| — | `404.html` → `src/notFound.tsx` | **Fora do mapa.** A página de erro 404: um caminho que não leva a lugar nenhum e os caminhos de volta. Fica fora das buscas (`noindex`). |

Cada página responde a uma pergunta: o mapa mostra **onde**, as regiões mostram **como é**, e
a jornada mostra **como foi atravessar**.

A lista de páginas fica em um só lugar, `PAGES` no `vite.config.ts`, e dela saem as entradas do
build, a prévia de links e o sitemap. Uma página nova entra ali, no menu (`src/data/sections.ts`)
e no `pageMeta` do `LanguageProvider`.

### Publicação: prévias de link, sitemap e 404

- **Prévias de link (Open Graph e Twitter).** O plugin `siteMeta` do `vite.config.ts` lê o
  `<title>` e a descrição de cada HTML e acrescenta as tags `og:*` e `twitter:*`. A imagem de cada
  página está em `public/images/og/<página>.jpg`, em 1200 × 630. As tags seguem o idioma do HTML
  (inglês): quem compartilha não executa o JavaScript que troca o idioma.
- **Endereço do site.** As prévias e o sitemap precisam de endereços absolutos. Defina
  `SITE_URL` no build (ex.: `SITE_URL=https://exemplo.com npm run build`); na Vercel, o domínio de
  produção do projeto (`VERCEL_PROJECT_PRODUCTION_URL`) é usado sozinho. Sem endereço, a imagem da
  prévia fica com caminho relativo (a maioria dos apps não a mostra), e o `sitemap.xml` não é gerado.
- **`robots.txt` e `sitemap.xml`** são gerados no build, em `dist/`. O `robots.txt` aponta para o
  sitemap quando há endereço.
- **404.** O build gera `dist/404.html`, que a Vercel, a Netlify e o GitHub Pages servem sozinhos
  para endereços inexistentes. No `npm run dev`, abra `/404.html` para vê-la.

### Página inicial

| Seção | O que acontece |
|---|---|
| **Film** (`ScrollVideo` + `Hero`) | Palco sticky de 600svh. Abre com “THE ONE RING”, o scroll controla o vídeo, quatro capítulos editoriais entram e saem, e o último frame recebe a inscrição. |
| **The Journey** | Um papel claro sobe sobre o último frame (clip-path + parallax). Grid de 12 colunas, números que contam e uma rota com um ponto dourado. |
| **Regions** | No desktop, o scroll vertical vira uma trilha horizontal (pin + `containerAnimation`) e o papel escurece até Mordor. No mobile e com movimento reduzido, vira uma pilha vertical. |
| **The Ring** | Seção pinada com render em tempo real. A câmera se aproxima, o anel gira e a luz vai de estúdio frio a fogo, enquanto o verso entra linha a linha. |
| **Specification** | Índice editorial com números grandes e linhas finas. |
| **Mordor** | A imagem abre a partir de uma janela estreita, “MORDOR” fica mais largo que a tela, e uma linha de calor colapsa num ponto no escuro. |
| **Footer** | Índice, colofão e a marca cortada pela borda inferior. |

### O atlas (`/map/`)

- O modelo é carregado com React Three Fiber, com câmera controlada por `mapCamera.ts` (voos
  entre regiões com GSAP).
- **Luz** (`src/components/map/mapLighting.ts`): fim de tarde no Oeste. Um sol baixo e
  quente vem de oés-sudoeste e projeta sombras longas para leste (mapa de sombra 4096 px,
  enquadrado no mapa). O céu azulado ilumina o que está voltado para cima, uma contraluz
  contorna as cristas e um céu procedural, nunca desenhado, ilumina tudo de leve e dá
  reflexo à água. As árvores e pedras têm a base escurecida, como oclusão.
- No celular, a renderização fica mais leve durante toda a visita.
- Em `npm run dev`, `?debug` na URL liga a seleção de pontos para calibrar posições, e
  `window.__atlas` expõe a câmera e o estado (ex.: `__atlas.camera.flyTo('mordor')`). Nada
  disso existe no build de produção.
- As posições ficam em `src/data/mapRegions.ts` e `src/data/mapPlaces.ts`, em TypeScript
  puro, sem three.js. A jornada usa as mesmas coordenadas.
- O GLB incorpora o relevo, a textura de cobertura do solo, as copas das florestas e as
  miniaturas. A versão editável fica em `models-src/Mapa3D.glb` e a rota serve a versão
  compactada em `public/Models/Mapa3D.glb` (posições e normais quantizadas e toda a
  geometria comprimida com meshopt: 15,9 MiB, contra 47,1 MiB do mestre). O decodificador vem
  dentro do bundle, sem CDN. Ambas abrem em visualizadores glTF.
- O relevo é uma grade regular de 1024 × 728 vértices (1,5 milhão de triângulos, em 16
  blocos), gerada por `scripts/refine-terrain.mjs` a partir da malha escaneada, que era
  irregular e deixava paredes serrilhadas nos rios e cristas. O script rasteriza o relevo
  num mapa de alturas, suaviza-o e transforma cada rio num vale com margens em rampa
  (o leito continua sob a água). Perto dos lugares e das construções o terreno só é
  suavizado, sem escavação, e as construções, os lugares e as árvores são assentados de
  novo sobre o relevo novo.
- **Atmosfera** (`src/components/map/mapAtmosphere.ts`): o que está longe da câmera se
  apaga num azul-acinzentado claro (perspectiva aérea), mais nas terras baixas que nos picos.
  A última faixa de terra e mar se dissolve no fundo escuro por uma borda irregular, em vez
  do corte reto da maquete. Isso é feito trocando os trechos de névoa do three.js, então vale
  para todos os materiais do atlas (por isso nenhum módulo `map*.ts` pode ser importado pela cena dos artefatos). A bruma dos vales
  (`mapAmbient.ts`) vem de um mapa das depressões do relevo (512 × 364, calculado ao carregar),
  com bancos que derivam devagar com o relógio; os leitos dos rios não contam como vale.
- **Árvores com imagem** (`src/components/map/mapTrees.ts`, desenhadas em `MapScenery.tsx`):
  cada árvore é uma foto de lado que sempre encara a câmera (e se inclina para trás quando a
  câmera sobe), mais a copa vista de cima, que aparece só em vistas quase verticais. São
  4 triângulos por árvore. As seis espécies (carvalho, faia, bétula, pinheiro, abeto e
  mallorn, só em Lothlórien) ficam num atlas montado por `node scripts/build-tree-atlas.mjs`
  a partir de `models-src/trees/`, com as bordas tratadas para não formar halo. As quatro
  florestas que o GLB traz em 3D ficam ocultas e são plantadas com imagens.
- **Vegetação e pedras** (`src/components/map/mapVegetation.ts`, dados em
  `src/data/mapScenery.ts`): além das quatro florestas do GLB, o atlas gera no navegador os
  bosques menores dos mapas da Terceira Era (Floresta de Chet, Matas dos Trolls, Drúadan,
  Ithilien, Firien e outros). As árvores medem de 0,012 a 0,026 unidade do atlas, com quatro
  tons por espécie. Nos campos elas crescem em bosquetes e deixam Rohan aberto. As coníferas
  são mais estreitas e escuras. A clareira de cada lugar protege a copa inteira e, nas
  construções mais largas, alcança a muralha ou o telhado mais externo.
  O cascalho tem de 0,003 a 0,008 unidade de largura, acompanha a inclinação do solo e fica
  40% enterrado. No celular o atlas desenha metade de cada tipo e metade das árvores de
  cada floresta do GLB. As medições e capturas estão no [registro da Etapa 1](planejamento/atlas-log.md).
- **Desempenho.** O relevo tem três níveis de detalhe por bloco (`mapTerrainLod.ts`): a
  grade inteira de perto, metade e um quarto dos vértices de longe. Os níveis grosseiros
  reaproveitam os mesmos vértices na GPU (só o índice muda), e uma saia escondida sob cada
  borda interna tapa as frestas entre blocos de níveis diferentes. A grade inteira continua
  sendo o que o cursor, os rótulos e as sombras usam. As árvores e pedras são cortadas em
  blocos de 1,6 unidade: o que está fora da tela não é desenhado, e o que está longe usa
  formas simples. Se os quadros vierem muito mais lentos que o pedido, a animação ambiente
  baixa a resolução e, se ainda assim não der, para. Na visão geral, o quadro caiu de
  2,5 milhões para menos de 0,6 milhão de triângulos no desktop.
- **Ambiente** (`src/components/map/mapAmbient.ts`): sombras de nuvens atravessam o mapa, as
  árvores balançam com o vento e a água corre devagar. No celular e com movimento reduzido
  o relógio fica parado e o mapa, estático.
- **Terreno de perto.** A cor regional do GLB orienta a mistura de grama, capim seco e terra.
  A inclinação expõe rocha, e a neve se acumula nas partes altas e menos íngremes. No desktop,
  a rocha é projetada em três planos para que as fraturas acompanhem as paredes. Ao afastar a
  câmera, os detalhes desaparecem gradualmente e prevalece a cobertura regional.
  Os cinco pares de cor e normais em `public/textures/terrain/` têm 1024 px. O modo compacto
  carrega as versões de 512 px e usa apenas a projeção horizontal. A intensidade das normais
  é 0,4 para grama, capim, terra e rocha. [Créditos das texturas](public/textures/CREDITS.md)
  e [comparativo da Etapa 2](planejamento/atlas-log.md#etapa-2).
- A cor do terreno tem 4096 × 3072 pixels. O gerador combina as quatro amostras de
  `models-src/ground-materials.png` conforme bioma e inclinação. Mapas de normais
  dão relevo aos detalhes sob a luz da cena. As miniaturas também usam materiais
  próprios para cantaria, madeira e telhados. Clique no nome de uma fortaleza ou
  de uma cidade como Minas Tirith para ver a arquitetura de perto.
- O recorte corresponde ao noroeste da Terra-média no fim da Terceira Era. As referências
  de Karen Wynn Fonstad incluem as pranchas regionais (páginas 143–178 do PDF), o perfil de
  Orodruin (277) e o mapa de vegetação (358). As texturas foram geradas para este modelo.
  Os lugares são posicionados em relação aos rios, lagos e cristas da malha. As construções
  têm escala ampliada para permitir a identificação na vista regional.
- Para reconstruir o modelo a partir do backup, instale as dependências do projeto e
  disponibilize Python com NumPy e Pillow. Na raiz do repositório, execute os comandos abaixo.
  Para compactar uma edição feita diretamente no GLB mestre, basta o último comando. O
  refinamento recusa um arquivo já refinado, para a suavização nunca ser aplicada duas vezes.

  ```bash
  python scripts/remodel-map.py backups/atlas-antes-da-remodelagem-2026-11-27.zip models-src/Mapa3D.glb
  node scripts/refine-terrain.mjs
  node scripts/optimize-map.mjs
  ```

- A cópia de segurança inclui os dois GLBs anteriores e os arquivos da visualização original.
  Para restaurá-la, extraia o ZIP na raiz de uma cópia do projeto, preservando os caminhos.

### A jornada (`/journey/`)

- Funciona como uma câmera parada: um fundo sticky com as 10 imagens empilhadas. As etapas
  rolam por cima, e cada uma tem sua transição (Moria desce no escuro, Rohan corre na
  horizontal, Gondor abre numa janela medida por linhas, e assim por diante).
- No desktop, uma coluna mostra o contador (`03 / 10 Valfenda`), a linha das etapas e um
  mini-mapa. No celular, aparecem uma barra fina e o contador.
- A rota é um SVG 2D traçado a partir das coordenadas reais do atlas
  (`src/components/JourneyPage/JourneyRoute.tsx`), em vez de uma segunda cena 3D.
- Os dados de cada etapa ficam em `src/data/journeyStages.ts`: imagem, enquadramento,
  tema, região no mapa e posição na rota.

---

## Idiomas

O seletor da navbar oferece quatro modos, e a escolha fica salva em `localStorage`
(`site-language`). Na primeira visita, navegadores em português recebem PT-BR e os demais
recebem inglês.

| Modo | Texto | Escrita |
|---|---|---|
| PT-BR | português | latina |
| EN | inglês | latina |
| Élfico | inglês | fonte *Elvish Ring NFI* |
| Anão | inglês | fonte rúnica *Moria* |

- As traduções ficam em `src/i18n/locales/en.ts` e `pt-BR.ts`. O tipo `MessageKey` vem do
  arquivo em inglês, então uma chave que falta em português quebra o typecheck.
- Use `<T k="chave" />` ou `useLanguage().t('chave', valores)` em vez de texto fixo.
- Élfico e anão não são traduções: são modos de escrita aplicados por CSS
  (`html.script-elvish` / `html.script-dwarvish`, em `src/styles/scripts.css`). As fontes são
  carregadas antes da troca (`src/i18n/fonts.ts`), e elementos com `.script-exempt` ficam
  sempre em escrita latina.
- `LanguageProvider page="..."` define o `<title>` e a descrição de cada página.

---

## Arquitetura

```
index.html  map/  regions/  journey/     um HTML por página
src/
  main.tsx  map.tsx  regions.tsx  journey.tsx   entries
  App.tsx                 página inicial
  pages/                  MapPage, RegionsPage, JourneyPage
  components/
    Navbar/               navbar + menu fullscreen (focus trap, Esc, inert)
    LanguageSelect/       seletor de idioma
    Hero/  ScrollVideo/   abertura e seção do filme (vídeo, capítulos, timecode)
    Journey/  Regions/  Ring/  Specs/  Mordor/  Footer/   seções da home
    ScrollIndicator/      indicador lateral 01–05 da home
    Cursor/               cursor discreto (só ponteiro fino, sem movimento reduzido)
    map/                  cena 3D, câmera, hotspots e interface do atlas
    RegionsPage/          hero, capítulos e animações da página de regiões
    JourneyPage/          fundo, etapas, progresso, rota e animações da jornada
  data/
    sections.ts           links da navbar e do menu
    film.ts               capítulos do filme, calibrados no vídeo
    regions.ts            regiões da home
    regionsPage.ts        capítulos da página de regiões
    mapRegions.ts  mapPlaces.ts   coordenadas do atlas
    journeyStages.ts      as 10 etapas da jornada
  i18n/                   provider, <T>, traduções e modos de escrita
  hooks/
    useScrollVideo.ts     o motor do scrub
    useSurfaceTone.ts     navbar e indicador trocam de tom sobre papel ou tinta
    useLanguage.ts  useMagnetic.ts  useMediaQuery.ts  useTextLayoutEffect.ts
  lib/
    gsap.ts               registro único de plugins, easings compartilhados
    reveal.ts             reveals reutilizáveis (linhas, caracteres, réguas, labels)
    media.ts              media queries compartilhadas por CSS e JS
    scroll.ts             navegação por âncora animada, com o foco acompanhando
  styles/                 globals.css (tokens, base, grão), typography.css, scripts.css
public/
  videos/                 o filme, já processado para scrub
  images/                 home, PageRegion/ e PageJourney/
  Models/Mapa3D.glb       o relevo do atlas, gerado de models-src/ por scripts/optimize-map.mjs
  fonts/                  fontes élfica, rúnica e Tengwar
```

Cada componente cria suas animações dentro de `gsap.context()` (e `gsap.matchMedia()`
quando o layout muda por breakpoint ou por movimento reduzido) e reverte tudo no cleanup:
ScrollTriggers, SplitText e tweens. Nada que roda por frame passa por estado do React.

---

## O motor do scrub (`src/hooks/useScrollVideo.ts`)

```
scroll ──► progress ──► targetTime = duration × progress
                               │
gsap.ticker ── currentTime = lerp(currentTime, targetTime, smoothing)
                               │
                     um seek por vez, alinhado a um frame
```

1. **O scroll nunca escreve no vídeo.** O ScrollTrigger só registra o progresso, e um único
   callback no `gsap.ticker` interpola e faz o seek. Escrever `currentTime` a cada evento
   de scroll enfileira seeks que o decoder não consegue honrar.
2. **Só um seek fica em andamento por vez.** Ele é liberado no `seeked`, com um watchdog de 250ms.
3. **Os seeks caem em frames reais** (grade de 1/30s), um frame antes do fim.
4. O lerp é independente de frame rate, então 60Hz e 120Hz se comportam igual.
5. O vídeo começa com `preload="metadata"` e passa a `auto` quando a página fica ociosa.
   O poster é o frame 0 do próprio arquivo, então a troca do poster pelo vídeo é invisível.
6. No iOS, um `play()/pause()` mudo no primeiro gesto destrava a pintura de frames.

### O vídeo é pré-processado

`public/videos/` é gerado a partir de `TheOneRing.mp4`, que fica fora do git (`.gitignore`).
O original tem só 2 keyframes e o `moov` no fim, o que o torna inutilizável para scrub.

```bash
ffmpeg -i TheOneRing.mp4 -an -c:v libx264 -profile:v high -crf 22 \
  -g 5 -keyint_min 5 -sc_threshold 0 -pix_fmt yuv420p \
  -movflags +faststart public/videos/one-ring.mp4

ffmpeg -i TheOneRing.mp4 -an -vf scale=1280:-2 -c:v libx264 -crf 24 \
  -g 5 -keyint_min 5 -sc_threshold 0 -pix_fmt yuv420p \
  -movflags +faststart public/videos/one-ring-720.mp4

# posters = frame 0 de cada arquivo
ffmpeg -i public/videos/one-ring.mp4 -frames:v 1 -c:v libwebp -quality 78 public/images/poster.webp
ffmpeg -i public/videos/one-ring-720.mp4 -frames:v 1 -c:v libwebp -quality 78 public/images/poster-720.webp
```

Telas de até 900px recebem a versão 720p, escolhida uma vez, no mount.

### Calibragem dos capítulos

`CHAPTERS` em `src/data/film.ts` mapeia o progresso (0–1) para o que está na tela:

| Progresso | Filmagem |
|---|---|
| 0.00–0.07 | mapa vazio; o título de abertura fica aqui |
| 0.07–0.27 | o anel cai, pousa e fica deitado |
| 0.27–0.45 | fica de pé e começa a rolar |
| 0.45–0.70 | rola pelo mapa |
| 0.70–0.88 | o tom vermelho sobe perto de Mordor; o anel cai |
| 0.88–1.00 | em repouso, com a inscrição voltada para a câmera |

Se trocar o vídeo, refaça a calibragem a partir de uma contact sheet:
`ffmpeg -i TheOneRing.mp4 -vf "fps=3,scale=320:-2,tile=6x5" -frames:v 1 sheet.png`

---

## Imagens

- **Home:** as imagens das regiões (`public/images/regions/`) e de Mordor são recortes do
  mapa do próprio filme, extraídos com ffmpeg (ex.: `-ss 2.4 -vf crop=720:480:0:230`). Elas
  recebem o tratamento de cor no CSS, e passar o cursor devolve a cor original.
- **Regiões e jornada:** `public/images/PageRegion/` e `public/images/PageJourney/` guardam
  cada imagem em WebP no tamanho cheio e numa cópia de 960px para celular
  (`<Nome>-960.webp`). Para trocar uma imagem, mantenha o nome e gere a cópia menor:

  ```bash
  ffmpeg -i Nome.webp -vf scale=960:-1 -c:v libwebp -quality 80 Nome-960.webp
  ```

  O enquadramento de cada imagem (`object-position` no desktop e no celular) fica nos
  arquivos de dados (`regionsPage.ts`, `journeyStages.ts`), não no CSS.

### O anel

- Se existir `public/images/one-ring.png`, ele é usado. A detecção acontece no build, no
  `vite.config.ts`, então reinicie o dev server depois de adicionar a imagem.
- Senão, entra um **render WebGL em tempo real** (`src/components/Ring/ringRenderer.ts`):
  ray-marching de uma aliança de ouro polido, com reflexão de estúdio, uma reflexão interna,
  AO e silhuetas suavizadas. Ele só renderiza perto da tela e reduz a resolução sozinho se
  os frames ficarem longos.
- Sem WebGL, aparece um anel em CSS.

---

## Armadilhas do GSAP encontradas (e evitadas)

- **`invalidateOnRefresh` + `fromTo` com stagger:** depois de um `ScrollTrigger.refresh()`,
  só o primeiro alvo mantém o estado inicial. Use a flag apenas quando os *valores* do tween
  são funções (como o `x` da trilha horizontal). `start` e `end` em função já são
  reavaliados a cada refresh.
- **`transition: transform` no CSS de um alvo do GSAP** corrompe o valor final do tween.
  O hover em CSS vai num elemento interno.
- **O GSAP 3.13+ escreve `translate: none`** ao animar transforms. Não centralize com a
  propriedade `translate` do CSS um elemento que o GSAP move.
- **Não anime `letter-spacing` em texto que quebra linha.** A linha extra some ao fim da
  animação e desloca todos os ScrollTriggers abaixo. O `revealChars` aproxima os caracteres
  com `transform`.
- **`matchMedia().add({ ... })` só executa se *alguma* condição casar.** Por isso a
  coreografia do filme inclui `always: 'all'`.
- **O GSAP arredonda valores em px para inteiros.** Um traço SVG com `pathLength="1"`
  animado por `stroke-dashoffset` fica preso em 0 ou 1. A rota da jornada usa
  `pathLength="1000"`.
- **Dois tweens com scrub no mesmo elemento e na mesma propriedade brigam.** Na jornada,
  cada imagem tem camadas separadas (opacidade, recorte, deslocamento e véu), cada uma
  animada por um só tween.

---

## Acessibilidade

- Cada página tem um `h1` real, `main` e seções com títulos, além de um skip link.
- Na home, a camada de capítulos (que muda a cada frame) é `aria-hidden`, e o mesmo conteúdo
  aparece numa lista para leitores de tela.
- O menu usa `role="dialog"` e `aria-modal`, fica `inert` quando fechado e prende o foco.
  `Esc` fecha e devolve o foco ao botão.
- A navegação por âncora anima o scroll e move o foco para a seção escolhida. As etapas da
  jornada são links navegáveis por teclado, com `aria-current="step"`.
- Tudo que é interativo tem `:focus-visible`, e as cores de texto têm contraste AA.
- Com `prefers-reduced-motion: reduce`, o vídeo continua controlável pelo scroll (ele é o
  conteúdo), mas sem suavização. Somem o parallax, o blur, a trilha horizontal e o cursor
  customizado, os textos aparecem com um fade curto e as imagens da jornada só trocam, sem
  movimento.

---

## Créditos

Fontes de interface: Instrument Serif, Geist Sans e Geist Mono (via `@fontsource`).
Fontes dos modos de escrita, em `public/fonts/`: *Elvish Ring NFI*, *Moria* e *Tengwar
Annatar*, de Johan Winge. As licenças que acompanham as fontes estão na mesma pasta; a da
Tengwar Annatar permite só uso não comercial.

Projeto de estudo, não comercial. Inspirado em *O Senhor dos Anéis*, de J.R.R. Tolkien, sem
afiliação com o Tolkien Estate, a Middle-earth Enterprises ou a Warner Bros.
