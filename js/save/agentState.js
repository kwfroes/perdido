import {ANIMALS} from '../data/animals.js';
import {MEAL_HUNTERS,MAX_MEAL_MINUTES,sustainMeal} from '../systems/predation.js';
import {applyLife,validLife,populationEnabled} from '../systems/populationLife.js';
import {snapshotIdentity,restoreIdentity,npcMind} from '../systems/npcIdentity.js';
import {COLD_ACTIVITY,coldActivity} from '../systems/coldActivity.js';
import {penguinPhase} from '../systems/penguins.js';
import {clockInfo} from '../data/calendar.js';
import {weatherAt} from '../data/weather.js';
import { pantryOf,societySnapshot,restoreSociety } from '../systems/villageSociety.js';
import {restoreWork, restoreVillageWork, abstractWork, workTask, collectForNeed, canEmergencyCollect} from '../systems/npcWork.js';
import {transferredId} from './regionState.js';
import {restoreCompanion} from '../systems/companions.js';
import { restoreFamiliarity } from '../systems/familiarity.js';
import { restoreSocial } from '../systems/npcSocial.js';
import { mindSnapshot, restoreMind } from '../systems/agentMind.js';
import { dayTasks } from '../systems/npcSchedule.js';
const finitePoint=(q,w)=>q&&Number.isFinite(q.x)&&Number.isFinite(q.y)&&q.x>=0&&q.y>=0&&q.x<w.W*w.T&&q.y<w.H*w.T;
const round=x=>Math.round(x*10)/10;
export function agentsToJSON(g){
  return {
    fingerprint:g.fingerprint,
    npcs:(g.npcs||[]).filter(n=>n.seen||n.mind||n.narrative).map(n=>({id:n.id,seen:!!n.seen,x:round(n.x),y:round(n.y),hidden:!!n.hidden,mind:n.mind?mindSnapshot(n.mind):null,identity:snapshotIdentity(n),...(n.social?{social:n.social}:{}),...(n.work?{work:n.work}:{}),...(n._familyMeal?{familyMeal:n._familyMeal}:{})})),
    animals:(g.fauna?.animals||[]).map(a=>({id:a.id,species:a.species,...(a.species==='onca'?{variant:a.variant||'painted'}:{}),x:round(a.x),y:round(a.y),homeX:round(a.homeX),homeY:round(a.homeY),mind:mindSnapshot(a.mind),hp:a.hp??null,...(a.life?{life:{...a.life}}:{}),...(a.mealUntil>g.clock.minutes?{mealUntil:a.mealUntil}:{}),den:!!a.sheltered,air:a.alt>2||a.state==='fly'||a.state==='circle',returnAt:a._predated?a._returnAt:null,...(a.species==='jiboia'&&a.boaDigestUntil>g.clock.minutes?{boaDigestUntil:a.boaDigestUntil}:{}),...(a.species==='aratu'&&!a.sheltered&&['climb','descend'].includes(a.state)?{crabClimb:{phase:a.state,lift:round(a.lift)}}:{}),...(a.familiarity?{familiarity:{...a.familiarity}}:{}),...(a.companion?{companion:{...a.companion}}:{})})),
    villages:(g.villages||[]).filter(v=>v.pantry||v.society).map(v=>({id:v.isle,food:pantryOf(v).food,water:pantryOf(v).water,work:{materials:v.materials,sites:v.workSites},society:societySnapshot(g,v)})),
    foodCooldown:[...(g.fauna?.foodCooldown||[])].filter(([,t])=>t>g.clock.minutes).slice(0,5000)
  };
}
export function restoreAgents(g,s){
  if(!s||s.fingerprint!==g.fingerprint)return;
  const W=g.world, as=new Map((g.fauna?.animals||[]).map(a=>[a.id,a])), vs=new Map((g.villages||[]).map(v=>[v.isle,v]));
  // Recria os migrantes antes de restaurar suas necessidades/relacionamentos.
  for(const q of Array.isArray(s.villages)?s.villages:[]){
    const v=vs.get(q?.id);if(v&&Number.isFinite(q.food)&&Number.isFinite(q.water)){v.pantry={food:Math.max(0,Math.min(100,q.food)),water:Math.max(0,Math.min(100,q.water))};restoreVillageWork(v,q.work,g.clock.minutes);restoreSociety(g,v,q.society,g.clock.minutes);}
  }
  const ns=new Map((g.npcs||[]).map(n=>[n.id,n]));
  for(const q of Array.isArray(s.npcs)?s.npcs:[]){
    const n=ns.get(q?.id);if(!n)continue;
    n.mind=restoreMind(q.mind,n.seed);
    restoreIdentity(n,q.identity,g.clock.minutes,g.npcs||[]);
    n.work=restoreWork(q.work);
    const fm=typeof q.familyMeal==='string'&&/^(\d+):(lunch|dinner)$/.exec(q.familyMeal);
    n._familyMeal=fm&&Number(fm[1])>=1&&Number(fm[1])<=Math.floor(g.clock.minutes/1440)+1?q.familyMeal:null;
    const report=n.mind.memory.reportedThreat, reporter=ns.get(report?.reporter);
    if(report&&(!reporter||reporter===n||reporter.village!==n.village||!finitePoint(report,W)||report.observedAt<0||report.observedAt>report.at||report.at>g.clock.minutes||report.expires<=g.clock.minutes||report.expires-report.at>16))delete n.mind.memory.reportedThreat;
    n._help=null;n._invite=null;n._knownStock=null;n._communitySignal=null;
    n.social=restoreSocial(q.social,n,g.npcs||[],g.clock.minutes);
    if(q.seen&&finitePoint(q,W)&&g.npcTerrain(n,q.x,q.y)){n.x=q.x;n.y=q.y;n.seen=true;n.hidden=!!q.hidden||!!n.departed;}
  }
  const bondedSpecies=new Set();
  for(const q of Array.isArray(s.animals)?s.animals:[]){
    const a=as.get(q?.id)|| (transferredId(q?.id)&&q.companion?.bonded&&g.fauna.addTransferred?.(q));if(!a||q.species!==a.species)continue;
    // Uma vaga já recuperada deve nascer como nova geração, não herdar a posição ou mente morta.
    if(!q.companion&&Number.isFinite(q.returnAt)&&q.returnAt<=g.clock.minutes)continue;
    a.mind=restoreMind(q.mind,a.id);
    if(populationEnabled(W)&&validLife(a.species,q.life)&&(q.life.bornAt??q.life.arrivedAt)<=g.clock.minutes){
      if(q.life.stage!=='larva'||g.fauna.tileOk({...a,life:q.life,def:ANIMALS.girino},q.life.nurseryX,q.life.nurseryY)){
        applyLife(a,q.life);
        if(q.life.stage==='larva'){a.x=q.life.nurseryX;a.y=q.life.nurseryY;}
      }
    }
    if(a.species==='onca'&&['painted','melanistic'].includes(q.variant))a.variant=q.variant==='melanistic'?'melanistic':null;
    if(a.def.familiar)a.familiarity=restoreFamiliarity(q.familiarity,g.clock.minutes);
    if(finitePoint(q,W)&&!q.air&&(g.fauna.traversable?.(a,q.x,q.y,true)??g.fauna.tileOk(a,q.x,q.y))){a.x=q.x;a.y=q.y;}
    if(Number.isFinite(q.hp)&&q.hp>0)a.hp=q.hp;
    if(!bondedSpecies.has(a.species)&&bondedSpecies.size<2){a.companion=restoreCompanion(a,q.companion,W);if(a.companion){bondedSpecies.add(a.species);if(a.companion.aboard&&g.boat?.sailing&&g.boat.petCapacity){Object.assign(a,g.boat.petSeat());}for(const k of ['anchor','last'])if(!(g.fauna.traversable?.(a,a.companion[k].x,a.companion[k].y)??true))a.companion[k]={x:a.x,y:a.y};}}
    if(q.den&&!a.companion){a.sheltered=true;a.state='den';a.alpha=0;}
    else if(a.species==='aratu'&&q.crabClimb&&['climb','descend'].includes(q.crabClimb.phase)&&Number.isFinite(q.crabClimb.lift)&&Math.hypot(a.x-a.homeX,a.y-a.homeY)<=2.2){a.state=q.crabClimb.phase;a.lift=Math.max(0,Math.min(a.def.crab.climb,q.crabClimb.lift));a.anim='walk';}
    if(populationEnabled(W)&&MEAL_HUNTERS.has(a.species)&&Number.isFinite(q.mealUntil)&&q.mealUntil>g.clock.minutes&&q.mealUntil<=g.clock.minutes+MAX_MEAL_MINUTES)a.mealUntil=q.mealUntil;
    if(a.species==='jiboia'&&Number.isFinite(q.boaDigestUntil)&&q.boaDigestUntil>g.clock.minutes&&q.boaDigestUntil<=g.clock.minutes+(populationEnabled(W)?MAX_MEAL_MINUTES:2160)){a.boaDigestUntil=q.boaDigestUntil;a.state='rest';a.anim='digest';}
    if(!a.companion&&Number.isFinite(q.returnAt)&&q.returnAt>g.clock.minutes){a._predated=true;a._returnAt=q.returnAt;}
  }
  g.fauna.foodCooldown=new Map((Array.isArray(s.foodCooldown)?s.foodCooldown:[]).filter(q=>Array.isArray(q)&&typeof q[0]==='string'&&Number.isFinite(q[1])&&q[1]>g.clock.minutes).slice(0,5000));
}
// LOD abstrato: necessidades continuam avançando sem buscar caminhos ou
// executar física fora da área ativa. Produção/consumo simplificados por hora.
import { advanceMind } from '../systems/agentMind.js';
// Agenda é determinística e não muda dentro do dia, salvo troca de ofício,
 // moradia ou configuração da vila. Reutiliza durante o replay horário.
const abstractSchedules=new WeakMap();
function scheduleFor(n,day){
  const places=n.village.places,old=abstractSchedules.get(n);
  if(old&&old.day===day&&old.role===n.role&&old.home===n.home&&old.seed===n.seed&&old.places===places&&old.houses===places.houses.length)return old.tasks;
  const tasks=dayTasks(n,day,places);
  abstractSchedules.set(n,{day,role:n.role,home:n.home,seed:n.seed,places,houses:places.houses.length,tasks});
  return tasks;
}
export function abstractAgents(g,minutes,{forceNpc=false,regional=false}={}){
  if(!Number.isFinite(minutes)||minutes<=0)return;
  // Contabilizar só os minutos realmente fora da simulação detalhada.
  // Troca de área pouco antes do tick não concede uma hora inteira de trabalho extra.
  for(const n of g.npcs||[]){
    if(n.departed)continue;
    if(!forceNpc&&g._npcActive.has(n.village.isle)&&!g.cave)n._abstractPending=0;
    else {n._help=null;n._invite=null;n._abstractPending=Math.min(1440,(n._abstractPending||0)+minutes);}
  }
  g._abstractT=(g._abstractT||0)+minutes;
  if(g._abstractT<60)return;
  const elapsed=Math.min(1440,g._abstractT);g._abstractT=0;
  for(const a of g.fauna.animals){
    if(a.companion?.aboard||a.companion?.shelter||g.agentPhysics.bodies.has(a)||a._lastSimulatedAt>=g.clock.minutes-2||a._predated||regional&&a.companion)continue;
    const m=a.mind;
    if(COLD_ACTIVITY[a.species]){
      // Sono e travessias podem saltar muitas horas: amostrar o intervalo,
      // não aplicar o horário final a toda a ausência. Visitantes migratórios
      // não acumulam necessidades enquanto não estão nesta região.
      for(let t=g.clock.minutes-elapsed;t<g.clock.minutes-1e-6;){
        const d=Math.min(60,g.clock.minutes-t),mid=t+d/2,ci=clockInfo(mid);t+=d;
        if(a.species==='pinguim_magalhaes'&&penguinPhase(a,mid,ci.season)==='away')continue;
        const active=coldActivity(a,ci.hour);
        advanceMind(m,d,{rest:!active,moving:active});
        if(active&&m.needs.hunger>70)m.needs.hunger=Math.max(20,m.needs.hunger-d*.12);
        if(active&&m.needs.thirst>70)m.needs.thirst=Math.max(20,m.needs.thirst-d*.16);
      }
      continue;
    }
    const active=g.fauna.isActive(a.def);
    advanceMind(m,elapsed,{rest:!active});
    // Abstração local: assume forrageamento de recursos do território, sem
    // inventar capturas ou remover objetos fora da área detalhada.
    if(a.companion)continue;
    sustainMeal(a,g.clock.minutes);
    if(a.species==='jiboia'){if(a.boaDigestUntil>g.clock.minutes)m.needs.hunger=Math.min(15,m.needs.hunger);continue;}
    if(m.needs.hunger>70)m.needs.hunger=Math.max(20,m.needs.hunger-elapsed*0.12);
    if(m.needs.thirst>70)m.needs.thirst=Math.max(20,m.needs.thirst-elapsed*0.16);
  }
  const timeline=[],processed=[];
  for(const n of g.npcs||[]){
    if(n.departed||!forceNpc&&g._npcActive.has(n.village.isle)&&!g.cave)continue;
    const away=n._abstractPending||0;if(away<60-1e-6)continue;n._abstractPending=0;
    n.mind ||= npcMind(n);pantryOf(n.village);processed.push({n,away});
    let cursor=g.clock.minutes-away;
    while(cursor<g.clock.minutes-1e-6){
      const slice=Math.min(60,g.clock.minutes-cursor),at=cursor+slice,mid=cursor+slice/2;
      timeline.push({n,slice,at,mid});cursor=at;
    }
  }
  // Todos os trabalhadores usam os estoques/fontes na ordem temporal,
  // inclusive ao dormir várias horas. Desempate estável dentro de cada hora.
  timeline.sort((a,b)=>a.at-b.at||String(a.n.id).localeCompare(String(b.n.id)));
  // O clima do meio de cada intervalo importa no sono e no replay; não
  // aplicar o último instante do dia a todas as horas anteriores.
  const weatherCache=new Map();
  function conditions(mid){
    if(!weatherCache.has(mid)){
      const w=g.weather,force=w?.force&&!regional?w.force:null;
      const forecast=force?{state:force,rain:force==='storm'?1:force==='rain'?.6:0}:w?.key?weatherAt(w.key,mid,w.graceUntil):w?.now;
      weatherCache.set(mid,{rain:forecast?forecast.rain>.05:!!w?.raining,storm:forecast?.state==='storm'||forecast?.rain>.8});
    }
    return weatherCache.get(mid);
  }
  // Por intervalo, produzir antes de disputar estoque, e atender os mais
  // necessitados primeiro, independentemente do ID/ordem do roster.
  for(let i=0;i<timeline.length;){
    let j=i+1;while(j<timeline.length&&timeline[j].at===timeline[i].at)j++;
    const requests=[];
    for(const {n,slice,at,mid} of timeline.slice(i,j)){
      const m=n.mind,v=n.village,d=Math.floor(Math.max(0,mid)/1440)+1,minute=Math.max(0,mid)%1440;
      const tasks=scheduleFor(n,d);let task=tasks[0];for(const t of tasks)if(t.t0<=minute)task=t;
      const {rain,storm}=conditions(mid);
      advanceMind(m,slice,{rest:task.type==='sleep'||rain,moving:false});
      abstractWork(n,workTask(n,task,at),at,slice,rain,storm);
      for(const [need,res,amount] of [['hunger','food',45],['thirst','water',50]]){
        if(m.needs[need]>60)requests.push({n,m,v,need,res,amount,at,storm,rain,slice});
      }
    }
    requests.sort((a,b)=>b.m.needs[b.need]-a.m.needs[a.need]||String(a.n.id).localeCompare(String(b.n.id))||a.res.localeCompare(b.res));
    const gathered=new Set();
    for(const {n,m,v,need,res,amount,at,storm,rain,slice} of requests){
      if(m.carry[res]){m.carry[res]=0;m.needs[need]=Math.max(0,m.needs[need]-amount);}
      else if(v.pantry[res]>=1){v.pantry[res]--;m.needs[need]=Math.max(0,m.needs[need]-amount);}
      else if(slice>=30&&!gathered.has(n)&&canEmergencyCollect(m.needs[need],storm,rain)&&collectForNeed(n,res==='water'?'water_source':n.role==='pescador'?'fishing_spot':'farm',at)){
        gathered.add(n);m.needs[need]=Math.max(0,m.needs[need]-amount);
      }
    }
    i=j;
  }
  for(const {n,away} of processed){
    const m=n.mind;
    m.plan=null;m.goal='routine';m.hold=0;
    n._abstractMinutes=(n._abstractMinutes||0)+away;
    // Somente fora da área ativa: a próxima chegada reconstitui a posição
    // aproximada a partir da agenda, mantendo memória e necessidades reais.
    if(n._abstractMinutes>=120){n.seen=false;n._abstractMinutes=0;}
  }
}
