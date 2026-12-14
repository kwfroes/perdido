// V7: ecologia comunitária derivada do terreno existente (sem regenerar casas, NPCs ou IDs).
import {TERRAIN as TR,WATER_KIND as WK,ZONE,TILE as T,COLD} from '../world/constants.js';
import {dayStates,PERIOD_MIN} from '../data/weather.js';

const NAMES={mata:'Mata Atlântica',caatinga:'Caatinga',manguezal:'Manguezal',gelo:'Região fria'};
const FACTORS={
 mata:{farm:.95,hunting_area:.9,herb_grove:.9},
 caatinga:{farm:1.2,herb_grove:1.12,water_source:1.1,hunting_area:1.05},
 manguezal:{farm:1.22,fishing_spot:.8,hunting_area:1.15,clay_bank:.85},
 gelo:{farm:1.30,herb_grove:1.18,hunting_area:1.08,water_source:1.12}
};
const CARD=[[1,0],[-1,0],[0,1],[0,-1]];
export const habitatFactor=(v,job)=>FACTORS[v.ecology?.biome]?.[job]??1;
export function communityHabitat(w,isle){
 if(![7,8,9].includes(w.version)||w.W!==400)return null;
 const count={mata:0,caatinga:0,manguezal:0,gelo:0},N=w.W*w.H;let snow=0;
 for(let i=0;i<N;i++)if(w.islet[i]===isle.id&&w.terrain[i]!==TR.WATER){
  count[['mata','caatinga','manguezal','gelo'][w.zone[i]]||'mata']++;if(w.cold?.[i]===COLD.SNOW)snow++;
 }
 const biome=Object.keys(count).sort((a,b)=>count[b]-count[a])[0];
 return {biome,label:NAMES[biome],counts:count,water:isle.pond?'fresh':snow>0?'melt':'rain',key:w.key||w.code};
}
// Reserva de chuva: integra os períodos meteorológicos determinísticos, não cria água salgada potável.
// O limite temporal corresponde ao replay regional máximo; uma reserva antiga não é duplicada.
export function rainRecharge(key,from,to){
 let sum=0;from=Math.max(0,from,to-14*1440);
 for(let t=from;t<to;){const slot=Math.floor(t/PERIOD_MIN),end=Math.min(to,(slot+1)*PERIOD_MIN),day=Math.floor(slot/8)+1,st=dayStates(key,day)[slot%8];
  if(st===2||st===3)sum+=(end-t)*(st===3?1:.6)/10;
  t=end;
 }return sum;
}
// Escolhe locais da mesma componente seca alcançável da porta do líder.
// Não muda os edifícios, não altera a máscara de terreno e não movimenta NPCs restaurados.
export function adaptVillagePlaces(game,v,isle,places){
 const w=game.world;if(!v.ecology)return places;
 const W=w.W,H=w.H,N=W*H,blocked=v._blocked||(v._blocked=game.villageBlocked(v));
 const idx=p=>Math.floor(p.y/T)*W+Math.floor(p.x/T),pt=i=>({x:(i%W)*T+16,y:Math.floor(i/W)*T+22});
 const inside=(i)=>i>=0&&i<N&&w.islet[i]===isle.id&&w.terrain[i]!==TR.WATER&&!game.tide?.potential(i)&&!blocked.has(i);
 const neighbors=i=>CARD.map(([dx,dy])=>{const x=i%W+dx,y=Math.floor(i/W)+dy;return x>=0&&x<W&&y>=0&&y<H?y*W+x:-1;}).filter(j=>j>=0);
 // A casa ribeirinha pode ter a porta na faixa de maré em saves a3.
 // Mantém a casa no lugar e usa a aproximação terrestre seca mais próxima na agenda.
 const seen=new Uint8Array(N);let queue=[];
 for(let i=0;i<N;i++)if(!seen[i]&&inside(i)){
  const component=[i];seen[i]=1;
  for(let k=0;k<component.length;k++)for(const j of neighbors(component[k]))if(!seen[j]&&inside(j)){seen[j]=1;component.push(j);}
  if(component.length>queue.length)queue=component;
 }
 if(!queue.length)return places;
 seen.fill(0);for(const i of queue)seen[i]=1;
 const near=(i,test,r=2)=>{const x=i%W,y=Math.floor(i/W);for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const a=x+dx,b=y+dy;if(a>=0&&b>=0&&a<W&&b<H&&test(b*W+a))return true;}return false;};
 const fresh=i=>[WK.LAKE,WK.RIVER,WK.FORD].includes(w.waterKind[i])&&!w.brackish?.[i];
 const salt=i=>w.waterKind[i]===WK.SEA;
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const choose=(ref,pred,penalty=()=>0)=>{let best=-1,d=Infinity;for(const i of queue){if(!pred(i))continue;const value=dist(pt(i),ref)+penalty(i);if(value<d){best=i;d=value;}}return best;};
 const safe=()=>true,waterRef=places.water_source;
 for(const h of places.houses){const original=h.door,i=idx(original);if(!seen[i])h.door=pt(choose(original,safeDoor));}
 function safeDoor(){return true;}
 const water=choose(waterRef,i=>near(i,fresh,2));
 if(water<0)v.ecology.water=v.ecology.water==='melt'?'melt':'rain';else v.ecology.water='fresh';
 const desired={
  meeting_area:[places.meeting_area,safe], healer_station:[places.meeting_area,safe],workbench:[places.workbench,safe],
  farm:[places.farm,i=>w.terrain[i]===TR.GRASS&&w.zone[i]!==ZONE.MANGUE&&w.cold?.[i]!==COLD.SNOW],
  herb_grove:[places.herb_grove,i=>w.terrain[i]===TR.GRASS&&w.cold?.[i]!==COLD.SNOW],
  fishing_spot:[places.fishing_spot,i=>near(i,salt,3)],dock:[places.dock,i=>near(i,salt,3)],
  hunting_area:[places.hunting_area,safe],guard_post:[places.guard_post,safe],
  water_source:[water>=0?pt(water):places.meeting_area,water>=0?i=>near(i,fresh,2):safe],
  clay_bank:[water>=0?pt(water):places.clay_bank,water>=0?i=>near(i,fresh,2):i=>near(i,salt,3)]
 };
 for(const [key,[ref,pred]] of Object.entries(desired)){
  let center=choose(ref,pred);if(center<0)center=choose(ref,safe);
  const p=pt(center),slots=queue.filter(i=>pred(i)&&dist(pt(i),p)<=100).sort((a,b)=>dist(pt(a),p)-dist(pt(b),p)||a-b).slice(0,10).map(i=>{const q=pt(i),j=neighbors(i).find(j=>seen[j]&&pred(j));return {...q,micro:[q,j===undefined?q:pt(j)]};});
  places[key]={...p,slots:slots.length?slots:[{...p,micro:[p,p]}]};
 }
 places.patrol=[places.guard_post,places.meeting_area,places.dock,places.fishing_spot];
 return places;
}
