// V9 — habitats derivados do terreno. Sem objetos persistidos, colisão,
// recursos gratuitos ou alteração na potabilidade. Bitmask para a fauna futura.
import {TERRAIN as TR,WATER_KIND as WK,TILE as T,COLD} from './constants.js';
import {computeDepth} from './depth.js';
import {computeCurrent} from './current.js';
import {streamSeed} from './seed.js';
import {makeNoise2D,fbm01} from './noise.js';
export const FRESH=Object.freeze({BANK:1,SHALLOW:2,DEEP:4,FORD:8,RAPID:16,COLD:32,VEGETATED:64});
export const AQUATIC_PLANT=Object.freeze({NONE:0,REED:1,PAD:2,FLOWER:3,SEDGE:4});
const fresh=(w,i)=>!w.brackish?.[i]&&[WK.RIVER,WK.LAKE,WK.FORD].includes(w.waterKind[i]);
function randomAt(seed,i){let n=Math.imul(i+1,0x9e3779b1)^seed;n=Math.imul(n^(n>>>16),0x85ebca6b);return ((n^(n>>>13))>>>0)/4294967296;}
export function buildFreshwaterHabitats(w){
 const {W,H}=w,N=W*H,depth=computeDepth(w),cur=computeCurrent(w,depth);
 const habitat=new Uint8Array(N),plants=new Uint8Array(N);
 const seed=streamSeed(w.key,'freshwater-plants-v9'),noise=makeNoise2D(seed);
 const stats={bank:0,shallow:0,deep:0,ford:0,rapid:0,cold:0,reeds:0,pads:0,flowers:0,sedges:0};
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
  const i=y*W+x,k=w.waterKind[i];let f=0;
  if(fresh(w,i)){
   f=depth[i]<=2?FRESH.SHALLOW:FRESH.DEEP;
   if(k===WK.FORD)f|=FRESH.FORD;
   if(cur.rapid[i]&&k===WK.RIVER)f|=FRESH.RAPID;
  }else if(w.terrain[i]!==TR.WATER&&!w.mangrove?.[i]){
   let near=false,salt=false;
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const j=i+dy*W+dx;near ||= fresh(w,j);salt ||= w.waterKind[j]===WK.SEA||!!w.brackish?.[j];}
   if(near&&!salt)f=FRESH.BANK;
  }
  if(!f)continue;
  if(w.biomePlan?.dominant==='gelo'||w.cold?.[i]>=COLD.FROST)f|=FRESH.COLD;
  if(f&FRESH.BANK)stats.bank++;if(f&FRESH.SHALLOW)stats.shallow++;if(f&FRESH.DEEP)stats.deep++;
  if(f&FRESH.FORD)stats.ford++;if(f&FRESH.RAPID)stats.rapid++;if(f&FRESH.COLD)stats.cold++;
  // Vaus, corredeiras, faixa reservada, água salgada/salobra e regiões frias
  // ficam sem macrófitas tropicais. Vegetação nasce em manchas, não em grade.
  if(!(f&(FRESH.COLD|FRESH.FORD|FRESH.RAPID))&&!w.reserved?.[i]){
   const r=randomAt(seed,i),cluster=fbm01(noise,x*.16,y*.16,2);
   if(cluster>.45){
    if(f&FRESH.BANK && r<.27){plants[i]=r<.18?AQUATIC_PLANT.REED:AQUATIC_PLANT.SEDGE;stats[plants[i]===1?'reeds':'sedges']++;}
    else if((f&FRESH.SHALLOW)&&depth[i]===1&&k===WK.LAKE&&r<.38){plants[i]=r<.06?AQUATIC_PLANT.FLOWER:AQUATIC_PLANT.PAD;stats[plants[i]===3?'flowers':'pads']++;}
    else if((f&FRESH.SHALLOW)&&depth[i]===1&&k===WK.RIVER&&cur.base[i]<.42&&r<.16){plants[i]=AQUATIC_PLANT.REED;stats.reeds++;}
   }
  }
  if(plants[i])f|=FRESH.VEGETATED;
  habitat[i]=f;
 }
 w.freshwater=habitat;w.freshwaterPlants=plants;w.stats={...w.stats,freshwater:stats};return w;
}
export function freshwaterAt(w,x,y){
 const tx=Math.floor(x/T),ty=Math.floor(y/T);
 if(tx<0||ty<0||tx>=w.W||ty>=w.H)return 0;
 return w.freshwater?.[ty*w.W+tx]||0;
}
// Atlas artístico original: oito células 32×32; duas variantes por tipo.
// A máscara e distribuição continuam exatamente as mesmas (fingerprint V9).
export const FRESHWATER_ART=Object.freeze({file:'assets/environment/freshwater_plants.png',cell:T,columns:8});
const ART_COLUMNS={1:4,2:0,3:2,4:6};
const PLANT_INFO=Object.freeze({
  1:{name:'Taboa',text:'Folhas longas e espigas cilíndricas marrons, típicas de margens e águas rasas.'},
  2:{name:'Ninfeia',text:'Folhas arredondadas e recortadas, que repousam na superfície da água doce.'},
  3:{name:'Ninfeia florida',text:'Uma ninfeia em floração, com pétalas sobre as folhas flutuantes.'},
  4:{name:'Junco',text:'Touceira de folhas estreitas que cresce em solos úmidos e às margens da água.'}
});
export function freshwaterPlantAt(w,i){
 if(!Number.isInteger(i)||i<0||i>=w.W*w.H)return null;
 const p=w.freshwaterPlants?.[i],info=PLANT_INFO[p];if(!info)return null;
 const ox=(i%w.W)*T+(i%5)-2,oy=Math.floor(i/w.W)*T+(Math.floor(i/7)%5)-2;
 return {pseudo:'freshwaterPlant',plantIndex:i,plantType:p,name:info.name,label:'Observar '+info.name.toLowerCase(),text:info.text,x:ox+T/2,y:oy+(p===1||p===4?25:18)};
}
// Consulta somente a vizinhança, sem criar objetos, colisores ou estado salvo.
export function nearFreshwaterPlant(w,player,range=38){
 if(!w.freshwaterPlants||player.swimming)return null;
 const [fx,fy]=player.facingVec||[0,0],tx=Math.floor(player.x/T),ty=Math.floor(player.y/T),r=Math.ceil(range/T)+1;
 let best=null,bd=range;
 for(let y=Math.max(0,ty-r);y<Math.min(w.H,ty+r+1);y++)for(let x=Math.max(0,tx-r);x<Math.min(w.W,tx+r+1);x++){
  const q=freshwaterPlantAt(w,y*w.W+x);if(!q)continue;
  const dx=q.x-player.x,dy=q.y-player.y,d=Math.hypot(dx,dy);
  if(d>bd||(d>13&&dx*fx+dy*fy<d*.25))continue;
  best=q;bd=d;
 }
 return best;
}
export function drawFreshwaterPlants(ctx,w,camX,camY,vw,vh,atlas){
 if(!w.freshwaterPlants||!atlas||atlas.width!==T*8||atlas.height!==T)return 0;
 let n=0;ctx.save();
 for(let y=Math.max(0,Math.floor(camY/T)-1);y<Math.min(w.H,Math.ceil((camY+vh)/T)+1);y++)for(let x=Math.max(0,Math.floor(camX/T)-1);x<Math.min(w.W,Math.ceil((camX+vw)/T)+1);x++){
  const i=y*w.W+x,p=w.freshwaterPlants[i],col=ART_COLUMNS[p];if(col==null)continue;
  const ox=x*T+(i%5)-2,oy=y*T+(Math.floor(i/7)%5)-2;
  if(ox+T<=camX||oy+T<=camY||ox>=camX+vw||oy>=camY+vh)continue;
  ctx.drawImage(atlas,(col+(i%2))*T,0,T,T,ox,oy,T,T);n++;
 }
 ctx.restore();return n;
}
