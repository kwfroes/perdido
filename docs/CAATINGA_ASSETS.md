# Caatinga — arte convertida (0.1.4)

A arte da Caatinga está **pronta para usar, mas ainda não entra no jogo**: não há bioma, spawn nem item. Isto só prepara os arquivos.

## Como gerar de novo

```
python tools/build_caatinga_assets.py PASTA_COM_AS_FOLHAS
node tests/browserless/caatinga.test.mjs
```

A pasta tem as 10 folhas (`caatinga_cactos`, `caatinga_arvores`, `caatinga_chuva`, `caatinga_chao`, `icones_caatinga`, `cascavel`, `escorpiao`, `sarue`, `tatu_bola`, `calango`).
O script reaproveita a extração de `tools/build_animal_assets.py` e **não mexe** nos animais antigos. O que ele escreve está em `js/data/caatingaSprites.js` (gerado).

## O que saiu

| Pasta ou arquivo | Conteúdo |
|---|---|
| `assets/animals/<animal>.png` | `cascavel` (10 quadros), `escorpiao` (8), `sarue` (13), `tatu_bola` (10), `calango` (9). Tira horizontal, base na última linha, virados para a direita. **Já carregam com o jogo** (entram em `ANIMAL_SPRITES`), mas nenhum animal os usa ainda. |
| `assets/caatinga/<nome>.png` | 29 plantas, rochas e restos (base centrada: x = centro, y = chão). Tamanhos em `CAATINGA_PROPS`. |
| `assets/tilesets/caatinga_ground_32.png` | 9 blocos de 32 px sem emenda: linha 1 terra batida, linha 2 terra rachada, linha 3 terra com brotos. |
| `assets/items/item_*.png` | 5 ícones: `umbu`, `figo_india`, `fruto_mandacaru`, `raquete`, `argila_rachada` (nomes provisórios). |

### Quadros dos animais (ordem na tira)

- **cascavel:** walk0-3, rest, coil, alert, rattle, strike, recoil
- **escorpiao:** walk0-3, idle, alert, sting, rest
- **sarue:** walk0-3, idle, sniff, eat, look, hiss, sleep, dead, baby_walk, baby_idle
- **tatu_bola:** walk0-3, idle, sniff, alert, curl, ball, uncurl
- **calango:** walk0-3, idle, display, display_low, alert, sprint

### Troca por estação (`CAATINGA_SEASONAL`, mesma altura nos dois lados)

`catingueira_seca` → `catingueira_chuva`, `umbuzeiro_seco` → `umbuzeiro_chuva` (com frutos), `arbusto_seco_g` → `arbusto_chuva`, `mandacaru_g` → `mandacaru_flor`, `palmatoria` → `palmatoria_flor`, `capim_seco_a/b` → `capim_verde_a/b`. As `florzinhas` só existem na chuva. O juazeiro é verde o ano todo.

## Ajustes feitos na conversão

- Plantas de galho fino: os pedaços próximos viram um só item, e o limiar de opacidade é menor, para os galhos não virarem pontinhos.
- Tatu-bola, quadro `alert`: os tracinhos de exclamação soltos foram retirados (ficou o maior pedaço).
- Chão: a janela de 32 px é escolhida dentro do bloco grande para que as bordas opostas combinem, com mistura quando ajuda.
- Restos do fundo branco entre os galhos do umbuzeiro seco e do arbusto da chuva foram apagados.

## O que já entrou no jogo (0.2.0)

- **Chão:** `caatinga_ground_32.png` desenhado por zona (`js/world/chunkedGround.js`); terra batida (7% rachada) na seca, brotos na chuva. As bordas usam a forma do overlay terra/grama preenchida com a terra da Caatinga (`assets.grass_caat`).
- **Plantas:** as 29 de `assets/caatinga/` viraram objetos (`js/data/caatingaObjects.js`); o mundo guarda só os tipos secos e a estação troca o desenho (`js/systems/seasons.js`, mapa `CAATINGA_VIEW`). As `florzinhas` só aparecem na chuva.
- **Bichos:** os 5 de `assets/animals/` (`js/data/animals.js`): saruê, tatu-bola, calango, cascavel e escorpião.
- **Itens:** `umbu`, `figo_india`, `fruto_mandacaru` e `raquete` (ícones `assets/items/item_*.png`); `cataplasma` tem ícone provisório próprio. **`item_argila_rachada` ainda sem uso.**
- Hidratação e veneno (0.1.6), gerador v3 (`GERADOR_V3.md`).

## O que falta

1. Como obter a argila rachada (ícone pronto).
2. Borda grama↔Caatinga sem o contorno do overlay (hoje a borda é lisa).
3. Caça e defesa contra cobra e escorpião; açude que encolhe na estiagem.
