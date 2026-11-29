# Perdido — prompts para o interior das casas (3 peças por povo)

**Situação:** o interior já foi corrigido **por código** na 0.1.5 (piso sem o contorno de painel, piso mais escuro que a parede, lateral contínua, sombra de oclusão, luz que cresce em direção à porta e sombra sob cada móvel). O jogo funciona sem arte nova. Estas 3 peças tiram o que o código não consegue: a **textura** e a **volta** do chão para a parede.

Mesmo fluxo de `Perdido_Prompts_Imagens.md`: anexe o **print do interior atual** (um por povo) e o **bloco de estilo**; uma folha por vez; fundo branco liso.

## Bloco de estilo (cole no início)

```
Use the attached image ONLY as an art-style reference: same pixel density, same tile scale (32x32 px per tile), 1-pixel dark outline for objects (NO outline on floor tiles), limited palette, top-down 3/4 view, light from the upper left. Pure white background, no cast shadows on the background, no text, no numbers, no grid lines, no watermark. Each piece clearly separated by white space, all pieces the same scale.
```

## Regras que valem para os 3 povos

- **Piso:** mais escuro e menos saturado que a parede (a parede é o que o jogador deve ler como "em pé"; o piso, como "deitado"). **Sem contorno de 1 px** nas bordas do tile (é o que fazia o chão parecer parede). Os 4 tiles precisam encaixar entre si **em qualquer ordem**, nos dois eixos.
- **Parede lateral:** peça **vertical, 16 px de largura**, que se repete para baixo sem emenda, vista de dentro (a face da parede em perspectiva), com um **topo** e uma **ponta de baixo** diferentes do miolo. A esquerda e a direita são espelhos uma da outra.
- **Rodapé:** faixa de **8 px** onde o piso encontra a parede do fundo, para repetir na horizontal. Mais escura que o piso, com um fio de luz em cima.

## 1. Quilombola (taipa: terracota)

### 1A. Piso (4 variações, 32×32, sem contorno)
```
Pixel art seamless floor tileset, 4 slightly different 32x32 tiles in a row, top-down 3/4 view, for the inside of a rammed-earth (taipa) house. Packed dark brown-red clay floor, dull and matte, a little darker than terracotta walls, a few tiny pebbles and straw flecks, faint swept-broom marks. No outline, no grid lines, no border: every tile must tile seamlessly on all four sides with any other tile of the set. Pure white background between tiles.
```
### 1B. Parede lateral (peça vertical 16×32 e a ponta, em tira)
```
Pixel art vertical wall strip, 16 px wide, seen from inside a rammed-earth house with a 3/4 top-down view: terracotta plaster with a visible lighter whitewash stripe near the bottom, a wooden post running along the edge nearest the room, 1-pixel dark outline only on the room side. Draw 3 pieces on a white background, side by side: (1) a TOP cap (the wall seen from above meeting the back corner, 16x16), (2) a MIDDLE piece (16x32) that repeats vertically with no visible seam, (3) a BOTTOM end (16x16) where the wall ends at the front wall. Also give a mirrored version for the opposite side.
```
### 1C. Rodapé (8×32, para repetir)
```
Pixel art baseboard strip 32 px wide and 8 px tall, seamless horizontally, for a rammed-earth house: a dark brown wooden skirting with a thin light line on its upper edge and a soft darker shadow line below, no outline on the floor side. 3 variants on a white background.
```

## 2. Indígena (oca: palha)

### 2A. Piso
```
Pixel art seamless floor tileset, 4 slightly different 32x32 tiles in a row, top-down 3/4 view, for the inside of an indigenous thatched hut (oca). Beaten dark earth with scattered dry leaves and small ash flecks, matte and darker than the straw walls. No outline, no border, seamless on all four sides with any other tile of the set. Pure white background.
```
### 2B. Parede lateral
```
Pixel art vertical wall strip 16 px wide, seen from inside a thatched hut with a 3/4 top-down view: curved bundles of straw tied with vine, a thick wooden pole at the edge nearest the room, thatch fringe at the bottom. Draw on a white background: (1) TOP cap that curves into the roof (16x16), (2) MIDDLE piece (16x32) that repeats vertically without a seam, (3) BOTTOM end (16x16). Include a mirrored set for the opposite side.
```
### 2C. Rodapé
```
Pixel art baseboard strip 32 px wide and 8 px tall, seamless horizontally, for a thatched hut: packed earth mounded against dark woven straw, soft shadow along the join, no outline on the floor side. 3 variants on a white background.
```

## 3. Ribeirinho (palafita: tábuas)

### 3A. Piso
```
Pixel art seamless floor tileset, 4 slightly different 32x32 tiles in a row, top-down 3/4 view, for the inside of a stilt house (palafita). Wide wooden planks laid in one direction, weathered mid-dark brown, darker and less orange than the wall boards, thin dark gaps between planks, a few nail heads and knots. NO outline around the tile: the plank pattern must continue seamlessly across tile edges. Pure white background.
```
### 3B. Parede lateral
```
Pixel art vertical wall strip 16 px wide, seen from inside a stilt house with a 3/4 top-down view: vertical wooden boards with narrow gaps, a thicker post at the edge nearest the room. Draw on a white background: (1) TOP cap (16x16), (2) MIDDLE piece (16x32) that repeats vertically with no visible seam, (3) BOTTOM end (16x16). Include a mirrored set for the opposite side.
```
### 3C. Rodapé
```
Pixel art baseboard strip 32 px wide and 8 px tall, seamless horizontally, for a stilt house: a dark wooden skirting board with a thin light line above and a soft shadow below, no outline on the floor side. 3 variants on a white background.
```

## Como entram no jogo (quando você mandar as folhas)

1. `tools/build_house_styles.py` ganha a conversão: `assets/home/in_<estilo>.png` passa a ter o piso novo (4 tiles sem contorno) e as peças de lateral e de rodapé.
2. `drawHouseInside` (`js/game/houseIn.js`) já separa "piso", "lateral" e "rodapé": é trocar a fonte. O multiplicador de cor do piso (`HOUSE_FLOOR_TINT`) vira 1 (a arte já vem escura).
3. O andar de cima (`up_<estilo>_piso0..3`) recebe a mesma regra: peça nova, sem contorno.
