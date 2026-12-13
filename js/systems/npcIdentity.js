// Identidade narrativa v1: a origem não é a profissão atual. Geração
// independente do RNG de mundo/nomes, sem mensagens ou chamadas externas.
import {restoreCatalogStory} from './npcStories.js';
import {validNpcResponse} from '../data/npcResponses.js';
import {conversationalVoice,npcPlayerAffinity} from './npcPersonality.js';
import {profileTraits} from './npcProfiles.js';
import {streamSeed} from '../world/seed.js';
import {mulberry32} from '../world/noise.js';
import {makeMind} from './agentMind.js';
import {ROLES} from '../data/npcRoutines.js';
export const IDENTITY_VERSION=1;
export const VOICES=['reserved','warm','practical','playful'];
export const IDENTITY_LIMITS=Object.freeze({events:8,recent:6,days:12});
const PROFILES={
  reserved:{label:'Reservada',traits:{sociability:.35,patience:.83,caution:.76,curiosity:.55,diligence:.68}},
  warm:{label:'Acolhedora',traits:{sociability:.82,patience:.75,caution:.56,curiosity:.65,diligence:.64}},
  practical:{label:'Pragmática',traits:{sociability:.52,patience:.65,caution:.68,curiosity:.58,diligence:.85}},
  playful:{label:'Bem-humorada',traits:{sociability:.74,patience:.58,caution:.52,curiosity:.81,diligence:.58}}
};
const VALUES=['cooperation','independence','learning','craft','calm','reliability'];
const INTERESTS=['quiet_mornings','weather','woodwork','plants','animals','water','stories','small_details','company','repairing'];
// Facto de biografia é parte da pessoa criada, não um evento da simulação.
// Estes IDs correspondem ao lote 02; só podem ser citados por quem os possui.
const ROLE_FACTS={
  lider:['learned_to_listen','reserved','Aprendi a escutar com mais paciência. Nem sempre a primeira resposta é a melhor.'],
  agricultor:['likes_wet_earth_smell','warm','Gosto do cheiro da terra depois da chuva. Tem uma calma especial.'],
  pescador:['likes_quiet_mornings','warm','Gosto das manhãs quietas, antes que o movimento comece.'],
  cacador:['observes_before_speaking','reserved','Prefiro observar primeiro e falar depois.'],
  artesao:['keeps_failed_pieces','reserved','Gosto de guardar as peças que não deram certo. Elas ensinam bastante.'],
  guardiao:['likes_noticing_details','warm','Sempre gostei de reparar nos pequenos detalhes.'],
  morador:['likes_background_conversation','warm','Gosto de ouvir conversas ao longe enquanto cuido das minhas coisas.']
};
const GENERAL_FACTS=[
 ['enjoys_quiet','Gosto de um momento de silêncio de vez em quando.'],
 ['enjoys_company','Gosto de ouvir as pessoas contando o que descobriram.'],
 ['values_patience','Aprender devagar ainda é aprender.'],
 ['likes_making_things','Gosto de descobrir como juntar coisas e fazer algo que dure.'],
 ['enjoys_weather','Gosto de notar como o céu muda ao longo do dia.'],
 ['likes_animals','Gosto de observar os animais sem perturbar o caminho deles.'],
 ['likes_water','Gosto de ficar perto da água quando posso.'],
 ['enjoys_learning','Sempre aparece alguma coisa que eu ainda não sei.'],
 ['prefers_simple_tasks','Gosto de começar pelas coisas simples.'],
 ['values_listening','Nem sempre tenho algo a dizer, mas gosto de escutar.'],
 ['enjoys_small_details','Gosto de reparar nas coisas que costumam passar despercebidas.'],
 ['likes_good_humor','Uma boa conversa não precisa ser séria o tempo todo.']
];
const FACT_TEXT=new Map([...GENERAL_FACTS,...Object.values(ROLE_FACTS).map(([id,,txt])=>[id,txt])]);
export const FACT_IDS=[...FACT_TEXT.keys()];
const ownRole=r=>typeof r==='string'&&Object.hasOwn(ROLES,r);
const roleOf=r=>ownRole(r)?r:'morador';
export function createIdentity(n,originRole=n.role){
  const origin=roleOf(originRole);
  const rng=mulberry32(streamSeed(String(n.seed??0),'npc-identity-v1:'+String(n.id??'')));
  const pick=a=>a[Math.floor(rng()*a.length)];
  const voice=pick(VOICES),value=pick(VALUES),interest=pick(INTERESTS);
  const baseline=makeMind(n.seed).traits,traits={};
  // Tendências moderadas preservam a variedade individual e a prioridade
  // de segurança, fome, sede e tarefas. Não criam caricaturas de profissão.
  for(const [k,v] of Object.entries(baseline))traits[k]=Math.round((.72*v+.28*PROFILES[voice].traits[k])*1000)/1000;
  const general=pick(GENERAL_FACTS)[0],other=ROLE_FACTS[origin];
  const facts=[general];
  if(other&&(voice===other[1]||rng()<.32))facts.push(other[0]);
  else {const q=pick(GENERAL_FACTS.filter(x=>x[0]!==general));facts.push(q[0]);}
  return Object.freeze({version:IDENTITY_VERSION,originRole:origin,voice,value,interest,traits:Object.freeze(traits),facts:Object.freeze(facts)});
}
export function identityOf(n){return n.identity ||= createIdentity(n);}
export function npcMind(n){const m=makeMind(n.seed);m.traits=profileTraits(n,identityOf(n).traits);return m;}
export function applyIdentityTraits(n){if(n.mind)n.mind.traits=profileTraits(n,identityOf(n).traits);return n;}
export function identityVoiceLabel(n){return PROFILES[conversationalVoice(n,identityOf(n).voice)].label;}
export function narrativeOf(n){return n.narrative ||= {firstMetAt:null,daysMet:[],events:[],recent:[]};}
export const EVENT_TYPES=['player_met','player_returned','npc_encounter','help_given','help_received','donation_received','trade_completed','role_changed','arrived'];
const boundedId=v=>typeof v==='string'&&/^[a-z0-9_:-]{1,100}$/i.test(v);
const validTime=(v,now)=>Number.isFinite(v)&&v>=0&&v<=now;
export function recordIdentityEvent(n,kind,now,other=null){
  if(!EVENT_TYPES.includes(kind)||!Number.isFinite(now)||now<0||other!==null&&!boundedId(other))return false;
  const r=narrativeOf(n),last=r.events.at(-1);
  if(last?.kind===kind&&(last?.other??null)===other&&Math.abs(now-last.at)<1)return false;
  r.events.push({kind,at:now,...(other!==null?{other}:{})});if(r.events.length>IDENTITY_LIMITS.events)r.events.shift();return true;
}
export function recordPlayerEncounter(n,now,{known=false,fresh=false}={}){
  if(!fresh)return;
  const r=narrativeOf(n);
  // Um save antigo pode conhecer a pessoa sem ter data do primeiro contato:
  // não inventamos uma data retroativa.
  if(!known&&r.firstMetAt===null)r.firstMetAt=now;
  const day=Math.floor(now/1440)+1;r.daysMet ||= [];if(!r.daysMet.includes(day)){r.daysMet.push(day);if(r.daysMet.length>IDENTITY_LIMITS.days)r.daysMet.shift();}
  recordIdentityEvent(n,known?'player_returned':'player_met',now);
}
export function rememberDialogue(n,id){
  if(!boundedId(id))return;
  const r=narrativeOf(n);r.recent=r.recent.filter(x=>x!==id);r.recent.push(id);
  if(r.recent.length>IDENTITY_LIMITS.recent)r.recent.shift();
}
export function relationshipStage(n,known=false){
  const count=n.social?.player?.count||0;
  const days=n.narrative?.daysMet?.length||0;
  if(n.narrative?.playerResponse){
    const affinity=npcPlayerAffinity(n);
    if(affinity>=60&&count>=5&&days>=4)return 'trusted_friend';
    if(affinity>=25&&count>=2&&days>=2)return 'accepted';
    return count>0||known?'visitor':'stranger';
  }
  return count>=8&&days>=5?'trusted_friend':count>=3&&days>=2?'accepted':count>0||known?'visitor':'stranger';
}
export function snapshotIdentity(n){
  const i=identityOf(n),r=narrativeOf(n);
  return {version:IDENTITY_VERSION,originRole:i.originRole,firstMetAt:r.firstMetAt,daysMet:[...(r.daysMet||[])],events:r.events.map(e=>({...e})),recent:[...r.recent],...(r.playerResponse?{playerResponse:{...r.playerResponse}}:{}),...(r.storyStage?{storyStage:r.storyStage,storyDay:r.storyDay}:{}),...(r.catalogStory?{catalogStory:{...r.catalogStory,secrets:[...r.catalogStory.secrets]}}:{})};
}
export function restoreIdentity(n,raw,now,villagers=[]){
  // Moradores originais já têm a profissão de origem antes do roster.
  // Migrantes antigos sem metadados usam a profissão disponível pela primeira vez.
  const origin=n.migrantSerial&&ownRole(raw?.originRole)?raw.originRole:identityOf(n).originRole;
  n.identity=createIdentity(n,origin);
  const allowed=new Set(villagers.filter(q=>q!==n&&q.village===n.village).map(q=>q.id));
  const out={firstMetAt:validTime(raw?.firstMetAt,now)?raw.firstMetAt:null,daysMet:[],events:[],recent:[]};
  for(const day of (Array.isArray(raw?.daysMet)?raw.daysMet:[]).slice(-IDENTITY_LIMITS.days))if(Number.isInteger(day)&&day>=1&&day<=Math.floor(now/1440)+1&&!out.daysMet.includes(day))out.daysMet.push(day);
  for(const e of (Array.isArray(raw?.events)?raw.events:[]).slice(-IDENTITY_LIMITS.events)){
    if(!EVENT_TYPES.includes(e?.kind)||!validTime(e.at,now))continue;
    const paired=['npc_encounter','help_given','help_received'].includes(e.kind);
    if(paired&&!allowed.has(e.other)||e.kind==='role_changed'&&!ownRole(e.other))continue;
    if(!paired&&e.kind!=='role_changed'&&e.other!==undefined)continue;
    out.events.push({kind:e.kind,at:e.at,...(e.other!==undefined?{other:e.other}:{})});
  }
  for(const id of (Array.isArray(raw?.recent)?raw.recent:[]).slice(-IDENTITY_LIMITS.recent))if(boundedId(id)&&!out.recent.includes(id))out.recent.push(id);
  if(Number.isInteger(raw?.storyStage)&&raw.storyStage>=1&&raw.storyStage<=5&&Number.isInteger(raw.storyDay)&&raw.storyDay>=1&&raw.storyDay<=Math.floor(now/1440)+1){out.storyStage=raw.storyStage;out.storyDay=raw.storyDay;}
  if(validNpcResponse(raw?.playerResponse,now))out.playerResponse={...raw.playerResponse};
  const catalog=restoreCatalogStory(raw?.catalogStory,now);if(catalog)out.catalogStory=catalog;
  delete n._dialogueBiography;n.narrative=out;applyIdentityTraits(n);return n.identity;
}
// Degustação de voz na c1. A c2 substituirá esta seleção pelo catálogo
// de falas condicionais, sem mudar o formato de identidade ou memória.
const INTRO={
 reserved:['Olá. Sou {npc}.','Não nos conhecemos ainda. Meu nome é {npc}.','Boa chegada. Pode me chamar de {npc}.'],
 warm:['Que bom encontrar alguém novo! Sou {npc}.','Olá! Meu nome é {npc}. Fique à vontade por aqui.','Prazer em conhecer você. Sou {npc}.'],
 practical:['Olá. Sou {npc}. Em que posso ajudar?','Meu nome é {npc}. Se precisar conversar, estou por aqui.','Sou {npc}. Diga o que precisa.'],
 playful:['Uma cara nova por aqui! Pode me chamar de {npc}.','Olá! Eu sou {npc}. Pelo menos o nome é fácil de lembrar.','Prazer! Sou {npc}. Agora já não somos dois desconhecidos.']
};
const RETURN={
 reserved:['Olá de novo. Como vai?','Bom encontrar você por aqui.','Tem um momento para conversar?','Já nos vimos antes. Tudo bem?','Oi. Espero que a jornada esteja tranquila.','Como está indo a viagem?','Diga, estou ouvindo.'],
 warm:['Que bom ver você outra vez.','Como tem passado?','Bom saber que voltou por aqui.','Sempre é bom encontrar um rosto conhecido.','Espero que tenha encontrado bons caminhos.','Pode conversar comigo.','E então, como está a sua aventura?'],
 practical:['Olá. Encontrou o que precisava?','Vamos conversar.','Como vão as coisas por aí?','Diga, posso ouvir você agora.','Precisa de alguma informação?','O caminho foi tranquilo?','Tem alguma novidade?'],
 playful:['Olha quem apareceu!','Você de novo? Que bom!','E aí, ainda com sede de aventura?','Tem alguma história nova para contar?','A jornada não acaba tão cedo, não é?','Hoje teremos assunto, pelo visto.','Uma boa conversa nunca pesa na mochila.']
};
export function identityLine(n,{known=false,encounter={},now=0}={}){
  const i=identityOf(n),r=narrativeOf(n);
  const voice=conversationalVoice(n,i.voice);
  const pool=(known?RETURN:INTRO)[voice].map((text,k)=>({id:'identity_'+voice+'_'+(known?'return':'first')+'_'+k,text}));
  if(known&&encounter.fresh&&['accepted','trusted_friend'].includes(relationshipStage(n,known))){
    const biographies=i.facts.map(id=>({id:'identity_fact_'+id,text:FACT_TEXT.get(id)}));
    if(encounter.count%2===1)pool.unshift(...biographies);
    else pool.push(...biographies);
  }
  // Rotação reproduzível, sem repetições nas últimas seis falas se há alternativas.
  const start=streamSeed(n.seed,'identity-line:'+Math.floor(now/60)+':'+(encounter.count||0))%pool.length;
  const available=pool.filter(q=>!r.recent.includes(q.id));
  const options=available.length?available:pool;
  const choice=encounter.fresh&&known&&['accepted','trusted_friend'].includes(relationshipStage(n,known))&&encounter.count%2===1?
    options.find(q=>q.id.startsWith('identity_fact_'))||options[start%options.length]:options[start%options.length];
  rememberDialogue(n,choice.id);
  return choice.text.replaceAll('{npc}',n.name||'morador');
}
