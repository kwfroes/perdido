// Cognição pura: necessidades, personalidade, memória, compromisso e planos
// explícitos. Nenhum método toca DOM, física, despensa ou mundo.
export const clamp=v=>Math.max(0,Math.min(100,v));
const hash=(seed,salt)=>{let x=(seed^salt)>>>0;x=Math.imul(x^(x>>>16),0x45d9f3b);x=Math.imul(x^(x>>>16),0x45d9f3b);return ((x^(x>>>16))>>>0)/4294967296;};
export function makeMind(seed=0){
  const r=hash(seed,17);
  return {needs:{hunger:20+r*20,thirst:20+hash(seed,23)*15,fatigue:10+hash(seed,31)*15,social:10+hash(seed,47)*25},
    traits:{caution:.35+hash(seed,61)*.5,curiosity:.35+hash(seed,73)*.45,sociability:.25+hash(seed,89)*.65,
      diligence:.35+hash(seed,101)*.55,patience:.35+hash(seed,113)*.55},
    memory:{},goal:'routine',score:0,hold:0,scores:[],reason:'inicial',plan:null,carry:{food:0,water:0},blocked:{},targetFailures:{},history:[]};
}
export function advanceMind(m,minutes,{rest=false,eating=false,drinking=false,social=false,moving=false}={}){
  if(!Number.isFinite(minutes)||minutes<=0)return;
  const n=m.needs;
  n.hunger=clamp(n.hunger+minutes*(eating?-3:0.045));
  n.thirst=clamp(n.thirst+minutes*(drinking?-5:moving?0.09:0.065));
  n.fatigue=clamp(n.fatigue+minutes*(rest?-0.35:moving?0.08:0.045));
  n.social=clamp(n.social+minutes*(social?-0.4:0.03));
  m.hold=Math.max(0,m.hold-minutes);
}
export function remember(m,key,value,now,ttl=40){m.memory[key]={...value,at:now,expires:now+ttl};}
export function recall(m,key,now){const r=m.memory[key];if(!r||r.expires<now){delete m.memory[key];return null;}return r;}
// Crescimento não linear: a partir de 80 a urgência ganha peso.
// Emergência fisiológica ultrapassa a rotina, não o risco imediato.
export function needScore(value,weight=1){return clamp(value)*weight+Math.max(0,value-75)*1.1;}
export function needAction(id,value,options={}){
  return {id,score:needScore(value,options.weight??1),priority:value>=90?1:0,...options};
}
export function trace(m,event,detail,now=null){
  m.history ||= [];m.history.push({event,detail,at:now});if(m.history.length>10)m.history.shift();
}
export function blocked(m,id,now){const until=m.blocked?.[id]||0;if(until>now)return true;if(m.blocked)delete m.blocked[id];return false;}
// Falha localizada: um caminho ruim não invalida todos os recursos da espécie.
export function targetBlocked(m,key,now){
  const until=m.targetFailures?.[key]||0;
  if(until>now)return true;
  if(m.targetFailures)delete m.targetFailures[key];
  return false;
}
export function avoidTarget(m,key,now,delay=60){
  m.targetFailures ||= {};
  for(const k of Object.keys(m.targetFailures))targetBlocked(m,k,now);
  m.targetFailures[key]=now+delay;
  const keys=Object.keys(m.targetFailures);
  if(keys.length>8)delete m.targetFailures[keys.sort((a,b)=>m.targetFailures[a]-m.targetFailures[b])[0]];
  trace(m,'target_failed',key,now);
}
export function choose(m,actions,{margin=10,hold=4,now=null}={}){
  const priority=a=>a.urgent?2:(a.priority||0);
  const options=actions.filter(a=>Number.isFinite(a.score)&&a.available!==false&&(now===null||a.urgent||!blocked(m,a.id,now)))
    .sort((a,b)=>priority(b)-priority(a)||b.score-a.score||a.id.localeCompare(b.id));
  m.scores=options.map(a=>({id:a.id,score:Math.round(a.score),priority:priority(a),reason:a.reason||''}));
  const best=options[0];if(!best)return null;
  const current=options.find(a=>a.id===m.goal);
  const retain=current&&priority(best)<=priority(current)&&!best.urgent&&(m.hold>0||best.score<current.score+margin);
  const pick=retain?current:best;
  if(m.goal!==pick.id){trace(m,'decision',m.goal+' → '+pick.id,now);m.goal=pick.id;m.hold=hold;}
  m.score=pick.score;m.reason=pick.reason||'';return pick;
}
export const PLAN_STEPS=['travel_source','collect','travel_home','consume','approach','search','drink','eat','rest','escape'];
export function ensurePlan(m,goal,steps,now=null,tag=''){
  if(m.plan?.goal===goal&&m.plan.tag===tag&&m.plan.index<m.plan.steps.length)return m.plan;
  m.plan={goal,tag,steps:[...steps],index:0,elapsed:0,started:now};
  trace(m,'plan',goal+': '+steps.join(' > '),now);return m.plan;
}
export function planStep(m){return m.plan?.steps[m.plan.index]||null;}
export function nextStep(m,now=null){
  if(!m.plan)return null;
  const step=planStep(m);m.plan.index++;m.plan.elapsed=0;trace(m,'step',step||'fim',now);
  if(m.plan.index>=m.plan.steps.length){m.plan=null;return null;}
  return planStep(m);
}
export function finishPlan(m,now=null){trace(m,'complete',m.goal,now);m.plan=null;m.goal='routine';m.hold=0;}
export function abandonPlan(m,now,delay=10,reason='sem caminho'){
  const id=m.goal;m.blocked ||= {};m.blocked[id]=now+delay;trace(m,'failed',id+': '+reason,now);m.plan=null;m.goal='routine';m.hold=0;
}
// Plano de abastecimento: uma unidade carregada não é duplicada ao trocar objetivo.
// Fonte/destino concretos são resolvidos no módulo NPC.
export function supplyPlan(m,goal,stock,now){
  const resource=goal==='eat'?'food':'water';
  if(m.plan?.goal===goal&&m.plan.tag===resource&&planStep(m))return m.plan;
  const available=(m.carry?.[resource]||0)>0||stock>=1;
  return ensurePlan(m,goal,available?['travel_home','consume']:['travel_source','collect','travel_home','consume'],now,resource);
}
export function mindSnapshot(m){
  return {needs:{...m.needs},traits:{...m.traits},memory:{...m.memory},goal:m.goal,hold:m.hold,
    carry:{...m.carry},plan:m.plan?{...m.plan,steps:[...m.plan.steps]}:null,blocked:{...m.blocked}};
}
const GOALS=['routine','eat','drink','sleep','social','shelter','safety','investigate','assist','visit_friend','deliver','flee','hunt','forage','rest'];
export function restoreMind(data,seed){
  const m=makeMind(seed);
  if(!data||typeof data!=='object')return m;
  for(const k of Object.keys(m.needs))if(Number.isFinite(data.needs?.[k]))m.needs[k]=clamp(data.needs[k]);
  for(const k of Object.keys(m.traits))if(Number.isFinite(data.traits?.[k]))m.traits[k]=Math.max(0,Math.min(1,data.traits[k]));
  if(data.memory&&typeof data.memory==='object')for(const k of ['threat','reportedThreat','water','food','player','prey','sound']){
    const v=data.memory[k];if(v&&Number.isFinite(v.x)&&Number.isFinite(v.y)&&Number.isFinite(v.expires)&&Number.isFinite(v.at)){m.memory[k]={x:v.x,y:v.y,at:v.at,expires:v.expires};if(['vision','contact','hearing','report'].includes(v.sense))m.memory[k].sense=v.sense;if(Number.isFinite(v.confidence))m.memory[k].confidence=Math.max(0,Math.min(1,v.confidence));if(typeof v.kind==='string')m.memory[k].kind=v.kind;if(Number.isFinite(v.id))m.memory[k].id=v.id;if(k==='reportedThreat'&&typeof v.reporter==='string'&&v.reporter.length<=80&&Number.isFinite(v.observedAt)){m.memory[k].reporter=v.reporter;m.memory[k].observedAt=v.observedAt;}}
  }
  for(const k of ['food','water'])if(data.carry?.[k]===1)m.carry[k]=1;
  for(const k of GOALS)if(Number.isFinite(data.blocked?.[k]))m.blocked[k]=data.blocked[k];
  // Planos humanos têm etapas estáveis e pré-condições revalidadas ao carregar.
  // Não retomamos um trajeto ou alvo animal transitório que não está no save.
  const p=data.plan, validSupply=p&&['eat','drink'].includes(p.goal)&&p.tag===(p.goal==='eat'?'food':'water');
  const shape=validSupply&&Array.isArray(p.steps)&&(['travel_home,consume','travel_source,collect,travel_home,consume'].includes(p.steps.join(',')));
  if(shape&&Number.isInteger(p.index)&&p.index>=0&&p.index<p.steps.length&&Number.isFinite(p.elapsed)){
    m.plan={goal:p.goal,tag:p.tag,steps:[...p.steps],index:p.index,elapsed:Math.max(0,Math.min(4,p.elapsed)),started:Number.isFinite(p.started)?p.started:null};
    m.goal=p.goal;m.hold=Number.isFinite(data.hold)?Math.max(0,Math.min(12,data.hold)):0;
  }
  return m;
}
