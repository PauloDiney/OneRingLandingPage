# Atlas mais realista: plano e prompts para o Codex

Este documento continua o trabalho do atlas 3D (`/map/`). Cada etapa abaixo é um prompt pronto para colar no Codex, uma de cada vez, na ordem. Todos começam pelo **bloco de contexto** (cole-o junto, sempre).

Regra para todas as etapas: o Codex registra o que fez em `planejamento/atlas-log.md` (o que mudou, por quê, arquivos, números antes/depois, o que ficou pendente). Assim quem pegar depois (Claude ou outra pessoa) entende o caminho.

## Diagnóstico (27/11/2026)

Visto de longe, o mapa parece uma maquete de mesa. De perto (print do zoom em Edoras), os problemas são:

1. **Escala.** O mapa tem uns 2.000 km de largura, mas cada árvore tem o tamanho do salão de Edoras e as pedras são poliedros gigantes soltos na encosta.
2. **Textura do chão.** Uma imagem só, de 4096 px, esticada sobre o mapa todo. De perto ela fica borrada, e nas encostas íngremes aparece esticada em listras (UV plano).
3. **Montanhas.** Rocha cinza uniforme, sem neve nos picos e sem estratos.
4. **Rios e água.** Largura uniforme (parecem canais), a mesma cor do mar e uma ondulação repetida nos lagos.
5. **Atmosfera.** O mapa termina num retângulo seco no preto, sem névoa de distância nem bruma nos vales.
6. **Construções.** As miniaturas são primitivas simples (Edoras, Minas Tirith etc.).

---

## Bloco de contexto (cole no início de todo prompt)

```text
Projeto: site editorial "O Um Anel — Uma jornada pela Terra-média" (React 19, TypeScript, Vite multipage, three.js r186, @react-three/fiber 9, @react-three/drei 10, GSAP 3). Leia o README.md (seções "O atlas (/map/)" e "Armadilhas do GSAP") antes de tudo.

Como o atlas funciona hoje:
- Modelo: public/Models/Mapa3D.glb (gerado; NÃO edite à mão). Pipeline: python scripts/remodel-map.py → node scripts/refine-terrain.mjs (relevo em grade regular 1024×728, 16 blocos, rios como vales) → node scripts/optimize-map.mjs (quantização + meshopt; decoder embutido, nada de CDN). O mestre fica em models-src/Mapa3D.glb. refine-terrain recusa arquivo já refinado.
- Cena: src/components/map/MiddleEarthMap.tsx (Canvas com frameloop="demand"; luzes; relógio Ambient que pede quadros a 24 fps só no desktop e sem movimento reduzido; qualidade adaptativa que baixa o dpr e depois para o relógio se os quadros atrasarem).
- Relevo: MapModel.tsx carrega o GLB, mede o mapa (MapFit: groundAt por raio, heightAt rápido pela grade, waterLevel), aplica shaders do terreno (mapAmbient.ts: enhanceLand = nuvens, grão fino, rocha nas encostas) e cria os níveis de detalhe (mapTerrainLod.ts: 3 níveis por bloco, saias nas bordas internas; o bloco inteiro continua sendo o alvo de raio e das sombras).
- Vegetação: mapVegetation.ts gera (determinístico, semente 3019) árvores latifoliadas, coníferas e pedras; dados das florestas em src/data/mapScenery.ts (polígonos em espaço do atlas [x, z], x oeste→leste, z norte→sul, mapa x∈[-5,5], z∈[-3.55,3.55]); MapScenery.tsx desenha por blocos de 1,6 unidade, InstancedMesh "near"/"far" por distância. As quatro florestas grandes (Trevas, Fangorn, Lórien, Floresta Velha) também estão assadas no GLB.
- Luz: mapLighting.ts (sol baixo de oés-sudoeste, céu, contraluz, ambiente procedural PMREM, sombra 4096 ajustada ao mapa; o mapa de sombra é desenhado só durante a entrada e depois congelado: gl.shadowMap.autoUpdate = false).
- Ambiente: mapAmbient.ts (uniform uTime compartilhado, nuvens, vento nas árvores, água).
- Construções: mapMiniatures.ts (assadas no GLB por scripts/export-map-landmarks.mjs; mudou o desenho → rode remodel + refine + optimize, ou só refine se o mestre ainda não foi refinado).
- Debug: npm run dev, abra /map/?debug. No console: __atlas.camera.flyTo('moria'|'rohan'|'gondor'|'mordor'|'shire'|'rivendell'), __atlas.camera.focusPlace({ id, position: [x, z], view: { distance, elevation } }), __atlas.gl.info.render (triângulos e chamadas). Com ?debug o console mostra a contagem da vegetação.

Regras:
- Manter o design do site (fundo #050505, tom sóbrio e editorial), PT-BR com nomes brasileiros tradicionais, nada de imagens ou semelhança com os filmes.
- Nada de CDN em tempo de execução; assets ficam em public/. Texturas e sprites: CC0 (Poly Haven, ambientCG) ou geradas pelo usuário; cite a origem em public/textures/CREDITS.md.
- Desempenho: medir antes e depois com __atlas.gl.info.render.triangles e a fluidez, na visão geral, numa região (flyTo('moria')) e de perto (focusPlace Bri: position [-1.6, -1.43], distance 0.8). A visão geral não pode passar de ~700 mil triângulos; o GLB não deve crescer mais que 3 MB por etapa. Celular (compact) recebe metade.
- Shaders: usar onBeforeCompile sobre MeshStandardMaterial (como mapAmbient.ts), customProgramCacheKey único, uniforms compartilhados por ambient.uniforms.
- Não pôr transição CSS de transform em alvos do GSAP; GSAP dentro de gsap.context.
- Ao terminar: npx tsc -b e npm run build sem erros; console sem erros em /map/ (desktop e 375 px); escrever a entrada em planejamento/atlas-log.md; atualizar o README (seção do atlas). Não fazer commit sem o usuário pedir.
```

---

## Etapa 1: escala e acabamento de perto (rápida, maior ganho no zoom)

```text
[bloco de contexto]

Tarefa: o atlas visto de perto parece um brinquedo. Corrija a escala e o acabamento da vegetação e das pedras, sem mudar o visual de longe.

1. Pedras (mapVegetation.ts, kind 'rock'): hoje são poliedros escuros grandes e soltos nas encostas. Reduza o tamanho para 0.003–0.008, afunde 40% da altura no chão, achate (escala y 0.4–0.6), tinja com a cor da rocha do terreno (mais clara: #8a857c a #a39d92) e corte a quantidade pela metade. Elas só devem aparecer como textura fina de cascalho.
2. Árvores: a altura atual (0.022–0.048) deixa a árvore do tamanho do salão de Edoras. Reduza para 0.012–0.026 e aumente a densidade dos bosques (density × 1.6), para ler como mata e não como pontos soltos. Agrupe as árvores soltas dos campos em bosquetes (clump mais forte em noise(), menos árvores isoladas). Confira que nenhuma árvore fica dentro das clareiras (CLEARING) nem atravessa as construções.
3. Variedade: 3 a 4 tons de verde por espécie e variação de proporção (largura 0.7–1.3 da altura); as coníferas mais escuras e mais altas que largas.
4. Verifique de perto (focusPlace em Edoras: position [0.04, 0.72], distance 0.6) e de longe (visão geral) que nada ficou pior.

Critério de pronto: no zoom de Edoras, as árvores ficam claramente menores que o salão, as pedras não chamam atenção, e a visão geral continua com os bosques visíveis. Registre antes/depois (prints e triângulos) em planejamento/atlas-log.md.
```

## Etapa 2: textura do chão em camadas e rocha sem esticar (maior ganho de realismo)

**Antes desta etapa, você (usuário) baixa ou gera as texturas.** Se baixar do ambientCG ou do Poly Haven (CC0), pegue as versões "1K-JPG" de *Grass*, *Ground (dirt)*, *Rock* e *Snow*. Se gerar com IA, use os prompts do fim deste documento. Salve como:

```
public/textures/terrain/grass_albedo.jpg   grass_normal.jpg
public/textures/terrain/dry_albedo.jpg     dry_normal.jpg      (capim seco, Rohan)
public/textures/terrain/dirt_albedo.jpg    dirt_normal.jpg
public/textures/terrain/rock_albedo.jpg    rock_normal.jpg
public/textures/terrain/snow_albedo.jpg    snow_normal.jpg
```

1024 × 1024, repetíveis (*seamless*), JPG qualidade ~85.

```text
[bloco de contexto]

Tarefa: texturização em camadas ("splatting") do terreno, com rocha projetada de lado (triplanar) nas encostas e neve nos picos. As texturas estão em public/textures/terrain/ (veja os nomes no plano planejamento/atlas-realismo-codex.md, etapa 2).

1. Carregue as 5 texturas (albedo + normal) uma vez (TextureLoader, sRGB nos albedos, RepeatWrapping, anisotropia 8, mipmaps). Mantenha o mapa de cobertura atual do GLB (land cover) como "macro cor": ele dá as regiões (Rohan dourado, Mordor cinza, florestas).
2. Em mapAmbient.ts → enhanceLand, troque o grão procedural por um shader de mistura:
   - pesos por bioma a partir da cor macro (verde → grama, dourado → capim seco, marrom/cinza → terra), por inclinação (normal.y < ~0.7 → rocha), por altura (> ~0.24 e encostas suaves → neve, com ruído na borda) e por um ruído de baixa frequência que quebra as transições;
   - grama, capim e terra amostrados no plano xz com escala de ~120 repetições por unidade de atlas, misturando duas escalas (×1 e ×0.37 girada) para esconder a repetição;
   - rocha triplanar (projeções xy, zy e xz misturadas pela normal), escala ~60/unidade: acaba com as listras nas encostas;
   - o resultado final = mistura × (macro cor / luminância média da macro cor) com força ~0.6, para as regiões continuarem com o tom delas;
   - normais: misture os normal maps pelos mesmos pesos (whiteout blend) sobre a normal do terreno;
   - de longe (fwidth grande), desvaneça para a macro cor pura, para não cintilar.
3. Celular (compact): metade da resolução das texturas (gere cópias *_512.jpg ou reduza na carga) e sem triplanar (só a projeção xz).
4. Mantenha as nuvens (ambCloud) aplicadas por cima.

Critério de pronto: no zoom em Edoras e em Moria, o chão mostra grama e terra nítidas, as encostas mostram rocha sem listras, e o Caradhras (focusPlace [-0.24, -0.7]) tem neve. De longe o mapa continua com as cores das regiões. Desempenho dentro do orçamento. Registre em planejamento/atlas-log.md e atualize o README.
```

## Etapa 3: árvores com imagem (billboards) em níveis

**Antes desta etapa, você gera os sprites** (prompts no fim deste documento) e salva em `public/textures/trees/`: `oak.png`, `beech.png`, `birch.png`, `pine.png`, `fir.png`, `mallorn.png`. Cada PNG tem 512 × 1024, fundo transparente, a árvore inteira de lado, centralizada, com o pé na borda de baixo. Mais `*_top.png` (512 × 512), a mesma árvore vista de cima.

```text
[bloco de contexto]

Tarefa: trocar as árvores 3D low-poly por árvores com imagem (billboards), num sistema em três distâncias, mais realista e mais leve. Sprites em public/textures/trees/ (veja os nomes na etapa 3 do plano).

1. Monte um atlas de textura (em tempo de execução ou com um script em scripts/), com as vistas de lado e de cima de cada espécie. Mapeie as espécies: broadleaf → oak/beech/birch (sorteio por região: birch mais ao norte, oak no Condado e em Ithilien), conifer → pine/fir, Lothlórien → mallorn.
2. Distância média e de perto: cada árvore é um quad que encara a câmera no eixo vertical (billboard cilíndrico, no vertex shader, com InstancedMesh e atributos por instância: espécie, tamanho, tom), mais um quad horizontal com a vista de cima, cuja opacidade cresce quando a câmera olha de cima (o dot entre a direção da câmera e o eixo y). Use alphaTest 0.5 e alphaToCoverage (o Canvas já tem antialias). Mantenha o vento (swayingTrees: aplique o deslocamento no topo do quad) e as nuvens.
3. De longe (visão geral): as florestas (WOODS e as quatro assadas) viram "manchas de copa": desenhe no shader do terreno uma textura de copa (canopy) mascarada pelos polígonos, rasterizados num mapa de máscara 1024 × 728 em tempo de carga, com sombreamento pelo sol. As árvores individuais somem além de ~6 unidades da câmera (por bloco, como hoje em MapScenery.tsx).
4. Sombras: as árvores com imagem projetam sombra com alphaTest (customDepthMaterial com o mesmo alphaTest).
5. Remova as árvores 3D antigas (geometria near/far) quando o novo sistema estiver funcionando; mantenha as pedras.

Critério de pronto: de perto as árvores parecem fotos de árvores reais em escala; de cima não aparecem planos finos ou cruzes; de longe as florestas leem como massa de copa. Triângulos da vegetação abaixo de 100 mil no desktop. Registre em planejamento/atlas-log.md e atualize o README.
```

## Etapa 4: atmosfera (névoa de distância, bruma nos vales, borda que se dissolve)

```text
[bloco de contexto]

Tarefa: dar ar ao mapa.
1. Perspectiva aérea: no shader do terreno, da vegetação e da água, misture para um azul acinzentado (#8fa3b8 a 25–35%) conforme a distância da câmera, mais forte perto do horizonte do mapa. Substitua ou complemente o <fog> atual (MiddleEarthMap.tsx), que hoje só escurece para o preto.
2. Bruma nos vales: no terreno, onde a altura é baixa em relação à vizinhança (use heightAt da grade num mapa de "cavidade" pré-calculado em MapModel, 512 × 364), adicione névoa clara e suave, animada devagar com o relógio (uTime).
3. Borda do mapa: em vez do corte reto, desvaneça os últimos ~0.25 unidades do terreno e da água para o fundo #050505 com ruído (bruma nas bordas), sem deixar ver a espessura da maquete.
4. Tudo respeita compact e reduced motion (no celular, sem animação; a névoa continua).

Critério de pronto: na visão geral, as cordilheiras ao fundo ficam azuladas e a borda some em névoa; em Rohan e Gondor aparece bruma leve nos vales. Desempenho dentro do orçamento. Registre em planejamento/atlas-log.md e atualize o README.
```

## Etapa 5: água

```text
[bloco de contexto]

Tarefa: água mais real.
1. Rios: em scripts/refine-terrain.mjs, varie a largura do vale e da água pela importância do rio: o Anduin e o Brandevin largos, os afluentes estreitos. Calcule a importância pela área de drenagem (acumulação de fluxo no mapa de alturas) ou por uma lista de polígonos em src/data. Rode refine + optimize (lembre que refine exige o mestre não refinado: reconstrua com remodel-map.py a partir do backup, como no README). Confira que monumentos e lugares não afundam (o script já protege lugares e construções; confirme com a comparação de alturas descrita no log).
2. Cor: rios e lagos em verde-azulado mais claro que o mar; o mar escurece com a profundidade.
3. Brilho do sol: realce especular estreito na direção do sol (LIGHT.sun) com a ondulação do normal map.
4. Espuma: faixa clara e quebrada onde a água encontra a terra (pela diferença entre waterLevel e heightAt, num mapa de distância à costa calculado na carga).
5. Lagos: quebre a repetição da ondulação misturando duas escalas e direções.

Critério de pronto: Anduin e afluentes com larguras diferentes, costas com espuma, reflexo do sol visível no fim de tarde. Registre e atualize o README.
```

## Etapa 6: pós-processamento (só desktop, com qualidade adaptativa)

```text
[bloco de contexto]

Tarefa: acabamento de imagem. Adicione @react-three/postprocessing (e postprocessing) e, só no desktop:
- N8AO (ou SSAO), sutil: escurece as dobras do relevo e o pé das árvores;
- Bloom muito leve, só no brilho do sol na água;
- correção de cor: leve contraste e ToneMapping coerente com o atual (ACES, exposição LIGHT.exposure).
Integre com a qualidade adaptativa do Ambient (MiddleEarthMap.tsx): no primeiro sinal de lentidão desligue o AO; no segundo, baixe o dpr; no terceiro, pare o relógio. Com frameloop="demand", o EffectComposer precisa renderizar só quando a cena pede (verifique que não força 60 fps contínuos).
Critério de pronto: a imagem ganha profundidade sem perder fluidez nas máquinas comuns; celular sem pós-processamento. Registre e atualize o README.
```

## Etapa 7: construções (por último)

```text
[bloco de contexto]

Tarefa: melhorar as miniaturas em src/components/map/mapMiniatures.ts (Edoras, Minas Tirith, Orthanc, Barad-dûr, Valfenda, Bri, Vila dos Hobbits, Argonath, Portão Negro, Caras Galadhon). Mais detalhe de forma (telhados com beiral, muralhas com ameias, escadarias, o salão dourado de Meduseld com o telhado de palha e o ouro), proporções baseadas nos livros (nada dos filmes), texturas de pedra e madeira já existentes. Mantenha a escala ampliada (devem ser identificáveis na vista regional) e o orçamento de triângulos (cada construção < 8 mil). Depois rode o pipeline (remodel → refine → optimize) para assá-las no GLB.
Critério de pronto: no zoom de cada lugar, a construção é reconhecível e bem-acabada. Registre e atualize o README.
```

---

## Prompts para gerar os assets (IA de imagem)

**Texturas de chão** (quadradas, 1024 × 1024, *seamless*, vistas de cima, sem sombra direcional):

- Grama: `seamless tileable texture of short temperate meadow grass seen from directly above, natural muted green, small clover and soil patches, even diffuse lighting, no shadows, photorealistic, 1024x1024`
- Capim seco: `seamless tileable texture of dry golden steppe grass seen from directly above, muted ochre and straw tones, even diffuse lighting, no shadows, photorealistic`
- Terra: `seamless tileable texture of bare brown earth with small pebbles and dry roots, seen from directly above, even diffuse lighting, no shadows, photorealistic`
- Rocha: `seamless tileable texture of weathered grey granite rock face with subtle horizontal strata and lichen, even diffuse lighting, no shadows, photorealistic`
- Neve: `seamless tileable texture of wind-packed mountain snow with faint ice crust, seen from above, even diffuse lighting, photorealistic`

Os normal maps podem ser gerados a partir dessas imagens com uma ferramenta gratuita (NormalMap-Online, Materialize). Ou baixe tudo pronto do ambientCG / Poly Haven (CC0).

**Árvores** (PNG com fundo transparente; uma árvore por imagem):

- Vista de lado (512 × 1024): `single [oak | beech | birch | scots pine | silver fir] tree, full tree from base of trunk to top, side view, centered, isolated on transparent background, natural soft daylight from the left, photorealistic, no ground, no shadow`
- Vista de cima (512 × 512): `the same [species] tree seen from directly above, top-down canopy view, centered, isolated on transparent background, soft daylight, photorealistic`
- Mallorn (Lothlórien): `single tall mallorn tree from Tolkien's books, smooth silver-grey bark, canopy of pale golden leaves, full tree side view, centered, isolated on transparent background, photorealistic, not resembling any film`

Salve com os nomes das etapas 2 e 3.
