// Entrada da campanha: nenhuma alteração no gerador, nos objetos ou no fingerprint.
import {targetKind} from '../data/items.js';
import {TERRAIN as TR,WATER_KIND as WK,TILE as T} from '../world/constants.js';
export const ARRIVAL_GRACE=48*60;
const DIRS=[[1,0],[-1,0],[0,1],[0,-1]];
export function findArrival(s){
  const w=s.world,{W,H,terrain,start}=w;
  const sx=Math.floor(start.x/T),sy=Math.floor((start.y-1)/T);
  const free=(x,y)=>x>0&&y>0&&x<W-1&&y<H-1&&terrain[y*W+x]!==TR.WATER&&
    !s.tideRisk(x*T+16,y*T+23)&&s.footFreeOnLand(x*T+16,y*T+24);
  const sea=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&terrain[y*W+x]===TR.WATER&&(!w.waterKind||w.waterKind[y*W+x]===WK.SEA);
  // Busca no mesmo componente terrestre do ponto original, sem saltar para uma ilhota.
  const seen=new Uint8Array(W*H),queue=new Int32Array(W*H);
  const danger=[...(s.fauna?.animals||[]).filter(a=>a.def?.ambush||a.def?.behavior==='bigcat').map(a=>({x:a.x,y:a.y,r:a.def.ambush?Math.max(96,(a.def.ambush.warn||0)+32):180})),
    ...[...(s.defensiveBees?.values()||[])].map(a=>({...a.hive,r:120}))];
  const safe=(x,y)=>!danger.some(a=>Math.hypot(a.x-x*T-16,a.y-y*T-24)<a.r);
  let fallbackCoast=null,firstBeach=null,limit=Infinity;
  let head=0,tail=0;const first=sy*W+sx;queue[tail++]=first;seen[first]=1;
  while(head<tail&&head<limit){
    const i=queue[head++],x=i%W,y=Math.floor(i/W);
    if(free(x,y)&&!w.zone?.[i]&&safe(x,y)&&DIRS.filter(([dx,dy])=>free(x+dx,y+dy)).length>=2){
      let coast=false;
      for(let dy=-5;dy<=5&&!coast;dy++)for(let dx=-5;dx<=5;dx++)if(dx*dx+dy*dy<=25&&sea(x+dx,y+dy)){coast=true;break;}
      if(coast){
        const p={x:x*T+16,y:y*T+24,beach:terrain[i]===TR.SAND};
        if(p.beach){
          if(!firstBeach){firstBeach=p;limit=head+800;}
          const nearby=s.index?.near(p.x-224,p.y-224,p.x+224,p.y+224,[]);
          if(!nearby||nearby.some(o=>targetKind(o.type)==='tree'||o.type?.startsWith('log_'))&&nearby.some(o=>o.type==='rock_s')&&nearby.some(o=>o.type==='plant_grass'))return p;
        }else if(!fallbackCoast)fallbackCoast=p;
      }
    }
    for(const [dx,dy] of DIRS){
      const nx=x+dx,ny=y+dy,j=ny*W+nx;
      if(nx<1||ny<1||nx>=W-1||ny>=H-1||seen[j]||!free(nx,ny))continue;
      seen[j]=1;queue[tail++]=j;
    }
  }
  if(firstBeach||fallbackCoast)return firstBeach||fallbackCoast;
  // Mapas antigos ou sem costa seca: preserve um início jogável, nunca force água/obstáculo.
  if(s.footFreeOnLand(start.x,start.y)&&!s.tideRisk(start.x,start.y-1))return {...start,beach:false};
  for(let i=0;i<tail;i++){const j=queue[i],x=j%W,y=Math.floor(j/W);if(free(x,y))return {x:x*T+16,y:y*T+24,beach:false};}
  return null;
}
