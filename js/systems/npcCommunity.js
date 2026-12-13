// Comunidade local: testemunhas, pedidos ou convites só passam entre
// moradores presentes, próximos e com comunicação desobstruída.
import {helpPreference,socialPreference} from './npcPersonality.js';
import {lineOfSight} from '../engine/perception.js';
import {recall,remember,trace} from './agentMind.js';
import {relation,recordAssistance,SOCIAL} from './npcSocial.js';
import {cargoCount,workOf,workJob,canProduce,condition} from './npcWork.js';

const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const present=(n,p)=>!n.hidden&&!n._blockedSpawn&&!(n.talking>0)&&p.bodies.has(n);
const contact=(a,b,p,radius)=>a!==b&&a.village===b.village&&present(a,p)&&present(b,p)&&dist(a,b)<=radius&&lineOfSight(p.collision,a.x,a.y-2,b.x,b.y-2);
const threshold=v=>Math.max(3,Math.ceil(v.residents*.6));
const resourceName=r=>r==='water'?'água':'alimento';
const danger=(n,now)=>['threat','reportedThreat'].some(k=>{const t=recall(n.mind,k,now);return t&&dist(n,t)<140;});
const urgent=(n,now)=>danger(n,now)||Math.max(n.mind.needs.hunger,n.mind.needs.thirst,n.mind.needs.fatigue)>=85;
const freeToHelp=(f,now)=>f.routine.type==='work'&&!urgent(f.n,now)&&cargoCount(f.n)===0&&!['lider','guardiao'].includes(f.n.role)&&!f.n._invite;
const freeToVisit=(f,now)=>['social','home'].includes(f.routine.type)&&!urgent(f.n,now)&&cargoCount(f.n)===0&&!f.n._help&&f.n.mind.needs.social>=20;
function signal(n,label,now){n._communitySignal={label,until:now+6};}
export function reportedDanger(n,now){
  const direct=recall(n.mind,'threat',now),report=recall(n.mind,'reportedThreat',now);
  if(direct&&dist(n,direct)<120)return direct;
  if(report&&dist(n,report)<140)return report;
  return null;
}
export function helperTask(n){const h=n._help;return h?{place:h.place,type:'work'}:null;}
export function observeShortage(n,now){
  const v=n.village,p=v.places?.houses?.[n.home]?.door;
  if((p&&dist(n,p)<=36)||(n.role==='lider'&&n._arrived&&n.task?.place==='meeting_area')){
    n._knownStock={at:now,food:v.pantry.food,water:v.pantry.water};
  }
}
function helperPlace(n,res,now){
  const list=res==='water'?['water_source']:n.role==='pescador'?['fishing_spot','farm']:n.role==='cacador'?['hunting_area','farm']:['farm','fishing_spot'];
  return list.find(place=>{const job=workJob(n,place);return job&&condition(n,job)>=12&&canProduce(n,job,now);});
}
function clearHelp(n){n._help=null;}
function clearInvite(n,byId){const i=n._invite;if(!i)return;n._invite=null;const b=byId.get(i.partner);if(b?._invite?.partner===n.id)b._invite=null;}
export function completeHelp(n,frames,now){
  const h=n._help;if(!h||workOf(n).delivered<=h.startDelivered)return false;
  const sender=frames.find(f=>f.n.id===h.from)?.n;
  if(sender&&sender.village===n.village)recordAssistance(n,sender,now);
  trace(n.mind,'help_complete','entregou '+resourceName(h.resource),now);
  signal(n,'✓',now);clearHelp(n);return true;
}
// Uma chamada por quadro após TODAS as percepções diretas, antes das escolhas.
export function stepCommunity(frames,physics,now,rain=false){
  const active=frames.filter(f=>!f.paused), all=active.map(f=>f.n), byId=new Map(frames.map(f=>[f.n.id,f.n])), byFrame=new Map(active.map(f=>[f.n.id,f]));
  const radius=rain?84:128;
  // Só testemunhas diretas. O relato nunca vira uma nova testemunha e não
  // recebe coordenadas atualizadas do perigo depois que o emissor perde contato.
  for(const a of all){
    if(!present(a,physics))continue;
    const t=recall(a.mind,'threat',now);
    if(!t||now-t.at>12||now<(a._warnAgain??-Infinity))continue;
    let shared=false;
    for(const b of all){
      if(!contact(a,b,physics,radius)||dist(b,t)>=176)continue;
      const own=recall(b.mind,'threat',now),prev=recall(b.mind,'reportedThreat',now);
      if(own&&own.at>=t.at||prev&&prev.observedAt>=t.at)continue;
      remember(b.mind,'reportedThreat',{x:t.x,y:t.y,sense:'report',reporter:a.id,observedAt:t.at,confidence:Math.min(.75,t.confidence??1),kind:t.kind},now,Math.min(16,t.expires-now));
      trace(b.mind,'report','aviso de '+a.name,now);shared=true;
    }
    if(shared){a._warnAgain=now+8;signal(a,'!',now);}
  }
  for(const n of all)observeShortage(n,now);
  // Valida compromissos existentes antes de distribuir novas tarefas.
  const claimed=new Map();
  for(const f of frames)if(f.paused&&f.n._help?.until>now)claimed.set(f.n.village.isle+':'+f.n._help.resource,f.n);
  for(const f of active){
    const n=f.n,h=n._help;
    if(h){
      if(completeHelp(n,frames,now))continue;
      if(rain||urgent(n,now)||now>=h.until||!byId.has(h.from)||!cargoCount(n)&&!canProduce(n,workJob(n,h.place),now)||f.routine.type!=='work'&&!cargoCount(n)||n.village.pantry[h.resource]>=threshold(n.village)&&!cargoCount(n)){clearHelp(n);continue;}
      const key=n.village.isle+':'+h.resource;claimed.set(key,n);
    }
    const i=n._invite;if(i){
      const other=byFrame.get(i.partner);
      if(!other||other.n._invite?.partner!==n.id||rain||!freeToVisit(f,now)||!freeToVisit(other,now)||now>=i.until||Math.max(relation(n,other.n)?.last??-Infinity,relation(other.n,n)?.last??-Infinity)>i.at)clearInvite(n,byId);
    }
  }
  if(rain)return;
  // Atendimento local: água real da despensa; não cria vida ou remédios.
  for(const f of active){
    const h=f.n,v=h.village;
    if(h.role!=='curandeiro'||!['work','social'].includes(f.routine.type)||urgent(h,now)||cargoCount(h)||h._help||h._invite||now<(h._careAgain??0)||!present(h,physics)||v.pantry.water<=Math.max(4,v.residents*2))continue;
    const patient=all.filter(n=>n.mind.needs.thirst>=75&&!n.mind.carry?.water&&!danger(n,now)&&contact(h,n,physics,36)).sort((a,b)=>b.mind.needs.thirst-a.mind.needs.thirst||String(a.id).localeCompare(String(b.id)))[0];
    if(!patient)continue;
    v.pantry.water--;patient.mind.needs.thirst=Math.max(0,patient.mind.needs.thirst-50);
    h._careAgain=now+25;recordAssistance(h,patient,now);signal(h,'+',now);
    trace(h.mind,'care','ofereceu água a '+patient.name,now);
  }
  // Pedir ajuda é uma interação local; cada recurso tem um único compromisso
  // adicional por vila. Quem está em tarefa urgente, levando carga ou de folga
  // não recebe ordem. O pedido não cria produtos nem reserva a despensa.
  for(const a of all){
    if(!present(a,physics)||urgent(a,now)||now<(a._requestAgain??-Infinity)||!a._knownStock||now-a._knownStock.at>90)continue;
    const v=a.village, low=['water','food'].filter(r=>a._knownStock[r]<threshold(v)&&v.pantry[r]<threshold(v)).sort((r,s)=>v.pantry[r]-v.pantry[s]);
    let issued=false;
    for(const res of low){
      const key=v.isle+':'+res;if(claimed.has(key))continue;
      const options=active.filter(f=>!f.n._help&&freeToHelp(f,now)&&contact(a,f.n,physics,radius)).map(f=>({f,place:helperPlace(f.n,res,now)})).filter(q=>q.place&&q.f.routine.place!==q.place);
      options.sort((p,q)=>dist(a,p.f.n)-helpPreference(p.f.n)-dist(a,q.f.n)+helpPreference(q.f.n)||String(p.f.n.id).localeCompare(String(q.f.n.id)));
      const selected=options[0];if(!selected)continue;
      const n=selected.f.n;n._help={from:a.id,resource:res,place:selected.place,until:now+150,startDelivered:workOf(n).delivered};
      claimed.set(key,n);signal(n,'+',now);signal(a,'?',now);trace(n.mind,'help','pedido de '+a.name+': '+resourceName(res),now);issued=true;
    }
    if(low.length)a._requestAgain=now+(issued?30:6);
  }
  // Convites bilaterais entre conhecidos disponíveis. O destino comum é
  // escolhido no terreno já observado, não na posição futura do amigo.
  for(const f of active){
    const a=f.n;if(a._invite||a._socialPartner||!freeToVisit(f,now)||!present(a,physics)||now<(a._inviteAgain??-Infinity))continue;
    const options=active.filter(g=>{const b=g.n;return !b._invite&&!b._socialPartner&&freeToVisit(g,now)&&contact(a,b,physics,100)&&(relation(a,b)?.affinity||0)>=18&&(relation(b,a)?.affinity||0)>=18&&now-Math.max(relation(a,b).last,relation(b,a).last)>=SOCIAL.cooldown&&now>=(b._inviteAgain??-Infinity);});
    options.sort((p,q)=>(relation(a,q.n).affinity+socialPreference(a,q.n)-relation(a,p.n).affinity-socialPreference(a,p.n))||dist(a,p.n)-dist(a,q.n)||String(p.n.id).localeCompare(String(q.n.id)));
    const b=options[0]?.n;if(!b)continue;
    // Duas vagas ao redor do mesmo ponto, resolvidas pelo sistema de reservas.
    const point={x:a.x,y:a.y};const base={point,at:now,until:now+70};
    a._invite={...base,partner:b.id};b._invite={...base,partner:a.id};
    a._inviteAgain=b._inviteAgain=now+90;signal(a,'…',now);signal(b,'…',now);
    trace(a.mind,'invite','encontro com '+b.name,now);trace(b.mind,'invite','encontro com '+a.name,now);
  }
}
