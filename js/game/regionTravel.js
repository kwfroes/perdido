import {Skills} from "../systems/skills.js";
// Travessia cardinal, sem gerar vizinhos durante a exploração normal.
import {TILE as T,TERRAIN,WATER_KIND as WK} from '../world/constants.js';
import {boundaryPlan,regionById} from '../world/regions.js';
import {Boat} from '../systems/boat.js';
import {parseCode} from '../world/seed.js';
import {stageRegionSave,transferredId} from '../save/regionState.js';
import {worldFingerprint} from '../save/worldState.js';
import {validateSave} from '../save/saveData.js';
import {deck} from './harbor.js';
import {edgeLand} from '../world/geography6.js';
import {lineOfSight} from '../engine/perception.js';
import {regionProfile} from '../world/regionProfiles.js';
import {gearFactors} from '../systems/vitals.js';
import {validGear} from './gear.js';

const EDGES=[[-1,0],[1,0],[0,-1],[0,1]];
export const TRAVEL_EDGE_TILES=3.5, ARRIVAL_INSET=4, ARRIVAL_MAX_SHIFT=32;
const sea=(w,x,y)=>x>=0&&y>=0&&x<w.W&&y<w.H&&w.terrain[y*w.W+x]===TERRAIN.WATER&&w.waterKind?.[y*w.W+x]===WK.SEA;
function strip(w,dx,dy,p,depth=7,radius=1){
  // Corredor de três tiles na faixa marítima; não confundir lago/estuário com mar.
  for(let d=0;d<depth;d++)for(let j=-radius;j<=radius;j++){
    const x=dx?(dx<0?d:w.W-1-d):p+j,y=dy?(dy<0?d:w.H-1-d):p+j;
    if(!sea(w,x,y))return false;
  }
  return true;
}
// Não revela a geografia de uma região desconhecida; apenas sinais climáticos da rota.
export function expeditionAdvice(s,id){
  const a=s.regionAtlas;if(!a?.rootCode)return null;const p=regionProfile(a.rootCode,id,a.profileVersion);
  if(!p)return null;
  if(/^V[56789]-/.test(a.rootCode)&&p.dominant==='gelo')
    return gearFactors(validGear(s.equip,s.items)).insulation>=.35?'Frio: roupa equipada':'Frio: leve roupa térmica';
  if(p.dominant==='caatinga')return 'Calor: leve água';
  return null;
}
const dry=(w,x,y)=>x>=0&&y>=0&&x<w.W&&y<w.H&&w.terrain[y*w.W+x]!==TERRAIN.WATER&&w.waterKind?.[y*w.W+x]===WK.NONE;
const sideName=(dx,dy)=>dx<0?'W':dx>0?'E':dy<0?'N':'S';
function landStrip(w,dx,dy,p,depth=8,radius=2){
 const edge=w.geography?.edges?.find(e=>e.side===sideName(dx,dy));
 if(!edge)return false;
 for(let d=0;d<depth;d++)for(let j=-radius;j<=radius;j++){
  const x=dx?(dx<0?d:w.W-1-d):p+j,y=dy?(dy<0?d:w.H-1-d):p+j;
  if(!dry(w,x,y)||!edgeLand(w.geography,x,y,w.W,w.H))return false;
 }
 return true;
}
// Só a faixa continental declarada, seca e caminhável, nunca uma borda marítima.
export function landTravelOffers(s){
 const a=s.regionAtlas,w=s.world,p=s.player;
 if(!a?.enabled||w.version<7||!w.geography?.edges?.length||!p||s.boat.sailing||s.cave||s.wreck||s.sleeping||s.task||s.placing||s.fishing||s.isResting||p.swimming||p.wading||p.inWater)return [];
 const distances=[p.x,w.W*T-p.x,p.y,w.H*T-p.y];
 if(Math.min(...distances)>TRAVEL_EDGE_TILES*T||!s.footFreeOnLand(p.x,p.y))return [];
 const pets=(s.companionList?.()||[]).filter(q=>q.companion.mode==='follow'&&!q.companion.shelter&&!q.companion.aboard);
 const waiting=pets.some(q=>q._blockedSpawn||q.sheltered||q.fleeT>0||Math.hypot(q.x-p.x,q.y-p.y)>120||!s.fauna.traversable(q,q.x,q.y)||!lineOfSight(s.collision,q.x,q.y-2,p.x,p.y-2));
 for(const [i,[dx,dy]] of EDGES.entries()){
  const parallel=Math.floor((dx?p.y-1:p.x)/T);
  if(distances[i]>TRAVEL_EDGE_TILES*T||!landStrip(w,dx,dy,parallel))continue;
  const plan=boundaryPlan(a.rootCode,a.active,dx,dy,parallel),edge=w.geography.edges.find(e=>e.side===sideName(dx,dy));
  if(!plan||edge?.to!==plan.to)continue;
  const conflict=pets.some(pet=>(a.archives?.[plan.to]?.state?.agents?.animals||[]).some(q=>q.companion&&(q.species===pet.species||transferredId(pet.id)&&q.id===pet.id)));
  const name=regionById(plan.to).label,blocked=s.vitals.dead?'Você precisa se recuperar':s.vitals.energy<20?'Energia mínima: 20':s.vitals.water<20?'Hidratação mínima: 20':waiting?'Aguarde os companheiros ou mande-os esperar':conflict?'Já há um companheiro dessa espécie no destino':null;
  return [{mode:'land',plan,dx,dy,name,companions:pets.map(q=>q.id),blocked,label:'A pé: '+name,visited:!!a.charts[plan.to],advice:expeditionAdvice(s,plan.to)}];
 }
 return [];
}
export function safeLandArrival(world,offer){
 const {dx,dy,plan}=offer,p=dx?plan.entry.ty:plan.entry.tx;
 if(!landStrip(world,-dx,-dy,p))return null;
 const edge=world.geography.edges.find(e=>e.side===sideName(-dx,-dy));
 if(edge?.to!==plan.from)return null;
 const tx=dx?(dx>0?ARRIVAL_INSET:world.W-1-ARRIVAL_INSET):p;
 const ty=dy?(dy>0?ARRIVAL_INSET:world.H-1-ARRIVAL_INSET):p;
 return {x:tx*T+T/2,y:ty*T+T/2};
}
export function openLandTravel(s){
 const o=landTravelOffers(s)[0];if(!o)return false;
 const hint=o.blocked||(o.companions.length?o.companions.length+' companheiro(s) seguem você':o.advice||'Embarcação fica nesta região');
 s.menu.show('Travessia terrestre',[{label:(o.visited?'Voltar: ':'Caminhar: ')+o.name,hint,disabled:!!o.blocked,run:()=>{const now=landTravelOffers(s)[0];if(now&&!now.blocked)s.travelRequest=now;else s.toast('Rota terrestre indisponível.',3);}},{label:'Cancelar',run:()=>{}}]);s.menu.kind='travel';return true;
}
export function travelOffers(s){
  const a=s.regionAtlas,b=s.boat,w=s.world;
  if(!b.sailing)return landTravelOffers(s);
  if(!a?.enabled||!b.sailing||s.cave||s.wreck||!b.fits(b.x,b.y))return [];
  const distances=[b.x,w.W*T-b.x,b.y,w.H*T-b.y];
  const choices=EDGES.map(([dx,dy],i)=>({dx,dy,d:distances[i],p:Math.floor((dx?b.y:b.x)/T)}))
    .filter(e=>e.d<=TRAVEL_EDGE_TILES*T&&strip(w,e.dx,e.dy,e.p,4,b.sailboat?3:1)).sort((a,b)=>a.d-b.d);
  if(!choices.length)return [];
  for(const e of choices)e.plan=boundaryPlan(a.rootCode,a.active,e.dx,e.dy,e.p);
  const planned=choices.filter(e=>e.plan);
  if(!planned.length)return [{blocked:'Limite do mundo',label:'Limite do mundo'}];
  const blocked=!s.canoe.built||!s.builtCanoe?'Construa uma canoa':b.cabin?'Saia da cabine':!b.canNavigate&&!b.hasPaddle?'Precisa de remo':s.canoe.broken||s.canoeFrac<.25?'Canoa precisa de 25%':s.vitals.energy<20?'Energia mínima: 20':s.vitals.water<20?'Hidratação mínima: 20':null;
  const preferred=s.overview?.worldView?.route;
  planned.sort((q,r)=>Number(r.plan.to===preferred)-Number(q.plan.to===preferred));
  return planned.map(e=>{
    const name=regionById(e.plan.to).label,visited=!!a.charts[e.plan.to];
    const passengers=s.boatPassengers?.()||(s.boatPassenger?.()?[s.boatPassenger()]:[]);const conflict=passengers.some(passenger=>(a.archives?.[e.plan.to]?.state?.agents?.animals||[]).some(q=>q.companion&&(q.species===passenger.species||transferredId(passenger.id)&&q.id===passenger.id)));
    return {plan:e.plan,dx:e.dx,dy:e.dy,blocked:blocked||(['beached','moored'].includes(a.archives?.[e.plan.to]?.state?.parkedBoat?.state)?'Já há uma embarcação estacionada no destino':null)||(conflict?'Já há um companheiro dessa espécie no destino':null),label:'Travessia: '+name,name,visited,advice:expeditionAdvice(s,e.plan.to)};
  });
}
export function travelOffer(s,to=null){
  const offers=travelOffers(s);
  return (to?offers.find(o=>o.plan?.to===to):offers[0])||null;
}
export function safeArrival(world,offer,reinforced=false,sailboat=false,harbors=[]){
  const {dx,dy,plan}=offer,b=new Boat(world,null),p=dx?plan.entry.ty:plan.entry.tx;
  const length=dx?world.H:world.W;
  const docks=harbors.map(deck);
  b.blockedAt=(x,y)=>docks.some(r=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h);
  for(let i=0;i<=ARRIVAL_MAX_SHIFT;i++)for(const n of i?[p+i,p-i]:[p]){
    if(n<ARRIVAL_INSET||n>length-1-ARRIVAL_INSET||!strip(world,-dx,-dy,n,10,sailboat?3:1))continue;
    // Chegar depois da faixa de ativação da viagem impede retorno involuntário.
    const tx=dx?(dx>0?ARRIVAL_INSET:world.W-1-ARRIVAL_INSET):n;
    const ty=dy?(dy>0?ARRIVAL_INSET:world.H-1-ARRIVAL_INSET):n;
    const x=tx*T+T/2,y=ty*T+T/2;
    if(b.fits(x,y,reinforced,sailboat))return {x,y};
  }
  return null;
}
// A função só prepara uma cópia. O chamador possui o checkpoint persistente e decide o commit.
export async function prepareTravel(save,offer,{generate,progress=()=>{},yieldFn=async()=>{},check=()=>{}}){
  const p=offer?.plan,land=offer?.mode==='land';
  if(!p||offer.blocked||save.atlas?.active!==p.from)throw Error('Rota indisponível.');
  const canonical=boundaryPlan(save.atlas.rootCode,p.from,offer.dx,offer.dy,offer.dx?p.entry.ty:p.entry.tx);
  if(!canonical||canonical.to!==p.to||canonical.code!==p.code)throw Error('Rota inválida.');
  const parsed=parseCode(p.code);if(!parsed.ok)throw Error('Semente inválida.');
  check();
  const world=await generate(parsed.code,{onProgress:(t,f)=>{check();progress(t,f);},yieldFn:async()=>{check();await yieldFn();check();}});
  check();
  if(world.code!==p.code||world.W!==400||world.H!==400)throw Error('Região gerada não corresponde à rota.');
  if(land){
    const origin=save.player,limit=TRAVEL_EDGE_TILES*T+.2;
    const parallel=Math.floor((offer.dx?origin.y-1:origin.x)/T),d=offer.dx?(offer.dx<0?origin.x:12800-origin.x):(offer.dy<0?origin.y:12800-origin.y);
    if(d<0||d>limit||parallel!==(offer.dx?canonical.entry.ty:canonical.entry.tx))throw Error('Origem fora da passagem continental.');
  }
  const arrival=land?safeLandArrival(world,{...offer,plan:canonical}):safeArrival(world,{...offer,plan:canonical},save.boat?.wear?.reinforced===true,save.boat?.wear?.sailboat===true,save.atlas?.archives?.[p.to]?.state?.harbors||[]);if(!arrival)throw Error(land?'Nenhuma chegada terrestre segura.':'Nenhuma chegada marítima segura.');
  const followers=land?(save.agents?.animals||[]).filter(q=>q.companion?.mode==='follow'&&!q.companion.shelter&&!q.companion.aboard):[];
  if(land&&(followers.length!==(offer.companions||[]).length||followers.some(q=>!offer.companions.includes(q.id)||Math.hypot(q.x-save.player.x,q.y-save.player.y)>128)))throw Error('Companheiros ainda não estão prontos.');
  const companions=followers.map((q,i)=>({id:q.id,x:arrival.x+offer.dy*(i?32:-32),y:arrival.y+offer.dx*(i?32:-32)}));
  const staged=stageRegionSave(save,p.to,worldFingerprint(world),arrival,undefined,{mode:land?'land':'sea',companions});
  if(!staged)throw Error('Histórico regional incompatível. Preserve o jogo original.');
  if(land)staged.save.player.facing=offer.dx>0?'right':offer.dx<0?'left':offer.dy>0?'down':'up';
  else staged.save.boat.dir=offer.dx>0?2:offer.dx<0?6:offer.dy>0?4:0;
  // Conquistas somente na cópia transacional; cancelamento mantém o save original.
  const skills=new Skills(staged.save.skills);
  for(const id of [...(land?['explorar_travessia_terrestre']:['navegar_primeira_regiao',...(save.atlas.regions[p.to]?['navegar_retorno']:[])]), ...(Object.keys(staged.save.atlas.regions).length===9?['atlas_completo']:[])]){
    const m=skills.mark(id);if(m)skills.add(m.skill,m.xp);
  }
  staged.save.skills=skills.toJSON();
  const valid=validateSave(staged.save);if(!valid.ok)throw Error(valid.error);
  return {world,arrival,save:staged.save,mode:land?'land':'sea',companions:staged.moved};
}
