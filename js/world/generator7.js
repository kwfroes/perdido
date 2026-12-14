// V7: geografia regional V6 + biomas por massa terrestre. Nenhum save é migrado.
import {generateWorld as generateV2} from './generator2.js';
import {generateWorld as generateV6} from './generator6.js';
import {applyCaatinga,computeZones} from './generator3.js';
import {coldLandscape} from './generator5.js';
import {geographyFor} from './geography6.js';
import {biomePlan7} from './biomes7.js';
import {formatCode,streamSeed} from './seed.js';
import {makeNoise2D,fbm01,mulberry32} from './noise.js';
import {components} from './algo.js';
import {TERRAIN as TR, WATER_KIND as WK, BIOME as BI, ZONE, TILE as T} from './constants.js';
import {buildFreshwaterHabitats} from './freshwater.js';
import {OBJECT_DEFS} from '../data/objects.js';

function distances(W,H,test,limit=100){
 const N=W*H,d=new Uint8Array(N).fill(255),q=new Int32Array(N);let a=0,b=0;
 for(let i=0;i<N;i++)if(test(i)){d[i]=0;q[b++]=i;}
 while(a<b){const i=q[a++],x=i%W,y=(i/W)|0;if(d[i]>=limit)continue;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy,j=ny*W+nx;if(nx<0||nx>=W||ny<0||ny>=H||d[j]!==255)continue;d[j]=d[i]+1;q[b++]=j;}
 }return d;
}
function groups(mask,W,H,kind){
 const c=components(mask,W,H,1),out=new Map();
 for(let i=0;i<mask.length;i++){const k=c.lab[i];if(k<0)continue;const x=i%W,y=(i/W)|0;
  let z=out.get(k);if(!z){z={kind,size:0,sx:0,sy:0,x0:W,y0:H,x1:0,y1:0};out.set(k,z);}
  z.size++;z.sx+=x;z.sy+=y;z.x0=Math.min(z.x0,x);z.y0=Math.min(z.y0,y);z.x1=Math.max(z.x1,x);z.y1=Math.max(z.y1,y);
 }
 return [...out.values()].sort((a,b)=>b.size-a.size).map((z,i)=>{const {sx,sy,...v}=z;return {...v,id:i+1,cx:Math.round(sx/z.size),cy:Math.round(sy/z.size)};});
}
function summary(w,dominant,targets){
 const islands=new Map();
 for(let i=0;i<w.terrain.length;i++){if(w.terrain[i]===TR.WATER)continue;const id=w.islet[i],z=w.zone[i];if(!islands.has(id))islands.set(id,{id,target:targets.get(id)||dominant,land:0,mata:0,caatinga:0,manguezal:0,gelo:0});
 const s=islands.get(id);s.land++;s[['mata','caatinga','manguezal','gelo'][z]]++;}
 w.biomePlan={dominant,islands:[...islands.values()].sort((a,b)=>a.id-b.id)};
}
export async function generateWorld(code,opts={}){
 if(![7,8,9].includes(code.version))throw Error('Gerador regional requer V7, V8 ou V9');
 if(code.size!=='E'){const w=await generateV6({...code,version:6},opts);w.version=code.version;w.code=formatCode(code);w.key=w.code+(w.attempt?'#'+w.attempt:'');return w;}
 const geography=geographyFor(code);if(code.version>=8)geography.largeLakes=true;if(code.version===9)geography.wideRivers=true;const w=await generateV2({...code,version:2},{...opts,geography,onProgress:(t,f)=>opts.onProgress?.(t,f*.9)});
 const {W,H,terrain,waterKind,elev}=w,N=W*H;
 w.version=code.version;w.code=formatCode(code);w.key=w.code+(w.attempt?'#'+w.attempt:'');w.geography=geography.metadata;
 w.zone=new Uint8Array(N);w.zones=[];w.zoneInfo={want:0,share:0,objects:0};
 w.brackish=new Uint8Array(N);w.brackishShade=new Uint8Array(N);w.mangrove=new Uint8Array(N);w.mangroveInfo={mouths:0,land:0,water:0,trees:0,decor:0};
 const dominant=biomePlan7(w.geography.token)[w.geography.id],targets=new Map([[0,dominant]]);
 opts.onProgress?.('Distribuindo biomas pelas ilhas...',.94);await opts.yieldFn?.();
 if(dominant==='gelo'){coldLandscape(w);summary(w,dominant,targets);if(code.version===9)buildFreshwaterHabitats(w);opts.onProgress?.('Pronto!',1);return w;}
 const ids=[...new Set(w.islet)].filter(Boolean).sort((a,b)=>streamSeed(w.key,'ilha:'+a)-streamSeed(w.key,'ilha:'+b));
 ids.forEach((id,j)=>targets.set(id,dominant==='mata'?['manguezal','caatinga','mata'][j%3]:j%4===3?'mata':dominant));
 const target=i=>targets.get(w.islet[i])||dominant;
 const sea=distances(W,H,i=>waterKind[i]===WK.SEA),fresh=distances(W,H,i=>waterKind[i]===WK.LAKE||waterKind[i]===WK.FORD||waterKind[i]===WK.RIVER,10);
 const mland=distances(W,H,i=>terrain[i]!==TR.WATER&&target(i)==='manguezal',12);
 const dland=distances(W,H,i=>terrain[i]!==TR.WATER,8);
 const mouths=distances(W,H,i=>waterKind[i]===WK.RIVER&&sea[i]===1,40);
 const noise=makeNoise2D(streamSeed(w.key,'biome-border')),rng=mulberry32(streamSeed(w.key,'mangrove-flora'));
 const sites=(w.vilaIsles||[]).flatMap(v=>[v.site,v.pond]).filter(Boolean);
 const protectedAt=(x,y)=>Math.hypot(x-w.start.tx,y-w.start.ty)<18||sites.some(s=>Math.hypot(x-s.tx,y-s.ty)<9)||geography.reserve(x,y,W,H);
 for(let i=0;i<N;i++){
  const k=waterKind[i];if(k===WK.RIVER&&sea[i]===1)w.mangroveInfo.mouths++;
  if(dland[i]>7)continue;
  if(k===WK.SEA&&(mland[i]<=7||mouths[i]<=12&&dland[i]<=5)||k===WK.RIVER&&((mland[i]<=2&&sea[i]<=32)||(sea[i]<=9&&mouths[i]<=12))){
   w.brackish[i]=1;w.mangrove[i]=3;w.mangroveInfo.water++;
  }
 }
 const salt=distances(W,H,i=>w.brackish[i]===1,96),outside=distances(W,H,i=>terrain[i]===TR.WATER&&!w.brackish[i],5);
 const freshwater=distances(W,H,i=>waterKind[i]===WK.LAKE||waterKind[i]===WK.FORD||waterKind[i]===WK.RIVER&&!w.brackish[i],8);
 const caat=new Uint8Array(N),mangue=new Uint8Array(N),native=dominant==='mata'?computeZones(w,w.key).zone:null;let land=0, dry=0;
 for(let i=0;i<N;i++){
  if(terrain[i]===TR.WATER){if(w.brackish[i])w.brackishShade[i]=Math.min(4,1+outside[i]);else if(salt[i]===1&&(waterKind[i]===WK.SEA||waterKind[i]===WK.RIVER))w.brackishShade[i]=1;continue;}
  land++;const x=i%W,y=(i/W)|0,t=target(i),n=fbm01(noise,x*.055,y*.055,3);
  if(protectedAt(x,y))continue;
  if(t==='manguezal'&&salt[i]<=70+Math.floor(n*25)&&freshwater[i]>2){
   // Planície costeira: preserva terra/água, fluxo e declive relativo.
   elev[i]=Math.min(.565,.501+Math.max(0,elev[i]-.5)*.13);mangue[i]=1;continue;
  }
  if(t!=='caatinga'&&t!=='manguezal'&&mouths[i]<=17&&sea[i]<=13&&salt[i]<=3+Math.floor(n*4)&&elev[i]<=.565+n*.026&&freshwater[i]>1){mangue[i]=1;continue;}
  if(t==='caatinga'&&sea[i]>2&&fresh[i]>3||t==='mata'&&native?.[i]&&terrain[i]!==TR.SAND){
   if(terrain[i]===TR.SAND&&!w.reserved[i]){terrain[i]=TR.GRASS;w.biome[i]=BI.CAATINGA;}
   caat[i]=1;dry++;
  }
 }
 const zs=groups(caat,W,H,ZONE.CAATINGA);applyCaatinga(w,w.key,{zone:caat,zones:zs,bias:dry/land,share:dry/land});
 for(let i=0;i<N;i++)if(mangue[i]){
  w.zone[i]=ZONE.MANGUE;w.biome[i]=BI.MANGUE;w.mangrove[i]=salt[i]<=1?1:2;w.mangroveInfo.land++;
 }
 for(const z of groups(mangue,W,H,ZONE.MANGUE)){z.id=w.zones.length+1;w.zones.push(z);}
 const tile=o=>Math.floor((o.y-1)/T)*W+Math.floor(o.x/T),veg=/^(tree_|bush_|plant_|flower_|banana_|coco_|siri_|pitanga_|hive_)/;
 w.objects=w.objects.filter(o=>!(mangue[tile(o)]&&veg.test(o.type)&&!(o.type==='plant_herb'&&rng()<.35)));
 const occupied=new Set(w.objects.filter(o=>OBJECT_DEFS[o.type]?.collider).map(tile));
 for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){
  const i=y*W+x;if(!mangue[i]||w.reserved[i])continue;let free=true;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(occupied.has(i+dy*W+dx))free=false;
  const r=rng();let type;
  if(free&&r<.23){type=w.mangrove[i]===1?'tree_mangue_vermelho':r<.10?'tree_mangue_preto':'tree_mangue_branco';occupied.add(i);w.mangroveInfo.trees++;}
  else if(r>.78){type=r>.9?'mangue_raizes':'mangue_folhas';w.mangroveInfo.decor++;}
  if(type)w.objects.push({type,x:x*T+16,y:y*T+24,flip:rng()<.5});
 }
 w.stats={...w.stats,objects:w.objects.length,decor:w.objects.filter(o=>!OBJECT_DEFS[o.type]?.collider).length,mangrove:{...w.mangroveInfo}};
 summary(w,dominant,targets);if(code.version===9)buildFreshwaterHabitats(w);opts.onProgress?.('Pronto!',1);return w;
}
