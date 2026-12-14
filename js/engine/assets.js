import { PROLOGUE_ATLASES, validPrologueAtlas } from '../data/prologueSprites.js';
import {VETERAN_CATS,validCompanionSheet} from '../data/veteranCompanions.js';
import {VETERAN_SPRITES,validVeteranSheet} from '../data/veteranSprites.js';
import { SERPENT_WALK } from '../data/serpentSprites.js';
import { QUADRUPED_WALK,QUADRUPED_POSES } from '../data/quadrupedSprites.js';
import { STEALTH_FILES, validStealthSheet } from '../data/stealthSprites.js';
import { NPC_SPRITES } from '../data/npcSprites.js';
import { HUNT_SPRITES } from '../data/huntSprites.js';
import { CAVE_SPRITES } from '../data/caveSprites.js';
import { canoePalette, wornVariants } from './wear.js';
import { CANOE_SPRITES } from '../data/islandSprites.js';
import { IRON_SPRITES } from '../data/ironSprites.js';
import { FIRE_SPRITES } from '../data/fireSprites.js';
import { CHARACTERS } from '../data/characters.js';
import { OBJECT_DEFS } from '../data/objects.js';
import { FRUIT_TREE_SPRITES, FLOWER_SPRITES } from '../data/fruits.js';
import { ANIMAL_SPRITES } from '../data/animalSprites.js';
import { ITEMS } from '../data/items.js';
import { SWING_SPRITES } from '../data/swingSprites.js';

const FILES = {
  freshwaterPlants: 'assets/environment/freshwater_plants.png',
  pierAtlas:'assets/harbor/pier_atlas.png', walkwayAtlas:'assets/harbor/walkway_atlas.png', yardMarker:'assets/harbor/yard.png', sailHull:'assets/harbor/sail_hull.png', sailTop:'assets/harbor/sail_top.png',
  reinforcedHull: 'assets/boat/reinforced_hull.png',
  ground:     'assets/tilesets/ground_32.png',
  grass_dirt: 'assets/tilesets/transitions/grass_dirt_overlay.png',
  grass_sand: 'assets/tilesets/transitions/grass_sand_overlay.png',
  sand_water: 'assets/tilesets/transitions/sand_water_overlay.png',
  mangrove_ground: 'assets/tilesets/mangrove_ground_32.png',
  cold_ground: 'assets/tilesets/cold_ground_32.png',
  caat_ground: 'assets/tilesets/caatinga_ground_32.png',        // 0.2.0: chão da Caatinga (linha 1 terra, 2 rachada, 3 brotos)
};
// imagens dos objetos: uma por definição em js/data/objects.js (chave = nome do tipo = nome do arquivo)
for (const [key, d] of Object.entries(OBJECT_DEFS)) FILES[key] = `assets/${d.dir || "environment"}/${d.img}.png`;
// fruta desenhada sobre a árvore: assets/fruits/tree/<espécie>_<estado>.png
for (const [sp, states] of Object.entries(FRUIT_TREE_SPRITES)) for (const st of Object.keys(states)) FILES[`fruit_${sp}_${st}`] = `assets/fruits/tree/${sp}_${st}.png`;
for (const k of FLOWER_SPRITES) FILES[k] = `assets/environment/${k}.png`;
for (const [k, it] of Object.entries(ITEMS)) FILES[`icon_${k}`] = it.icon;
for (const k of ['calango_ninho_a', 'calango_ninho_b', 'calango_ninho_c', 'calango_cova_a', 'calango_cova_b', 'toca_chao_a', 'toca_chao_b', 'toca_chao_c', 'ninho_coruja_a', 'ninho_coruja_b']) FILES[`prop_${k}`] = `assets/caatinga/${k}.png`;   // 0.2.1: ninhos e tocas (sinais da fauna)
FILES.pinhao_ground = 'assets/cold/pinhao_ground.png';
FILES.trouxa_glow = 'assets/environment/trouxa_glow.png';
for (const k of HUNT_SPRITES) FILES[k] = `assets/fish/${k}.png`;   // 5C.1
FILES.farm_terra = 'assets/farm/terra.png';   // 5C.2
for (const n of ['-', 'N', 'E', 'S', 'W', 'NE', 'ES', 'SW', 'NW', 'NS', 'EW', 'NES', 'NSW', 'NEW', 'ESW', 'full_0', 'full_1']) FILES[`flood_${n}`] = `assets/flood/f_${n}.png`;   // cheia: margem alagada (16 peças + 2 de água cheia)
for (const n of ['NW', 'NE', 'SE', 'SW']) FILES[`floodc_${n}`] = `assets/flood/c_${n}.png`;   // cheia: 4 cantos internos (a água continua nos 4 lados e uma diagonal é chão)
for (const k of ['fogueira', 'arvore', 'pedra', 'ferro', 'remar', 'caverna', 'cristal', 'abrigo', 'casa', 'dormir', 'lenda', 'caca', 'peixe', 'uca', 'ostras', 'palafita', 'pinhao', 'frio', 'jiboia', 'onca', 'onca_preta', 'sucuarana']) FILES[`diary_${k}`] = `assets/items/diary_${k}.png`;   // medalhas do Diário
FILES.npc_healer_gear='assets/npcs/healer_gear.png';
for (const k of Object.keys(NPC_SPRITES.sheets)) FILES[`npc_${k}`] = `assets/npcs/${k}.png`;   // 6B
for (const st of ['indigena', 'quilombola', 'ribeirinho']) for (const k of ['piso0', 'piso1', 'piso2', 'piso3', 'guarda']) FILES[`up_${st}_${k}`] = `assets/home/up_${st}_${k}.png`;   // andar de cima
for (const k of ['in_indigena', 'in_ribeirinho', 'in_quilombola', 'luz_janela', 'luz_porta', 'fogao_0', 'fogao_1', 'fogao_2', 'fogao_3', 'rede_ocupada']) FILES[k] = `assets/home/${k}.png`;   // casa por dentro
for (const st of ['indigena', 'quilombola', 'ribeirinho']) for (const k of ['piso', 'lat', 'rodape']) FILES[`${k}_${st}`] = `assets/home/${k}_${st}.png`;   // 0.2.1: interior (piso sem contorno, lateral, rodapé)
for (const k of ['res', 'hp', 'energy', 'hunger', 'lung', 'speed']) FILES[`lenda_${k}`] = `assets/icons/lenda_${k}.png`;   // L1
// 5A: cavernas (chão, paredes, morcegos, tochas)
FILES.cave_floor = 'assets/cave/floor.png'; FILES.cave_wall = 'assets/cave/wall.png'; FILES.bat_fly = 'assets/cave/bat_fly.png';
for (const k of ['bat_hang_0', 'bat_hang_1', 'torch_hand_0', 'torch_hand_1', 'torch_hand_2', 'torch_hand_3', 'torch_wall_0', 'torch_wall_1', 'torch_wall_2', 'torch_wall_3']) FILES[k] = `assets/cave/${k}.png`;
FILES.wreck_float = 'assets/environment/wreck_float.png';
for(const k of ['wreck_plank0','wreck_plank1','wreck_drift']) FILES[k]='assets/environment/'+k+'.png';
for (const t of ['f', 'm', 'ef', 'em']) FILES[`float_${t}`] = `assets/boat/float_${t}.png`;
for (const t of ['f', 'm', 'ef', 'em']) FILES[`swim_${t}`] = `assets/boat/swim_${t}.png`;   // S4: nadar (ainda sem uso no jogo)
for (const k of FIRE_SPRITES.frames) FILES[k] = `assets/environment/${k}.png`;
for (const k of IRON_SPRITES.fornoFrames) FILES[k] = `assets/environment/${k}.png`;
// animais: uma tira por espécie (assets/animals/<nome>.png), quadros na célula de js/data/animalSprites.js
for (const k of Object.keys(ANIMAL_SPRITES)) FILES[`animal_${k}`] = `assets/animals/${k}.png`;

// Uma falha transitória ou uma resposta antiga do cache não deve interromper a abertura.
import { loadImage, loadImageEntries } from './imageLoader.js';

// Obrigatórios: falha persistente = erro claro. Personagens adicionais são opcionais.
export async function loadAssets({ onProgress, onPhase } = {}) {
  const entries = await loadImageEntries(Object.entries(FILES), { onProgress });
  onPhase?.("Preparando animações e atlas…");
  const assets = Object.fromEntries(entries);
  // variantes espelhadas dos objetos: variedade visual de graça (o colisor é simétrico)
  assets.flipped = {};
  for (const k of Object.keys(OBJECT_DEFS)) {
    const img = assets[OBJECT_DEFS[k].img], c = document.createElement('canvas');
    c.width = img.width; c.height = img.height;
    const g = c.getContext('2d'); g.translate(img.width, 0); g.scale(-1, 1); g.drawImage(img, 0, 0);
    assets.flipped[OBJECT_DEFS[k].img] = c;
  }
  // Caatinga: bordas da mancha seca sobre a grama = a MESMA forma do overlay terra/grama (47 peças), preenchida com a terra da Caatinga.
  // `dry` (terra batida) e `wet` (terra com brotos). Os tiles de dentro da mancha são desenhados direto (variações), sem passar por aqui.
  { const ov = assets.grass_dirt, g0 = assets.caat_ground, mk = (row) => { const c = document.createElement('canvas'); c.width = ov.width; c.height = ov.height; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
      for (let ty = 0; ty < c.height / 32; ty++) for (let tx = 0; tx < c.width / 32; tx++) x.drawImage(g0, 0, row * 32, 32, 32, tx * 32, ty * 32, 32, 32);
      x.globalCompositeOperation = 'destination-in'; x.drawImage(ov, 0, 0); return c; };
    assets.grass_caat = { dry: mk(0), wet: mk(2) };
    const c=document.createElement('canvas');c.width=ov.width;c.height=ov.height;const g=c.getContext('2d');
    for(let y=0;y<c.height;y+=32)for(let x=0;x<c.width;x+=32)g.drawImage(assets.mangrove_ground,0,0,32,32,x,y,32,32);
    g.globalCompositeOperation='destination-in';g.drawImage(ov,0,0);assets.grass_mangrove=c; }
  // Transições do frio: mesma topologia de 47 peças; textura original em nova paleta.
  {const shape=assets.grass_dirt,src=assets.cold_ground;
    assets.cold_blobs=[null,null];
    for(let row=2;row<=3;row++){const c=document.createElement('canvas');c.width=shape.width;c.height=shape.height;const g=c.getContext('2d');
      for(let y=0;y<c.height;y+=32)for(let x=0;x<c.width;x+=32)g.drawImage(src,0,row*32,32,32,x,y,32,32);
      g.globalCompositeOperation='destination-in';g.drawImage(shape,0,0);assets.cold_blobs[row]=c;}
    const tint=(src,color)=>{const c=document.createElement('canvas');c.width=src.width;c.height=src.height;const g=c.getContext('2d');g.drawImage(src,0,0);g.globalCompositeOperation='source-atop';g.fillStyle=color;g.fillRect(0,0,c.width,c.height);return c;};
    assets.cold_dirt=tint(assets.grass_dirt,'rgba(117,124,113,.40)');
    assets.cold_sand=tint(assets.grass_sand,'rgba(145,156,151,.50)');
    assets.cold_water=tint(assets.sand_water,'rgba(71,112,139,.30)');
  }
  // água rasa (vau): a mesma folha de transição da água, mais clara. 'source-atop' tinge só os pixels de água/espuma da folha
  { const src = assets.sand_water, c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
    const g = c.getContext('2d'); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(222,246,240,0.42)'; g.fillRect(0, 0, c.width, c.height); assets.sand_water_shallow = c;
    assets.sand_water_brackish=[src];
    for(let n=1;n<=4;n++){const b=document.createElement('canvas');b.width=src.width;b.height=src.height;const z=b.getContext('2d');z.drawImage(src,0,0);z.globalCompositeOperation='source-atop';z.fillStyle=`rgba(82,91,47,${n*.1375})`;z.fillRect(0,0,b.width,b.height);assets.sand_water_brackish.push(b);} }
  // fruta na árvore, agrupada por espécie e estado, com a versão espelhada (para árvores espelhadas)
  const mirror = (img) => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.translate(img.width, 0); g.scale(-1, 1); g.drawImage(img, 0, 0); return c; };
  assets.fruitTree = {}; assets.fruitTreeFlipped = {};
  for (const [sp, states] of Object.entries(FRUIT_TREE_SPRITES)) {
    assets.fruitTree[sp] = {}; assets.fruitTreeFlipped[sp] = {};
    for (const st of Object.keys(states)) { const im = assets[`fruit_${sp}_${st}`]; assets.fruitTree[sp][st] = im; assets.fruitTreeFlipped[sp][st] = mirror(im); }
  }
  assets.flowers = FLOWER_SPRITES.map(k => assets[k]); assets.flowersFlipped = assets.flowers.map(mirror);
  // animais: tira normal e espelhada (as folhas olham para a DIREITA; virado para a esquerda = espelho, quadro a quadro)
  assets.animals = {}; assets.animalsFlipped = {};
  for (const [k, m] of Object.entries(ANIMAL_SPRITES)) {
    const src = assets[`animal_${k}`], [cw, ch] = m.cell, c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
    const g = c.getContext('2d');
    for (let i = 0; i < m.frames.length; i++) { g.save(); g.translate((i + 1) * cw, 0); g.scale(-1, 1); g.drawImage(src, i * cw, 0, cw, ch, 0, 0, cw, ch); g.restore(); }
    assets.animals[k] = src; assets.animalsFlipped[k] = c;
  }
  // Se o aparelho está offline com a versão anterior, mantém a tira lateral
  // como fallback (sem girar), em vez de bloquear a abertura da partida.
  {const im=await loadImage(SERPENT_WALK.file).catch(()=>null);
    assets.serpentWalk=im&&im.width===SERPENT_WALK.size[0]&&im.height===SERPENT_WALK.size[1]?im:null;}
  {const im=await loadImage(VETERAN_SPRITES.file,{timeoutMs:3500,retryDelays:[]}).catch(()=>null);assets.veteranWalk=validVeteranSheet(im)?im:null;}
  await Promise.all([['veteranCampBase','assets/npcs/veteran_camp_open_base.png'],['veteranCampRoof','assets/npcs/veteran_camp_open_roof.png'],['veteranCampClosedBase','assets/npcs/veteran_camp_closed_base.png'],['veteranCampClosedRoof','assets/npcs/veteran_camp_closed_roof.png']].map(async ([key,file])=>{const im=await loadImage(file,{timeoutMs:3500,retryDelays:[]}).catch(()=>null);assets[key]=im&&im.width===96&&im.height===104?im:null;}));
  assets.veteranCats={};await Promise.all(Object.entries(VETERAN_CATS).filter(([,spec])=>spec.enabled).map(async ([id,spec])=>{const im=await loadImage(spec.file,{timeoutMs:3500,retryDelays:[]}).catch(()=>null);if(validCompanionSheet(im,id))assets.veteranCats[id]=im;}));
  assets.quadrupeds={};for(const [k,spec] of Object.entries(QUADRUPED_WALK)){
    const im=await loadImage(spec.file).catch(()=>null);
    if(im&&im.width===spec.size[0]&&im.height===spec.size[1])assets.quadrupeds[k]=im;
    else if(['cachorro_do_mato','onca','sucuarana'].includes(k))throw new Error('Atlas direcional inválido: '+spec.file);
  }
  assets.quadrupedPoses={};for(const [k,spec] of Object.entries(QUADRUPED_POSES)){
    const im=await loadImage(spec.file).catch(()=>null);
    if(im&&im.width===spec.size[0]&&im.height===spec.size[1])assets.quadrupedPoses[k]=im;
  }
  // canoa: tiras de remada (8 direções x 4 quadros) por personagem
  assets.canoeStrips = {}; for (const t of ['f', 'm', 'ef', 'em']) assets.canoeStrips[t] = await loadImage(`assets/boat/canoe_${t}.png`).catch(() => null);
  // C1: 4 estágios de desgaste (manchas por código) das tiras e da canoa vazia
  { const pal = canoePalette(assets.canoe); assets.canoeWorn = {};
    const sheetOf = { f: 'assets/characters/player_sheet.png', m: 'assets/characters/player_male_sheet.png', ef: 'assets/characters/explorer_f_sheet.png', em: 'assets/characters/explorer_m_sheet.png' };
    for (const [t, im] of Object.entries(assets.canoeStrips)) if (im) { const [cw, ch] = CANOE_SPRITES[t].cell, sk = await loadImage(sheetOf[t]).then(canoePalette).catch(() => null);
      assets.canoeWorn[t] = wornVariants(im, pal, cw, ch, CANOE_SPRITES.frames, sk); }
    assets.canoeEmptyWorn = wornVariants(assets.canoe, pal, assets.canoe.width, assets.canoe.height, 1); }
  assets.reinforcedEmptyWorn = [assets.canoe_reinforced];
  for(let st=1;st<4;st++){const c=document.createElement('canvas');c.width=102;c.height=40;c.getContext('2d').drawImage(assets.reinforcedHull,st*112+5,232,102,40,0,0,102,40);assets.reinforcedEmptyWorn.push(c);}
  assets.swing = {}; for (const [k, f] of Object.entries(SWING_SPRITES.file)) assets.swing[k] = await loadImage(f).catch(() => null);
  { // 5A: morcego voando para a esquerda = cada quadro espelhado
    const src = assets.bat_fly, [cw, ch, n] = CAVE_SPRITES.bat_fly, c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const g = c.getContext('2d');
    for (let i = 0; i < n; i++) { g.save(); g.translate((n - i) * cw, 0); g.scale(-1, 1); g.drawImage(src, i * cw, 0, cw, ch, 0, 0, cw, ch); g.restore(); }
    assets.bat_fly_flip = c; }
  assets.legendIcons = {...Object.fromEntries(['res', 'hp', 'energy', 'hunger', 'lung', 'speed'].map(k => [k, assets[`lenda_${k}`]])),water:assets.icon_umbu,thermal:assets.icon_pinhao};
  assets.itemIcons = Object.fromEntries(Object.keys(ITEMS).map(k => [k, assets[`icon_${k}`]]));
  assets.itemIcons.diary = Object.fromEntries(['fogueira', 'arvore', 'pedra', 'ferro', 'remar', 'caverna', 'cristal', 'abrigo', 'casa', 'dormir', 'lenda', 'caca', 'peixe', 'uca', 'ostras', 'palafita', 'pinhao', 'frio', 'jiboia', 'onca', 'onca_preta', 'sucuarana'].map(k => [k, assets[`diary_${k}`]]));
  assets.characters = {};
  const ids = Object.keys(CHARACTERS);
  for (let i = 0; i < ids.length; i++) {
    const def = CHARACTERS[ids[i]];
    try { assets.characters[ids[i]] = await loadImage(def.file); if (def.diagFile) assets.characters[ids[i]].diag = await loadImage(def.diagFile).catch(() => null); }
    catch (e) { if (i === 0) throw e; }
  }
  // Arte opcional: uma falha de rede/cache não impede abrir o jogo.
  assets.prologue={};
  await Promise.all(Object.entries(PROLOGUE_ATLASES).map(async ([id,file])=>{
    const im=await loadImage(file,{timeoutMs:3500,retryDelays:[]}).catch(()=>null);
    assets.prologue[id]=validPrologueAtlas(im)?im:null;
  }));
  for(const [id,files] of Object.entries(STEALTH_FILES)){
    const base=assets.characters[id];if(!base)continue;
    base.stealth={};
    for(const pose of ['crouch','crawl']){
      if(!files[pose])continue;
      const im=await loadImage(files[pose]).catch(()=>null);
      if(validStealthSheet(im))base.stealth[pose]=im;
    }
  }
  return assets;
}
