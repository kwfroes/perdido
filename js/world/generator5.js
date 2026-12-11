// V5: regiões frias por semente. V1–V4 permanecem imutáveis.
// Máscara climática separada da hidrologia/colisão; relevo existente normalizado
// fornece altitude relativa (não elevação em metros). Solo frio, não água congelada.
import {generateWorld as generateV2} from './generator2.js';
import {generateWorld as generateV4} from './generator4.js';
import {TERRAIN as TR,BIOME as BI,ZONE,WATER_KIND as WK,TILE as T,COLD} from './constants.js';
import {formatCode,streamSeed} from './seed.js';
import {makeNoise2D,fbm01} from './noise.js';
import {OBJECT_DEFS} from '../data/objects.js';
import {coldFlora} from './coldFlora.js';
const COLD_SEED=/^REG-(?:NO|N|NE|O|L|SO|S|SE)-[A-Z0-9]+-F$/;
function seaDistance(w){
 const {W,H}=w,N=W*H,d=new Uint8Array(N).fill(255),q=new Int32Array(N);let a=0,b=0;
 for(let i=0;i<N;i++)if(w.waterKind[i]===WK.SEA){d[i]=0;q[b++]=i;}
 while(a<b){const i=q[a++],x=i%W,y=Math.floor(i/W);if(d[i]>=16)continue;
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,j=ny*W+nx;if(nx<0||ny<0||nx>=W||ny>=H||d[j]!==255)continue;d[j]=d[i]+1;q[b++]=j;}
 }return d;
}
export function coldLandscape(w){
 const {W,H}=w,N=W*H,sea=seaDistance(w),noise=makeNoise2D(streamSeed(w.code,'relevo-frio-v1')),scores=new Float32Array(N),pool=[];
 const cold=w.cold=new Uint8Array(N),alt=w.coldAltitude=new Uint8Array(N);
 w.baseBiome=w.biome.slice();
 // Mistura relevo real, distância do litoral e ruído suave. Quantis garantem
 // campos e zonas elevadas mesmo em sementes com relevo-base mais plano.
 for(let i=0;i<N;i++)if(w.terrain[i]!==TR.WATER){
  const x=i%W,y=Math.floor(i/W);
  scores[i]=w.elev[i]+.18*(fbm01(noise,x*.014,y*.014,3)-.5)+.035*Math.min(16,sea[i])/16;
  if(sea[i]>4)pool.push(scores[i]);
 }
 pool.sort((a,b)=>a-b);const at=q=>pool[Math.min(pool.length-1,Math.floor(pool.length*q))]??0;
 const lo=at(.04),hi=at(.98),frost=at(.67),snow=at(.87),info={coast:0,field:0,frost:0,snow:0,land:0};
 for(let i=0;i<N;i++)if(w.terrain[i]!==TR.WATER){
  const relative=Math.max(0,Math.min(1,(scores[i]-lo)/Math.max(.001,hi-lo)));alt[i]=Math.round(relative*255);
  const kind=sea[i]<=4?COLD.COAST:scores[i]>=snow?COLD.SNOW:scores[i]>=frost?COLD.FROST:COLD.FIELD;
  cold[i]=kind;info.land++;info[['','coast','field','frost','snow'][kind]]++;
  w.zone[i]=ZONE.FRIO;w.biome[i]=[0,BI.COSTA_FRIA,BI.CAMPO_FRIO,BI.GEADA,BI.NEVE][kind];
 }
 w.coldInfo=info;
 // Recursos minerais, madeira comum, caminhos e povoações permanecem.
 // A camada de flora abaixo transforma as espécies sem mudar a base.
 w.objects=w.objects.filter(o=>{
  if(!/^(tree_|bush_|plant_|flower_|banana_|coco_|siri_|pitanga_|hive_)/.test(o.type))return true;
  const i=Math.floor((o.y-1)/T)*W+Math.floor(o.x/T),k=cold[i],r=streamSeed(w.code,'frio-veg:'+o.type+':'+o.x+':'+o.y)%100;
  if(/^(banana_|coco_|siri_|pitanga_|hive_|plant_bigleaf)/.test(o.type))return false;
  if(k===COLD.SNOW)return o.type==='tree_dead'||(/^tree_(tall|mature)$/.test(o.type)&&r<12);
  if(/^tree_/.test(o.type))return r<(k===COLD.COAST?18:k===COLD.FROST?42:56);
  return r<(k===COLD.FROST?25:65);
 });
 coldFlora(w);
 w.zones=[{id:1,kind:ZONE.FRIO,size:info.land}];
 w.stats={...w.stats,objects:w.objects.length,decor:w.objects.filter(o=>!OBJECT_DEFS[o.type]?.collider).length,cold:{...info}};
 return w;
}
export async function generateWorld(code,opts={}){
 const cold=code.size==='E'&&COLD_SEED.test(code.seed);
 const baseOpts={...opts,onProgress:(t,f)=>opts.onProgress?.(t,f*.96)};
 const w=cold?await generateV2({...code,version:2},baseOpts):await generateV4({...code,version:4},opts);
 w.version=5;w.code=formatCode(code);w.key=w.code+(w.attempt?'#'+w.attempt:'');
 if(!cold)return w;
 const N=w.W*w.H;w.zone=new Uint8Array(N);w.zones=[];
 w.brackish=new Uint8Array(N);w.brackishShade=new Uint8Array(N);w.mangrove=new Uint8Array(N);
 w.mangroveInfo={mouths:0,land:0,water:0,trees:0,decor:0};
 opts.onProgress?.('Formando campos frios e serras...',.98);await opts.yieldFn?.();
 coldLandscape(w);opts.onProgress?.('Pronto!',1);return w;
}
