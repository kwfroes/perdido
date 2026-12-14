// Onde os animais NASCEM. PURO e determinístico (fluxo próprio da semente: streamSeed(world.key, 'fauna')): mesmo mundo =>
// mesmos animais nos mesmos lugares, sem mexer em nada do que o gerador produz. A lógica de movimento fica em js/systems/fauna.js.
import { TERRAIN as TR, BIOME as BI, WATER_KIND as WK, TILE as T } from './constants.js';
import { mulberry32 } from './noise.js';
import { streamSeed } from './seed.js';
import { OBJECT_DEFS } from '../data/objects.js';
import {FRESH} from './freshwater.js';
import {components} from './algo.js';
import {TideField} from './tides.js';
import { ANIMALS, FAUNA_PROPS } from '../data/animals.js';
import {melanismChance} from '../systems/bigCats.js';
import {objectId} from '../save/worldState.js';

const BIOME_OF = { FOREST: BI.FOREST, MEADOW: BI.MEADOW, ROCKY: BI.ROCKY, BEACH: BI.BEACH, CLEARING: BI.CLEARING, CAATINGA: BI.CAATINGA, MANGUE:BI.MANGUE };
// poleiros: altura (fração da altura do sprite) e deslocamento horizontal (fração da largura) onde a ave pousa / o morcego se pendura
export const PERCH_POINTS = {
  tree_stump: [[0, 0.92]], rock_l: [[0, 0.86]], hive_quiet: [[0, 0.98]],
  tree_dead: [[-0.22, 0.62], [0.2, 0.7], [0.02, 0.84]],
  tree_giant: [[-0.3, 0.55], [0.28, 0.52]],
};

// distância (Chebyshev, até lim) até células que satisfazem src(i); 255 = longe
function distField(W, H, src, lim) {
  const N = W * H, d = new Uint8Array(N).fill(255), q = new Int32Array(N); let h = 0, t = 0;
  for (let i = 0; i < N; i++) if (src(i)) { d[i] = 0; q[t++] = i; }
  while (h < t) { const i = q[h++], x = i % W, y = (i / W) | 0, v = d[i]; if (v >= lim) continue;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const j = ny * W + nx; if (d[j] === 255) { d[j] = v + 1; q[t++] = j; } } }
  return d;
}

// Campos de apoio usados pelo posicionamento E pelo movimento (o animal não sai do habitat).
export function faunaFields(world) {
  const { W, H, terrain } = world, wk = world.waterKind;
  const isFresh = (i) => wk ? (wk[i] === WK.LAKE || wk[i] === WK.RIVER || wk[i] === WK.FORD) : false;
  const isWater = (i) => terrain[i] === TR.WATER;
  return {
    dFresh: distField(W, H, isFresh, 10), dWater: distField(W, H, isWater, 10),
    dLand: distField(W, H, (i) => !isWater(i), world.coldInfo?.land?12:4),
    dCapy: world.version===9&&world.freshwater?distField(W,H,i=>!!(world.freshwater[i]&(FRESH.SHALLOW|FRESH.DEEP))&&!(world.freshwater[i]&(FRESH.COLD|FRESH.RAPID)),10):null,
    dOpen: distField(W, H, (i) => world.biome[i] === BI.MEADOW || world.biome[i] === BI.CLEARING, 6),
  };
}

// o tile (tx,ty) serve de chão para a espécie?
export function habitatOk(world, F, def, tx, ty) {
  const { W, H } = world; if (tx < 1 || ty < 1 || tx >= W - 1 || ty >= H - 1) return false;
  const i = ty * W + tx, t = world.terrain[i], hb = def.habitat, wk = world.waterKind;
  if(hb.freshwater)return world.version===9&&!!(world.freshwater?.[i]&FRESH.BANK)&&!(world.freshwater[i]&FRESH.COLD)&&t!==TR.WATER;
  if (hb.on === 'water') return t === TR.WATER && !!wk && (wk[i] === WK.LAKE || wk[i] === WK.FORD) && F.dLand[i] <= 2;
  if (t === TR.WATER) return false;
  if(hb.cold&&!hb.cold.includes(world.cold?.[i]))return false;
  if(hb.marineCoast&&F.dWater[i]>3)return false;
  if(hb.openCold&&world.baseBiome&&![BI.MEADOW,BI.CLEARING,BI.ROCKY].includes(world.baseBiome[i]))return false;
  if (hb.on === 'shore') return t === TR.SAND && F.dWater[i] <= 1;
  if (hb.biomes && !hb.biomes.some(b => world.biome[i] === BIOME_OF[b])) return false;
  if (world.islet && world.islet[i] && hb.mainOnly) return false;          // jabuti e gato não atravessam o mar
  if (hb.forestEdge && world.biome[i] === BI.FOREST && F.dOpen[i] > 5) return false;
  if (hb.near) { const d = hb.near.water === 'fresh' ? F.dFresh[i] : F.dWater[i]; if (d > hb.near.max) return false; }
  return true;
}

export function placeFauna(world) {
  const { W, H } = world, rng = mulberry32(streamSeed(world.key || world.code || 'mundo', 'fauna'));
  const F = faunaFields(world), animals = [], props = [];
  let land = 0; for (let i = 0; i < W * H; i++) if (world.terrain[i] !== TR.WATER) land++;
  // colisores dos objetos (os animais nascem livres; sem sobrepor troncos e pedras)
  const grid = new Map(), BK = 64, key = (bx, by) => by * 100000 + bx;
  for (const o of world.objects) { const c = OBJECT_DEFS[o.type].collider; if (!c) continue;
    const r = { x: o.x - c.w / 2, y: o.y - c.h, w: c.w, h: c.h };
    for (let by = Math.floor(r.y / BK); by <= Math.floor((r.y + r.h) / BK); by++) for (let bx = Math.floor(r.x / BK); bx <= Math.floor((r.x + r.w) / BK); bx++) { const k = key(bx, by); (grid.get(k) || grid.set(k, []).get(k)).push(r); } }
  const free = (x, y, fw, fh) => { for (let by = Math.floor((y - fh - 2) / BK); by <= Math.floor((y + 2) / BK); by++) for (let bx = Math.floor((x - fw) / BK); bx <= Math.floor((x + fw) / BK); bx++)
    for (const r of grid.get(key(bx, by)) || []) if (x - fw / 2 - 2 < r.x + r.w && x + fw / 2 + 2 > r.x && y - fh - 2 < r.y + r.h && y + 2 > r.y) return false; return true; };
  const sx = world.start.x, sy = world.start.y, byType = {};
  for (const o of world.objects) (byType[o.type] ||= []).push(o);
  let id = 0;
  const tide=world.mangroveInfo?.land?new TideField(world):null;
  for (const [name, def] of Object.entries(ANIMALS)) {
    if(world.coldInfo?.land&&!['garca','coruja','gralha_azul','veado_campeiro','graxaim_do_campo','pinguim_magalhaes'].includes(name))continue;
    if(def.habitat.cold&&!world.coldInfo?.land)continue;
    const hb = def.habitat;
    const centers = [];
    if(name==='capivara'){
      if(world.version!==9||!world.freshwater||W!==400)continue;
      const cr=mulberry32(streamSeed(world.key||world.code,'capivara-v1')),cells=[];
      for(let i=0;i<W*H;i++){
        if(world.reserved?.[i]||!(world.freshwater[i]&FRESH.VEGETATED)||!habitatOk(world,F,def,i%W,Math.floor(i/W)))continue;
        if(F.dCapy[i]!==1||tide?.potential(i))continue;
        cells.push(i);
      }
      const count=Math.min(6,Math.max(1,Math.floor(cells.length/65)));
      for(let tries=0;tries<Math.min(1200,cells.length*4)&&centers.length<count;tries++){
        const i=cells[Math.floor(cr()*cells.length)],cx=i%W,cy=Math.floor(i/W),x=cx*T+16,y=cy*T+22;
        if(Math.hypot(x-sx,y-sy)<200||centers.some(q=>Math.hypot(x-q.x,y-q.y)<440))continue;
        const options=[];
        for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){
          const tx=cx+dx,ty=cy+dy,j=ty*W+tx,px=tx*T+16,py=ty*T+22;
          if(!habitatOk(world,F,def,tx,ty)||F.dCapy[j]>2||world.reserved?.[j]||tide?.potential(j)||!free(px,py,...def.foot)||
            animals.some(q=>Math.hypot(q.x-px,q.y-py)<27))continue;
          options.push({x:px,y:py,score:Math.hypot(dx,dy)+cr()});
        }
        const n=3+Math.floor(cr()*3),group=options.sort((a,b)=>a.score-b.score).slice(0,n);
        if(group.length<3)continue;
        const herd=id;for(const p of group)animals.push({id:id++,species:name,x:p.x,y:p.y,herd});
        centers.push({x,y});
      }
      continue;
    }
    if(name==='jacare'||name==='sucuri'){
      const snake=name==='sucuri';
      if(world.version!==9||W!==400||!world.freshwater)continue;
      const cr=mulberry32(streamSeed(world.key||world.code,name+'-v1')),cells=[];
      const villages=world.objects.filter(o=>/^(house_|hut_|oca_|casa_|village_)/.test(o.type));
      const valid=(i)=>!world.reserved?.[i]&&F.dCapy[i]===1&&!tide?.potential(i)&&habitatOk(world,F,def,i%W,Math.floor(i/W));
      const mask=new Uint8Array(W*H);
      for(let i=0;i<W*H;i++){
        if(valid(i))cells.push(i);
        const h=world.freshwater[i],k=world.waterKind[i];
        mask[i]=world.terrain[i]===TR.WATER?+([WK.LAKE,WK.RIVER,WK.FORD].includes(k)&&!world.brackish?.[i]&&!!(h&(FRESH.SHALLOW|FRESH.DEEP))&&!(h&(FRESH.COLD|FRESH.RAPID))&&F.dLand[i]<=4):+(F.dCapy[i]<=3&&!world.mangrove?.[i]&&!tide?.potential(i)&&!(h&FRESH.COLD));
      }
      const labels=components(mask,W,H,1).lab;
      const count=Math.min(snake?3:4,Math.max(1,Math.floor(cells.length/(snake?180:100))));
      for(let k=0;k<Math.min(1000,cells.length*4)&&centers.length<count;k++){
        const i=cells[Math.floor(cr()*cells.length)],cx=i%W,cy=Math.floor(i/W),x=cx*T+16,y=cy*T+22;
        if(Math.hypot(x-sx,y-sy)<(snake?750:650)||centers.some(q=>Math.hypot(x-q.x,y-q.y)<(snake?850:700)))continue;
        const opts=[];
        for(let dy=-6;dy<=6;dy++)for(let dx=-6;dx<=6;dx++){
          const tx=cx+dx,ty=cy+dy,j=ty*W+tx,px=tx*T+16,py=ty*T+22;
          if(tx<1||ty<1||tx>=W-1||ty>=H-1||!valid(j)||labels[i]<0||labels[j]!==labels[i]||Math.hypot(px-sx,py-sy)<450||
             villages.some(q=>Math.hypot(q.x-px,q.y-py)<300)||!free(px,py,...def.foot)||animals.some(q=>Math.hypot(q.x-px,q.y-py)<(snake&&q.species==='jacare'?140:45)))continue;
          opts.push({x:px,y:py,score:Math.hypot(dx,dy)+cr()*3});
        }
        const group=[],n=snake?3:3+Math.floor(cr()*2);
        for(const q of opts.sort((a,b)=>a.score-b.score)){if(group.every(p=>Math.hypot(p.x-q.x,p.y-q.y)>=(snake?110:78)))group.push(q);if(group.length===n)break;}
        if(group.length<3)continue;
        const herd=id;for(const p of group)animals.push({id:id++,species:name,x:p.x,y:p.y,herd});
        centers.push({x,y});
      }
      continue;
    }
    if(def.behavior==='riverHunter'){
      if(world.version!==9||W!==400||!world.freshwater)continue;
      const cr=mulberry32(streamSeed(world.key||world.code,name+'-v1')),cells=[];
      const valid=i=>!world.reserved?.[i]&&F.dCapy[i]===1&&!tide?.potential(i)&&habitatOk(world,F,def,i%W,Math.floor(i/W));
      const mask=new Uint8Array(W*H);
      for(let i=0;i<W*H;i++){
        if(valid(i))cells.push(i);
        const h=world.freshwater[i],k=world.waterKind[i];
        mask[i]=world.terrain[i]===TR.WATER?+([WK.LAKE,WK.RIVER,WK.FORD].includes(k)&&!world.brackish?.[i]&&!!(h&(FRESH.SHALLOW|FRESH.DEEP))&&!(h&(FRESH.COLD|FRESH.RAPID))&&F.dLand[i]<=4):+(F.dCapy[i]<=3&&!world.mangrove?.[i]&&!tide?.potential(i)&&!(h&FRESH.COLD));
      }
      const labels=components(mask,W,H,1).lab,count=Math.min(name==='martim_pescador'?4:3,Math.max(1,Math.floor(cells.length/100)));
      for(let k=0;k<Math.min(1300,cells.length*4)&&centers.length<count;k++){
        const i=cells[Math.floor(cr()*cells.length)],cx=i%W,cy=Math.floor(i/W),x=cx*T+16,y=cy*T+22;
        if(Math.hypot(x-sx,y-sy)<200||centers.some(q=>Math.hypot(x-q.x,y-q.y)<600))continue;
        const opts=[];
        for(let dy=-5;dy<=5;dy++)for(let dx=-5;dx<=5;dx++){
          const tx=cx+dx,ty=cy+dy,j=ty*W+tx,px=tx*T+16,py=ty*T+22;
          if(tx<1||ty<1||tx>=W-1||ty>=H-1||!valid(j)||labels[i]<0||labels[i]!==labels[j]||!free(px,py,...def.foot)||animals.some(q=>Math.hypot(q.x-px,q.y-py)<(['jacare','sucuri'].includes(q.species)?110:35)))continue;
          opts.push({x:px,y:py,score:Math.hypot(dx,dy)+cr()*3});
        }
        const group=[];
        for(const q of opts.sort((a,b)=>a.score-b.score)){if(group.every(p=>Math.hypot(p.x-q.x,p.y-q.y)>=85))group.push(q);if(group.length===3)break;}
        if(group.length<3)continue;
        const herd=id;for(const q of group)animals.push({id:id++,species:name,x:q.x,y:q.y,herd});
        centers.push({x,y});
      }
      continue;
    }
    if(def.behavior==='bigcat'){
      const cr=mulberry32(streamSeed(world.key||world.code,name+'-v1')),cells=[];
      for(let i=0;i<W*H;i++)if(!world.reserved?.[i]&&habitatOk(world,F,def,i%W,Math.floor(i/W)))cells.push(i);
      const want=Math.min(W>=400?6:3,Math.round(cells.length/5500));
      const villages=world.objects.filter(o=>/^(house_|hut_|oca_|casa_|village_)/.test(o.type));
      for(let k=0;k<Math.min(1800,cells.length*2)&&centers.length<want;k++){
        const i=cells[Math.floor(cr()*cells.length)],x=i%W*T+16,y=Math.floor(i/W)*T+20;
        if(Math.hypot(x-sx,y-sy)<420||villages.some(o=>Math.hypot(x-o.x,y-o.y)<300)||
          animals.some(q=>Math.hypot(x-q.x,y-q.y)<(ANIMALS[q.species]?.behavior==='bigcat'?650:35))||!free(x,y,...def.foot))continue;
        const biome=Object.keys(BIOME_OF).find(k=>BIOME_OF[k]===world.biome[i]);
        const variant=name==='onca'&&cr()<melanismChance(biome)?'melanistic':null;
        animals.push({id:id++,species:name,x,y,variant});centers.push({x,y});
      }
      continue;
    }
    if(name==='jiboia'){
      const cr=mulberry32(streamSeed(world.key||world.code,'jiboia-v1')),cells=[];
      for(let i=0;i<W*H;i++)if(!world.reserved?.[i]&&habitatOk(world,F,def,i%W,Math.floor(i/W)))cells.push(i);
      const want=Math.min(W>=400?12:6,Math.max(2,Math.round(cells.length/1500)));
      const prey=animals.filter(q=>['calango','sarue','sanhaco','teiu'].includes(q.species)&&!q.lift);
      for(let k=0;k<Math.min(2400,cells.length*2)&&centers.length<want;k++){
        const anchor=prey.length&&k<1200?prey[Math.floor(cr()*prey.length)]:null;
        const i=anchor?Math.floor(anchor.x/T+(cr()-.5)*10)+W*Math.floor(anchor.y/T+(cr()-.5)*10):cells[Math.floor(cr()*cells.length)];
        const x=i%W*T+16,y=Math.floor(i/W)*T+20;
        if(!habitatOk(world,F,def,i%W,Math.floor(i/W))||world.reserved?.[i])continue;
        if(Math.hypot(x-sx,y-sy)<220||centers.some(q=>Math.hypot(x-q.x,y-q.y)<300)||
          animals.some(q=>Math.hypot(x-q.x,y-q.y)<30)||!free(x,y,...def.foot))continue;
        animals.push({id:id++,species:name,x,y});centers.push({x,y});
      }
      continue;
    }
    if(name==='pinguim_magalhaes'){
      // Colônias de visita: centros de costa junto a água MARINHA, sem
      // tocar no fluxo ou IDs da fauna anterior (última espécie do catálogo).
      const cr=mulberry32(streamSeed(world.key||world.code,'pinguim-magalhaes-v1')),cells=[];
      for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){
        const i=y*W+x;
        if(world.reserved?.[i]||!habitatOk(world,F,def,x,y))continue;
        if([i-1,i+1,i-W,i+W].some(j=>world.waterKind?.[j]===WK.SEA))cells.push(i);
      }
      const want=Math.min(12,Math.max(4,Math.round(cells.length/85)));
      for(let k=0;k<Math.min(2400,cells.length*3)&&centers.length<want;k++){
        const i=cells[Math.floor(cr()*cells.length)],x=i%W*T+16,y=Math.floor(i/W)*T+20;
        if(Math.hypot(x-sx,y-sy)<150||centers.some(q=>Math.hypot(x-q.x,y-q.y)<320))continue;
        const spots=[],n=3+Math.floor(cr()*3);
        for(let j=0;j<75&&spots.length<n;j++){
          const px=j===0?x:Math.round(x+(cr()-.5)*112),py=j===0?y:Math.round(y+(cr()-.5)*92);
          const tx=Math.floor(px/T),ty=Math.floor((py-1)/T);
          if(!habitatOk(world,F,def,tx,ty)||world.reserved?.[ty*W+tx]||!free(px,py,...def.foot))continue;
          if(spots.some(q=>Math.hypot(px-q.x,py-q.y)<22)||animals.some(q=>Math.hypot(px-q.x,py-q.y)<20))continue;
          spots.push({x:px,y:py});
        }
        if(spots.length<3)continue;
        const herd=id;
        for(const q of spots)animals.push({id:id++,species:name,...q,herd});
        centers.push({x,y});
      }
      continue;
    }
    if(name==='graxaim_do_campo'){
      // Stream próprio e espécie acrescentada ao fim: não desloca IDs anteriores.
      const cr=mulberry32(streamSeed(world.key||world.code,'graxaim-do-campo-v1')),cells=[];
      for(let i=0;i<W*H;i++)if(!world.reserved?.[i]&&habitatOk(world,F,def,i%W,Math.floor(i/W)))cells.push(i);
      const want=Math.min(12,Math.max(3,Math.round(cells.length/2700)));
      for(let attempt=0;attempt<Math.min(1800,cells.length)&&centers.length<want;attempt++){
        const i=cells[Math.floor(cr()*cells.length)],x=i%W*T+16,y=Math.floor(i/W)*T+20;
        if(Math.hypot(x-sx,y-sy)<180||centers.some(q=>Math.hypot(q.x-x,q.y-y)<520)||
          animals.some(q=>Math.hypot(q.x-x,q.y-y)<34)||!free(x,y,...def.foot))continue;
        animals.push({id:id++,species:name,x,y});centers.push({x,y});
      }
      continue;
    }
    if(name==='veado_campeiro'){
      const cr=mulberry32(streamSeed(world.key||world.code,'veado-campeiro-v1')),cells=[];
      for(let i=0;i<W*H;i++)if(!world.reserved?.[i]&&habitatOk(world,F,def,i%W,Math.floor(i/W)))cells.push(i);
      const want=Math.min(15,Math.max(3,Math.round(cells.length/2000)));
      for(let attempt=0;attempt<Math.min(2000,cells.length)&&centers.length<want;attempt++){
        const i=cells[Math.floor(cr()*cells.length)],x=i%W*T+16,y=Math.floor(i/W)*T+20;
        if(Math.hypot(x-sx,y-sy)<200||centers.some(q=>Math.hypot(q.x-x,q.y-y)<420))continue;
        const n=3+Math.floor(cr()*3),spots=[];
        for(let k=0;k<60&&spots.length<n;k++){
          const px=Math.round(x+(cr()-.5)*170),py=Math.round(y+(cr()-.5)*120);
          if(!habitatOk(world,F,def,Math.floor(px/T),Math.floor((py-1)/T))||!free(px,py,...def.foot)||spots.some(q=>Math.hypot(q.x-px,q.y-py)<34)||animals.some(q=>Math.hypot(q.x-px,q.y-py)<22&&q.species===name))continue;
          spots.push({x:px,y:py});
        }
        if(spots.length<3)continue;
        const herd=id;
        for(const [m,q] of spots.entries())animals.push({id:id++,species:name,...q,herd,sex:m===0?'male':'female'});
        centers.push({x,y});
      }
      continue;
    }
    if(name==='gralha_azul'){
      // Stream independente, vagas depois das espécies antigas. Nenhum delta
      // ou fingerprint do terreno muda em regiões já visitadas.
      const cr=mulberry32(streamSeed(world.key||world.code,'gralha-azul-v1'));
      const trees=world.objects.filter(o=>['tree_araucaria','tree_araucaria_snow'].includes(world.coldFlora?.[objectId(o)]));
      // O id é o da base, sem substituir a árvore pelo sprite.
      const candidates=trees.length?trees:world.objects.filter(o=>/^tree_(tall|mature)$/.test(o.type));
      const order=candidates.slice();for(let k=order.length-1;k>0;k--){const j=Math.floor(cr()*(k+1));[order[k],order[j]]=[order[j],order[k]];}
      const want=Math.min(22,Math.max(4,Math.round(def.density*land/10000)));
      for(const o of order){
        if(centers.length>=want)break;
        if(Math.hypot(o.x-sx,o.y-sy)<150||centers.some(c=>Math.hypot(c.x-o.x,c.y-o.y)<260))continue;
        const n=2+Math.floor(cr()*3),spots=[];
        for(let k=0;k<40&&spots.length<n;k++){
          const x=Math.round(o.x+(cr()-.5)*120),y=Math.round(o.y+12+(cr()-.5)*84);
          if(!habitatOk(world,F,def,Math.floor(x/T),Math.floor((y-1)/T))||!free(x,y,...def.foot)||spots.some(p=>Math.hypot(x-p.x,y-p.y)<12))continue;
          spots.push({x,y});
        }
        if(spots.length<2)continue;
        for(const q of spots)animals.push({id:id++,species:name,...q});
        centers.push({x:o.x,y:o.y});
      }
      continue;
    }
    if(name==='uca'){
      // V4 apenas; stream exclusivo, sem mudar as vagas de espécies antigas.
      if(!world.mangroveInfo?.land)continue;
      const cr=mulberry32(streamSeed(world.key||world.code,'uca-v1')),cells=[];
      for(let i=0;i<W*H;i++)if(world.mangrove[i]===1&&!world.reserved?.[i])cells.push(i);
      for(let k=cells.length-1;k>0;k--){const j=Math.floor(cr()*(k+1));[cells[k],cells[j]]=[cells[j],cells[k]];}
      const desired=Math.min(64,Math.max(8,Math.round(cells.length/12)));
      for(const i of cells){
        if(centers.length>=desired)break;
        const x=i%W*T+16,y=Math.floor(i/W)*T+20;
        if(Math.hypot(x-sx,y-sy)<100||centers.some(q=>Math.hypot(x-q.x,y-q.y)<64)||!free(x,y,24,16))continue;
        animals.push({id:id++,species:name,x,y});centers.push({x,y});
        props.push({kind:'uca_burrow',x,y,animalId:id-1});
      }
      continue;
    }
    if(name==='guaiamum'||name==='aratu'){
      if(!tide?.active)continue;
      const cr=mulberry32(streamSeed(world.key||world.code,name+'-v1')),cells=[];
      if(name==='guaiamum'){
        for(let i=0;i<W*H;i++)if(world.mangrove[i]===2&&!world.reserved?.[i]&&!tide.potential(i)&&F.dWater[i]>=3){
          cells.push({x:i%W*T+16,y:Math.floor(i/W)*T+20});
        }
      }else{
        for(const o of world.objects)if(/^tree_mangue_/.test(o.type)){
          for(const dx of [23,-23,25,-25]){
            const q={x:o.x+dx,y:o.y+8},i=tide.index(q.x,q.y-1);
            if(i>=0&&world.mangrove[i]&&world.terrain[i]!==TR.WATER&&!world.reserved?.[i]&&free(q.x,q.y,15,8)){cells.push(q);break;}
          }
        }
      }
      for(let k=cells.length-1;k>0;k--){const j=Math.floor(cr()*(k+1));[cells[k],cells[j]]=[cells[j],cells[k]];}
      const want=Math.min(name==='aratu'?45:32,Math.max(4,Math.ceil(cells.length/(name==='aratu'?6:18))));
      for(const q of cells){
        if(centers.length>=want)break;
        const {x,y}=q;
        if(Math.hypot(x-sx,y-sy)<100||centers.some(p=>Math.hypot(x-p.x,y-p.y)<72)||!free(x,y,name==='guaiamum'?30:12,name==='guaiamum'?19:7))continue;
        if(animals.some(a=>a.species==='uca'&&Math.hypot(x-a.x,y-a.y)<24))continue;
        animals.push({id:id++,species:name,x,y});centers.push(q);
        if(name==='guaiamum')props.push({kind:'guaiamum_burrow',x,y,animalId:id-1});
      }
      continue;
    }
    if ((hb.on === 'water' || hb.on === 'shore' || (hb.near && hb.near.water === 'fresh')) && !world.waterKind) continue;    // mundo v1: sem tipos de água
    const only = hb.biomes && hb.biomes.length && hb.biomes.every(b => b === 'CAATINGA');                  // bichos da Caatinga: densidade pela área de Caatinga
    let area = land; if (only) { area = 0; for (let i = 0; i < W * H; i++) if (world.biome[i] === BI.CAATINGA) area++; }
    const want = Math.max((def.min && def.min[W]) || 0, Math.round(def.density * area / 10000));
    if (hb.on === 'perch') {                                                  // poleiros: objetos do mundo
      const cands = [];
      for (const t of hb.perch) for (const o of byType[t] || []) for (let p = 0; p < (PERCH_POINTS[t] || []).length; p++) cands.push([o, p]);
      for (let k = cands.length - 1; k > 0; k--) { const j = Math.floor(rng() * (k + 1)); const tmp = cands[k]; cands[k] = cands[j]; cands[j] = tmp; }
      const used = new Set();
      for (const [o, p] of cands) {
        if (centers.length >= want) break;
        if (used.has(o) || Math.hypot(o.x - sx, o.y - sy) < 160 || centers.some(c => Math.hypot(c.x - o.x, c.y - o.y) < 400)) continue;
        used.add(o); const def0 = OBJECT_DEFS[o.type], [fx, fy] = PERCH_POINTS[o.type][p], [w0, h0] = def0.sprite;
        const n = def.group[0] + Math.floor(rng() * (def.group[1] - def.group[0] + 1));
        for (let m = 0; m < n; m++) animals.push({ id: id++, species: name, x: o.x + (o.flip ? -fx : fx) * w0 + (m ? (m % 2 ? 6 : -6) : 0), y: o.y + 1, lift: Math.round(fy * h0) + (m ? 3 * m : 0), perch: o.type, hang: !!hb.hang });
        centers.push({ x: o.x, y: o.y });
        if (def.extras && def.extras.pellet && rng() < def.extras.pellet) props.push({ kind: 'owl_pellet', x: o.x + 10, y: o.y + 8 });
        if (name === 'coruja' && rng() < 0.7) props.push({ kind: 'owl_egg', x: o.x - 12, y: o.y + 6, n: 1 + ((Math.imul(Math.round(o.x), 73856093) ^ Math.imul(Math.round(o.y), 19349663)) >>> 0) % 3 });   // L1: ovo de coruja no pé do poleiro
      }
      continue;
    }
    if (hb.under) {                                                           // sob pedras e troncos (escorpião): um por objeto, rente à base
      const cands = []; for (const t of hb.under) for (const o of byType[t] || []) cands.push(o);
      for (let k = cands.length - 1; k > 0; k--) { const j = Math.floor(rng() * (k + 1)); const tmp = cands[k]; cands[k] = cands[j]; cands[j] = tmp; }
      const limit = hb.underShare ? Math.round(want * hb.underShare) : want;     // cascavel: parte na boca da toca, o resto no chão
      for (const o of cands) {
        if (centers.length >= limit) break;
        const den = OBJECT_DEFS[o.type] && OBJECT_DEFS[o.type].den;                // boca da toca (lajedo_toca, pedra_fresta)
        const x = Math.round(o.x + (den ? den.dx * (o.flip ? -1 : 1) : 0) + (rng() - 0.5) * 18), y = Math.round(o.y + (den ? den.dy : 6)), tx = Math.floor(x / T), ty = Math.floor((y - 1) / T);
        if (Math.hypot(x - sx, y - sy) < 200 || !habitatOk(world, F, def, tx, ty) || centers.some(c => Math.hypot(c.x - x, c.y - y) < 150) || !free(x, y, def.foot[0], def.foot[1])) continue;
        animals.push({ id: id++, species: name, x, y }); centers.push({ x, y });
      }
      if (!hb.underShare) continue;
    }
    for (let tries = 0; tries < want * 400 && centers.length < want; tries++) {
      const tx = 1 + Math.floor(rng() * (W - 2)), ty = 1 + Math.floor(rng() * (H - 2));
      if (!habitatOk(world, F, def, tx, ty)) continue;
      const x = tx * T + 16, y = ty * T + 20;
      if (hb.nearTree && !hb.nearTree.some(t => (byType[t] || []).some(o => Math.abs(o.x - x) < 110 && Math.abs(o.y - y) < 80))) continue;
      if (Math.hypot(x - sx, y - sy) < 140) continue;                          // não nasce colado no início
      if (centers.some(c => Math.hypot(c.x - x, c.y - y) < def.home * 1.2)) continue;
      if (hb.on !== 'water' && !free(x, y, def.foot[0], def.foot[1])) continue;
      const n = def.group[0] + Math.floor(rng() * (def.group[1] - def.group[0] + 1));
      let placed = 0;
      for (let m = 0; m < n * 6 && placed < n; m++) {
        const mx = x + (m ? Math.round((rng() - 0.5) * 48) : 0), my = y + (m ? Math.round((rng() - 0.5) * 32) : 0);
        if (!habitatOk(world, F, def, Math.floor(mx / T), Math.floor((my - 1) / T))) continue;
        if (hb.on !== 'water' && !free(mx, my, def.foot[0], def.foot[1])) continue;
        const young = !!(def.young && rng() < def.young.chance);
        animals.push({ id: id++, species: name, x: mx, y: my, young }); placed++;
      }
      if (!placed) continue;
      centers.push({ x, y });
      // Caatinga (0.2.1): ninho de calango (ovos enterrados; só aparece na chuva) e tocas
      if (name === 'calango' && rng() < 0.5) { const px = x + 30 + Math.round(rng() * 30), py = y + 12; if (habitatOk(world, F, def, Math.floor(px / T), Math.floor((py - 1) / T)) && free(px, py, 16, 6)) props.push({ kind: 'calango_ninho', x: px, y: py, n: nestEggs(rng()), v: Math.floor(rng() * 3) }); }
      if ((name === 'calango' || name === 'tatu_bola') && rng() < 0.4) { const px = x - 34, py = y + 10; if (habitatOk(world, F, def, Math.floor(px / T), Math.floor((py - 1) / T)) && free(px, py, 14, 5)) props.push({ kind: 'toca_chao', x: px, y: py, v: Math.floor(rng() * 3) }); }
      // sinais do ciclo: ninho de jabuti, ovos de sapo
      if (name === 'jabuti' && rng() < 0.3) { const px = x + 26, py = y + 10; if (habitatOk(world, F, def, Math.floor(px / T), Math.floor((py - 1) / T)) && free(px, py, 12, 4)) props.push({ kind: 'jabuti_nest', x: px, y: py }); }
      if (name === 'cururu' && rng() < 0.45) {                                // cordão de ovos na água rasa mais próxima
        let best = null; for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const ttx = tx + dx, tty = ty + dy; if (habitatOk(world, F, ANIMALS.girino, ttx, tty)) { const d = dx * dx + dy * dy; if (!best || d < best.d) best = { d, ttx, tty }; } }
        if (best) props.push({ kind: 'cururu_eggs', x: best.ttx * T + 16, y: best.tty * T + 18, water: true });
      }
    }
  }
  if(tide?.active){
    const cr=mulberry32(streamSeed(world.key||world.code,'ostras-v1')),cells=[],spots=[];
    for(let i=0;i<W*H;i++)if(tide.potential(i)&&world.mangrove[i]===1){
      const x=i%W*T+16,y=Math.floor(i/W)*T+21;
      if(free(x,y,19,8)&&!props.some(p=>Math.hypot(p.x-x,p.y-y)<22))cells.push({x,y});
    }
    for(let k=cells.length-1;k>0;k--){const j=Math.floor(cr()*(k+1));[cells[k],cells[j]]=[cells[j],cells[k]];}
    for(const q of cells){
      if(spots.length>=Math.min(48,Math.max(4,Math.round(cells.length/11))))break;
      if(spots.some(p=>Math.hypot(p.x-q.x,p.y-q.y)<62))continue;
      spots.push(q);props.push({kind:'oyster_bed',...q});
    }
  }
  animals.sort((a, b) => a.id - b.id);
  return { animals, props, fields: F };
}

// 0.2.2: ovos por ninho de calango (2 a 8, pela semente): comum 2 a 4; 8 é raro (a lenda pede 8 ovos, então vale 2 a 3 ninhos)
const NEST_EGGS = [[2, 0.28], [3, 0.24], [4, 0.18], [5, 0.13], [6, 0.09], [7, 0.05], [8, 0.03]];
export function nestEggs(r) { let a = r; for (const [n, p] of NEST_EGGS) { if (a < p) return n; a -= p; } return 8; }
export { FAUNA_PROPS };
