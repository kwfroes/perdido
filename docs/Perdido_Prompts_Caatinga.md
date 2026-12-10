# Perdido — Caatinga: prompts de imagem

## Decisões registradas

- **Ilhas de vila primeiro.** As manchas de bioma na ilha principal ficam para avaliar depois.
- **Cobras e escorpiões causam dano.**
- **Hidratação antes do bioma.**

## 0. Um pouco de verde na chuva

O jogo já troca o sprite por estação (`banana_dry`, `coco_dry`, a siriguela em flor). O mesmo método serve para a Caatinga, que na vida real fica verde com a chuva.

1. **Estiagem e Seca:** o bioma inteiro seco.
2. **Chuvas e Trovoadas:** só alguns pontos mudam, para continuar "bem pouco":
   - catingueira e umbuzeiro **brotam folhas** (o umbuzeiro também dá fruto);
   - **tufos de capim verde** entre as pedras;
   - **flores pequenas** no chão;
   - o mandacaru floresce.
3. **Chão:** uma variação do chão seco com poucos brotinhos verdes, trocada por código.
4. **Vantagem de jogo:** a época de chuva vira a época boa para colher umbu e figo-da-índia. A estiagem fica dura (água escassa).

As versões de chuva precisam ter **o mesmo formato e tamanho** das secas. Por isso a folha 3 leva a folha 2 como anexo.

## Arte: o que precisa e o que não precisa

- **Sem folha de transição.** Cada ilha de vila é de um bioma só, então não há grama encontrando terra seca. A faixa de areia da costa traz um contorno verde-escuro na folha atual, e é recolorida por código para um tom seco.
- **Arte nova:** 5 folhas de plantas e chão, 1 de ícones e 5 de animais.
- **Ordem de geração:** primeiro as folhas 1, 2 e 4 (sem elas não existe o bioma), depois os animais, depois a 3 e a 5.

## Bloco de estilo (colar no começo de cada prompt)

```
Use the attached image ONLY as an art-style reference: same pixel density, 1-pixel dark outline, limited palette, top-down 3/4 view, light from the upper left. Do NOT copy its shapes. Pure white background, no ground shadow, no text, no numbers, no grid lines. Each item clearly separated by wide white space. All items at the same scale as the game.
```

Anexe uma folha de plantas ou árvores do jogo para as folhas 1 a 3, e a folha do gato-do-mato ou do teiú para os animais.

---

## 1. `caatinga_cactos.png` — cactos e suculentas

```
Pixel art sprite sheet of Brazilian CAATINGA cacti and succulents, 2 rows. Dry, sun-baked colors: dusty olive-green and grey-green plants, pale sand-yellow spines drawn as tiny light pixels, red-brown shadows. Every plant stands alone, base at the bottom.
Row 1 (4 items): 1. small mandacaru, a columnar tree-cactus with 2 short arms, about 30x72 pixels; 2. large mandacaru, a tall candelabra cactus with a thick trunk and 4 arms, about 52x130 pixels; 3. xique-xique, a low cluster of upright ribbed cactus stems growing like a clump, about 44x34 pixels; 4. a tall single-stem mandacaru with NO arms, about 26x90 pixels.
Row 2 (5 items): 5. palmatória, a prickly pear cactus of flat oval pads stacked in a bush, with tiny spines, no fruit, about 46x52 pixels; 6. the same prickly pear with 4 red-pink ripe fruits on the pad edges, about 46x52 pixels; 7. macambira, a spiky grey-green rosette of narrow curved leaves with sharp teeth, about 38x26 pixels; 8. coroa-de-frade, a small round ribbed cactus with a red cap on top, about 18x16 pixels; 9. a dead dry cactus: a fallen mandacaru trunk lying on the ground, pale and hollow, about 60x20 pixels.
```

## 2. `caatinga_arvores.png` — árvores, arbustos secos e restos

Este é o formato **seco**, o base do bioma.

```
Pixel art sprite sheet of CAATINGA trees, shrubs and dry remains, 3 rows. Dry-season look: grey and brown bark, almost no leaves, twisted thorny branches, sun-bleached colors. One item has green leaves (the juazeiro). Base of each item at the bottom, each item separated.
Row 1 (4 items): 1. juazeiro, the only evergreen tree: a wide dense dome crown of dull dark-green leaves on a short thick trunk, about 100x112 pixels; 2. umbuzeiro in dry season: a low wide dome tree with several short twisted grey trunks and a bare tangled crown, about 96x78 pixels; 3. catingueira in dry season: a thin tree with a pale grey trunk and bare spidery branches, about 62x96 pixels; 4. a tall dead tree, bare grey branches, about 66x98 pixels.
Row 2 (4 items): 5. a smaller dead tree, about 40x64 pixels; 6. a large dry thorny shrub of grey twigs, about 46x32 pixels; 7. a small dry shrub, about 30x22 pixels; 8. a tuft of dry straw-colored grass, about 24x16 pixels.
Row 3 (4 items): 9. another tuft of dry grass, different shape, about 24x16 pixels; 10. a fallen dry log with a broken end, about 56x20 pixels; 11. a cattle skull and a few bones on the ground, about 28x16 pixels; 12. a granite slab boulder (lajedo) cluster, smooth rounded grey-pink rocks, about 80x44 pixels.
```

## 3. `caatinga_chuva.png` — o pouco de verde da chuva

**Anexe a folha 2** (e a 1, se quiser). Os itens têm de repetir o mesmo formato e tamanho das versões secas.

```
Pixel art sprite sheet, the RAINY-SEASON versions of the attached dry Caatinga plants. Each item keeps EXACTLY the same silhouette, size, pose and trunk as its dry version in the attached sheet; only the leaves, flowers and fruits change. Fresh but modest green, never a lush jungle: a little yellow-green foliage and a few small flowers, bark and branches stay the same grey.
Row 1 (4 items): 1. catingueira (same as dry sheet item 3) with small fresh yellow-green leaves sprouting along the branches, about 62x96 pixels; 2. umbuzeiro (same as item 2) with a leafy light-green dome crown and a few round green-yellow fruits hanging, about 96x78 pixels; 3. large dry thorny shrub (same as item 6) with small green leaves on its twigs, about 46x32 pixels; 4. large mandacaru (same as the cactus sheet item 2) with 3 big white night-blooming flowers, about 52x130 pixels.
Row 2 (4 items): 5. prickly pear (same as the cactus sheet item 5) with small yellow flowers on the pad edges, about 46x52 pixels; 6. a tuft of fresh green grass, about 24x16 pixels; 7. a second tuft of fresh green grass, different shape, about 24x16 pixels; 8. a small cluster of tiny yellow wildflowers on thin stems, about 14x14 pixels.
```

## 4. `caatinga_chao.png` — chão seco (blocos de 32 px)

```
Pixel art tileset of dry Caatinga ground, top-down 3/4 view, every tile exactly 32x32 pixels, clearly separated by white space, 3 columns x 3 rows = 9 tiles, each tile filling its 32x32 square edge to edge with no border and no outline, and designed to tile seamlessly with its neighbors.
Row 1 (3 tiles): dry packed earth, warm ochre-brown, with tiny pebbles and a few flecks of dry grass, three different variations.
Row 2 (3 tiles): cracked dry earth, a pattern of thin dark mud-crack polygons on pale clay, three different variations.
Row 3 (3 tiles): the same dry ochre earth as row 1 but with a very few tiny green sprouts, one to three per tile, three different variations.
```

## 5. `icones_caatinga.png` — frutos e itens (opcional)

Serve para o açude seco e para a argila rachada.

```
Pixel art inventory icons, 1 row of 5 items, each about 22x22 pixels at game scale, centered, same lighting, no text: 1. umbu, a small round fruit, yellow-green skin, with a short stem; 2. figo-da-índia, a red-pink oval prickly pear fruit with a few tiny spines; 3. a halved mandacaru fruit, magenta-red skin with white flesh full of tiny black seeds; 4. a cleaned prickly pear pad (raquete de palma), flat green oval with the spines removed; 5. a dried-up clay waterhole crack icon: a small piece of cracked clay.
```

---

## 6. Animais: cinco folhas

Todos **de lado, virados para a direita**, como o gato e o teiú. Os quadros saem em **ordem de leitura**, e é essa ordem que o conversor usa. Os animais pequenos são exagerados, como o sapo-cururu de 15 px.

### 6.1 `cascavel.png` (cobra)

```
Pixel art sprite sheet of a South American rattlesnake (cascavel), brown-and-tan diamond-patterned body, side view facing RIGHT, 2 rows. Rattle at the tail end drawn as a few small beige segments.
Row 1 (5 frames, about 44 px long): 1-4. slithering forward, 4 frames of an S-curve wave moving along the body, head low and level; 5. resting stretched out, head flat on the ground, about 44x8 pixels.
Row 2 (5 frames): 6. coiled in a flat spiral, head resting on the coil, about 20x14 pixels; 7. coiled with the head raised and alert, tongue out, about 20x22 pixels; 8. coiled with the tail raised straight up and the rattle blurred, head raised, about 20x24 pixels; 9. striking: the front half of the body lunging forward in a straight line with the mouth open and the fangs showing, about 44x16 pixels; 10. recoiling after the strike: the head pulled back, mouth half open, about 24x18 pixels.
```

### 6.2 `escorpiao.png`

```
Pixel art sprite sheet of a yellow Brazilian scorpion (escorpião-amarelo), pale straw-yellow body with darker tips on the claws and tail, 3/4 top-down view facing RIGHT, slightly exaggerated in size, 2 rows.
Row 1 (5 frames, about 16x12 pixels): 1-4. scuttling forward, 4 frames with the 8 legs alternating, claws held forward, tail curled up over the back; 5. standing still with claws held up and open.
Row 2 (3 frames): 6. alert, claws raised high and the tail arched tall over the body ready to sting, about 16x16 pixels; 7. stinging: the tail thrust forward over the head, about 18x12 pixels; 8. resting flat, legs tucked, tail low, about 14x9 pixels.
```

### 6.3 `sarue.png` (saruê, o gambá)

```
Pixel art sprite sheet of a white-eared opossum (saruê, gambá-de-orelha-branca): grey-brown fur, a white-and-pale face with a pointed pink snout, large rounded bare ears, black eye patches, a long bare pinkish tail, side view facing RIGHT, 3 rows. Cute and slightly chubby. Body length about 32 pixels.
Row 1 (5 frames): 1-4. walking forward, 4 frames, head low sniffing, tail trailing; 5. standing still, head up.
Row 2 (5 frames): 6. sniffing the ground, head down; 7. eating, holding a piece of fruit with its front paws, sitting upright; 8. looking back over its shoulder, alert, ears up; 9. alarmed, mouth wide open showing teeth and hissing, back arched; 10. sleeping curled up in a ball with the tail wrapped around the body.
Row 3 (3 frames): 11. playing dead: lying flat on its side, eyes closed, mouth open, tongue out, legs stiff, about 34x12 pixels; 12. baby opossum, tiny, walking, about 14 pixels long, same colors; 13. the baby standing still.
```

### 6.4 `tatu_bola.png` (tatu-bola)

```
Pixel art sprite sheet of a Brazilian three-banded armadillo (tatu-bola), a grey-brown banded armor shell with three flexible bands, a small pointed head with tiny ears, short claws, side view facing RIGHT, 2 rows. Body about 22 pixels long.
Row 1 (5 frames): 1-4. walking forward, 4 frames, head low; 5. standing still with the head up.
Row 2 (5 frames): 6. sniffing the ground, head down; 7. alert, rearing slightly with the head turned; 8. starting to roll up, body half curled, head and tail tucking in; 9. a fully rolled ball, a smooth round armored sphere with the three bands visible, about 14x14 pixels; 10. unrolling, the head just peeking out of the shell.
```

### 6.5 `calango.png` (calango)

```
Pixel art sprite sheet of a small Brazilian rock lizard (calango, Tropidurus): grey-brown with pale speckles, a darker back stripe and a long thin tail, side view facing RIGHT, 2 rows. Body about 20 pixels long.
Row 1 (5 frames): 1-4. scurrying forward, 4 frames with the legs alternating and the tail held in a low curve; 5. standing still, head slightly raised.
Row 2 (4 frames): 6. head-bobbing display: front legs straight and the body pushed up high, head raised; 7. the same pose lowered, chest to the ground; 8. alert, body low, head turned slightly; 9. sprinting, body stretched flat, tail straight behind, about 24x6 pixels.
```

---

## Dano das cobras e dos escorpiões (padrões, ajustáveis)

- **Cascavel:**
  - fica enrolada e imóvel; só reage a menos de 3 tiles;
  - **avisa antes**: levanta a cabeça, a cauda sacode e um chocalho toca;
  - se você continua perto, ela **ataca** (tira vida e causa **veneno**, que dói por alguns minutos de jogo);
  - se você recua, ela deixa em paz.
- **Escorpião:** costuma ficar **debaixo de pedras e troncos caídos**. Ao virar ou tirar uma pedra, ele pode aparecer. A picada dói menos que a da cobra.
- **Saruê:** inofensivo, finge de morto quando você chega perto.
- **Tatu-bola:** vira bola e foge rolando.
- **Calango:** corre.
- **Cura:** o veneno passa com tempo e comida. Falta definir algo mais rápido (uma planta, um chá, o fogo?).
- **Proteção:** só o cuidado de olhar o chão. Um item, tipo bota, fica para depois.

## Ordem de trabalho

1. **Hidratação.** Uma sede nova, com os frutos da Caatinga como fonte de água, uma fonte potável ou não, e a cabaça que já existe. Não precisa de arte.
2. **Sistema de perigo** (picada, veneno, aviso), também sem arte.
3. **A Caatinga nas ilhas de vila:** chão, plantas, animais e o gerador v3.
4. Depois, as manchas na ilha principal.

## Pendências

- Folhas 1, 2 e 4 primeiro (se puder, também os animais), junto com o `.zip` do projeto.
- Como curar o veneno rápido: planta, chá, fogo, ou nada por enquanto?
- Água do mar: beber água salgada deve fazer mal, ou só não matar a sede?
