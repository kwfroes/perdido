// V4: estuários salobros e mangue. A hidrologia original é preservada;
// brackish[] representa salinidade sobre a água existente, sem mudar vaus ou rios.
import {generateWorld as generateV3} from './generator3.js';
import {TERRAIN as TR, WATER_KIND as WK, BIOME as BI, ZONE, TILE as T} from './constants.js';
import {formatCode,streamSeed} from './seed.js';
import {makeNoise2D,fbm01,mulberry32} from './noise.js';
import {OBJECT_DEFS} from '../data/objects.js';
import {components} from './algo.js';

function distances(W,H,sources,limit){
 const d=new Uint8Array(W*H).fill(255), q=new Int32Array(W*H);let head=0,tail=0;
 for(const i of sources){if(d[i]===0)continue;d[i]=0;q[tail++]=i;}
 while(head<tail){const i=q[head++],x=i%W,y=Math.floor(i/W);if(d[i]>=limit)continue;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy,j=ny*W+nx;if(nx<0||ny<0||nx>=W||ny>=H||d[j]!==255)continue;d[j]=d[i]+1;q[tail++]=j;}
 }return d;
}
export async function generateWorld(code,opts={}){
 const w=await generateV3({...code,version:3},opts);
 w.version=4;w.code=formatCode(code);w.key=w.code+(w.attempt?'#'+w.attempt:'');
 const {W,H,terrain,waterKind,elev}=w,N=W*H;
 w.brackish=new Uint8Array(N);w.brackishShade=new Uint8Array(N);w.mangrove=new Uint8Array(N); // 1=lama de margem, 2=bosque, 3=água salobra
 w.mangroveInfo={mouths:0,land:0,water:0,trees:0,decor:0};
 if(W<400||/^REG-(?:NO|N|NE|O|L|SO|S|SE)-[A-Z0-9]+-X$/.test(code.seed))return w;
 const sea=[],water=[],land=[],mouths=[];
 for(let i=0;i<N;i++){if(terrain[i]===TR.WATER)water.push(i);else land.push(i);if(waterKind[i]===WK.SEA)sea.push(i);}
 const ds=distances(W,H,sea,24),dw=distances(W,H,water,12),dl=distances(W,H,land,8);
 for(let i=0;i<N;i++)if(waterKind[i]===WK.RIVER&&ds[i]===1)mouths.push(i);
 if(!mouths.length)return w;
 const dm=distances(W,H,mouths,24),noise=makeNoise2D(streamSeed(w.code,'mangue-borda')),rng=mulberry32(streamSeed(w.code,'mangue-vegetacao'));
 const protectedAt=(x,y,i)=>w.reserved?.[i]||Math.hypot(x-w.start.tx,y-w.start.ty)<15||(w.vilaIsles||[]).some(v=>[v.site,v.pond].some(s=>s&&Math.hypot(x-s.tx,y-s.ty)<12));
 // Só água do estuário que toca a rede marinha/fluvial. Não converter lagos isolados nem vaus.
 for(const i of water){
  const k=waterKind[i];
  if(dm[i]<=12&&dl[i]<=5&&((k===WK.SEA)||(k===WK.RIVER&&ds[i]<=9))){w.brackish[i]=1;w.mangrove[i]=3;w.mangroveInfo.water++;}
 }
 const db=distances(W,H,water.filter(i=>w.brackish[i]),12);
 const outside=distances(W,H,water.filter(i=>!w.brackish[i]),5);
 // Gradiente visual na mistura do estuário com o mar/rios; não muda a potabilidade.
 for(const i of water){if(w.brackish[i])w.brackishShade[i]=Math.min(4,1+outside[i]);else if(db[i]===1&&waterKind[i]!==WK.LAKE&&waterKind[i]!==WK.FORD)w.brackishShade[i]=1;}
 const mask=new Uint8Array(N);
 for(const i of land){const x=i%W,y=Math.floor(i/W),n=fbm01(noise,x*.09,y*.09,3);
  if(dm[i]>17||ds[i]>13||db[i]>3+Math.floor(n*4)||elev[i]>.565+n*.026||w.zone[i]===ZONE.CAATINGA||protectedAt(x,y,i))continue;
  mask[i]=1;
 }
 const c=components(mask,W,H,1),groups=new Map();
 for(let i=0;i<N;i++){const k=c.lab[i];if(k<0||c.sizes[k]<12)continue;const x=i%W,y=Math.floor(i/W);
  w.mangrove[i]=dw[i]<=1?1:2;w.zone[i]=ZONE.MANGUE;w.biome[i]=BI.MANGUE;w.mangroveInfo.land++;
  let z=groups.get(k);if(!z){z={id:0,kind:ZONE.MANGUE,size:0,sx:0,sy:0,x0:W,y0:H,x1:0,y1:0};groups.set(k,z);}
  z.size++;z.sx+=x;z.sy+=y;z.x0=Math.min(z.x0,x);z.y0=Math.min(z.y0,y);z.x1=Math.max(z.x1,x);z.y1=Math.max(z.y1,y);
 }
 for(const z of groups.values()){z.id=w.zones.length+1;z.cx=Math.round(z.sx/z.size);z.cy=Math.round(z.sy/z.size);delete z.sx;delete z.sy;w.zones.push(z);}
 w.mangroveInfo.mouths=mouths.length;
 const tile=o=>Math.floor((o.y-1)/T)*W+Math.floor(o.x/T);
 w.objects=w.objects.filter(o=>!(w.zone[tile(o)]===ZONE.MANGUE&&/^(tree_|bush_|plant_|flower_|banana_|coco_|siri_|pitanga_|hive_)/.test(o.type)));
 const occupied=new Set();for(const o of w.objects)if(OBJECT_DEFS[o.type]?.collider)occupied.add(tile(o));
 for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){
  const i=y*W+x;if(w.zone[i]!==ZONE.MANGUE)continue;
  let free=true;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(occupied.has(i+dy*W+dx))free=false;
  const r=rng();let type;
  if(free&&r<.26){type=w.mangrove[i]===1?'tree_mangue_vermelho':r<.11?'tree_mangue_preto':'tree_mangue_branco';occupied.add(i);w.mangroveInfo.trees++;}
  else if(r>.62){type=r>.82?'mangue_raizes':'mangue_folhas';w.mangroveInfo.decor++;}
  if(type)w.objects.push({type,x:x*T+16,y:y*T+24,flip:rng()<.5});
 }
 w.stats={...w.stats,objects:w.objects.length,decor:w.objects.filter(o=>!OBJECT_DEFS[o.type]?.collider).length,mangrove:{...w.mangroveInfo}};
 return w;
}
