import {NPC_RESPONSES,validNpcResponse} from '../data/npcResponses.js';
import {conversationalVoice,profileMood,npcPlayerAffinity} from './npcPersonality.js';
import {identityOf,narrativeOf,rememberDialogue} from './npcIdentity.js';
import {streamSeed} from '../world/seed.js';
const clamp=x=>Math.max(-100,Math.min(100,x));
const replyByVoice={
 warm:{warm:'Fico feliz em ouvir isso.',respect:'Obrigado por sua consideração.',apology:'Vamos deixar isso para trás, então.',rude:'Isso foi desnecessário.'},
 reserved:{warm:'É bom saber disso.',respect:'Agradeço.',apology:'Vamos com calma, então.',rude:'Prefiro encerrar a conversa.'},
 practical:{warm:'Bom. Espero que a jornada corra bem.',respect:'Entendido. Obrigado.',apology:'Certo. Vamos seguir em frente.',rude:'Então não vamos perder tempo.'},
 playful:{warm:'Uma boa conversa faz diferença.',respect:'Pode deixar, estamos conversados.',apology:'Tudo bem. Vamos começar de novo.',rude:'Hoje não estamos com bom humor, pelo visto.'},
};
const weather=new Set(['rain','post_rain','drought','cold','wind','high_tide','dawn','night']);
const work=new Set(['work','busy','resting','day_off']);
export function npcResponseContext({known,danger,urgentContexts=[],selectedContext}){
 if(danger)return 'danger';
 if(urgentContexts.length)return urgentContexts[0]==='rain'?'weather':'urgent';
 if(!known)return 'first';
 if(selectedContext==='choice_repair')return 'apology';
 if(selectedContext==='catalog_discovery')return 'discovery';
 if(selectedContext==='catalog_story'||selectedContext==='personal_story')return 'personal';
 if(weather.has(selectedContext))return 'weather';
 if(work.has(selectedContext))return 'work';
 if(selectedContext==='advice')return 'advice';
 return 'social';
}
export function npcResponseScene(n,kind,prompt,now){
 const voice=conversationalVoice(n,identityOf(n).voice),mood=profileMood(n,now),table=NPC_RESPONSES[kind]||NPC_RESPONSES.social;
 const options=table.map(o=>{
  // Mantém respostas específicas de ameaça, história, ofício e pista;
  // as pequenas conversas variam explicitamente pelo jeito de falar.
  const reply=kind==='social'||kind==='apology'?replyByVoice[voice]?.[o.kind]||o.reply:o.reply;
  return {...o,reply:mood==='strained'&&o.kind==='rude'?'Preciso cuidar das minhas coisas agora.':reply};
 });
 return {id:'npc-response-'+kind,prompt,choices:options,kind};
}
function trait(n,k){const t=n.profile?.personalidade?.[k];return Number.isFinite(t)?Math.max(0,Math.min(100,t)):50;}
export function resolveNpcResponse(n,scene,choice,now){
 if(!scene?.choices.includes(choice)||!Number.isFinite(now)||now<0)return null;
 const mem=narrativeOf(n),prior=mem.playerResponse;
 const day=Math.floor(now/1440);
 // Uma alteração significativa por morador e dia. A resposta continua
 // funcionando nas conversas seguintes; não é possível cultivar pontos.
 if(choice.kind!=='neutral'&&(!prior||day>Math.floor(prior.at/1440))){
  const empathy=trait(n,'empatia'),caution=trait(n,'desconfianca'),patience=trait(n,'paciencia');
  const delta=choice.kind==='rude'?-Math.round(12+(100-patience)/20):
    choice.kind==='apology'?Math.round(6+patience/25):choice.kind==='warm'?Math.round(5+(empathy-caution)/35):Math.round(4+caution/50);
  const next={affinity:clamp(npcPlayerAffinity(n)+delta),at:now,choice:scene.kind+':'+choice.id};
  if(!validNpcResponse(next,now))return null;
  mem.playerResponse=next;
 }
 return {reply:choice.reply,affinity:npcPlayerAffinity(n)};
}
export function playerResponseMemory(n,now,fresh){
 const r=n.narrative?.playerResponse;
 if(!r||r.recalled||!fresh||Math.floor(now/1440)<=Math.floor(r.at/1440)||now-r.at>7*1440)return null;
 const key='response_memory:'+Math.floor(r.at/1440)+':'+r.choice.replace(':','_');
 if(n.narrative.recent.includes(key))return null;
 const rude=r.choice==='social:dismiss';
 if(!rude&&streamSeed(String(n.seed),'reply-memory:'+Math.floor(now/1440))%4!==0)return null;
 rememberDialogue(n,key);r.recalled=true;
 return {kind:rude?'choice_repair':'social',text:rude?'Da última vez nossa conversa não terminou bem. Prefiro que a gente converse com respeito.':
  'Lembro da nossa conversa anterior. Foi bom poder falar com calma.'};
}
