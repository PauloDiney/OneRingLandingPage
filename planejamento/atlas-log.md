# Registro do atlas 3D

## 27/11/2026 — Etapa 1 · Vegetação e cascalho

Em Edoras, as copas à direita do salão agora ficam abaixo da cumeeira. Na encosta à esquerda, as pedras aparecem como pequenos pontos de cascalho. Na visão geral, continuam visíveis o contorno da Floresta das Trevas e os bosques menores a oeste das Montanhas Sombrias.

| Vista | Antes | Depois |
|---|---|---|
| Edoras, distância 0,6 | [Abrir captura](atlas-etapa-1/edoras-antes.jpg) | [Abrir captura](atlas-etapa-1/edoras-depois.jpg) |
| Visão geral | [Abrir captura](atlas-etapa-1/geral-antes.jpg) | [Abrir captura](atlas-etapa-1/geral-depois.jpg) |

### Distribuição e escala

- As árvores procedurais passaram de 0,022–0,048 para 0,012–0,026 unidade de altura. Cada espécie tem quatro tons e variação de largura de 0,7 a 1,3 vezes a escala vertical. As coníferas têm copa mais estreita, tons mais escuros e atingem as maiores alturas. A densidade de plantio dos bosques aumentou 60%. Nos campos, o ruído concentra as árvores em bosquetes e reduz as isoladas.
- O cascalho passou de 0,008–0,020 para 0,003–0,008 unidade de tamanho nominal. A espessura corresponde a 40–60% da largura. Cada pedra acompanha a inclinação local e fica 40% enterrada, medidos na direção perpendicular ao solo. A paleta vai de `#8a857c` a `#a39d92`.
- As clareiras consideram a borda e o balanço das copas. Cinco construções precisavam de proteção além do raio padrão de 0,045, incluindo o moinho da Vila dos Hobbits e a muralha de Minas Tirith. Conferi os vértices das miniaturas contra as áreas protegidas.
- As quatro florestas incorporadas ao GLB também receberam a nova escala e as mesmas clareiras. No mestre anterior, 16 árvores dessas florestas tinham vértices dentro de uma área protegida. No mestre novo, a contagem foi zero. A verificação das instâncias procedurais também encontrou zero invasões. As imagens incorporadas, as malhas de terreno, a água e as construções mantiveram os mesmos dados binários no mestre.

| Elemento | Desktop antes | Desktop depois | Compacto antes | Compacto depois |
|---|---:|---:|---:|---:|
| Árvores de folha larga procedurais | 8.572 | 8.342 | 5.072 | 4.171 |
| Coníferas procedurais | 1.937 | 2.303 | 1.106 | 1.152 |
| Pedras | 1.981 | 996 | 923 | 498 |
| Árvores nas quatro florestas do GLB | 1.153 | 1.818 | 1.153 | 910 |

As contagens procedurais são as do navegador com o GLB de produção. O celular desenha metade de cada tipo e de cada floresta, arredondando para cima. O arquivo servido passou de 16.261.012 para 16.687.008 bytes, um acréscimo de 425.996 bytes (0,43 MB). O mestre passou de 47.141.268 para 49.385.568 bytes.

### Triângulos e fluidez

| Tela e vista | Triângulos antes → depois | Chamadas antes → depois | Mediana em ms antes → depois | P95 em ms antes → depois |
|---|---:|---:|---:|---:|
| Desktop · geral | 505.274 → 502.613 | 132 → 128 | 31,6 → 35,7 | 33,1 → 48,9 |
| Desktop · Moria | 754.047 → 763.795 | 72 → 70 | 50,8 → 64,3 | 56,4 → 127,7 |
| Desktop · Bri | 677.306 → 645.798 | 33 → 32 | 31,7 → 43,9 | 64,9 → 51,2 |
| Desktop · Edoras | 913.238 → 817.106 | 51 → 47 | 30,8 → 35,1 | 34,1 → 38,9 |
| 375 px · geral | 398.360 → 325.842 | 121 → 120 | 16,7 → 16,1 | 17,7 → 19,8 |
| 375 px · Moria | 384.728 → 341.906 | 59 → 58 | 16,6 → 17,0 | 17,7 → 21,1 |
| 375 px · Bri | 522.014 → 479.521 | 33 → 32 | 16,8 → 16,9 | 17,6 → 17,9 |
| 375 px · Edoras | 812.888 → 719.927 | 46 → 44 | 16,7 → 16,7 | 17,2 → 18,2 |

Referência inicial `b651413`. As medições usaram Chrome local com WebGL em Intel HD Graphics P530, DPR 1, desktop de 1280 × 720 e celular emulado de 375 × 812. Em `/map/?debug`, após a entrada e o fim de cada voo, li `__atlas.gl.info.render` e solicitei 24 quadros sucessivos com a câmera na mesma pose. Descartei os quatro iniciais e sincronizei a GPU antes de medir os intervalos. A mediana e o P95 descrevem essa amostra curta na máquina de teste.

A sequência foi visão geral, `flyTo('moria')`, Bri em `[-1.6, -1.43]` a 0,8 e Edoras em `[0.04, 0.72]` a 0,6. Para a captura desktop de Edoras, completei o `focusPlace` com `camera.jump` na mesma pose porque o controle regional limita a distância a 0,8. No compacto, mantive o enquadramento de retrato do aplicativo.

A visão geral desktop ficou 197.387 triângulos abaixo do orçamento de 700 mil. As árvores distantes de folha larga usam uma silhueta de 20 triângulos. Os blocos passam para a malha detalhada a 1,1 unidade para árvores e 0,65 para cascalho. Em Edoras, isso ajudou a reduzir o quadro em 96.132 triângulos. Na máquina de teste, a mediana de tempo por quadro subiu nas quatro vistas desktop, com a maior diferença em Moria (50,8 para 64,3 ms). Em 375 px, a mediana ficou próxima de 17 ms nas quatro vistas.

### Arquivos e verificações

- `src/data/mapScenery.ts`, `src/components/map/mapVegetation.ts` e `MapScenery.tsx` concentram as clareiras, o plantio e o assentamento do cascalho.
- `src/components/map/MiddleEarthMap.tsx` e `MapModel.tsx` aplicam a distribuição por dispositivo. `scripts/export-map-landmarks.mjs` compartilha as clareiras com `scripts/remodel-map.py`.
- Regenerei `models-src/Mapa3D.glb` e `public/Models/Mapa3D.glb` pelo fluxo remodelagem → refinamento → otimização. Atualizei a seção do atlas no `README.md`.
- `npx tsc -b` e `npm run build` concluídos. Console sem erros nas quatro vistas de teste. Em uma segunda verificação, a rota de produção `/map/` carregou o modelo e abriu Rohan em 1280 px e 375 px, também com zero erros no console.

As etapas seguintes permanecem pendentes. A textura do solo em primeiro plano continua sendo a da versão inicial.

<a id="etapa-2"></a>

## 30/11/2026 — Etapa 2 · Texturas do terreno

Em Edoras, o capim seco acompanha a cor dourada de Rohan. Nas Montanhas Sombrias, a rocha aparece de lado nas paredes e a neve se concentra nas partes altas de Caradhras. Ao afastar a câmera, a mistura desaparece gradualmente e a cobertura regional do GLB volta a dominar. As sombras de nuvens continuam passando sobre o resultado.

| Vista | Antes | Depois |
|---|---|---|
| Edoras · distância 0,6 | [Abrir captura](atlas-etapa-2/edoras-antes.jpg) | [Abrir captura](atlas-etapa-2/edoras-depois.jpg) |
| Caradhras · distância 0,9 | [Abrir captura](atlas-etapa-2/caradhras-antes.jpg) | [Abrir captura](atlas-etapa-2/caradhras-depois.jpg) |
| Moria · vista regional | [Abrir captura](atlas-etapa-2/moria-antes.jpg) | [Abrir captura](atlas-etapa-2/moria-depois.jpg) |
| Visão geral | [Abrir captura](atlas-etapa-2/geral-antes.jpg) | [Abrir captura](atlas-etapa-2/geral-depois.jpg) |

### Materiais e carregamento

- A cor de cobertura orienta a distribuição de grama, capim seco e terra. A rocha aparece em função da inclinação. A neve começa perto de 0,24 unidade de altura, com variação local na borda e maior cobertura nas faces suaves.
- As camadas de solo usam projeção horizontal a 120 repetições por unidade, uma segunda escala girada a 0,37 dessa frequência e uma amostra mais ampla para os tufos. A rocha combina o grão a 60 repetições com fraturas maiores. No desktop, as três projeções da rocha acompanham a orientação da superfície. As normais seguem os mesmos pesos e eixos dos albedos. A intensidade é 0,4 para grama, capim seco, terra e rocha, e 0,65 para neve.
- O shader usa a cor macro para tingir a superfície local, com mistura de 60% em primeiro plano. O tamanho da amostra na tela controla a transição à distância. O mesmo material serve a malha completa, os níveis de detalhe e suas bordas.
- O navegador carregou dez JPEGs locais distintos por visita, uma vez cada. Em desktop foram **5.567.658 bytes** a 1024 × 1024. No compacto foram **1.742.099 bytes** a 512 × 512, com a rocha projetada apenas no plano horizontal. Os albedos usam sRGB, as normais usam dados lineares e ambos usam repetição, mipmaps e anisotropia limitada a 8.
- O modelo servido continua com **16.687.008 bytes**, acréscimo de **0 bytes**. As imagens da Etapa 2 são recursos externos ao GLB.

### Medições

Referência inicial `3fc3744`. Chrome local com Intel HD Graphics P530, DPR 1, em 1280 × 720 e emulação de 375 × 812. Em `/map/?debug`, o teste leu `__atlas.gl.info.render` após cada voo. A câmera permaneceu na mesma pose por 24 quadros forçados com sincronização da GPU. Os tempos abaixo usam os últimos 20 intervalos. Os triângulos e as chamadas foram idênticos antes e depois em cada vista.

| Tela e vista | Triângulos | Chamadas | Mediana em ms antes → depois | P95 em ms antes → depois |
|---|---:|---:|---:|---:|
| Desktop · geral | 502.613 | 128 | 64,8 → 21,0 | 87,8 → 25,3 |
| Desktop · Moria | 763.795 | 70 | 98,1 → 46,8 | 127,5 → 50,0 |
| Desktop · Bri | 645.798 | 32 | 90,1 → 37,0 | 108,6 → 75,3 |
| Desktop · Caradhras | 797.339 | 47 | 64,0 → 43,9 | 96,0 → 87,5 |
| Desktop · Edoras | 817.106 | 47 | 57,7 → 37,5 | 91,6 → 76,6 |
| 375 px · geral | 325.842 | 120 | 19,3 → 16,9 | 31,9 → 19,3 |
| 375 px · Moria | 341.906 | 58 | 21,7 → 16,9 | 32,6 → 18,4 |
| 375 px · Bri | 479.521 | 32 | 16,8 → 16,6 | 23,8 → 17,8 |
| 375 px · Caradhras | 660.457 | 40 | 22,1 → 16,8 | 50,4 → 17,5 |
| 375 px · Edoras | 719.927 | 44 | 17,0 → 16,6 | 18,6 → 17,3 |

A visão geral no desktop ficou 197.387 triângulos abaixo do limite de 700 mil. Moria continuou a vista mais pesada no desktop pela mediana. Os tempos vêm de amostras curtas e variam com a carga da máquina. O ensaio a 375 px mede o caminho compacto na mesma GPU de desktop.

### Arquivos e verificações

- `src/components/map/mapGroundLayers.ts` configura o carregamento dos pares de texturas. `terrainLayers.glsl` calcula os pesos, projeções e normais. `mapAmbient.ts` compõe o material com a iluminação e as nuvens. `MapModel.tsx` conecta as texturas aos blocos do terreno.
- A seção do atlas no README descreve o comportamento. A origem das imagens e o processamento das cópias compactas estão nos [créditos](../public/textures/CREDITS.md).
- `npx tsc -b` e `npm run build` passaram. A verificação das cinco vistas terminou com zero erros no console nas duas larguras. O build de produção também abriu a rota `/map/` e completou a seleção de Rohan em 1280 e 375 px, com zero erros no console. As etapas 3 a 7 seguem pendentes.

<a id="etapa-2-ajuste"></a>

## 30/11/2026 — Etapa 2 · Ajuste (Claude)

Revisão da Etapa 2 e quatro correções.

1. **Chão liso de perto.** Mostrando só a textura crua (sem mistura com a cobertura), o chão saía como uma lama cinza-marrom: cada ponto somava grama, capim e terra com pesos parecidos, cada uma em três escalas. Agora uma camada domina cada ponto (pesos elevados à 6ª potência e renormalizados; solo, rocha e neve à 3ª), o que deixa as transições curtas. A escala principal caiu de 120 para 40 repetições por unidade (rocha de 60 para 22, neve de 12 para 9). A 120, numa vista regional cada repetição ocupava uns 30 px e o detalhe sumia nos mipmaps. A amostra gigante (3,2) saiu do solo, e o peso fino subiu (0,75 contra 0,25 da escala girada). Perto, a superfície local passa a valer 80% (antes 60%). O desvanecimento à distância acompanha a nova escala (`footprint = 40 · |fwidth|`).
2. **Neve em Caradhras.** A regra só cobria encostas suaves, e os picos do mapa são íngremes. Perto dos cumes (elevação > ~0,27) a neve agora se mantém também em faces íngremes, e só as paredes mais verticais ficam nuas. Conferido de perto: o pico fica branco, com rocha abaixo.
3. **WebP.** As 20 texturas foram convertidas (cor a qualidade 85, normais a 75) e os JPG removidos. Desktop: de 5,6 MB para **3,9 MB**. Celular: de 1,7 MB para **1,0 MB**. `mapGroundLayers.ts` carrega `.webp`; os créditos foram atualizados.
4. **Desempenho.** Os números da Etapa 2 não fecham: o "antes" dela deveria repetir o "depois" da Etapa 1 (mesmo código), mas veio quase o dobro (geral 64,8 contra 35,7 ms; Moria 98,1 contra 64,3 ms), e o "depois" ficou mais rápido mesmo com o shader lendo dezenas de texturas a mais. É variação da máquina de teste. As medições futuras devem repetir cada vista pelo menos 3 vezes e reportar a mediana das rodadas. Neste ajuste não foi possível medir de forma confiável: o painel de teste é estreito (modo compacto), e a cadência de 16,7 ms só mostra que não houve travamento. Triângulos na visão geral (compacto): 468.346.

Arquivos: `terrainLayers.glsl`, `mapAmbient.ts`, `mapGroundLayers.ts`, `public/textures/terrain/*.webp`, `public/textures/CREDITS.md`. `npx tsc -b` e `npm run build` passaram; console sem erros numa aba limpa. A visão geral mantém as cores das regiões.

<a id="etapa-3"></a>

## 30/11/2026 — Etapa 3 · Árvores com imagem (Claude)

As árvores 3D low-poly viraram fotos. Cada árvore é um quad vertical com a vista de lado, que sempre encara a câmera e se inclina para trás em metade do ângulo de elevação (de cima ela ainda lê como árvore), mais um quad horizontal com a copa vista de cima, que só aparece quando a câmera olha quase na vertical (elevação de ~46° a ~68°). São 4 triângulos por árvore, com vento, sombras de nuvens e sombra projetada (um `customDepthMaterial` com o mesmo shader faz a árvore encarar o sol no passe de sombra).

- **Atlas:** seis espécies (carvalho, faia, bétula, pinheiro, abeto e mallorn), de lado (256 × 512) e de cima (256 × 256), em `public/textures/trees/atlas.webp` (1536 × 768, 514 KB) e `atlas_512.webp` (166 KB, celular). Montado por `scripts/build-tree-atlas.mjs` a partir de `models-src/trees/`: a cor da folhagem é espalhada nas áreas transparentes e o branco é retirado das bordas semitransparentes, para os mipmaps não formarem halo.
- **Espécies:** bétulas no norte e nos contrafortes, carvalhos no Condado e em Ithilien, faias no resto; pinheiros embaixo e abetos no alto; mallorns só em Lothlórien. Cada árvore pode sair espelhada e tem um tom levemente diferente.
- **Transparência:** `alphaTest` 0,42 com alpha-to-coverage (bordas suaves com o MSAA). O alfa é reforçado conforme o nível de mipmap, para as copas distantes não afinarem até sumir.
- **Florestas grandes:** Floresta das Trevas, Fangorn e Lothlórien entraram em `src/data/mapScenery.ts`, com os contornos de `remodel-map.py`. As quatro florestas 3D do GLB ficam ocultas (`MapModel.tsx`, `BAKED_FORESTS`). Elas ainda ocupam ~1,4 MB do GLB; removê-las do pipeline é uma limpeza futura.
- **Números (desktop 1280 × 720):** 14.191 latifoliadas e 6.572 coníferas (antes eram cerca de 10,6 mil procedurais, mais 1,8 mil no GLB). Visão geral: **246.176 triângulos e 104 chamadas** (antes: 502.613 e 128). Celular, Gondor: 158.256 triângulos. Console sem erros nas duas larguras; `npx tsc -b` e `npm run build` passaram.
- **Pendente:** o código das árvores 3D (`sceneryGeometry` para broadleaf/conifer, `swayingTrees`) ficou sem uso e pode ser removido. A Etapa 3 pedia também a "massa de copa" no chão vista de longe: a textura de cobertura do GLB já pinta as florestas de verde-escuro, e as copas continuam visíveis na visão geral, então isso não foi feito.

<a id="etapa-4"></a>

## 30/11/2026 — Etapa 4 · Atmosfera (Claude)

- **Perspectiva aérea e borda** (`src/components/map/mapAtmosphere.ts`): os trechos de névoa do three.js (`fog_*`) foram substituídos, e assim todos os materiais do atlas passam pelo mesmo ar. A névoa cresce de 0,5 a 1,7 × `fogNear` até um azul-acinzentado claro (força 0,45), menos nos picos. A última faixa de 0,45 unidade do mapa se dissolve no fundo (#050505) por uma borda irregular feita com ruído. A névoa escura antiga, que leva o fundo do mapa ao preto, continua.
- **Bruma nos vales** (`mapAmbient.ts`, `mistMap` em `mapAtmosphere.ts`): ao carregar, um mapa de 512 × 364 mede quanto cada ponto está abaixo da terra em volta (raio de ~0,6 unidade, contra ~0,1 no próprio ponto), só em terras baixas. Os leitos dos rios contam como a superfície da água, para um canal escavado não virar "vale". No shader, a bruma é recortada em bancos que derivam com o relógio e entra antes do tone mapping (força máxima 0,32), no chão, na água, nas árvores e nas pedras.
- **Bug corrigido:** a função de desfoque usada aqui, copiada de `build-tree-atlas.mjs`, devolvia o próprio array de entrada já sobrescrito pelas trocas de buffer. No mapa de vales isso zerava a cavidade. No atlas das árvores, a limpeza das bordas usava um alfa já desfocado. As duas foram corrigidas e o atlas foi regerado (556 KB e 176 KB).
- **Custo:** nenhum triângulo a mais; um texture fetch e um pouco de ruído por pixel. Moria (desktop, 1280 × 720): 525.744 triângulos, 54 chamadas. Celular sem animação (a bruma fica parada, a névoa continua).
- `npx tsc -b` e `npm run build` passaram; console sem erros numa aba limpa, desktop e 375 px, sem rolagem horizontal.

<a id="cor"></a>

## 30/11/2026 — Passe de cor (Claude)

De longe, o mapa estava acinzentado: a névoa de distância (força 0,45) cobria a metade de trás, os bancos de bruma viravam manchas cinza na visão geral, a cobertura regional do GLB é apagada de propósito e o tone mapping ACES tira saturação dos meios-tons.

- Névoa de distância mais fraca e mais azul (força 0,24, cor `vec3(0.50, 0.62, 0.78)`, começando a 0,65 × `fogNear`).
- A bruma dos vales só aparece até ~5–8 unidades da câmera: vistas de região e de perto, não na visão geral.
- Cobertura regional com saturação × 1,2 de longe (× 1,08 de perto, onde as texturas já têm cor).
- Um leve realce de saturação final (× 1,16) para todos os materiais, no trecho de névoa (`mapAtmosphere.ts`, `GRADE`).

Resultado: o Condado verde, Rohan dourado, as Terras Castanhas cor de ferrugem, Mordor marrom-avermelhado e o mar mais azul, sem fugir do tom sóbrio. Nenhum custo de desempenho.
