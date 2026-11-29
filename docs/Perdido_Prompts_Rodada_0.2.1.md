# Perdido — prompts de imagem da rodada 0.2.1

Mesmo fluxo de `Perdido_Prompts_Imagens.md`: **uma folha por vez**, fundo branco liso, peças separadas por espaço branco, todas na mesma escala.

## Como usar

1. Anexe em **todas** as gerações um print do jogo atual como **referência de estilo** (chão, árvores, o lajedo e a Caatinga).
2. Cada folha diz **o que mais anexar** (referência de tamanho).
3. Cole o **Bloco de estilo** e, em seguida, o prompt da folha.
4. Nas folhas seguintes do mesmo tema, anexe também a primeira folha aprovada.
5. Salve com o **nome de arquivo** indicado em cada folha. Eu corto, reduzo e ligo ao jogo.
6. Depois de gerar cada folha, confira: fundo branco, sem sombra projetada, sem texto, peças com o mesmo contorno de 1 px e a mesma paleta do jogo.

## Bloco de estilo (cole no início de cada prompt)

```
Use the attached image ONLY as an art-style reference: same pixel density, same tile scale (32x32 px per tile), 1-pixel dark outline for objects (no outline on ground tiles), limited palette, top-down 3/4 view, light from the upper left. Pure white background, no cast shadows on the background, no text, no numbers, no grid lines, no watermark. Each piece clearly separated by white space, all pieces the same scale.
```

---

# FOLHA A — Abrigos de animais (Caatinga)

Para os bichos se abrigarem de dia e na chuva (e para a cascavel e o escorpião terem onde ficar). O jogo já tem escorpião nascendo rente a pedras e lajedos.

**Anexe também:** `assets/caatinga/lajedo.png` (132×44 px) e `assets/caatinga/caveira_boi.png`.
**Arquivo:** `abrigos_caatinga.png`

```
Pixel art, three separate props for a dry Brazilian caatinga, top-down 3/4 view, on a pure white background, well separated:
(1) "lajedo com toca": the same pink-grey granite rock slab as the attached lajedo, same width (about 132 px) and same colors, but with a dark low cave mouth at the base of the front face (an arch about 36 px wide and 18 px tall), the inside of the opening almost black with a hint of sandy floor, a few cracks and small loose stones at the entrance. Show 2 variants: one with the opening on the left of the slab, one on the right.
(2) "pedra com fresta": a medium granite boulder about 48 px wide and 36 px tall, with a narrow dark crevice at its base where a small animal could shelter, a small shadow inside the gap, sand and tiny pebbles at the entrance. 2 variants.
(3) "toca no chão": a small burrow entrance dug in dry cracked red-brown earth, about 28 px wide and 14 px tall, a dark half-moon hole with a mound of loose soil in front and a few small footprints. 3 variants, one with a few dry grass blades.
Same scale between pieces (the boulder is smaller than the slab, the burrow is the smallest). Granite is pinkish-grey, soil is warm orange-brown like the attached image.
```

**Regra de uso:** a abertura precisa ser escura e legível; o código desenha o bicho "entrando" e some com ele por trás da pedra.

---

# FOLHA B — Ninhos e ovos

Os ovos de **calango** ficam enterrados (cova no solo ou fenda protegida; de 2 a 8 por ninho): só se vê um montinho discreto e, cavando, a cova aberta. Os ovos são desenhados por código (um sprite de ovo repetido), por isso a cova vem **vazia** e o ovo vem **separado**. O mesmo vale para o **ninho de coruja**: sprite do ninho vazio e os ovos entram por código.

**Anexe também:** `assets/environment/tree_stump.png` (ou o toco que o jogo usa para a coruja pousar) e, se tiver, a folha da coruja com o ovo (`assets/animals/coruja.png`).
**Arquivo:** `ninhos.png`

```
Pixel art, four groups of props on a pure white background, top-down 3/4 view, small scale, well separated:
(1) "calango nest, covered": a small mound of disturbed reddish-brown dry earth about 22 px wide and 10 px tall, with a few tiny pebbles and one or two dry grass blades. It must look subtle, like a hiding place, not an object. 3 variants.
(2) "calango nest, opened": the same small hole dug in dry cracked red-brown earth, about 26 px wide and 12 px tall, with the soil pushed to the sides and the hole EMPTY and dark inside (no eggs drawn). 2 variants.
(3) "lizard egg": a single small elongated leathery whitish-cream egg, about 9 px wide and 7 px tall, soft shading, 1-pixel outline. Draw it alone, 3 slightly different variants, on white.
(4) "owl nest, empty": a hollowed tree stump with a dark hollow on top and a rim of loose twigs and feathers, the same size as the attached stump, nothing inside the hollow (no eggs). 2 variants: one with a few feathers at the rim, one without.
Same pixel density as the attached images.
```

---

# FOLHA C — Ícones de item (mochila)

Ícones de mochila têm de 19 a 26 px; os arquivos de referência já existentes são `assets/items/item_umbu.png` e `assets/items/item_unguento.png`.

**Anexe também:** 2 ou 3 ícones de `assets/items/` (por exemplo `item_umbu.png`, `item_unguento.png`, `item_cabaca_cheia.png`).
**Arquivo:** `icones_itens.png`

```
Pixel art inventory icons, 6 separate items in a 3 by 2 grid on a pure white background, each about 22 x 22 px, same style as the attached icons: 1-pixel dark outline, 3-tone shading, light from the upper left, no text. Items:
(1) "bull skull": a bleached cattle skull with two curved horns seen from the front.
(2) "skull helmet": the same cattle skull worn as a helmet: a cap-like shape made of the skull's top with the two horns curving out, an inner lining of woven dry fiber visible at the opening, a thin rope chin strap hanging at the sides.
(3) "leaf rain cape": a rolled or folded rain cape made of overlapping big green palm leaves tied at the top with a thin rope.
(4) "raw lizard egg": a small cream-white leathery egg with a soft sandy tint.
(5) "roasted lizard egg": the same egg, cooked: browned, glossy, with a few darker toasted spots.
(6) "poultice": a wrapped poultice, a large green leaf folded over a reddish clay and herb paste, small herb leaves poking out (replaces the provisional icon).
Each icon is centered in its cell, with the same outline thickness.
```

---

# FOLHA D — Ícone da lenda de velocidade

Ícone da lenda que dá velocidade ao correr (ovo de calango no ritual). Hoje as lendas têm ícones próprios em `assets/legends/` (ou onde o jogo guarda os ícones de lenda).

**Anexe também:** 2 ou 3 ícones de lenda existentes (mesmo tamanho e mesmo acabamento).
**Arquivo:** `icone_lenda_velocidade.png`

```
Pixel art legend icon, one single emblem on a pure white background, same size and finish as the attached legend icons (reference only for size, outline and colors). Subject: a stylized caatinga lizard (calango) in mid sprint, seen from above, body low and stretched, thin curved tail, long hind legs captured mid-stride, with 3 short motion streaks behind it. Warm orange and sand tones, a small lizard-egg motif or a faint ring behind the lizard to give it a ritual-emblem feel, 1-pixel dark outline. No text.
```

---

# FOLHA E — Interior das casas (piso, lateral e rodapé)

**Situação:** o interior já foi corrigido por código na 0.1.5 e o jogo funciona sem arte nova. Estas 9 peças (3 por povo) trazem a textura e a volta do chão para a parede. Anexe o **print do interior atual** (um por povo) e o bloco de estilo.
**Arquivos:** `interior_quilombola.png`, `interior_indigena.png`, `interior_ribeirinho.png` (uma folha por povo, com as 3 peças).

**Regras que valem para os 3 povos:**
- **Piso:** mais escuro e menos saturado que a parede (a parede lê como "em pé"; o piso, como "deitado"). **Sem contorno de 1 px** nas bordas do tile. Os 4 tiles precisam encaixar entre si em qualquer ordem, nos dois eixos.
- **Parede lateral:** peça vertical, 16 px de largura, que se repete para baixo sem emenda, com um topo e uma ponta de baixo diferentes do miolo. A esquerda e a direita são espelhos.
- **Rodapé:** faixa de 8 px onde o piso encontra a parede do fundo, para repetir na horizontal; mais escura que o piso, com um fio de luz em cima.

## E1. Quilombola (taipa: terracota)

**Piso (4 variações, 32×32, sem contorno):**
```
Pixel art seamless floor tileset, 4 slightly different 32x32 tiles in a row, top-down 3/4 view, for the inside of a rammed-earth (taipa) house. Packed dark brown-red clay floor, dull and matte, a little darker than terracotta walls, a few tiny pebbles and straw flecks, faint swept-broom marks. No outline, no grid lines, no border: every tile must tile seamlessly on all four sides with any other tile of the set. Pure white background between tiles.
```
**Parede lateral:**
```
Pixel art vertical wall strip, 16 px wide, seen from inside a rammed-earth house with a 3/4 top-down view: terracotta plaster with a visible lighter whitewash stripe near the bottom, a wooden post running along the edge nearest the room, 1-pixel dark outline only on the room side. Draw 3 pieces on a white background, side by side: (1) a TOP cap (the wall seen from above meeting the back corner, 16x16), (2) a MIDDLE piece (16x32) that repeats vertically with no visible seam, (3) a BOTTOM end (16x16) where the wall ends at the front wall. Also give a mirrored version for the opposite side.
```
**Rodapé:**
```
Pixel art baseboard strip 32 px wide and 8 px tall, seamless horizontally, for a rammed-earth house: a dark brown wooden skirting with a thin light line on its upper edge and a soft darker shadow line below, no outline on the floor side. 3 variants on a white background.
```

## E2. Indígena (oca: palha)

**Piso:**
```
Pixel art seamless floor tileset, 4 slightly different 32x32 tiles in a row, top-down 3/4 view, for the inside of an indigenous thatched hut (oca). Beaten dark earth with scattered dry leaves and small ash flecks, matte and darker than the straw walls. No outline, no border, seamless on all four sides with any other tile of the set. Pure white background.
```
**Parede lateral:**
```
Pixel art vertical wall strip 16 px wide, seen from inside a thatched hut with a 3/4 top-down view: curved bundles of straw tied with vine, a thick wooden pole at the edge nearest the room, thatch fringe at the bottom. Draw on a white background: (1) TOP cap that curves into the roof (16x16), (2) MIDDLE piece (16x32) that repeats vertically without a seam, (3) BOTTOM end (16x16). Include a mirrored set for the opposite side.
```
**Rodapé:**
```
Pixel art baseboard strip 32 px wide and 8 px tall, seamless horizontally, for a thatched hut: packed earth mounded against dark woven straw, soft shadow along the join, no outline on the floor side. 3 variants on a white background.
```

## E3. Ribeirinho (palafita: tábuas)

**Piso:**
```
Pixel art seamless floor tileset, 4 slightly different 32x32 tiles in a row, top-down 3/4 view, for the inside of a stilt house (palafita). Wide wooden planks laid in one direction, weathered mid-dark brown, darker and less orange than the wall boards, thin dark gaps between planks, a few nail heads and knots. NO outline around the tile: the plank pattern must continue seamlessly across tile edges. Pure white background.
```
**Parede lateral:**
```
Pixel art vertical wall strip 16 px wide, seen from inside a stilt house with a 3/4 top-down view: vertical wooden boards with narrow gaps, a thicker post at the edge nearest the room. Draw on a white background: (1) TOP cap (16x16), (2) MIDDLE piece (16x32) that repeats vertically with no visible seam, (3) BOTTOM end (16x16). Include a mirrored set for the opposite side.
```
**Rodapé:**
```
Pixel art baseboard strip 32 px wide and 8 px tall, seamless horizontally, for a stilt house: a dark wooden skirting board with a thin light line above and a soft shadow below, no outline on the floor side. 3 variants on a white background.
```

---

# Ordem sugerida

1. **Folha C** (ícones): destrava caveira, capacete, capa, ovo e cataplasma.
2. **Folha B** (ninhos): destrava o calango e o ninho de coruja.
3. **Folha A** (abrigos).
4. **Folha D** (lenda) e **Folha E** (interior), que podem vir por último.

# O que cada folha libera no jogo (para o cronograma)

| Folha | Libera |
|---|---|
| A | Lajedos e pedras com abrigo, toca no chão; bichos se abrigando de dia e na chuva |
| B | Ninho de calango (cavar com a pá, de 2 a 8 ovos, só na chuva); ninho de coruja com ovos dentro |
| C | Caveira de boi colhível, capacete, capa de folhas, ovo cru e assado, cataplasma final |
| D | Lenda de velocidade (Shift corre mais rápido) |
| E | Interior das casas com textura de piso e rodapé |
