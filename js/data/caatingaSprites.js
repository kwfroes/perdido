// GERADO por tools/build_caatinga_assets.py: não edite à mão.
// CAATINGA_ANIMALS: mesmo formato de ANIMAL_SPRITES (js/data/animalSprites.js junta os dois). Tira em assets/animals/<animal>.png, virados para a DIREITA.
export const CAATINGA_ANIMALS = {
 "cascavel": {
  "cell": [
   58,
   26
  ],
  "frames": [
   "walk0",
   "walk1",
   "walk2",
   "walk3",
   "rest",
   "coil",
   "alert",
   "rattle",
   "strike",
   "recoil"
  ]
 },
 "escorpiao": {
  "cell": [
   30,
   20
  ],
  "frames": [
   "walk0",
   "walk1",
   "walk2",
   "walk3",
   "idle",
   "alert",
   "sting",
   "rest"
  ]
 },
 "sarue": {
  "cell": [
   48,
   27
  ],
  "frames": [
   "walk0",
   "walk1",
   "walk2",
   "walk3",
   "idle",
   "sniff",
   "eat",
   "look",
   "hiss",
   "sleep",
   "dead",
   "baby_walk",
   "baby_idle"
  ]
 },
 "tatu_bola": {
  "cell": [
   28,
   16
  ],
  "frames": [
   "walk0",
   "walk1",
   "walk2",
   "walk3",
   "idle",
   "sniff",
   "alert",
   "curl",
   "ball",
   "uncurl"
  ]
 },
 "calango": {
  "cell": [
   32,
   11
  ],
  "frames": [
   "walk0",
   "walk1",
   "walk2",
   "walk3",
   "idle",
   "display",
   "display_low",
   "alert",
   "sprint"
  ]
 }
};
// CAATINGA_PROPS: [largura, altura] de assets/caatinga/<nome>.png (base centrada: x = centro, y = chão).
export const CAATINGA_PROPS = {"mandacaru_p": [44, 83], "mandacaru_g": [74, 130], "xiquexique": [66, 52], "mandacaru_s": [26, 104], "palmatoria": [66, 64], "palmatoria_fruto": [66, 63], "macambira": [62, 42], "coroa_de_frade": [28, 25], "cacto_morto": [100, 43], "juazeiro": [102, 98], "umbuzeiro_seco": [114, 72], "catingueira_seca": [84, 96], "arvore_morta_g": [82, 107], "arvore_morta_p": [56, 63], "arbusto_seco_g": [88, 51], "arbusto_seco_p": [42, 26], "capim_seco_a": [34, 23], "capim_seco_b": [54, 40], "tronco_seco": [80, 33], "caveira_boi": [62, 30], "lajedo": [132, 44], "catingueira_chuva": [80, 96], "umbuzeiro_chuva": [102, 72], "arbusto_chuva": [88, 51], "mandacaru_flor": [84, 130], "palmatoria_flor": [68, 64], "capim_verde_a": [40, 22], "capim_verde_b": [52, 39], "florzinhas": [20, 16]};
// CAATINGA_SEASONAL: planta seca -> a mesma planta na chuva (mesma altura). Capim e flores da chuva não têm par: são só da chuva.
export const CAATINGA_SEASONAL = {"catingueira_seca": "catingueira_chuva", "umbuzeiro_seco": "umbuzeiro_chuva", "arbusto_seco_g": "arbusto_chuva", "mandacaru_g": "mandacaru_flor", "palmatoria": "palmatoria_flor", "capim_seco_a": "capim_verde_a", "capim_seco_b": "capim_verde_b"};
// CAATINGA_GROUND: 9 blocos de 32 px sem emenda (colunas = variações; linhas = terra batida, terra rachada, terra com brotos).
export const CAATINGA_GROUND = {"file": "assets/tilesets/caatinga_ground_32.png", "tile": 32, "cols": 3, "rows": ["terra", "rachada", "brotos"]};
// CAATINGA_ICONS: [largura, altura] de assets/items/<nome>.png (nomes provisórios: o item do jogo ainda não existe).
export const CAATINGA_ICONS = {"item_umbu": [19, 22], "item_figo_india": [21, 22], "item_fruto_mandacaru": [21, 21], "item_raquete": [21, 22], "item_argila_rachada": [26, 20]};
