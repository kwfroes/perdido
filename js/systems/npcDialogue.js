// Motor de seleção por contexto. Condições desconhecidas nunca são verdadeiras.
import {playerResponseMemory} from './npcResponses.js';
import {selectCatalogStory} from './npcStories.js';
import {conversationalVoice,profileMood,profileVerbosity} from './npcPersonality.js';
import {NPC_DIALOGUES} from '../data/npcDialogueCatalog.js';
import {streamSeed} from '../world/seed.js';
import {identityOf,narrativeOf,rememberDialogue,relationshipStage,identityLine} from './npcIdentity.js';
import {ZONE,TILE} from '../world/constants.js';
import {phaseOf} from '../data/calendar.js';
import {climateAt} from './thermal.js';
import {dayKind} from './npcSchedule.js';
import {cargoCount,workOf,canProduce} from './npcWork.js';

const index=new Map(), stories=new Map(), facts=new Map();
for(const row of NPC_DIALOGUES){
 const key=row.context+':'+row.role;
 if(!index.has(key))index.set(key,[]);index.get(key).push(row);
 if(row.context==='personal_story'&&row.when?.biography_fact){
  const map=row.when.story_stage?stories:facts,k=row.when.biography_fact;
  if(!map.has(k))map.set(k,[]);map.get(k).push(row);
 }
}
const pick=(a,n,k)=>a.length?a[streamSeed(String(n.seed),k+':'+n.id)%a.length]:null;
const match=(v,expected)=>Array.isArray(expected)?expected.some(x=>match(v,x)):Array.isArray(v)?v.includes(expected):v!==undefined&&v===expected;
export function matchesConditions(row,env){
 return [row.when||{},row.review||{}].every(when=>Object.entries(when).every(([k,v])=>Object.hasOwn(env,k)&&match(env[k],v)));
}
const forVoice=(r,i)=>r.voice==='any'||r.voice===i.voice;
const eligibleRole=(r,role)=>r.role==='any'||r.role===role;
const supportedFact=(row)=>Object.keys(row.when||{}).every(k=>['biography_fact','biome','story_stage'].includes(k));
export function biographyProfile(n){
 const i=identityOf(n);
 const candidates=[...stories].filter(([_,a])=>a.length===5&&a.every(r=>r.lot<=6&&forVoice(r,i)&&eligibleRole(r,i.originRole)&&supportedFact(r)));
 const story=pick(candidates,n,'npc-story-v1')?.[0]||null;
 const extras=[...facts].filter(([k,a])=>!i.facts.includes(k)&&a.some(r=>r.lot<=6&&forVoice(r,i)&&eligibleRole(r,i.originRole)&&supportedFact(r))).map(([k])=>k);
 const a=pick(extras,n,'npc-extra-fact-1'),b=pick(extras.filter(x=>x!==a),n,'npc-extra-fact-2');
 return {story,facts:[...i.facts,...[a,b,story].filter(Boolean)]};
}
// Profile isn't changed by migration/current role; cached only in memory.
export function biographyOf(n){return n._dialogueBiography ||= biographyProfile(n);}
export function contextFor(g,n,{known=false,previousContact=null,danger=null,other=null}={}){
 const now=g.clock.minutes,day=Math.floor(now/1440)+1, hour=now%1440/60;
 const env={known,reputation:known?relationshipStage(n,known):'visitor',biography_fact:biographyOf(n).facts, time:phaseOf(hour)};
 if(hour>=12&&hour<17)env.time=[env.time,'afternoon'];
 const state=[], action=[], task=n.task, needs=n.mind?.needs||{};
 if(n.state==='WORKING'){state.push('working','busy');if(task?.type==='repair')action.push('repairing');}
 if(n.state==='SOCIALIZING')state.push('socializing','resting');
 if(n.state==='IDLE'&&['social','home','family'].includes(task?.type))state.push('resting');
 if(task?.patrol&&n.seen&&!n.hidden&&n._goal)action.push('patrolling');
 if(cargoCount(n))state.push('carrying_resources');
 if(needs.hunger>75)state.push('hungry');if(needs.thirst>75)state.push('thirsty');if(needs.fatigue>75)state.push('tired');
 if(n._help&&n._help.until>now)state.push('helping_neighbor');
 if(danger||Math.max(needs.hunger||0,needs.thirst||0,needs.fatigue||0)>=85)state.push('urgent_task');
 env.npc_state=state;env.current_action=action;
 if(n.role==='curandeiro'&&!n.hidden&&!danger){
  env.healer_available=!state.includes('urgent_task');
  if(env.healer_available&&n.state==='WORKING'&&task?.place==='healer_station'&&canProduce(n,'healer_station',now))env.npc_action='preparing_poultice';
  if(env.healer_available&&n.state==='WORKING'&&task?.place==='herb_grove'&&workOf(n).cargo.erva>0)env.npc_action='collecting_herbs';
  if(env.healer_available&&n.state==='CARRYING'&&workOf(n).cargo.erva>0)env.npc_action='returning_from_collection';
 }
 if(n._invite&&n._invite.until>now){env.meeting_status='pending';env.memory_event=['meeting_arranged'];}
 if((n.narrative?.storyStage||0)===5)env.story_disclosed=biographyOf(n).story;
 if(known&&Number.isFinite(previousContact)&&now-previousContact>=1440*5)(env.memory_event ||= []).push('long_absence');
 if(n._knownStock&&now-n._knownStock.at>=0&&now-n._knownStock.at<60){
  env.stock=[];const low=Math.max(3,Math.ceil(n.village.residents*.6));
  for(const k of ['food','water'])if(n._knownStock[k]<low&&n.village.pantry?.[k]<low)env.stock.push(k+'_low');
 }
 const W=g.world,tx=Math.floor(n.x/TILE),ty=Math.floor((n.y-1)/TILE);
 if(W&&tx>=0&&ty>=0&&tx<W.W&&ty<W.H){
  const pos=ty*W.W+tx,zone=W.zone?.[pos]||0;
  env.biome=zone===ZONE.CAATINGA?'caatinga':zone===ZONE.MANGUE?'mangue':zone===ZONE.FRIO||W.cold?.[pos]?'frio':'mata';
  const w=g.weather?.now;
  if(w){
   const c=climateAt(W,n.x,n.y,g.clock.info,w),weather=[];
   if(g.weather.raining&&!c.snow)weather.push('rain');
   if(!g.weather.raining&&g._npcRainEnded!=null&&now-g._npcRainEnded>=0&&now-g._npcRainEnded<90)weather.push('post_rain');
   if(w.windStrength>=.58)weather.push('windy');if(c.air<15)weather.push('cold');if(c.air>=30)weather.push('hot');
   if(w.state==='clear'&&hour>=6&&hour<18)weather.push('sunny');
   if(g.clock.info.season===2&&!g.weather.raining&&env.biome==='caatinga'&&g.weather.wet<.1)weather.push('drought');
   env.weather=weather;
   if(env.biome==='mangue'&&g.tide?.active){env.tide=['low','changing','high'][g.tide.info.stage];if(g.tide.mud(pos)<.85)env.ground='muddy';}
  }
 }
 if(danger){
  env.threat_active=true;env.threat=({bee_alarm:'abelhas',rattle:'cascavel'})[danger.kind]||danger.kind||'generic';
  if(danger.sense==='report')env.threat_source='reported';
  else if(danger.sense==='vision'||danger.sense==='contact')env.threat_source='witnessed';
 }
 const events=n.narrative?.events||[];
 env.social_event=events.filter(e=>now-e.at>=0&&now-e.at<=180&&(!other||e.other===other.id)).map(e=>e.kind);
 if(other){
  env.role_other=other.role;env.npc_encounter_confirmed=true;env.social_event.push('npc_encounter');
  if((n.social?.relations?.[other.id]?.affinity||0)>=25&&(other.social?.relations?.[n.id]?.affinity||0)>=25)env.social_bond='friendly';
  env.social_situation=['future_wish','quiet_companionship'];
  if([n,other].every(q=>q._socialReady&&q.task?.type==='social'))env.social_situation.push('shared_break');
  if(env.weather?.some(x=>['rain','windy'].includes(x)))env.social_situation.push('weather_talk');
 }
 return env;
}
function rowsFor(n,contexts,env,{personal=false,other=null}={}){
 const base=identityOf(n),i=personal?base:{...base,voice:conversationalVoice(n,base.voice)},role=personal?base.originRole:n.role;
 return contexts.flatMap(c=>[...(index.get(c+':'+role)||[]),...(index.get(c+':any')||[])])
  .filter(r=>forVoice(r,i)&&matchesConditions(r,env)&&(!other||r.reply));
}
function chooseRow(n,rows,now,other=null){
 const recent=narrativeOf(n).recent,otherRecent=other?narrativeOf(other).recent:[];
 const options=rows.filter(r=>!recent.includes(r.id)&&!otherRecent.includes(r.id));
 if(!options.length)return null;
 // Prefer exact context/voice but allow variety among equally specific rows.
 const score=r=>(r.role==='any'?0:2)+(r.voice==='any'?0:1)+Math.min(3,Object.keys(r.when||{}).length);
 const max=Math.max(...options.map(score));
 let best=options.filter(r=>score(r)>=max-1);
 // Verbosidade ordena alternativas igualmente adequadas, sem cortar texto
 // nem alterar condições, e deixa opções para antirrepetição.
 const verbose=profileVerbosity(n);
 if(verbose!==null&&best.length>=4&&(verbose<35||verbose>65)){
  best=[...best].sort((a,b)=>(verbose<35?1:-1)*(a.text.length-b.text.length)||a.id.localeCompare(b.id)).slice(0,Math.ceil(best.length*.7));
 }
 return pick(best,n,'npc-line:'+Math.floor(now/60)+':'+recent.join('|'));
}
const render=(r,n,other)=>r.replace(/\{([^{}]+)\}/g,(_,k)=>({npc:n.name,village:n.village?.name,friend:other?.name})[k]||'');
const resolvable=(r,n,other)=>[r.text,r.reply||''].every(s=>[...s.matchAll(/\{([^{}]+)\}/g)].every(m=>({npc:n.name,village:n.village?.name,friend:other?.name})[m[1]]));
function utter(n,r){n._playerDialogueContext=r.context;rememberDialogue(n,r.id);return render(r.text,n);}
export function selectPlayerDialogue(g,n,{known,encounter,previousContact,danger,urgentContexts=[]}){
 const now=g.clock.minutes,env=contextFor(g,n,{known,previousContact,danger}),mem=narrativeOf(n),day=Math.floor(now/1440)+1;
 n._playerDialogueContext=null;
 const choose=(contexts,opts={})=>chooseRow(n,rowsFor(n,contexts,env,opts).filter(r=>resolvable(r,n)),now);
 if(danger){const r=choose(['danger','danger_witnessed','danger_reported']);return r?utter(n,r):null;}
 if(urgentContexts.length){const r=choose(urgentContexts);return r?utter(n,r):null;}
 if(!known){const r=choose(['first_meet','first_visit']);return r?'Sou '+n.name+'. '+utter(n,r):identityLine(n,{known,encounter,now});}
 const remembered=playerResponseMemory(n,now,encounter.fresh);
 if(remembered){n._playerDialogueContext=remembered.kind;return remembered.text;}
 const relation=relationshipStage(n,known),accepted=['accepted','trusted_friend'].includes(relation),bio=biographyOf(n);
 // One chapter at most per game day, fresh contact, deeper chapters require trust.
 const stage=(mem.storyStage||0)+1;
 if(accepted&&encounter.fresh&&stage<=5&&mem.storyDay!==day&&(stage<=3||relation==='trusted_friend')&&bio.story){
  const r=(stories.get(bio.story)||[]).find(r=>r.when.story_stage===stage&&forVoice(r,identityOf(n))&&resolvable(r,n));
  if(r&&matchesConditions(r,{...env,story_stage:stage})){
   mem.storyStage=stage;mem.storyDay=day;return utter(n,r);
  }
 }
 // O arco antigo tem prioridade e seu último capítulo não é repetido.
 // Histórias catalogadas são acrescentadas após a sua conclusão.
 if(!bio.story||(mem.storyStage||0)===5){
  const disclosure=selectCatalogStory(n,now,{fresh:encounter.fresh,accepted,trusted:relation==='trusted_friend',game:g});
  if(disclosure){n._playerDialogueContext=disclosure.text.includes('A pista fica no seu diário')?'catalog_discovery':'catalog_story';rememberDialogue(n,disclosure.id);return disclosure.text;}
 }
 const mood=profileMood(n,now),contextual=['return_visit','advice'];
 if(!mood||mood==='cheerful'||mood==='calm'||mood==='grateful')contextual.push('humor');
 if(encounter.count===2)contextual.push('second_meeting');
 if(relation==='accepted')contextual.push('accepted_greeting');
 if(relation==='trusted_friend')contextual.push('trusted_greeting');
 if(env.memory_event?.includes('long_absence'))contextual.push('long_absence');
 if(env.npc_state.includes('working'))contextual.push('work','busy');
 if(env.npc_state.includes('resting'))contextual.push('resting');
 if(env.npc_state.includes('resting')&&dayKind(n,day)==='D')contextual.push('day_off');
 for(const c of ['dawn','night'])if(match(env.time,c))contextual.push(c);
 for(const c of ['rain','post_rain','drought','cold','windy'])if(env.weather?.includes(c))contextual.push(c==='windy'?'wind':c);
 if(env.tide==='high')contextual.push('high_tide');
 const all=rowsFor(n,contextual,env).filter(r=>resolvable(r,n));
 if(encounter.fresh)all.push(...rowsFor(n,['personal_story'],env,{personal:true}).filter(r=>!r.when?.story_stage&&r.when?.biography_fact&&(accepted||r.lot===7&&r.when.reputation==='visitor')&&resolvable(r,n)));
 const r=chooseRow(n,all,now);return r?utter(n,r):identityLine(n,{known,encounter,now});
}
export function selectSocialDialogue(g,pair){
 const now=g.clock.minutes,all=[];
 for(const [a,b] of [[pair.a,pair.b],[pair.b,pair.a]]){
  const env=contextFor(g,a,{other:b});
  for(const row of rowsFor(a,['social_exchange'],env,{other:b})){
   if(resolvable(row,a,b)&&!narrativeOf(a).recent.includes(row.id)&&!narrativeOf(b).recent.includes(row.id))all.push({row,a,b});
  }
 }
 const choice=pick(all,pair.a,'social:'+pair.b.id+':'+Math.floor(now/10));
 if(!choice)return null;
 const {row,a,b}=choice;rememberDialogue(a,row.id);rememberDialogue(b,row.id);
 return {id:row.id,a,b,text:render(row.text,a,b),reply:render(row.reply,b,a)};
}
