# Artefatos: identidade e imagens

## O que torna esta página diferente das outras

| Página | Como conta |
|---|---|
| A Crônica | **Anos e relíquias**: objetos pequenos sobre o preto |
| Povos | **Mãos e origens** |
| A Sombra | **Sinais** do que o mal deixou |
| **Artefatos** | **Matéria**: começa perto demais e se afasta até o objeto aparecer |

A regra da página é **20% cenário, 80% objeto**. Primeiro vem o aço, a pedra ou o elo da malha. Só depois vem a peça inteira.

## O que já está pronto sem imagem

- **O Um Anel** e o **Palantír** são 3D de verdade. As duas formas são exatas: uma aliança lisa e uma esfera.
- **O Frasco de Galadriel** usa a foto que já existe no site (`PageStart/ThreadLightStart`).
- **Os fragmentos de Narsil** usam a foto da Crônica.
- **As sete fotos abaixo já chegaram** e estão em `public/images/Artifacts/`. Sem a foto, a peça volta a ser um desenho de contorno.
- **As espadas agora são modelos 3D** (`scene/forge.ts` para a forma, `scene/engraving.ts` para as gravações). As medidas saíram destas fotos. As fotos das espadas continuam em uso para quem está sem WebGL e no índice da página.
- **Sem WebGL, as três fotos de Andúril formam um plano só**: `swordPull.ts` alinha lâmina, guarda e espada inteira e recua entre elas. Se uma delas mudar, é preciso ajustar os pontos de encaixe (`LENS`) nesse arquivo.

## As imagens: 6 essenciais e 1 opcional

### Como gerar

- **Fundo preto puro** e nenhum cenário. A página é preta, e a borda da foto não pode aparecer.
- **Uma luz só, lateral e fria.** O dourado fica reservado ao Anel.
- **As três imagens de Andúril precisam ser a mesma espada.** Gere a inteira primeiro e use-a como referência nas duas de detalhe.
- **Prompts em inglês.** Cole o **bloco de estilo** no fim de cada um e use o **bloco negativo** se a ferramenta tiver esse campo.
- Salve com o nome indicado e me mande. Eu recorto, converto para WebP e encaixo em `public/images/Artifacts/`.

### Bloco de estilo (cole no fim de todo prompt)

> museum catalogue photograph of a single ancient object, pure black seamless background, one narrow cool side light drawing the edge of the material, deep shadows, real metal with fine scratches and honest wear, macro lens detail, restrained, quiet, photorealistic, fine grain, original design not based on any film adaptation, no text

### Bloco negativo

> hands, people, stand, pedestal, table, smoke, sparks, fire, particles, glow, magic aura, glowing runes, readable letters, film replica, movie prop, wooden plaque, red cloth, parchment, fantasy game item, gems everywhere, skull, dragon ornament, text, logo, watermark, frame, border, illustration, 3d render look, oversaturated colors

---

### 01 · Andúril inteira

- **Arquivo:** `anduril.png`
- **Formato:** retrato **9:16** ou mais alto, a espada em pé, **ponta para baixo**, inteira no quadro e centralizada.

> A long straight two-handed knight's sword hanging perfectly vertical with the point down, the whole sword visible from pommel to tip and centered, plain bright steel blade with a narrow fuller, simple slightly curved crossguard, dark leather grip, round pommel, along the blade a faint engraving in this order from the guard down: a crescent moon, then exactly seven small stars in a line, then a rayed sun, seen exactly from the front

### 02 · Andúril, macro da lâmina

- **Arquivo:** `anduril-blade.png`
- **Formato:** paisagem **16:9**. É a primeira coisa que se vê: tela cheia de aço.

> Extreme macro of a polished steel sword blade filling the entire frame edge to edge, the fuller running vertically, a small engraved crescent moon and stars partly visible in the steel, hairline scratches, a single soft band of cool light sliding across the metal, shallow depth of field

### 03 · Andúril, macro da guarda

- **Arquivo:** `anduril-hilt.png`
- **Formato:** paisagem **16:9**, a guarda no centro.

> Extreme close-up of the crossguard of the same sword where blade, steel guard and dark leather grip meet, point down, the guard crossing the frame horizontally in the center, worn leather stitching, tiny nicks in the steel

### 04 · Ferroada

- **Arquivo:** `sting.png`
- **Formato:** o mais **panorâmico** possível (21:9), a lâmina deitada, **ponta para a direita**, de um lado ao outro.

> A small elven long knife lying perfectly horizontal, the point to the right, spanning the whole width of the frame, slender leaf-shaped double-edged blade, simple curved guard, pale worn grip, the faintest cold blue reflection on the very edge of the steel, seen exactly from the side

### 05 · Glamdring

- **Arquivo:** `glamdring.png`
- **Formato:** retrato **9:16** ou mais alto, ponta para baixo. Precisa ser claramente outra espada: mais antiga e mais larga que Andúril.

> An ancient elven longsword from a lost city hanging vertically with the point down, whole sword visible and centered, broad leaf-shaped blade slightly wider toward the point, crescent-shaped guard, finely wrapped pale grip, small plain pommel, older and more elegant than a knight's sword, seen exactly from the front

### 06 · Cota de mithril, macro

- **Arquivo:** `mithril.png`
- **Formato:** paisagem **16:9**. Só textura, **sem mostrar a roupa inteira nem a borda**.

> Extreme macro of incredibly fine silver chainmail filling the entire frame edge to edge, thousands of tiny perfectly linked rings flowing like silk cloth in soft folds, bright silver that never tarnishes, raking light from the upper right, the lower left falling into deep shadow

### 07 · Palantír (opcional)

- **Arquivo:** `palantir.png`
- **Formato:** quadrado **1:1**. Só aparece para quem está sem WebGL, no lugar da cena 3D.

> A perfect sphere of polished black crystal, seamless, resting in darkness, one tall narrow window reflected on its left edge, a very faint dull ember deep inside
