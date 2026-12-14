import {FRESHWATER_VERTICAL,FRESHWATER_VERTICAL_FRAMES} from './freshwaterDirections.js';
// GERADO por tools/build_animal_assets.py: não edite à mão.
// cell = [largura, altura] de cada quadro na tira assets/animals/<animal>.png; frames = nome de cada quadro, na ordem.
export const ANIMAL_SPRITES = {
 "jabuti": {
  "cell": [
   32,
   19
  ],
  "frames": [
   "walk0",
   "walk1",
   "walk2",
   "walk3",
   "idle",
   "hide",
   "eat",
   "look"
  ]
 },
 "jabuti_f": {
  "cell": [
   20,
   9
  ],
  "frames": [
   "walk0",
   "walk1",
   "walk2",
   "walk3",
   "idle",
   "egg",
   "nest",
   "hatch"
  ]
 },
 "teiu": {
  "cell": [
   44,
   18
  ],
  "frames": [
   "walk0",
   "walk1",
   "walk2",
   "walk3",
   "idle",
   "tongue0",
   "tongue1",
   "bask",
   "eat"
  ]
 },
 "cururu": {
  "cell": [
   22,
   16
  ],
  "frames": [
   "idle",
   "hop0",
   "hop1",
   "hop2",
   "call0",
   "call1"
  ]
 },
 "girino": {
  "cell": [
   34,
   7
  ],
  "frames": [
   "swim0",
   "swim1",
   "swim2",
   "froglet",
   "eggs"
  ]
 },
 "sanhaco": {
  "cell": [
   18,
   13
  ],
  "frames": [
   "idle",
   "flick",
   "hop0",
   "hop1",
   "peck0",
   "peck1",
   "fly0",
   "fly1",
   "fly2"
  ]
 },
 "garca": {
  "cell": [
   62,
   39
  ],
  "frames": [
   "idle",
   "walk0",
   "walk1",
   "walk2",
   "walk3",
   "aim",
   "strike",
   "fly0",
   "fly1",
   "fly2",
   "fly3"
  ]
 },
 "coruja": {
  "cell": [
   38,
   23
  ],
  "frames": [
   "idle",
   "look",
   "sleep",
   "fly0",
   "fly1",
   "fly2",
   "fly3",
   "chick0",
   "chick1",
   "egg",
   "pellet"
  ]
 },
 "morcego": {
  "cell": [
   24,
   16
  ],
  "frames": [
   "fly0",
   "fly1",
   "fly2",
   "hang0",
   "hang1"
  ]
 },
 "gato": {
  "cell": [
   42,
   23
  ],
  "frames": [
   "walk0",
   "walk1",
   "walk2",
   "walk3",
   "sit",
   "stalk",
   "alert",
   "sleep",
   "run"
  ]
 }
};
export const PROP_SPRITES = {"hive_quiet": [20, 30], "hive_busy": [28, 30], "item_honey": [16, 13], "siri_flower_a": [16, 12], "siri_flower_b": [14, 14], "siri_flower_c": [24, 11], "siri_branch": [44, 16], "siri_branch_root": [34, 18], "banana_sucker_s": [26, 19], "banana_sucker_m": [32, 30], "siri_dry": [86, 104], "cat_track_0": [8, 6], "cat_track_1": [8, 6], "cat_track_2": [8, 6]};
// Caatinga (js/data/caatingaSprites.js, gerado por tools/build_caatinga_assets.py): os animais dela entram no mesmo mapa.
import { CAATINGA_ANIMALS } from './caatingaSprites.js';
const deer={cell:[58,42],frames:['idle','look','walk0','walk1','walk2','walk3','run0','run1','run2','run3','eat','rest']};
Object.assign(ANIMAL_SPRITES, CAATINGA_ANIMALS,{veado_campeiro:deer,veado_campeiro_f:deer},{gralha_azul:{cell:[36,28],frames:['idle','look','hop0','hop1','peck0','peck1','fly0','fly1','fly2','rest']}}, {uca:{cell:[24,16],frames:['idle','walk0','walk1','walk2','walk3','eat','den']},guaiamum:{cell:[28,18],frames:['idle','walk0','walk1','walk2','walk3','eat','den']},aratu:{cell:[20,13],frames:['idle','walk0','walk1','walk2','walk3','eat']},ostra:{cell:[24,12],frames:['full','sparse']}});

ANIMAL_SPRITES.graxaim_do_campo={cell:[46,28],frames:['idle','look','walk0','walk1','walk2','walk3','run0','run1','run2','run3','eat','rest']};

ANIMAL_SPRITES.pinguim_magalhaes={cell:[38,34],frames:['idle','look','walk0','walk1','walk2','walk3','rest','preen','swim0','swim1','swim2','swim3']};

ANIMAL_SPRITES.jiboia={cell:[64,34],frames:['walk0','walk1','walk2','walk3','idle','alert','strike','constrict','digest']};

// Capivara: tools/build_capybara.py (atlas original).
ANIMAL_SPRITES.capivara={cell:[52,34],frames:['idle','look','walk0','walk1','walk2','walk3','run0','run1','run2','run3','eat','rest','swim0','swim1','swim2','swim3']};
ANIMAL_SPRITES.capivara_f={cell:[34,24],frames:[...ANIMAL_SPRITES.capivara.frames]};

ANIMAL_SPRITES.jacare={cell:[72,38],frames:['idle','alert','walk0','walk1','walk2','walk3','run0','run1','run2','run3','bite','rest','swim0','swim1','swim2','swim3']};
ANIMAL_SPRITES.jacare_f={cell:[44,25],frames:[...ANIMAL_SPRITES.jacare.frames]};

for(const [sheet,cell] of Object.entries(FRESHWATER_VERTICAL))for(const d of ['n','s'])ANIMAL_SPRITES[sheet+'_'+d]={cell,frames:[...FRESHWATER_VERTICAL_FRAMES]};

// Sucuri: 4 fases laterais, 4 norte, 4 sul, 4 poses estáticas.
ANIMAL_SPRITES.sucuri={cell:[82,64],frames:['walk0','walk1','walk2','walk3','up0','up1','up2','up3','down0','down1','down2','down3','idle','alert','constrict','digest']};
ANIMAL_SPRITES.sucuri_f={cell:[48,40],frames:[...ANIMAL_SPRITES.sucuri.frames]};

const otterFrames=['walk0','walk1','walk2','walk3','up0','up1','up2','up3','down0','down1','down2','down3','swim0','swim1','swim2','swim3','idle','alert','eat','drink'];
ANIMAL_SPRITES.lontra={cell:[56,40],frames:otterFrames};
ANIMAL_SPRITES.lontra_f={cell:[36,27],frames:[...otterFrames]};
const riverBirdFrames=['idle','alert','strike','eat','fly0','fly1','fly2','fly3','swim0','dive','swim1','dry'];
for(const [key,cell,young] of [['martim_pescador',[36,29],[26,20]],['biguatinga',[66,47],[42,32]]]){
 ANIMAL_SPRITES[key]={cell,frames:[...riverBirdFrames]};
 ANIMAL_SPRITES[key+'_f']={cell:young,frames:[...riverBirdFrames]};
}
