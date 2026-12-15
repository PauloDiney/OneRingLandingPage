---
name: middle-earth-3d
description: "Rules for any 3D work in this repository (the Middle-earth site): React Three Fiber scenes, three.js materials, lights, shaders, terrain, fog, clouds, grass, weather, GLB models, cameras driven by scroll. Read it BEFORE the threejs-* and procedural-* skills, and before creating or changing a Canvas, a shader, a model or a landscape. Use for cena 3D, paisagem, terreno, névoa, modelo, artefato, atlas, mapa."
---

# 3D neste projeto

Aprenda o projeto primeiro. Use as outras skills depois. Preserve a arquitetura sempre.

## Prioridade quando houver conflito

1. O código existente do projeto.
2. Esta skill (`middle-earth-3d`).
3. As skills `threejs-*` (CloudAI-X), escritas para o three.js r186, o mesmo do projeto.
4. As skills `procedural-*` (CK42BB), escritas para o r170 e com WebGPU em primeiro lugar.

As skills são conhecimento, não dependências. Nada delas entra no `package.json` nem é copiado
inteiro para `src/`. Elas também não autorizam reescrever o 3D que já existe.

## Stack

- React 19 + TypeScript + Vite multipágina (sem React Router).
- three.js 0.186 com `WebGLRenderer` (WebGL2) e GLSL.
- React Three Fiber 9.8 e Drei 10.7.
- GSAP 3.15 + ScrollTrigger, sempre importados de `src/lib/gsap.ts`.
- `meshoptimizer` só nos scripts de build (`scripts/optimize-map.mjs`).

**Não migrar** para `WebGPURenderer`, TSL ou three.js imperativo, a menos que o usuário peça com
todas as letras. Os exemplos WebGPU/WGSL servem de referência: leve a ideia para R3F + WebGL2 + GLSL.

## Como o projeto já resolve cada coisa

Leia o arquivo antes de criar algo parecido.

| Tema | Onde | O que faz |
|---|---|---|
| Canvas do atlas | `src/components/map/MiddleEarthMap.tsx` | `frameloop="demand"`, DPR até 1,5 (1,25 no celular), sombra desenhada na entrada e congelada, `gl.compile` antes de revelar, boundary de erro |
| Relógio ambiente | `MiddleEarthMap.tsx` (`Ambient`) | 24 quadros por segundo; mede o custo, baixa o DPR e depois para. Desligado no celular e com movimento reduzido |
| Terreno | `MapModel.tsx`, `mapTerrain.ts`, `mapGroundLayers.ts`, `terrainLayers.glsl` | relevo do GLB, material por altura, inclinação e lugar, via `onBeforeCompile` |
| LOD do terreno | `mapTerrainLod.ts` | só o índice muda; os vértices são compartilhados; saias tapam as frestas |
| Luz | `mapLighting.ts` | um sol, um céu, uma contraluz e um ambiente gerado com `PMREMGenerator` (sem HDR para baixar); `fitShadow` ajusta a câmera da sombra |
| Atmosfera | `mapAtmosphere.ts` | perspectiva aérea, borda que se dissolve, bruma dos vales |
| Nuvens, vento, água | `mapAmbient.ts` | um relógio único (`uTime`) compartilhado por todos os shaders |
| Vegetação e pedras | `mapVegetation.ts`, `MapScenery.tsx` | posição determinística; `InstancedMesh` por bloco de 1,6 unidade, para o culling funcionar |
| Árvores | `mapTrees.ts` | fotos que encaram a câmera, 4 triângulos cada, um atlas de textura |
| Câmera livre | `mapCamera.ts` | GSAP move a câmera real; limites próprios; nada por quadro passa pelo React |
| Estúdio de objetos | `src/components/ArtifactsPage/scene/` | um Canvas fixo para a página inteira; o scroll escolhe o conjunto e o plano da câmera; luz feita girando o ambiente |
| Fumaça 2D | `src/components/ShadowPage/smoke.ts` | shader WebGL puro, sem three.js: o caminho certo quando só se precisa de um efeito plano |
| Objeto por ray marching | `src/components/Ring/ringRenderer.ts` | o Um Anel da página inicial, também sem three.js |

### Duas armadilhas

- **`mapAtmosphere.ts` troca os trechos de névoa do three.js (`ShaderChunk`) ao ser importado**, e
  isso vale para todo material da página. Nunca importe nada de `src/components/map/map*.ts` em
  outra cena sem conferir se esse arquivo vem junto: a outra cena ganharia a borda e a bruma do atlas.
- **Variantes de `onBeforeCompile` precisam de `customProgramCacheKey`.** A chave padrão é o texto da
  função. Duas variantes que só diferem pelo valor de uma variável externa recebem o mesmo programa.

## Estilo

Cinematográfico, editorial, sofisticado, contido, realista, atmosférico. Preto quase puro
(`#050505`), branco quente, pedra e metal. O dourado é raro.

**Nunca:** neon, cyberpunk, HUD de jogo, interface de RPG, magia exagerada, excesso de bloom,
excesso de partículas. Também nunca a imagem dos filmes: nem objeto, nem ator, nem cenário.

## Paisagem

- Serve para contar a história pelo ambiente. Não é fase de jogo.
- O usuário, em geral, **não** controla a câmera livremente. Nas páginas narrativas, o scroll e o
  GSAP conduzem câmera e ambiente. O atlas é a exceção.
- Componha em três planos quando precisar de profundidade:
  - **frente:** rochas, terreno, capim;
  - **meio:** colinas, ruínas, árvores;
  - **fundo:** montanhas, névoa, céu.
- Só a frente merece detalhe. O fundo pode ser um plano com gradiente.
- Na página Artefatos a regra é 20% cenário e 80% objeto. Em A Sombra, o mundo pode dominar.

## Objeto e modelo

- **Não finja um artefato detalhado com primitivas.** Primitiva serve para pedestal, fundo, rocha
  distante, luz, silhueta no escuro, e para a peça cuja forma real é a própria primitiva (um
  Palantír é uma esfera; o Um Anel é uma aliança lisa).
- Modelo complexo vem em GLB/glTF, segue o padrão de `scripts/optimize-map.mjs` (quantização +
  meshopt) e é carregado com `useGLTF(url, false, true)`: sem Draco e sem CDN.
- Pense em contagem de polígonos, compressão de textura e LOD antes de aceitar o arquivo.
- Sem modelo, use uma imagem de alta qualidade, com o espaço para o modelo já previsto.

## Luz e sombra

- Poucas luzes, bem colocadas. A direção da luz faz parte da composição.
- Nada de várias `pointLight` "para ficar bonito".
- Metal só fica bom com algo para refletir: gere um ambiente pequeno com `PMREMGenerator`.
- Sombra custa caro. Ligue só quando aparece na imagem, e congele
  (`shadowMap.autoUpdate = false`) quando nada se move. Decida em separado para desktop e celular.

## Shader

- Precisa de uma razão concreta. Se `MeshStandardMaterial` ou `MeshPhysicalMaterial` resolvem, use.
- Para acrescentar algo a um material pronto, prefira `onBeforeCompile`, como o atlas faz.
- Reaproveite o ruído de `mapAmbient.ts` (copie a função GLSL, não importe o módulo: veja acima).
- Nada de ray marching volumétrico caro só porque existe um exemplo.

## Desempenho

Avalie sempre: triângulos, draw calls, custo do shader, memória de textura, overdraw, DPR, tamanho do
mapa de sombra e número de luzes. No desenvolvimento, leia `gl.info.render`.

Prefira `InstancedMesh`, LOD, geometria e material compartilhados, atlas de textura, culling por
distância e por frustum.

- `frameloop="demand"` por padrão, com `invalidate()` quando algo muda.
- **Nunca use estado do React dentro de `useFrame`.** Valores por quadro vivem em refs, uniforms e
  transforms.
- Descarte no cleanup tudo o que você criou: geometrias, materiais, texturas, render targets.
- Desempenho vem antes de densidade (capim, partículas, nuvens).

**Celular:** menos geometria, instâncias e partículas, texturas menores, sombras reduzidas ou
ausentes, nuvens simples, nenhum pós-processamento, DPR menor. Uma imagem parada é uma resposta
válida. Não sacrifique quadros por segundo para igualar o desktop.

## Movimento reduzido

Com `prefers-reduced-motion: reduce` (`src/lib/media.ts`), pare ou reduza vento, nuvens, partículas,
câmera e parallax. O conteúdo continua completo.

## Pacote

- Cada página tem seu próprio entry. Uma página sem three.js não pode baixar three.js.
- Não importe cena 3D em componente global (Navbar, Footer, `lib/`).
- Carregue a cena com `lazy(() => import(...))` quando a página existir bem sem ela.
- O texto nunca fica só no canvas: todo dado existe em HTML, e a página funciona sem WebGL.

## Quando usar cada skill procedural

| Skill | Serve para | Cuidado neste projeto |
|---|---|---|
| `procedural-landscapes` | FBM, ridged multifractal, domain warping, mapas de altura, materiais por inclinação, água | o atlas já tem terreno e LOD próprios; use em fundos e cenas novas |
| `procedural-clouds` | céu, camadas de nuvens, névoa distante | use o caminho de billboard ou malha (WebGL2), não o volumétrico |
| `procedural-grass` | campos de Rohan, vento, densidade, distância de corte | comece por `MapScenery.tsx`; nunca centenas de milhares de folhas por padrão |
| `procedural-weather` | névoa, cinza, poeira, chuva, neve | só na cena que precisa, nunca no site inteiro |

Os `SKILL.md` procedurais citam o three.js r170 por CDN. Ignore a CDN e confira a API no r186 com as
skills `threejs-*`.

## Direção futura (não implementar sem pedido)

Um `LandscapeScene` reutilizável, com presets `shire`, `rivendell`, `moria`, `rohan`, `gondor`,
`mordor` e `shadow`. Cada preset definiria terreno, paleta, névoa, céu, sol, vegetação, partículas,
câmera, vento e atmosfera. WebGPU pode ser estudado um dia como melhoria progressiva ou numa cena
isolada, e somente se o usuário pedir.

## Antes de dar por pronto

`npm run typecheck`, `npm run build`, console sem erros, nenhum 404, celular, movimento reduzido, sem
WebGL, sem rolagem horizontal, e memória estável ao entrar e sair da cena.
