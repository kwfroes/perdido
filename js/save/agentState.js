import { restoreSocial } from '../systems/npcSocial.js';
import { makeMind, mindSnapshot, restoreMind } from '../systems/agentMind.js';
import { dayTasks } from '../systems/npcSchedule.js';
const finitePoint=(q,w)=>q&&Number.isFinite(q.x)&&Number.isFinite(q.y)&&q.x>=0&&q.y>=0&&q.x<w.W*w.T&&q.y<w.H*w.T;
const round=x=>Math.round(x*10)/10;
export function agentsToJSON(g){
  return {
    fingerprint:g.fingerprint,
    npcs:(g.npcs||[]).filter(n=>n.seen||n.mind).map(n=>({id:n.id,seen:!!n.seen,x:round(n.x),y:round(n.y),hidden:!!n.hidden,mind:n.mind?mindSnapshot(n.mind):null,...(n.social?{social:n.social}:{})})),
    animals:(g.fauna?.animals||[]).map(a=>({id:a.id,species:a.species,x:round(a.x),y:round(a.y),homeX:round(a.homeX),homeY:round(a.homeY),mind:mindSnapshot(a.mind),hp:a.hp??null,den:!!a.sheltered,air:a.alt>2||a.state==='fly'||a.state==='circle',returnAt:a._predated?a._returnAt:null})),
    villages:(g.villages||[]).filter(v=>v.pantry).map(v=>({id:v.isle,food:v.pantry.food,water:v.pantry.water})),
    foodCooldown:[...(g.fauna?.foodCooldown||[])].filter(([,t])=>t>g.clock.minutes).slice(0,5000)
  };
}
export function restoreAgents(g,s){
  if(!s||s.fingerprint!==g.fingerprint)return;
  const W=g.world, ns=new Map((g.npcs||[]).map(n=>[n.id,n])), as=new Map((g.fauna?.animals||[]).map(a=>[a.id,a])), vs=new Map((g.villages||[]).map(v=>[v.isle,v]));
  for(const q of Array.isArray(s.npcs)?s.npcs:[]){
    const n=ns.get(q?.id);if(!n)continue;
    n.mind=restoreMind(q.mind,n.seed);
    n.social=restoreSocial(q.social,n,g.npcs||[],g.clock.minutes);
    if(q.seen&&finitePoint(q,W)&&g.npcTerrain(n,q.x,q.y)){n.x=q.x;n.y=q.y;n.seen=true;n.hidden=!!q.hidden;}
  }
  for(const q of Array.isArray(s.animals)?s.animals:[]){
    const a=as.get(q?.id);if(!a||q.species!==a.species)continue;
    a.mind=restoreMind(q.mind,a.id);
    if(finitePoint(q,W)&&!q.air&&(g.fauna.traversable?.(a,q.x,q.y)??g.fauna.tileOk(a,q.x,q.y))){a.x=q.x;a.y=q.y;}
    if(Number.isFinite(q.hp)&&q.hp>0)a.hp=q.hp;
    if(q.den){a.sheltered=true;a.state='den';a.alpha=0;}
    if(Number.isFinite(q.returnAt)&&q.returnAt>g.clock.minutes){a._predated=true;a._returnAt=q.returnAt;}
  }
  for(const q of Array.isArray(s.villages)?s.villages:[]){
    const v=vs.get(q?.id);if(v&&Number.isFinite(q.food)&&Number.isFinite(q.water))v.pantry={food:Math.max(0,Math.min(100,q.food)),water:Math.max(0,Math.min(100,q.water))};
  }
  g.fauna.foodCooldown=new Map((Array.isArray(s.foodCooldown)?s.foodCooldown:[]).filter(q=>Array.isArray(q)&&typeof q[0]==='string'&&Number.isFinite(q[1])&&q[1]>g.clock.minutes).slice(0,5000));
}
// LOD abstrato: necessidades continuam avançando sem buscar caminhos ou
// executar física fora da área ativa. Produção/consumo simplificados por hora.
import { advanceMind } from '../systems/agentMind.js';
export function abstractAgents(g,minutes){
  if(!Number.isFinite(minutes)||minutes<=0)return;
  g._abstractT=(g._abstractT||0)+minutes;
  if(g._abstractT<60)return;
  const elapsed=Math.min(1440,g._abstractT);g._abstractT=0;
  for(const a of g.fauna.animals){
    if(g.agentPhysics.bodies.has(a)||a._lastSimulatedAt>=g.clock.minutes-2)continue;
    const m=a.mind, active=g.fauna.isActive(a.def);
    advanceMind(m,elapsed,{rest:!active});
    // Abstração local: assume forrageamento de recursos do território, sem
    // inventar capturas ou remover objetos fora da área detalhada.
    if(m.needs.hunger>70)m.needs.hunger=Math.max(20,m.needs.hunger-elapsed*0.12);
    if(m.needs.thirst>70)m.needs.thirst=Math.max(20,m.needs.thirst-elapsed*0.16);
  }
  const day=Math.floor(g.clock.minutes/1440)+1,minute=g.clock.minutes%1440;
  for(const n of g.npcs||[]){
    if(g._npcActive.has(n.village.isle)&&!g.cave)continue;
    const m=n.mind ||= makeMind(n.seed),v=n.village;
    v.pantry ||= {food:Math.max(4,v.residents*2),water:Math.max(4,v.residents*3)};
    const tasks=dayTasks(n,day,v.places);let task=tasks[0];for(const t of tasks)if(t.t0<=minute)task=t;
    advanceMind(m,elapsed,{rest:task.type==='sleep',moving:false});
    if(task.type==='work'){
      if(['farm','fishing_spot','hunting_area'].includes(task.place))v.pantry.food=Math.min(100,v.pantry.food+elapsed/60);
      if(task.place==='water_source')v.pantry.water=Math.min(100,v.pantry.water+elapsed/30);
    }
    for(const [need,res,amount] of [['hunger','food',45],['thirst','water',50]]){
      if(m.needs[need]>60&&(m.carry[res]||v.pantry[res]>=1)){
        if(m.carry[res])m.carry[res]=0;else v.pantry[res]--;
        m.needs[need]=Math.max(0,m.needs[need]-amount);
      }
    }
    m.plan=null;m.goal='routine';m.hold=0;
    n._abstractMinutes=(n._abstractMinutes||0)+elapsed;
    // Somente fora da área ativa: a próxima chegada reconstitui a posição
    // aproximada a partir da agenda, mantendo memória e necessidades reais.
    if(n._abstractMinutes>=120){n.seen=false;n._abstractMinutes=0;}
  }
}
