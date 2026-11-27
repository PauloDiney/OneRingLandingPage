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
