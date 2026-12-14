import {crabNeedsShelter} from './crabs.js';
import {penguinPhase} from './penguins.js';
import {Animal} from './fauna.js';
import {streamSeed} from '../world/seed.js';
import {ANIMALS} from '../data/animals.js';
import {habitatOk} from '../world/fauna.js';
import {clockInfo} from '../data/calendar.js';
import {TERRAIN as TR} from '../world/constants.js';
import {components} from '../world/algo.js';
import {RIVER_HUNTERS} from './riverHunters.js';
import {caimanLand,caimanTerrain} from './caimans.js';
import {capybaraLand,capybaraTerrain} from './capybaras.js';
import {GAME_DAY as DAY,LIFE_PROFILES,applyLife,matureLife,populationEnabled,validBrood} from './populationLife.js';
export const RENEWAL_DAYS={teiu:[8,14],veado_campeiro:[12,20],capivara:LIFE_PROFILES.capivara.renewalDays,jacare:LIFE_PROFILES.jacare.renewalDays,sucuri:LIFE_PROFILES.sucuri.renewalDays,...Object.fromEntries(Object.entries(LIFE_PROFILES).map(([k,p])=>[k,p.renewalDays])),uca:[4,7],guaiamum:[6,10],aratu:[3,6],pinguim_magalhaes:[1,1]};
// IDs são vagas territoriais; a nova geração não herda ferimentos, memória ou vínculo.
const EXTRA_RENEWAL={sarue:[8,12],tatu_bola:[12,18],jabuti:[14,22],calango:[4,7],cururu:[4,7],garca:[5,5],sanhaco:[3,3],gralha_azul:[4,4]};
const renewalDays=(g,species)=>!populationEnabled(g.world)&&(LIFE_PROFILES[species]?.reptile||LIFE_PROFILES[species]?.bird||LIFE_PROFILES[species]?.arthropod||species==='pinguim_magalhaes')?(species==='teiu'?[8,14]:null):RENEWAL_DAYS[species]||(populationEnabled(g.world)?EXTRA_RENEWAL[species]:null);
const delay=(g,a,now)=>{const days=renewalDays(g,a.species),span=days[1]-days[0]+1;return (days[0]+streamSeed(g.world.code,'renew:'+a.id+':'+Math.floor(now/DAY))%span)*DAY;};
export function scheduleRenewal(g,a){
 if(g.world?.W!==400||!renewalDays(g,a.species)||a.companion||!g.fauna.spawnById?.has(a.id))return false;
 const pending=g.ecologyRenewals ||= new Map();
 if(!pending.has(a.id))pending.set(a.id,a.species==='pinguim_magalhaes'?nextPenguinArrival(a,g.clock.minutes):g.clock.minutes+delay(g,a,g.clock.minutes));
 return true;
}
// Uma única vaga para caça, captura e predação; nenhuma recompensa aqui.
export function removeWildlife(g,a){
 if(!populationEnabled(g.world)||!a||g.caught.has(a.id)||!g.fauna.animals.includes(a)||!scheduleRenewal(g,a))return false;
 g.caught.add(a.id);g.agentPhysics?.remove(a);a._predated=true;a._returnAt=Infinity;
 g.fauna.animals=g.fauna.animals.filter(q=>q!==a);
 if(g.interaction?.target===a)g.interaction.target=null;
 return true;
}
// Converte ausências de predadores/aves já registradas sem reiniciar seu relógio.
export function adoptLegacyPredation(g,raw){
 if(!populationEnabled(g.world)||raw?.fingerprint!==g.fingerprint)return;
 const dates=new Map((raw.animals||[]).filter(q=>!q.companion&&Number.isFinite(q.returnAt)&&q.returnAt>=0).map(q=>[q.id,q]));
 for(const a of [...g.fauna.animals]){
   const q=dates.get(a.id);if(q?.species===a.species&&removeWildlife(g,a))g.ecologyRenewals.set(a.id,q.returnAt);
 }
}
export function restoreRenewals(g,raw){
 g.ecologyRenewals=new Map();g.ecologyBroods=new Map();
 if(g.world.W!==400||raw?.fingerprint!==g.fingerprint||!Array.isArray(raw.pending))return;
 for(const q of raw.pending){
   if(!Array.isArray(q)||q.length!==2||!Number.isFinite(q[1])||q[1]<0||!g.caught.has(q[0])||!renewalDays(g,g.fauna.spawnById.get(q[0])?.species))continue;
   g.ecologyRenewals.set(q[0],q[1]);
 }
 for(const q of Array.isArray(raw.broods)?raw.broods:[]){
   if(!Array.isArray(q)||q.length!==2)continue;
   const [id,b]=q,p=g.fauna.spawnById.get(id);
   if(!populationEnabled(g.world)||!validBrood(b)||p?.species!==b.species||g.ecologyRenewals.get(id)!==b.hatchAt||b.laidAt>g.clock.minutes||g.fauna.spawnById.get(b.parentId)?.species!==b.species||b.parentId===id||b.nestId!=null&&(!nestFor(g,b)||[...g.ecologyBroods.values()].some(v=>v.nestId===b.nestId)))continue;
   g.ecologyBroods.set(id,{...b});
 }
}
export function renewalSnapshot(g){return {fingerprint:g.fingerprint,pending:[...(g.ecologyRenewals||[])],...((g.ecologyBroods?.size)?{broods:[...g.ecologyBroods]}:{})};}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const wild=a=>a&&!a._predated&&!a.companion&&a.hp!==0;
const adult=a=>wild(a)&&!a.young;
const visible=(g,q,absent)=>!absent&&!g.cave&&g.camera&&g.fauna.inRange(q,g.camera.x,g.camera.y,g.camera.x+g.renderer.width,g.camera.y+g.renderer.height);
const profile=a=>LIFE_PROFILES[a.species];
// Visitantes não reproduzem nesta costa: uma vaga perdida aguarda a próxima migração anual.
function nextPenguinArrival(a,now){
 const year=Math.floor(now/(112*DAY)),arrival=(28+(a.herd??a.id)%4)*DAY;
 return (year+(now>=year*112*DAY+arrival?1:0))*112*DAY+arrival;
}
function perchAvailable(g,a,s){
 const objects=g.index?.near(s.x-75,s.y-10,s.x+75,s.y+10,[])||g.world.objects||[];
 return objects.some(o=>!o.hidden&&a.def.habitat.perch.includes(o.type)&&Math.abs(o.y+1-s.y)<=3&&Math.abs(o.x-s.x)<=75)&&
  !g.fauna.animals.some(q=>q!==a&&q.species===a.species&&wild(q)&&dist(q,s)<4&&Math.abs(q.lift-a.lift)<4);
}
function lifeTerrain(f,a,x,y,birth=false){
 const p=profile(a),w=f.world;
 if(a.life?.stage==='larva')return larvaWater(f,x,y);
 if(!p?.mode)return (['jacare','sucuri',...RIVER_HUNTERS].includes(a.species)?(birth?caimanLand:caimanTerrain):(birth?capybaraLand:capybaraTerrain))(f,x,y);
 const tx=Math.floor(x/32),ty=Math.floor((y-1)/32);
 if(tx<1||ty<1||tx>=w.W-1||ty>=w.H-1||w.terrain[ty*w.W+tx]===TR.WATER)return false;
 if(p.mode==='crab')return habitatOk(w,f.fields,ANIMALS[a.species],tx,ty);
 if(!birth)return true;
 return habitatOk(w,f.fields,ANIMALS[a.species],tx,ty)&&!f.tide?.potential(ty*w.W+tx);
}
function freeCapy(g,a,x,y,foot=a.def.foot,ignore=null){
 const f=g.fauna,[w,h]=foot,box={x:x-w/2,y:y-h,w,h};
 if(!lifeTerrain(f,a,x,y))return false;
 const perched=profile(a)?.mode==='perch'&&a.lift>0;
 for(const r of f.collision?.query(box.x,box.y,x+w/2,y)||[]){
   if(r.owner==='water'&&(!profile(a)?.mode||a.life?.stage==='larva')||perched)continue;
   if(box.x<r.x+r.w&&box.x+w>r.x&&box.y<r.y+r.h&&box.y+h>r.y)return false;
 }
 for(const q of f.animals){
   if(q===a||q===ignore||q._predated||q.hp===0||q.sheltered||q.companion?.aboard||q.alt>2||q.lift>2||q.def.foot[0]<8)continue;
   if(Math.abs(x-q.x)<(w+q.def.foot[0])/2+2&&y>q.y-q.def.foot[1]-2&&y-h<q.y+2)return false;
 }
 return true;
}
function birthSpot(g,a,anchor,absent){
 const pts=[],tx=Math.floor(anchor.x/32),ty=Math.floor((anchor.y-1)/32);
 for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){
   const q={x:(tx+dx)*32+16,y:(ty+dy)*32+22};
   if(dist(q,{x:a.homeX,y:a.homeY})>a.def.home||dist(q,anchor)<22||dist(q,anchor)>110||visible(g,q,absent)||!lifeTerrain(g.fauna,a,q.x,q.y,true)||!freeCapy(g,a,q.x,q.y)||!connected(g.fauna,anchor,q,a.species))continue;
   pts.push(q);
 }
 return pts.sort((p,q)=>dist(p,anchor)-dist(q,anchor))[0]||null;
}
// Corredores estáticos de água doce e margem. Nunca liga ilhas pelo oceano.
function corridors(f,species){
 const terrestrial=!!LIFE_PROFILES[species]?.mode;
 const crab=LIFE_PROFILES[species]?.mode==='crab';
 const key=crab?'_crabLifeCorridors':terrestrial?'_landLifeCorridors':['jacare','sucuri',...RIVER_HUNTERS].includes(species)?'_caimanCorridors':'_capyCorridors';
 if(!f[key]){
   const w=f.world,m=new Uint8Array(w.W*w.H);
   for(let i=0;i<m.length;i++)m[i]=crab?+habitatOk(w,f.fields,ANIMALS[species],i%w.W,Math.floor(i/w.W)):terrestrial?+(w.terrain[i]!==TR.WATER&&!f.tide?.potential(i)):+(['jacare','sucuri',...RIVER_HUNTERS].includes(species)?caimanTerrain:capybaraTerrain)(f,(i%w.W)*32+16,Math.floor(i/w.W)*32+22);
   f[key]=components(m,w.W,w.H,1).lab;
 }
 return f[key];
}
function connected(f,a,b,species){
 const label=corridors(f,species),idx=q=>Math.floor((q.y-1)/32)*f.world.W+Math.floor(q.x/32),v=label[idx(a)];
 return Number.isInteger(v)&&v>=0&&v===label[idx(b)];
}
// Ovos não são novos agentes. Uma postura ocupa exatamente uma vaga ausente.
function larvaWater(f,x,y){
 const w=f.world,tx=Math.floor(x/32),ty=Math.floor((y-1)/32),i=ty*w.W+tx;
 return tx>=1&&ty>=1&&tx<w.W-1&&ty<w.H-1&&!w.brackish?.[i]&&habitatOk(w,f.fields,ANIMALS.girino,tx,ty);
}
function nursery(g,s,anchor,absent){
 const out=[],tx=Math.floor(anchor.x/32),ty=Math.floor((anchor.y-1)/32);
 for(let dy=-5;dy<=5;dy++)for(let dx=-5;dx<=5;dx++){
   const q={x:(tx+dx)*32+16,y:(ty+dy)*32+22};
   if(!visible(g,q,absent)&&dist(q,s)<=180&&larvaWater(g.fauna,q.x,q.y))out.push(q);
 }
 return out.sort((a,b)=>dist(a,anchor)-dist(b,anchor))[0]||null;
}
function nestFor(g,b){return g.fauna.props?.find(q=>q.id===b.nestId&&q.kind===LIFE_PROFILES[b.species]?.nestKind&&Math.abs(q.x-b.x)<.01&&Math.abs(q.y-b.y)<.01);}
function dugNest(g,q){const mark=g.delta?.harvest?.get('ninho:'+Math.round(q.x)+':'+Math.round(q.y));return mark!=null?clockInfo(g.clock.minutes).day<+mark:!!q.dug;}
export function cancelBroodAt(g,q){
 for(const [id,b] of g.ecologyBroods||[])if(b.nestId===q.id&&nestFor(g,b)===q){
   g.ecologyBroods.delete(id);g.ecologyRenewals.set(id,g.clock.minutes+LIFE_PROFILES[b.species].migrationRetryDays*DAY);
 }
}
function reserveBrood(g,s,parent,q,p,absent){
 const now=g.clock.minutes,season=clockInfo(now).season;
 if(p.wet&&season!==0&&season!==3)return false;
 const used=new Set([...(g.ecologyBroods||new Map()).values()].map(b=>b.nestId));
 const nest=(g.fauna.props||[]).filter(v=>v.kind===p.nestKind&&!used.has(v.id)&&!visible(g,v,absent)&&dist(v,q)<=110&&(p.larvaDays?larvaWater(g.fauna,v.x,v.y):(v.kind!=='calango_ninho'||!dugNest(g,v))&&(v.kind!=='owl_egg'||!v.empty))).sort((a,b)=>dist(a,q)-dist(b,q))[0];
 // Ninho enterrado de calango já coletado não pode ser reutilizado como postura invisível.
 if(!nest&&p.nestKind==='calango_ninho'&&(g.fauna.props||[]).some(v=>v.kind===p.nestKind&&dist(v,q)<=110))return false;
 const pos=nest||(p.larvaDays?nursery(g,s,q,absent):q);
 if(!pos)return false;
 const b={species:s.species,parentId:parent.id,laidAt:now,hatchAt:now+p.eggDays*DAY,x:pos.x,y:pos.y,...(nest?{nestId:nest.id}:{})};
 (g.ecologyBroods||=new Map()).set(s.id,b);g.ecologyRenewals.set(s.id,b.hatchAt);
 return true;
}
function hatchBrood(g,s,b,absent){
 const p=LIFE_PROFILES[s.species],f=g.fauna,now=g.clock.minutes,nest=b.nestId==null?null:nestFor(g,b);
 if(b.nestId!=null&&(!nest||nest.kind==='calango_ninho'&&dugNest(g,nest)||nest.kind==='owl_egg'&&nest.empty))return null;
 const a=new Animal(s,g.world,f.fields,streamSeed(g.world.code,'hatch:'+s.id+':'+b.hatchAt));
 const bornAt=absent?b.hatchAt:now;
 const life={origin:'birth',stage:p.larvaDays?'larva':'juvenile',bornAt,matureAt:bornAt+p.maturityDays*DAY,parentId:b.parentId};
 if(p.larvaDays){
   if(!larvaWater(f,b.x,b.y))return null;
   Object.assign(life,{nurseryX:b.x,nurseryY:b.y});
 }
 applyLife(a,life);
 if(p.mode==='perch'&&!perchAvailable(g,a,s))return null;
 const q=p.mode==='perch'||p.mode==='crab'?s:p.larvaDays?{x:b.x,y:b.y}:(!visible(g,b,absent)&&lifeTerrain(f,a,b.x,b.y,true)&&freeCapy(g,a,b.x,b.y)?b:birthSpot(g,a,{x:b.x,y:b.y},absent));
 if(!q||visible(g,q,absent)||!freeCapy(g,a,q.x,q.y))return null;
 a.x=q.x;a.y=q.y;a.hp=p.juvenileHP;
 if(p.mode==='crab'&&crabNeedsShelter(f,a)){a.sheltered=true;a.state='den';a.anim='rest';a.alpha=0;}
 return a;
}
function metamorphose(g,a,absent){
 const f=g.fauna,s=f.spawnById.get(a.id),p=profile(a);
 if(!s||g.clock.minutes<a.life.bornAt+p.larvaDays*DAY)return false;
 const juvenile=new Animal(s,g.world,f.fields,a.id);
 applyLife(juvenile,{...a.life,stage:'juvenile'});
 const pts=[],tx=Math.floor(a.x/32),ty=Math.floor((a.y-1)/32);
 for(let dy=-5;dy<=5;dy++)for(let dx=-5;dx<=5;dx++){
   const q={x:(tx+dx)*32+16,y:(ty+dy)*32+22};
   if(dist(q,s)<=220&&!visible(g,q,absent)&&lifeTerrain(f,juvenile,q.x,q.y,true)&&freeCapy(g,juvenile,q.x,q.y)&&connected(f,s,q,a.species))pts.push(q);
 }
 const q=pts.sort((v,w)=>dist(v,a)-dist(w,a))[0];
 if(!q)return false;
 g.agentPhysics?.remove(a);applyLife(a,{...a.life,stage:'juvenile'});
 Object.assign(a,{x:q.x,y:q.y,homeX:s.x,homeY:s.y,alpha:1,state:'idle',anim:'idle',animT:0,timer:1,target:null,alt:0,resting:false});
 return true;
}
function capyRenew(g,s,at,absent){
 const f=g.fauna,p=LIFE_PROFILES[s.species],now=g.clock.minutes,live=f.animals.filter(a=>a.species===s.species&&adult(a));
 const same=(v,q)=>p.mode?(p.mode==='herd'&&v.herd!=null&&q.herd!=null?v.herd===q.herd:dist(f.spawnById.get(v.id)||v,f.spawnById.get(q.id)||q)<=p.range):v.herd===q.herd;
 const peers=live.filter(a=>same(a,s)&&connected(f,f.spawnById.get(a.id)||a,s,s.species)),a=new Animal(s,g.world,f.fields,streamSeed(g.world.code,'generation:'+s.id+':'+at));
 const pair=peers.length>=p.minBreeders&&(s.species!=='veado_campeiro'||peers.some(v=>v.sex==='male')&&peers.some(v=>v.sex==='female'));
 const candidate=(parent)=>p.mode==='crab'?(!visible(g,s,absent)&&lifeTerrain(f,a,s.x,s.y,true)&&freeCapy(g,a,s.x,s.y)?s:null):p.mode==='perch'&&!perchAvailable(g,a,s)?null:p.mode==='perch'||p.mode&&dist(parent,s)>a.def.home?(!visible(g,s,absent)&&lifeTerrain(f,a,s.x,s.y,true)&&freeCapy(g,a,s.x,s.y)?{x:s.x,y:s.y}:null):birthSpot(g,a,parent,absent);
 if(pair){
   const bornAt=absent?Math.min(at,now):now;
   for(const parent of peers.slice().sort((p,q)=>dist(p,s)-dist(q,s))){
     if(visible(g,parent,absent))continue;
     applyLife(a,{origin:'birth',stage:'juvenile',bornAt,matureAt:bornAt+p.maturityDays*DAY,parentId:parent.id});
     const q=candidate(parent);
     if(q){if(p.eggDays){if(reserveBrood(g,s,parent,q,p,absent))return null;continue;}Object.assign(a,q);a.hp=p.juvenileHP;return a;}
   }
   return null; // não transforma falta de espaço em imigração
 }
 // Sem par local: desloca um adulto existente, sem criar biomassa.
 const counts=new Map();for(const v of live)counts.set(v.herd,(counts.get(v.herd)||0)+1);
 const source=live.filter(v=>!same(v,s)&&(p.mode?live.filter(q=>same(q,v)&&connected(f,f.spawnById.get(q.id)||q,f.spawnById.get(v.id)||v,s.species)).length:counts.get(v.herd))>=p.donorMinimum&&(!s.sex||!v.sex||s.sex===v.sex)&&!visible(g,v,absent)&&!visible(g,{x:v.homeX,y:v.homeY},absent))
   .sort((a,b)=>dist(a,s)-dist(b,s)||a.id-b.id).find(v=>connected(f,v,s,s.species));
 if(!source)return null;
 if(p.mode==='perch'&&!perchAvailable(g,a,s))return null;
 applyLife(a,{origin:'migration',stage:'adult',arrivedAt:now,sourceSlot:source.id});
 const q=(p.mode==='perch'||p.mode==='crab'?null:birthSpot(g,a,s,absent))||(!visible(g,s,absent)&&lifeTerrain(f,a,s.x,s.y,true)&&freeCapy(g,a,s.x,s.y)?{x:s.x,y:s.y}:null);
 if(!q||!f.traversable(a,q.x,q.y))return null;
 Object.assign(a,q);
 if(p.mode==='crab'&&crabNeedsShelter(f,a)){a.sheltered=true;a.state='den';a.anim='rest';a.alpha=0;}
 a.variant=source.variant;a.hp=source.hp;a.mind.needs={...source.mind.needs};
 // A vaga do doador fica aberta; o deslocamento é abstrato, só fora da vista.
 g.agentPhysics?.remove(source);source._predated=true;source._returnAt=Infinity;
 f.animals=f.animals.filter(v=>v!==source);g.caught.add(source.id);scheduleRenewal(g,source);
 return a;
}
export function growWildlife(g,{absent=false}={}){
 let count=0;
 for(const a of g.fauna.animals){
   if(wild(a)&&a.life?.stage==='larva'){
     if(!visible(g,a,absent)&&metamorphose(g,a,absent))count++;
     else continue;
   }
   if(!wild(a)||a.sheltered&&profile(a)?.mode!=='crab'||a.alt>2||a.state==='fly'||a.state==='circle'||a.state==='dive'||!LIFE_PROFILES[a.species]||!a.young||!a.life||a.life.matureAt>g.clock.minutes||visible(g,a,absent))continue;
   if(!freeCapy(g,a,a.x,a.y,ANIMALS[a.species].foot))continue;
   g.agentPhysics?.remove(a);if(matureLife(a,g.clock.minutes))count++;
 }
 return count;
}
export function renewWildlife(g,{absent=false}={}){
 let count=0;
 if(populationEnabled(g.world))growWildlife(g,{absent});
 // Fotografia da fila: migração pode abrir nova vaga sem processá-la no mesmo tick.
 for(const [id,at] of [...(g.ecologyRenewals||[])].sort((a,b)=>a[1]-b[1]||a[0]-b[0])){
   if(at>g.clock.minutes)continue;
   const s=g.fauna.spawnById.get(id);
   if(!s||!g.caught.has(id)){g.ecologyRenewals.delete(id);g.ecologyBroods?.delete(id);continue;}
   if(visible(g,s,absent))continue;
   if(g.fauna.animals.some(q=>q.id===id)){g.ecologyRenewals.delete(id);g.ecologyBroods?.delete(id);g.caught.delete(id);continue;}
   let a;
   if(LIFE_PROFILES[s.species]&&populationEnabled(g.world)){
     const b=g.ecologyBroods?.get(id);
     if(b){
       if(visible(g,b,absent))continue;
       a=hatchBrood(g,s,b,absent);g.ecologyBroods.delete(id);
     }else{
       a=capyRenew(g,s,at,absent);
       if(g.ecologyBroods?.has(id))continue;
     }
     if(!a){g.ecologyRenewals.set(id,g.clock.minutes+LIFE_PROFILES[s.species].migrationRetryDays*DAY);continue;}
   }else{
     a=new Animal(s,g.world,g.fauna.fields,streamSeed(g.world.code,'generation:'+id+':'+at));
     if(s.species==='pinguim_magalhaes'&&penguinPhase(a,g.clock.minutes,g.clock.info?.season)==='away'){
       g.ecologyRenewals.set(id,nextPenguinArrival(a,g.clock.minutes));continue;
     }
   }
   if(!g.fauna.traversable(a,a.x,a.y)){if(LIFE_PROFILES[s.species])g.ecologyRenewals.set(id,g.clock.minutes+LIFE_PROFILES[s.species].migrationRetryDays*DAY);continue;}
   g.fauna.animals.push(a);g.caught.delete(id);g.ecologyRenewals.delete(id);count++;
 }
 if(populationEnabled(g.world)&&absent)growWildlife(g,{absent});
 return count;
}
