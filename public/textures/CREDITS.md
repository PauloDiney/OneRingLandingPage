# Texturas

## terrain/

`grass`, `dry`, `dirt`, `rock` e `snow` (`*_albedo.webp` e `*_normal.webp`, 1024 × 1024, repetíveis).

- Cor: imagens geradas por IA para este projeto (novembro de 2026), a partir dos prompts em `planejamento/atlas-realismo-codex.md`.
- Normais: geradas a partir das imagens de cor com o NormalMap-Online (cpetry.github.io/NormalMap-Online).
- Os normais de grama, capim seco, terra e rocha saíram fortes: use-os com intensidade baixa no shader (normalScale ≈ 0,4).
- As versões locais `*_512.webp` para celular derivam desses mesmos arquivos. Os albedos foram reduzidos em luz linear. Para as normais, os canais horizontais foram decodificados, os vetores foram filtrados em blocos de 2 × 2 pixels e normalizados antes da gravação.
- Servidas em WebP (cor a qualidade 85, normais a 75): 3,9 MB no desktop e 1,0 MB no celular, contra 5,6 MB e 1,7 MB em JPG. Os normais, usados com intensidade 0,4, toleram a compressão mais forte.
