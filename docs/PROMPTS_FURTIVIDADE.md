# Perdido — prompts de sprites furtivos (4 personagens)
 
## Pipeline de produção
 
- Uma rodada por personagem, em paralelo às fases de IA. Cada personagem usa quatro gerações candidatas (agachado cardinais/diagonais e rastejando cardinais/diagonais). Repetir somente os quadros rejeitados, se necessário. Não gerar os quatro personagens numa imagem.
- Cada geração deve receber as duas referências reais indicadas. Depois de aprovar a primeira folha, anexá-la às próximas como referência adicional de consistência. As referências são da identidade, não apenas do estilo.
- Os prompts abaixo são independentes. O gerador pode errar a contagem, direção ou grade: conferir os 20 quadros de cada folha antes de editar. Não presumir que a imagem bruta terá dimensões exatas.
- Em editor pixel art, separar cada quadro, remover o fundo sem apagar roupas brancas, manter escala aparente do personagem em pé, alinhar cada pose ao ponto de contato no chão. No rastejo, usar o centro do tronco apoiado como referência de deslocamento, estável em todos os quadros; não ancorar cada pé que se move. Na pose lateral, se não couber em 48 px, ajustar o desenho (não comprimir só a largura nem cortar membros). Se impossível, estudar célula maior em rodada posterior.
- Ajustar a pose sem redimensionamento por quadro; preservar proporções. Exportar PNG RGBA (sem suavização; pixels nítidos) com células 48×64, 5 colunas, 4 linhas, 240×256. Âncora lógica do jogo: (24,63). Poses com fundo transparente e margem superior/lateral; base pode tocar a última linha. O ponto de apoio deve permanecer estável ao animar.
- Montar os dois atlas por personagem, um por postura, com 5 colunas × 8 linhas: down, up, right, left, upRight, upLeft, downRight, downLeft. Colunas: 4 quadros de ciclo + idle. Tamanho final 240×512. 80 poses por personagem, 320 no total.
- Use `python tools/build_stealth_sheet.py CARDINAIS.png DIAGONAIS.png assets/characters/stealth/NOME_POSTURA.png`. Requer Pillow. O script valida dimensões, transparência, células vazias e margens; não reconhece anatomia, roupas, direção ou âncora. Conferir visualmente em movimento antes de ativar.
- Registrar os caminhos aprovados em `js/data/stealthSprites.js` (chave do personagem, propriedades crouch e crawl). As folhas não registradas ou com erro usam a arte provisória da 0.3.2b. A tocha acesa também mantém o visual provisório até existir a tabela de mãos furtiva.
 
## Critérios de aprovação
- Identidade e silhueta preservadas, braços/pernas realmente alternam, idle continua na mesma postura e orientação, nenhuma pose cortada ou sobreposta.
- Agachado é uma posição natural de caça com joelhos flexionados, não um sprite achatado. Rastejo é baixo, sobre antebraços/joelhos, corpo alongado e cabeça levantada.
- Testar C, toque, oito direções, parado, água, golpe, tocha, colisão e Y-sort em jogo. Não mudar a hitbox sem revisão.
 
## Cronograma de arte (alvos, dependem de aprovação)
| Rodada | Personagem | Entrega |
|---|---|---|
| 0.3.3b | Nawa | nawa_crouch.png + nawa_crawl.png — implementado, validação visual em jogo pendente |
| 0.3.4a | Cauã | caua_crouch.png + caua_crawl.png — implementado, validação visual em jogo pendente |
| 0.3.4b | Helena | helena_crouch.png + helena_crawl.png — implementado, validação visual em jogo pendente |
| 0.3.5a | Mateus | mateus_crouch.png + mateus_crawl.png |

## Nawa — ID `female`

Anexar `assets/characters/player_sheet.png` e `assets/characters/player_diag.png`.

### Agachado — cardinais (salvar bruto como nawa_crouch_cardinal.png)

```
Use the attached original PERDIDO sprite sheets as strict character identity and art-style references. The exact indigenous woman shown in the attached Nawa sprites. Copy the exact hairstyle, skin tone, outfit, accessories, proportions and palette from the references; do not redesign or add equipment. Original game pixel-art at the same pixel density, dark 1-pixel outline, limited colors, upper-left lighting, top-down 3/4 camera. No anti-aliasing, painterly shading, gradients, shadow, ground, props, text, labels or grid lines. Neutral transparent background (pure white only if transparency unavailable); separate every sprite with clear padding. Empty hands.
Create exactly 20 complete sprites in a regular 4 rows × 5 columns contact sheet. Every row is the SAME character and pose style with a distinct direction. Row 1: down, facing viewer. Row 2: up, back toward viewer. Row 3: right, profile. Row 4: left, opposite profile.
Low crouched stealth walk: knees naturally bent, hips lowered, torso slightly inclined forward, hands free and low, silent short steps. Never kneel fully or stand upright.
For every row, columns: 1: right leg advances, left arm balances; 2: weight transfers, feet close; 3: left leg advances, right arm balances; 4: opposite weight transfer; 5: still crouching, both feet planted.
Keep the same ground contact reference, proportions and scale in each frame. Clearly alternate limbs; no duplicate frames or direction mixing. Compose each sprite with room on all sides, never crop hands, hair, knees or feet. Aim for a compact native game silhouette suitable for a 48 × 64 pixel cell at original standing character scale. In the game final atlas, the ground anchor is (24,63); do not draw a ground marker. Make the idle frame genuinely motionless in the requested posture and direction. No extra frames.
```

### Agachado — diagonais (salvar bruto como nawa_crouch_diagonal.png)

```
Use the attached original PERDIDO sprite sheets as strict character identity and art-style references. The exact indigenous woman shown in the attached Nawa sprites. Copy the exact hairstyle, skin tone, outfit, accessories, proportions and palette from the references; do not redesign or add equipment. Original game pixel-art at the same pixel density, dark 1-pixel outline, limited colors, upper-left lighting, top-down 3/4 camera. No anti-aliasing, painterly shading, gradients, shadow, ground, props, text, labels or grid lines. Neutral transparent background (pure white only if transparency unavailable); separate every sprite with clear padding. Empty hands.
Create exactly 20 complete sprites in a regular 4 rows × 5 columns contact sheet. Every row is the SAME character and pose style with a distinct direction. Row 1: up-right, back 3/4. Row 2: up-left, back 3/4. Row 3: down-right, front 3/4. Row 4: down-left, front 3/4.
Low crouched stealth walk: knees naturally bent, hips lowered, torso slightly inclined forward, hands free and low, silent short steps. Never kneel fully or stand upright.
For every row, columns: 1: right leg advances, left arm balances; 2: weight transfers, feet close; 3: left leg advances, right arm balances; 4: opposite weight transfer; 5: still crouching, both feet planted.
Keep the same ground contact reference, proportions and scale in each frame. Clearly alternate limbs; no duplicate frames or direction mixing. Compose each sprite with room on all sides, never crop hands, hair, knees or feet. Aim for a compact native game silhouette suitable for a 48 × 64 pixel cell at original standing character scale. In the game final atlas, the ground anchor is (24,63); do not draw a ground marker. Make the idle frame genuinely motionless in the requested posture and direction. No extra frames.
```

### Rastejando — cardinais (salvar bruto como nawa_crawl_cardinal.png)

```
Use the attached original PERDIDO sprite sheets as strict character identity and art-style references. The exact indigenous woman shown in the attached Nawa sprites. Copy the exact hairstyle, skin tone, outfit, accessories, proportions and palette from the references; do not redesign or add equipment. Original game pixel-art at the same pixel density, dark 1-pixel outline, limited colors, upper-left lighting, top-down 3/4 camera. No anti-aliasing, painterly shading, gradients, shadow, ground, props, text, labels or grid lines. Neutral transparent background (pure white only if transparency unavailable); separate every sprite with clear padding. Empty hands.
Create exactly 20 complete sprites in a regular 4 rows × 5 columns contact sheet. Every row is the SAME character and pose style with a distinct direction. Row 1: down, facing viewer. Row 2: up, back toward viewer. Row 3: right, profile. Row 4: left, opposite profile.
Very low prone stealth crawling: belly almost touching the ground, elbows and forearms support the torso, knees bend alternately, head slightly lifted. Never stand, kneel upright, walk on all fours like an animal, or squash the original sprite.
For every row, columns: 1: right forearm reaches forward and opposite knee moves; 2: weight transfers while body stays low; 3: left forearm reaches forward with opposite knee; 4: opposite transfer; 5: still prone, resting on both forearms.
Keep the same ground contact reference, proportions and scale in each frame. Clearly alternate limbs; no duplicate frames or direction mixing. Compose each sprite with room on all sides, never crop hands, hair, knees or feet. Aim for a compact native game silhouette suitable for a 48 × 64 pixel cell at original standing character scale. In the game final atlas, the ground anchor is (24,63); do not draw a ground marker. Make the idle frame genuinely motionless in the requested posture and direction. No extra frames.
```

### Rastejando — diagonais (salvar bruto como nawa_crawl_diagonal.png)

```
Use the attached original PERDIDO sprite sheets as strict character identity and art-style references. The exact indigenous woman shown in the attached Nawa sprites. Copy the exact hairstyle, skin tone, outfit, accessories, proportions and palette from the references; do not redesign or add equipment. Original game pixel-art at the same pixel density, dark 1-pixel outline, limited colors, upper-left lighting, top-down 3/4 camera. No anti-aliasing, painterly shading, gradients, shadow, ground, props, text, labels or grid lines. Neutral transparent background (pure white only if transparency unavailable); separate every sprite with clear padding. Empty hands.
Create exactly 20 complete sprites in a regular 4 rows × 5 columns contact sheet. Every row is the SAME character and pose style with a distinct direction. Row 1: up-right, back 3/4. Row 2: up-left, back 3/4. Row 3: down-right, front 3/4. Row 4: down-left, front 3/4.
Very low prone stealth crawling: belly almost touching the ground, elbows and forearms support the torso, knees bend alternately, head slightly lifted. Never stand, kneel upright, walk on all fours like an animal, or squash the original sprite.
For every row, columns: 1: right forearm reaches forward and opposite knee moves; 2: weight transfers while body stays low; 3: left forearm reaches forward with opposite knee; 4: opposite transfer; 5: still prone, resting on both forearms.
Keep the same ground contact reference, proportions and scale in each frame. Clearly alternate limbs; no duplicate frames or direction mixing. Compose each sprite with room on all sides, never crop hands, hair, knees or feet. Aim for a compact native game silhouette suitable for a 48 × 64 pixel cell at original standing character scale. In the game final atlas, the ground anchor is (24,63); do not draw a ground marker. Make the idle frame genuinely motionless in the requested posture and direction. No extra frames.
```

## Cauã — ID `male`

Anexar `assets/characters/player_male_sheet.png` e `assets/characters/player_male_diag.png`.

### Agachado — cardinais (salvar bruto como caua_crouch_cardinal.png)

```
Use the attached original PERDIDO sprite sheets as strict character identity and art-style references. The exact indigenous man shown in the attached Cauã sprites. Copy the exact hairstyle, skin tone, outfit, accessories, proportions and palette from the references; do not redesign or add equipment. Original game pixel-art at the same pixel density, dark 1-pixel outline, limited colors, upper-left lighting, top-down 3/4 camera. No anti-aliasing, painterly shading, gradients, shadow, ground, props, text, labels or grid lines. Neutral transparent background (pure white only if transparency unavailable); separate every sprite with clear padding. Empty hands.
Create exactly 20 complete sprites in a regular 4 rows × 5 columns contact sheet. Every row is the SAME character and pose style with a distinct direction. Row 1: down, facing viewer. Row 2: up, back toward viewer. Row 3: right, profile. Row 4: left, opposite profile.
Low crouched stealth walk: knees naturally bent, hips lowered, torso slightly inclined forward, hands free and low, silent short steps. Never kneel fully or stand upright.
For every row, columns: 1: right leg advances, left arm balances; 2: weight transfers, feet close; 3: left leg advances, right arm balances; 4: opposite weight transfer; 5: still crouching, both feet planted.
Keep the same ground contact reference, proportions and scale in each frame. Clearly alternate limbs; no duplicate frames or direction mixing. Compose each sprite with room on all sides, never crop hands, hair, knees or feet. Aim for a compact native game silhouette suitable for a 48 × 64 pixel cell at original standing character scale. In the game final atlas, the ground anchor is (24,63); do not draw a ground marker. Make the idle frame genuinely motionless in the requested posture and direction. No extra frames.
```

### Agachado — diagonais (salvar bruto como caua_crouch_diagonal.png)

```
Use the attached original PERDIDO sprite sheets as strict character identity and art-style references. The exact indigenous man shown in the attached Cauã sprites. Copy the exact hairstyle, skin tone, outfit, accessories, proportions and palette from the references; do not redesign or add equipment. Original game pixel-art at the same pixel density, dark 1-pixel outline, limited colors, upper-left lighting, top-down 3/4 camera. No anti-aliasing, painterly shading, gradients, shadow, ground, props, text, labels or grid lines. Neutral transparent background (pure white only if transparency unavailable); separate every sprite with clear padding. Empty hands.
Create exactly 20 complete sprites in a regular 4 rows × 5 columns contact sheet. Every row is the SAME character and pose style with a distinct direction. Row 1: up-right, back 3/4. Row 2: up-left, back 3/4. Row 3: down-right, front 3/4. Row 4: down-left, front 3/4.
Low crouched stealth walk: knees naturally bent, hips lowered, torso slightly inclined forward, hands free and low, silent short steps. Never kneel fully or stand upright.
For every row, columns: 1: right leg advances, left arm balances; 2: weight transfers, feet close; 3: left leg advances, right arm balances; 4: opposite weight transfer; 5: still crouching, both feet planted.
Keep the same ground contact reference, proportions and scale in each frame. Clearly alternate limbs; no duplicate frames or direction mixing. Compose each sprite with room on all sides, never crop hands, hair, knees or feet. Aim for a compact native game silhouette suitable for a 48 × 64 pixel cell at original standing character scale. In the game final atlas, the ground anchor is (24,63); do not draw a ground marker. Make the idle frame genuinely motionless in the requested posture and direction. No extra frames.
```

### Rastejando — cardinais (salvar bruto como caua_crawl_cardinal.png)

```
Use the attached original PERDIDO sprite sheets as strict character identity and art-style references. The exact indigenous man shown in the attached Cauã sprites. Copy the exact hairstyle, skin tone, outfit, accessories, proportions and palette from the references; do not redesign or add equipment. Original game pixel-art at the same pixel density, dark 1-pixel outline, limited colors, upper-left lighting, top-down 3/4 camera. No anti-aliasing, painterly shading, gradients, shadow, ground, props, text, labels or grid lines. Neutral transparent background (pure white only if transparency unavailable); separate every sprite with clear padding. Empty hands.
Create exactly 20 complete sprites in a regular 4 rows × 5 columns contact sheet. Every row is the SAME character and pose style with a distinct direction. Row 1: down, facing viewer. Row 2: up, back toward viewer. Row 3: right, profile. Row 4: left, opposite profile.
Very low prone stealth crawling: belly almost touching the ground, elbows and forearms support the torso, knees bend alternately, head slightly lifted. Never stand, kneel upright, walk on all fours like an animal, or squash the original sprite.
For every row, columns: 1: right forearm reaches forward and opposite knee moves; 2: weight transfers while body stays low; 3: left forearm reaches forward with opposite knee; 4: opposite transfer; 5: still prone, resting on both forearms.
Keep the same ground contact reference, proportions and scale in each frame. Clearly alternate limbs; no duplicate frames or direction mixing. Compose each sprite with room on all sides, never crop hands, hair, knees or feet. Aim for a compact native game silhouette suitable for a 48 × 64 pixel cell at original standing character scale. In the game final atlas, the ground anchor is (24,63); do not draw a ground marker. Make the idle frame genuinely motionless in the requested posture and direction. No extra frames.
```

### Rastejando — diagonais (salvar bruto como caua_crawl_diagonal.png)

```
Use the attached original PERDIDO sprite sheets as strict character identity and art-style references. The exact indigenous man shown in the attached Cauã sprites. Copy the exact hairstyle, skin tone, outfit, accessories, proportions and palette from the references; do not redesign or add equipment. Original game pixel-art at the same pixel density, dark 1-pixel outline, limited colors, upper-left lighting, top-down 3/4 camera. No anti-aliasing, painterly shading, gradients, shadow, ground, props, text, labels or grid lines. Neutral transparent background (pure white only if transparency unavailable); separate every sprite with clear padding. Empty hands.
Create exactly 20 complete sprites in a regular 4 rows × 5 columns contact sheet. Every row is the SAME character and pose style with a distinct direction. Row 1: up-right, back 3/4. Row 2: up-left, back 3/4. Row 3: down-right, front 3/4. Row 4: down-left, front 3/4.
Very low prone stealth crawling: belly almost touching the ground, elbows and forearms support the torso, knees bend alternately, head slightly lifted. Never stand, kneel upright, walk on all fours like an animal, or squash the original sprite.
For every row, columns: 1: right forearm reaches forward and opposite knee moves; 2: weight transfers while body stays low; 3: left forearm reaches forward with opposite knee; 4: opposite transfer; 5: still prone, resting on both forearms.
Keep the same ground contact reference, proportions and scale in each frame. Clearly alternate limbs; no duplicate frames or direction mixing. Compose each sprite with room on all sides, never crop hands, hair, knees or feet. Aim for a compact native game silhouette suitable for a 48 × 64 pixel cell at original standing character scale. In the game final atlas, the ground anchor is (24,63); do not draw a ground marker. Make the idle frame genuinely motionless in the requested posture and direction. No extra frames.
```

## Helena — ID `explorer_f`

Anexar `assets/characters/explorer_f_sheet.png` e `assets/characters/explorer_f_diag.png`.

### Agachado — cardinais (salvar bruto como helena_crouch_cardinal.png)

```
Use the attached original PERDIDO sprite sheets as strict character identity and art-style references. The exact female explorer shown in the attached Helena sprites. Preserve her bandana, hair and field clothing. Copy the exact hairstyle, skin tone, outfit, accessories, proportions and palette from the references; do not redesign or add equipment. Original game pixel-art at the same pixel density, dark 1-pixel outline, limited colors, upper-left lighting, top-down 3/4 camera. No anti-aliasing, painterly shading, gradients, shadow, ground, props, text, labels or grid lines. Neutral transparent background (pure white only if transparency unavailable); separate every sprite with clear padding. Empty hands.
Create exactly 20 complete sprites in a regular 4 rows × 5 columns contact sheet. Every row is the SAME character and pose style with a distinct direction. Row 1: down, facing viewer. Row 2: up, back toward viewer. Row 3: right, profile. Row 4: left, opposite profile.
Low crouched stealth walk: knees naturally bent, hips lowered, torso slightly inclined forward, hands free and low, silent short steps. Never kneel fully or stand upright.
For every row, columns: 1: right leg advances, left arm balances; 2: weight transfers, feet close; 3: left leg advances, right arm balances; 4: opposite weight transfer; 5: still crouching, both feet planted.
Keep the same ground contact reference, proportions and scale in each frame. Clearly alternate limbs; no duplicate frames or direction mixing. Compose each sprite with room on all sides, never crop hands, hair, knees or feet. Aim for a compact native game silhouette suitable for a 48 × 64 pixel cell at original standing character scale. In the game final atlas, the ground anchor is (24,63); do not draw a ground marker. Make the idle frame genuinely motionless in the requested posture and direction. No extra frames.
```

### Agachado — diagonais (salvar bruto como helena_crouch_diagonal.png)

```
Use the attached original PERDIDO sprite sheets as strict character identity and art-style references. The exact female explorer shown in the attached Helena sprites. Preserve her bandana, hair and field clothing. Copy the exact hairstyle, skin tone, outfit, accessories, proportions and palette from the references; do not redesign or add equipment. Original game pixel-art at the same pixel density, dark 1-pixel outline, limited colors, upper-left lighting, top-down 3/4 camera. No anti-aliasing, painterly shading, gradients, shadow, ground, props, text, labels or grid lines. Neutral transparent background (pure white only if transparency unavailable); separate every sprite with clear padding. Empty hands.
Create exactly 20 complete sprites in a regular 4 rows × 5 columns contact sheet. Every row is the SAME character and pose style with a distinct direction. Row 1: up-right, back 3/4. Row 2: up-left, back 3/4. Row 3: down-right, front 3/4. Row 4: down-left, front 3/4.
Low crouched stealth walk: knees naturally bent, hips lowered, torso slightly inclined forward, hands free and low, silent short steps. Never kneel fully or stand upright.
For every row, columns: 1: right leg advances, left arm balances; 2: weight transfers, feet close; 3: left leg advances, right arm balances; 4: opposite weight transfer; 5: still crouching, both feet planted.
Keep the same ground contact reference, proportions and scale in each frame. Clearly alternate limbs; no duplicate frames or direction mixing. Compose each sprite with room on all sides, never crop hands, hair, knees or feet. Aim for a compact native game silhouette suitable for a 48 × 64 pixel cell at original standing character scale. In the game final atlas, the ground anchor is (24,63); do not draw a ground marker. Make the idle frame genuinely motionless in the requested posture and direction. No extra frames.
```

### Rastejando — cardinais (salvar bruto como helena_crawl_cardinal.png)

```
Use the attached original PERDIDO sprite sheets as strict character identity and art-style references. The exact female explorer shown in the attached Helena sprites. Preserve her bandana, hair and field clothing. Copy the exact hairstyle, skin tone, outfit, accessories, proportions and palette from the references; do not redesign or add equipment. Original game pixel-art at the same pixel density, dark 1-pixel outline, limited colors, upper-left lighting, top-down 3/4 camera. No anti-aliasing, painterly shading, gradients, shadow, ground, props, text, labels or grid lines. Neutral transparent background (pure white only if transparency unavailable); separate every sprite with clear padding. Empty hands.
Create exactly 20 complete sprites in a regular 4 rows × 5 columns contact sheet. Every row is the SAME character and pose style with a distinct direction. Row 1: down, facing viewer. Row 2: up, back toward viewer. Row 3: right, profile. Row 4: left, opposite profile.
Very low prone stealth crawling: belly almost touching the ground, elbows and forearms support the torso, knees bend alternately, head slightly lifted. Never stand, kneel upright, walk on all fours like an animal, or squash the original sprite.
For every row, columns: 1: right forearm reaches forward and opposite knee moves; 2: weight transfers while body stays low; 3: left forearm reaches forward with opposite knee; 4: opposite transfer; 5: still prone, resting on both forearms.
Keep the same ground contact reference, proportions and scale in each frame. Clearly alternate limbs; no duplicate frames or direction mixing. Compose each sprite with room on all sides, never crop hands, hair, knees or feet. Aim for a compact native game silhouette suitable for a 48 × 64 pixel cell at original standing character scale. In the game final atlas, the ground anchor is (24,63); do not draw a ground marker. Make the idle frame genuinely motionless in the requested posture and direction. No extra frames.
```

### Rastejando — diagonais (salvar bruto como helena_crawl_diagonal.png)

```
Use the attached original PERDIDO sprite sheets as strict character identity and art-style references. The exact female explorer shown in the attached Helena sprites. Preserve her bandana, hair and field clothing. Copy the exact hairstyle, skin tone, outfit, accessories, proportions and palette from the references; do not redesign or add equipment. Original game pixel-art at the same pixel density, dark 1-pixel outline, limited colors, upper-left lighting, top-down 3/4 camera. No anti-aliasing, painterly shading, gradients, shadow, ground, props, text, labels or grid lines. Neutral transparent background (pure white only if transparency unavailable); separate every sprite with clear padding. Empty hands.
Create exactly 20 complete sprites in a regular 4 rows × 5 columns contact sheet. Every row is the SAME character and pose style with a distinct direction. Row 1: up-right, back 3/4. Row 2: up-left, back 3/4. Row 3: down-right, front 3/4. Row 4: down-left, front 3/4.
Very low prone stealth crawling: belly almost touching the ground, elbows and forearms support the torso, knees bend alternately, head slightly lifted. Never stand, kneel upright, walk on all fours like an animal, or squash the original sprite.
For every row, columns: 1: right forearm reaches forward and opposite knee moves; 2: weight transfers while body stays low; 3: left forearm reaches forward with opposite knee; 4: opposite transfer; 5: still prone, resting on both forearms.
Keep the same ground contact reference, proportions and scale in each frame. Clearly alternate limbs; no duplicate frames or direction mixing. Compose each sprite with room on all sides, never crop hands, hair, knees or feet. Aim for a compact native game silhouette suitable for a 48 × 64 pixel cell at original standing character scale. In the game final atlas, the ground anchor is (24,63); do not draw a ground marker. Make the idle frame genuinely motionless in the requested posture and direction. No extra frames.
```

## Mateus — ID `explorer_m`

Anexar `assets/characters/explorer_m_sheet.png` e `assets/characters/explorer_m_diag.png`.

### Agachado — cardinais (salvar bruto como mateus_crouch_cardinal.png)

```
Use the attached original PERDIDO sprite sheets as strict character identity and art-style references. The exact male explorer shown in the attached Mateus sprites. Preserve his beard, blue field shirt and boots. Copy the exact hairstyle, skin tone, outfit, accessories, proportions and palette from the references; do not redesign or add equipment. Original game pixel-art at the same pixel density, dark 1-pixel outline, limited colors, upper-left lighting, top-down 3/4 camera. No anti-aliasing, painterly shading, gradients, shadow, ground, props, text, labels or grid lines. Neutral transparent background (pure white only if transparency unavailable); separate every sprite with clear padding. Empty hands.
Create exactly 20 complete sprites in a regular 4 rows × 5 columns contact sheet. Every row is the SAME character and pose style with a distinct direction. Row 1: down, facing viewer. Row 2: up, back toward viewer. Row 3: right, profile. Row 4: left, opposite profile.
Low crouched stealth walk: knees naturally bent, hips lowered, torso slightly inclined forward, hands free and low, silent short steps. Never kneel fully or stand upright.
For every row, columns: 1: right leg advances, left arm balances; 2: weight transfers, feet close; 3: left leg advances, right arm balances; 4: opposite weight transfer; 5: still crouching, both feet planted.
Keep the same ground contact reference, proportions and scale in each frame. Clearly alternate limbs; no duplicate frames or direction mixing. Compose each sprite with room on all sides, never crop hands, hair, knees or feet. Aim for a compact native game silhouette suitable for a 48 × 64 pixel cell at original standing character scale. In the game final atlas, the ground anchor is (24,63); do not draw a ground marker. Make the idle frame genuinely motionless in the requested posture and direction. No extra frames.
```

### Agachado — diagonais (salvar bruto como mateus_crouch_diagonal.png)

```
Use the attached original PERDIDO sprite sheets as strict character identity and art-style references. The exact male explorer shown in the attached Mateus sprites. Preserve his beard, blue field shirt and boots. Copy the exact hairstyle, skin tone, outfit, accessories, proportions and palette from the references; do not redesign or add equipment. Original game pixel-art at the same pixel density, dark 1-pixel outline, limited colors, upper-left lighting, top-down 3/4 camera. No anti-aliasing, painterly shading, gradients, shadow, ground, props, text, labels or grid lines. Neutral transparent background (pure white only if transparency unavailable); separate every sprite with clear padding. Empty hands.
Create exactly 20 complete sprites in a regular 4 rows × 5 columns contact sheet. Every row is the SAME character and pose style with a distinct direction. Row 1: up-right, back 3/4. Row 2: up-left, back 3/4. Row 3: down-right, front 3/4. Row 4: down-left, front 3/4.
Low crouched stealth walk: knees naturally bent, hips lowered, torso slightly inclined forward, hands free and low, silent short steps. Never kneel fully or stand upright.
For every row, columns: 1: right leg advances, left arm balances; 2: weight transfers, feet close; 3: left leg advances, right arm balances; 4: opposite weight transfer; 5: still crouching, both feet planted.
Keep the same ground contact reference, proportions and scale in each frame. Clearly alternate limbs; no duplicate frames or direction mixing. Compose each sprite with room on all sides, never crop hands, hair, knees or feet. Aim for a compact native game silhouette suitable for a 48 × 64 pixel cell at original standing character scale. In the game final atlas, the ground anchor is (24,63); do not draw a ground marker. Make the idle frame genuinely motionless in the requested posture and direction. No extra frames.
```

### Rastejando — cardinais (salvar bruto como mateus_crawl_cardinal.png)

```
Use the attached original PERDIDO sprite sheets as strict character identity and art-style references. The exact male explorer shown in the attached Mateus sprites. Preserve his beard, blue field shirt and boots. Copy the exact hairstyle, skin tone, outfit, accessories, proportions and palette from the references; do not redesign or add equipment. Original game pixel-art at the same pixel density, dark 1-pixel outline, limited colors, upper-left lighting, top-down 3/4 camera. No anti-aliasing, painterly shading, gradients, shadow, ground, props, text, labels or grid lines. Neutral transparent background (pure white only if transparency unavailable); separate every sprite with clear padding. Empty hands.
Create exactly 20 complete sprites in a regular 4 rows × 5 columns contact sheet. Every row is the SAME character and pose style with a distinct direction. Row 1: down, facing viewer. Row 2: up, back toward viewer. Row 3: right, profile. Row 4: left, opposite profile.
Very low prone stealth crawling: belly almost touching the ground, elbows and forearms support the torso, knees bend alternately, head slightly lifted. Never stand, kneel upright, walk on all fours like an animal, or squash the original sprite.
For every row, columns: 1: right forearm reaches forward and opposite knee moves; 2: weight transfers while body stays low; 3: left forearm reaches forward with opposite knee; 4: opposite transfer; 5: still prone, resting on both forearms.
Keep the same ground contact reference, proportions and scale in each frame. Clearly alternate limbs; no duplicate frames or direction mixing. Compose each sprite with room on all sides, never crop hands, hair, knees or feet. Aim for a compact native game silhouette suitable for a 48 × 64 pixel cell at original standing character scale. In the game final atlas, the ground anchor is (24,63); do not draw a ground marker. Make the idle frame genuinely motionless in the requested posture and direction. No extra frames.
```

### Rastejando — diagonais (salvar bruto como mateus_crawl_diagonal.png)

```
Use the attached original PERDIDO sprite sheets as strict character identity and art-style references. The exact male explorer shown in the attached Mateus sprites. Preserve his beard, blue field shirt and boots. Copy the exact hairstyle, skin tone, outfit, accessories, proportions and palette from the references; do not redesign or add equipment. Original game pixel-art at the same pixel density, dark 1-pixel outline, limited colors, upper-left lighting, top-down 3/4 camera. No anti-aliasing, painterly shading, gradients, shadow, ground, props, text, labels or grid lines. Neutral transparent background (pure white only if transparency unavailable); separate every sprite with clear padding. Empty hands.
Create exactly 20 complete sprites in a regular 4 rows × 5 columns contact sheet. Every row is the SAME character and pose style with a distinct direction. Row 1: up-right, back 3/4. Row 2: up-left, back 3/4. Row 3: down-right, front 3/4. Row 4: down-left, front 3/4.
Very low prone stealth crawling: belly almost touching the ground, elbows and forearms support the torso, knees bend alternately, head slightly lifted. Never stand, kneel upright, walk on all fours like an animal, or squash the original sprite.
For every row, columns: 1: right forearm reaches forward and opposite knee moves; 2: weight transfers while body stays low; 3: left forearm reaches forward with opposite knee; 4: opposite transfer; 5: still prone, resting on both forearms.
Keep the same ground contact reference, proportions and scale in each frame. Clearly alternate limbs; no duplicate frames or direction mixing. Compose each sprite with room on all sides, never crop hands, hair, knees or feet. Aim for a compact native game silhouette suitable for a 48 × 64 pixel cell at original standing character scale. In the game final atlas, the ground anchor is (24,63); do not draw a ground marker. Make the idle frame genuinely motionless in the requested posture and direction. No extra frames.
```


## Resultado da rodada 0.3.3b — Nawa
- Quatro folhas candidatas geradas com as referências originais, 20 poses cada. As quatro vieram em 1402×1122 RGBA. As direções cardinais e diagonais foram revisadas visualmente; duas pequenas lacunas brancas na região dos joelhos da folha agachada diagonal foram tratadas como fundo, sem retirar branco das roupas/olhos.
- Novo utilitário opcional `tools/prepare_stealth_grid.py`: recorta as células de uma grade bruta já revisada, usa uma escala uniforme por postura, paleta RGB da referência, alfa binário e baseline comum, rejeita células vazias/cortadas. Uso: `python tools/prepare_stealth_grid.py RAW.png REFERENCIA.png SAIDA.png --scale .215`. Para lacunas previamente identificadas, `--transparent-box X0 Y0 X1 Y1` remove apenas branco na área delimitada; nunca aplique globalmente.
- Escalas Nawa: agachado .215 (cardinal e diagonal); rastejo .20 (cardinal e diagonal). Depois, usar o montador de atlas da seção anterior. A baseline visual é o limite inferior do corpo e permanece alinhada à âncora lógica (24,63); a colisão dos pés não foi ampliada. Na horizontal e diagonal, a extensão do corpo pode exceder a hitbox, como antes outras partes do sprite já faziam.
- Arquivos finais: `assets/characters/stealth/nawa_crouch.png` e `assets/characters/stealth/nawa_crawl.png`, ambos 240×512, 40 quadros. Registro em `js/data/stealthSprites.js`; avanço por distância 6,5/5 px por quadro, respectivamente, sem mudar velocidade.
- Tocha acesa: fallback comprimido intencional até mapear as mãos nas poses definitivas. Os outros três personagens seguem com fallback até as próprias rodadas.
- Verificação: carregamento e seleção dos atlas reais em Canvas, oito direções, espera, movimento, retorno ao pé e fallback de Cauã. Revisão de animação e sensação de escala no navegador/celular real ainda necessária; as imagens de entrada são candidatas de IA, não garantia de animação perfeita.


## Resultado da rodada 0.3.4a — Cauã
- Quatro folhas candidatas revisadas por direção; as diagonais agachadas exigiram remoção do fundo residual cinza/claro. Escalas normalizadas por folha para manter a altura visual, paleta original e âncora dos pés.
- Dois atlas RGBA 240×512 em `assets/characters/stealth/caua_crouch.png` e `assets/characters/stealth/caua_crawl.png`, com 40 quadros cada; 80 novos quadros, oito direções e idle. Seleção por distância de movimento.
- Teste de sessão simulado confirmou carregamento e seleção de todas as direções em ambas as posturas. Nawa preservada, fallback para Helena/Mateus e tocha. Revisão da fluidez em navegador/celular real ainda pendente.


## Resultado da rodada 0.3.4b — Helena
- Quatro folhas geradas com os prompts acima e as duas referências originais de Helena (modo de geração de imagens integrado). Grade 4×5, 80 poses completas; transparência, paleta e âncora normalizadas por folha.
- Atlas `assets/characters/stealth/helena_crouch.png` e `assets/characters/stealth/helena_crawl.png`: 240×512 RGBA, 40 quadros cada. Seleção por distância, 8 direções e idle.
- Nawa e Cauã preservados. Mateus continua com fallback até 0.3.5a, assim como os três personagens com tocha acesa.
- Revisão de escala e fluidez no navegador/celular real ainda necessária.

## Resultado da rodada 0.3.5a — Mateus
- Quatro folhas candidatas produzidas pelo gerador integrado usando as duas referências originais e os quatro prompts de Mateus acima. Grade 4×5 revisada, 20 células completas por folha; arquivos cardinais/diagonais em 1214×1295 (agachado) e 1402×1122 (rastejando).
- Normalização RGBA em 48×64 por célula, paleta original, alfa binário e baseline: agachado .214 (cardinal), .195 (diagonal); rastejo .195 (cardinal), .20 (diagonal). Sem cortes de células. Dois atlas finais 240×512, 40 células por postura: `assets/characters/stealth/mateus_crouch.png` e `assets/characters/stealth/mateus_crawl.png`.
- Os quatro personagens passam a ter atlas próprios em oito direções; fallback ainda existe se arte estiver indisponível/inválida ou ao portar tocha acesa, até validar âncoras. Revisão visual de fluidez no dispositivo real continua necessária.
- Próxima arte em paralelo à 0.3.5b: cachorro-do-mato direcional; depois gato-do-mato e gestos, ver MUNDO_VIVO.md.
