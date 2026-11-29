# Perdido — prompts de imagem (água, Caatinga e Manguezal)

Baseado em `docs/PERSONAGENS_PROMPTS.md` (mesmo bloco de estilo e mesmo fluxo) e em `Perdido_Expansao_de_Biomas.docx`.

## Como usar

1. Anexe em **todas** as gerações um print do jogo atual (chão, árvores e água da Mata Atlântica) como **referência de estilo**.
2. Gere **uma folha por vez**. Nas seguintes, anexe também a primeira folha aprovada do mesmo bioma.
3. Cole o **Bloco de estilo** e, depois, o prompt da folha.
4. Cada folha vem com fundo branco liso e peças separadas por espaço branco (é como as ferramentas de recorte trabalham).
5. As folhas de **água** são **estáticas**: a correnteza, as cristas de onda, os brilhos e a marola são desenhados por código (`waterAnim.js`). Por isso os prompts proíbem riscos de correnteza e ondas desenhadas.

## Bloco de estilo (cole no início de cada prompt)

```
Use the attached image ONLY as an art-style reference: same pixel density, same tile scale (32x32 px per tile), 1-pixel dark outline for objects (no outline on ground tiles), limited palette, top-down 3/4 view, light from the upper left. Pure white background, no cast shadows on the background, no text, no numbers, no grid lines, no watermark. Each piece clearly separated by white space, all pieces the same scale.
```

---

## PARTE A — Refazer água (rio, mar, lago e enchente)

> Restrição de cor para a leitura por código: **água** = tons em que o azul é maior que o vermelho (3 tons: escuro, médio, claro; a faixa rasa junto da costa fica em torno de `#79D3DA`). **Espuma e areia molhada** = tons em que o vermelho é maior que o azul. Não use azul em espuma nem em areia.

### A1. Transição areia ↔ mar/lago (substitui `sand_water`)

```
Pixel art tileset of seamless 32x32 tiles for a sandy tropical beach meeting calm shallow sea water, top-down 3/4 view. Pieces on a white background, in a neat row-by-row layout: 1 full-water center tile (3 slightly different variants), 1 full-sand tile (3 variants), 4 straight shoreline edges (water on the top, right, bottom, left side), 4 outer corners (water in one corner only), 4 inner corners (sand in one corner only). Each shoreline piece has: shallow light turquoise band next to the sand, a thin irregular white foam line, a narrow strip of dark wet sand, then dry sand. Shorelines are organic and slightly wavy, never straight rulers, and every piece connects seamlessly with its neighbors. Calm flat water: NO drawn waves, NO streaks, NO sparkles, NO ripples (animated by code). Water in exactly 3 blue tones, foam off-white, wet sand brown-tan, dry sand pale yellow-tan.
```

### A2. Transição grama/terra ↔ rio (margem de rio)

```
Pixel art tileset of seamless 32x32 tiles for a freshwater river bank, top-down 3/4 view. Same layout as a beach shoreline set but with a muddy bank instead of sand: 1 full river-water center tile (3 variants), 4 straight bank edges, 4 outer corners, 4 inner corners, for water meeting green grass through a narrow strip of dark wet mud with a few small stones and short reeds. Slightly darker, greener-blue water than the sea set, in exactly 3 blue tones, with a thin pale foam line only where water touches the mud. Calm flat water: NO drawn current streaks, NO waves, NO sparkles (animated by code). Organic wavy banks, every piece connecting seamlessly.
```

### A3. Enchente (água de cheia sobre o chão)

Problema atual: a enchente não parece natural. Ideia: água barrenta rasa, sem margem dura, com o chão aparecendo por baixo.

```
Pixel art tileset of flood water spreading over grass and dirt ground after heavy rain, top-down 3/4 view, 32x32 px tiles. Muddy brown-tan flood water, semi-opaque look, shallow, with the ground and grass tips faintly visible through it. Pieces on a white background: 1 full flooded center tile (4 variants), 4 straight flood edges, 4 outer corners, 4 inner corners, plus 6 irregular puddle-shaped blobs (small, medium, large) that fade into the ground. Edges are soft and irregular, with a thin darker wet-soil rim and a few floating leaves and twigs; NO hard blue shoreline, NO foam wall, NO waves, NO streaks (animated by code). Color of the water: muted brown-green mud, clearly different from the clean blue river and sea.
```

### A4. Detalhes soltos de água (opcional)

```
Pixel art sprite sheet of small loose water details, top-down 3/4 view, each on its own 32x32 area on a white background: 4 lily pads with and without a small pink flower, 4 small reed clumps standing in shallow water, 4 half-submerged stones with a thin foam ring, 3 floating logs/branches, 3 small floating leaf groups. Same style as the attached reference.
```

---

## PARTE B — Caatinga na estiagem

> Paleta: ocres, terra avermelhada, cinza-esverdeado seco. Pouquíssimo verde. Variante chuvosa: só manchas pequenas e esparsas de grama verde (B4).

### B1. Terrenos e transições (5 terrenos)

```
Pixel art ground tileset for the Brazilian Caatinga during the dry season, seamless 32x32 px tiles, top-down 3/4 view. On a white background, 5 terrains, each as 3 slightly different seamless variants: (1) cracked dry red-ochre earth with fine cracks, (2) compacted packed dirt with small pebbles, (3) pale sandy dry riverbed with ripple marks, (4) flat gray-pink granite rock slab (lajedo) with thin fissures, (5) sparse dry yellow-brown grass on cracked soil. Then, for terrain (1) meeting terrain (5), and for (1) meeting (3): 4 straight edge pieces, 4 outer corners and 4 inner corners each, with an irregular organic border. No water, no green leaves, no shadows.
```

### B2. Vegetação da estiagem (6 espécies)

```
Pixel art vegetation sprite sheet for the Brazilian Caatinga in the dry season, top-down 3/4 view, same scale as the attached trees (a tree is about 2-3 tiles tall). One sprite per plant on a white background with generous spacing: (1) mandacaru, tall columnar cactus with 3-5 upright arms; (2) xiquexique, low sprawling cactus with flat segmented pads; (3) umbuzeiro, wide umbrella-shaped tree with sparse leaves; (4) juazeiro, rounded dense green evergreen tree casting a clear shade (the only noticeably green tree); (5) jurema, thorny shrub with thin bare branches and a few leaves; (6) licuri, short palm with an arching crown of stiff gray-green fronds. Dry, ochre and gray-green palette, thorns visible as tiny dark dots, 1-pixel dark outline.
```

### B3. Rochas e obstáculos (2)

```
Pixel art sprite sheet, Caatinga rocks and obstacles, top-down 3/4 view, on a white background: (1) a large granite outcrop (lajedo) mass, about 3x2 tiles, pink-gray with cracks and dry lichen, plus a medium and a small boulder variant; (2) a dense thorny dry thicket/brush barrier about 2x1 tiles, with spiky gray branches. 1-pixel dark outline, light from the upper left.
```

### B4. Variante chuvosa do terreno (pouca grama verde)

```
Pixel art ground tileset, same cracked red-ochre Caatinga earth as the attached dry-season sheet, but just after rain, seamless 32x32 px tiles, top-down 3/4 view. On a white background: 6 tile variants of darker, damp ochre earth with only a FEW small, sparse patches of fresh light green grass (never covering more than 20% of the tile), 4 variants with tiny green sprouts between cracks, and 3 small muddy puddle tiles. Keep the same layout, edges and palette base as the dry sheet so tiles can swap seamlessly.
```

---

## PARTE C — Manguezal

> Água salobra: mais turva e esverdeada que a do rio. As marés são por código; as folhas trazem os estados fixos (seco, raso, fundo).

### C1. Terrenos e transições (6 terrenos)

```
Pixel art ground tileset for a Brazilian mangrove (manguezal) estuary, seamless 32x32 px tiles, top-down 3/4 view. On a white background, 6 terrains, each as 3 slightly different seamless variants: (1) firm dark gray-brown mud, (2) deep soft mud, glossy and darker, with small bubbles, (3) pale sand bank, (4) shallow brackish channel water, murky green-brown, (5) deep brackish channel water, darker, (6) oyster bank, a muddy tile covered with small gray-white oyster shells. Then transition sets (4 straight edges, 4 outer corners, 4 inner corners, organic borders) for: firm mud meeting shallow channel, shallow channel meeting deep channel, and firm mud meeting sand. Water is calm and flat: NO drawn waves, NO streaks, NO sparkles (animated by code).
```

### C2. Vegetação do manguezal

```
Pixel art vegetation sprite sheet for a Brazilian mangrove, top-down 3/4 view, same scale as the attached trees. One sprite per plant on a white background with generous spacing: (1) red mangrove (mangue-vermelho) with a dense green crown and arching prop roots (stilt roots) going into the mud; (2) black mangrove (mangue-preto) with a rounded crown and many small vertical breathing roots (pneumatophores) around the trunk; (3) white mangrove (mangue-branco) with a lighter green crown on a slender trunk; (4) button mangrove (mangue-de-botão) as a low shrub with small round fruits; (5) mangrove fern (samambaia) clump; (6) a small propagule seedling stage (a thin green stick sprouting from the mud). Wet dark roots, green-olive foliage, 1-pixel dark outline.
```

### C3. Obstáculos e recursos do manguezal

```
Pixel art sprite sheet, mangrove obstacles and resources, top-down 3/4 view, on a white background: (1) a tangled mass of mangrove roots as a solid obstacle, about 2x1 tiles, 2 variants; (2) a half-buried driftwood log in mud; (3) a small cluster of oysters on a root; (4) a fallen propagule (single, sprouted); (5) a wooden stake with a fishing basket trap (covo) in shallow water. 1-pixel dark outline, light from the upper left.
```

---

## Conferir antes de enviar as imagens

- Fundo branco liso e peças sem se tocar (as ferramentas separam por espaço branco).
- Mesma escala dos assets atuais (tile de 32 px).
- **Água sem riscos de correnteza, ondas ou brilhos desenhados.**
- Tons: água com azul > vermelho; espuma e areia molhada com vermelho > azul.
- Bordas orgânicas que se encaixam nas quatro direções.
