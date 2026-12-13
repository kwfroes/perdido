import {identityOf,npcMind,recordIdentityEvent} from './npcIdentity.js';
// Estado de longo prazo da vila. As identidades originais continuam por
// semente; migração de adultos e mudança de ofício são deltas opcionais.
import {FIRST,ROLES} from '../data/npcRoutines.js';
import {mulberry32} from '../world/noise.js';
import {streamSeed} from '../world/seed.js';
import {clamp,trace} from './agentMind.js';
import {cargoCount} from './npcWork.js';
const dayOf=now=>Math.floor(Math.max(0,now)/1440)+1;
const int=(x,min,max,def=min)=>Number.isFinite(x)?Math.max(min,Math.min(max,Math.floor(x))):def;
const PROTECTED=new Set(['lider','guardiao','curandeiro']);
const JOBS=['agricultor','pescador','cacador','artesao','morador'];
export const activeResidents=(g,v)=>(g.npcs||[]).filter(n=>n.village===v&&!n.departed);
export function pantryOf(v){return v.pantry ||= {food:Math.max(4,v.residents*2),water:Math.max(4,v.residents*3)};}
export function societyOf(v,now=0){
  return v.society ||= {prosperity:50,reputation:0,scarcity:0,surplus:0,lastDay:dayOf(now),lastReviewDay:dayOf(now),donationDay:dayOf(now),donationRep:0,nextSerial:1,history:[],pending:null,lastEvent:''};
}
const validRole=r=>JOBS.includes(r)||r==='curandeiro';
const capacity=v=>Math.min(10,Math.max(1,v.houses?.length||v.places?.houses?.length||1)*2);
function vacantHome(g,v){
  const ns=activeResidents(g,v),homes=v.places?.houses||v.houses||[];
  return homes.map((_,i)=>({i,count:ns.filter(n=>n.home===i).length})).filter(x=>x.count<2).sort((a,b)=>a.count-b.count||a.i-b.i)[0]?.i;
}
function makeMigrant(g,v,serial,role,home,name=null,sex=null){
  const seed=streamSeed(g.world.key||g.world.code||'village','migrant-'+v.isle+'-'+serial),rng=mulberry32(seed);
  sex=sex==='f'||sex==='m'?sex:rng()<.5?'f':'m';
  const list=FIRST[v.povo][sex],used=new Set((g.npcs||[]).filter(n=>n.village===v).map(n=>n.name));
  const offset=Math.floor(rng()*list.length),rot=[...list.slice(offset),...list.slice(0,offset)];
  name=name||rot.find(k=>!used.has(k))||rot[0]+' '+serial;
  const p=v.places.houses[home].door;
  const n={id:v.isle+':m'+serial,migrantSerial:serial,village:v,role,sex,name,home,seed,weekShift:serial%7,slot:10+serial,sheet:v.povo+'_'+sex,x:p.x,y:p.y,hidden:true,seen:false,state:'IDLE',face:[0,1],animT:0};
  identityOf(n);n.mind=npcMind(n);return n;
}
export function societySnapshot(g,v){
  const s=societyOf(v,g.clock.minutes);
  return {...s,history:s.history.map(h=>({...h})),pending:s.pending?{...s.pending}:null,
    roster:(g.npcs||[]).filter(n=>n.village===v).map(n=>({id:n.id,role:n.role,home:n.home,departed:!!n.departed,...(n.migrantSerial?{serial:n.migrantSerial,sex:n.sex,name:n.name}:{})}))};
}
export function restoreSociety(g,v,raw,now){
  const day=dayOf(now),s=societyOf(v,now);
  if(!raw||typeof raw!=='object')return s;
  Object.assign(s,{prosperity:int(raw.prosperity,0,100,50),reputation:int(raw.reputation,0,100),scarcity:int(raw.scarcity,0,365),surplus:int(raw.surplus,0,365),lastDay:int(raw.lastDay,1,day,day),lastReviewDay:int(raw.lastReviewDay,1,day,day),donationDay:int(raw.donationDay,1,day,day),donationRep:int(raw.donationRep,0,8),nextSerial:int(raw.nextSerial,1,100000),history:[],pending:null,lastEvent:typeof raw.lastEvent==='string'?raw.lastEvent.slice(0,120):''});
  for(const h of (Array.isArray(raw.history)?raw.history:[]).slice(-14))if(Number.isInteger(h?.day)&&h.day>=1&&h.day<=day&&Number.isFinite(h.food)&&Number.isFinite(h.water)&&Number.isFinite(h.prosperity))s.history.push({day:h.day,food:int(h.food,0,100),water:int(h.water,0,100),prosperity:int(h.prosperity,0,100)});
  const originals=new Map((g.npcs||[]).filter(n=>n.village===v).map(n=>[n.id,n]));
  const rows=Array.isArray(raw.roster)?raw.roster.slice(0,50):[],seen=new Set();
  // Originais não são substituídos, nem têm nome/sexo reescritos.
  for(const q of rows){
    if(!q||seen.has(q.id))continue;seen.add(q.id);
    const n=originals.get(q.id);if(!n)continue;
    if(!PROTECTED.has(n.role)&&validRole(q.role))n.role=q.role;
    if(!PROTECTED.has(n.role)){n.departed=q.departed===true;if(n.departed)n.hidden=true;}
    const home=int(q.home,0,(v.places?.houses?.length||1)-1,n.home);
    if(!PROTECTED.has(n.role))n.home=home;
  }
  for(const q of rows){
    if(!Number.isInteger(q?.serial)||q.serial<1||q.serial>=100000||q.id!==v.isle+':m'+q.serial||originals.has(q.id)||!validRole(q.role)||!v.places?.houses?.length)continue;
    if(!q.departed&&activeResidents(g,v).length>=capacity(v))continue;
    const home=int(q.home,0,v.places.houses.length-1),name=typeof q.name==='string'&&/^[\p{L}\p{N} '-]{1,45}$/u.test(q.name)?q.name:null;
    const n=makeMigrant(g,v,q.serial,q.role,home,name,q.sex);n.departed=q.departed===true;
    g.npcs.push(n);originals.set(n.id,n);s.nextSerial=Math.max(s.nextSerial,q.serial+1);
  }
  v.residents=activeResidents(g,v).length||v.residents;
  const p=raw.pending;if(p?.kind==='arrival')s.pending={kind:'arrival'};else if(p&&['departure','role'].includes(p.kind)){
    const n=originals.get(p.id);if(n&&!n.departed&&!PROTECTED.has(n.role)&&(p.kind==='departure'||validRole(p.role)))s.pending={kind:p.kind,id:n.id,...(p.kind==='role'?{role:p.role}:{})};
  }
  return s;
}
function review(g,v,s){
  const ns=activeResidents(g,v),p=pantryOf(v),n=ns.length;
  const eligible=ns.filter(x=>!PROTECTED.has(x.role)&&!cargoCount(x)).sort((a,b)=>String(a.id).localeCompare(String(b.id)));
  if(s.scarcity>=3&&s.prosperity<=30&&n>Math.min(3,capacity(v))&&eligible.length){s.pending={kind:'departure',id:eligible[eligible.length-1].id};return;}
  if(s.surplus>=3&&s.prosperity>=70&&n<capacity(v)&&s.nextSerial<100000&&(g.npcs||[]).filter(x=>x.village===v).length<45){s.pending={kind:'arrival'};return;}
  if(s.scarcity>=3){
    const wanted=p.water<p.food?'morador':'agricultor';
    const current=ns.filter(x=>x.role===wanted).length;
    const changer=eligible.find(x=>x.role!==wanted&&['artesao','morador','agricultor','pescador','cacador'].includes(x.role)&&ns.filter(y=>y.role===x.role).length>1)||
      eligible.find(x=>x.role!==wanted&&x.role==='artesao'&&current===0);
    if(changer&&current<Math.max(1,Math.ceil(n*.35)))s.pending={kind:'role',id:changer.id,role:wanted};
  }
}
export function advanceSociety(g,v,now){
  const s=societyOf(v,now),day=dayOf(now),p=pantryOf(v),ns=activeResidents(g,v),n=Math.max(1,ns.length||v.residents);
  if(day<=s.lastDay)return false;
  // Saltos de depuração não fabricam vários dias de produção com o mesmo estoque.
  const consecutive=day===s.lastDay+1;
  const critical=ns.filter(a=>Math.max(a.mind?.needs.hunger||0,a.mind?.needs.thirst||0)>=85).length;
  const scarce=Math.min(p.food,p.water)<n*.65||critical>n*.35;
  const surplus=Math.min(p.food,p.water)>=n*1.7&&critical<=n*.15;
  s.scarcity=scarce?(consecutive?s.scarcity+1:1):0;s.surplus=surplus?(consecutive?s.surplus+1:1):0;
  const target=scarce?12:surplus?90:Math.round(35+Math.min(1,Math.min(p.food,p.water)/n/1.7)*35);
  s.prosperity=Math.round(clamp(s.prosperity*.65+target*.35));s.lastDay=day;
  s.history.push({day,food:Math.floor(p.food),water:Math.floor(p.water),prosperity:s.prosperity});if(s.history.length>14)s.history.shift();
  if(day-s.lastReviewDay>=7){s.lastReviewDay=day;if(!s.pending)review(g,v,s);}
  return true;
}
export function applySocietyChange(g,v,now,{absent=false}={}){
  const s=societyOf(v,now),p=s.pending;if(!p)return false;
  // Mudanças nunca desaparecem/introduzem uma pessoa diante do jogador.
  if(!absent&&(g._npcActive?.has(v.isle)||(!g.cave&&g.player&&Math.hypot(g.player.x-v.x,g.player.y-v.y)<45*32)))return false;
  const ns=activeResidents(g,v),n=ns.find(x=>x.id===p.id);
  if(p.kind==='arrival'){
    const home=vacantHome(g,v);if(ns.length>=capacity(v)||home===undefined||s.prosperity<65){s.pending=null;return false;}
    const role=pantryOf(v).water<pantryOf(v).food?'morador':'agricultor',a=makeMigrant(g,v,s.nextSerial++,role,home);
    recordIdentityEvent(a,'arrived',now);g.npcs.push(a);g.assignNpcProfile?.(a);s.lastEvent=a.name+' chegou à comunidade.';
  }else if(p.kind==='departure'){
    if(!n||PROTECTED.has(n.role)||ns.length<=Math.min(3,capacity(v))||s.prosperity>40){s.pending=null;return false;}
    // A carga permanece na comunidade; se não há espaço, espera.
    if(cargoCount(n))return false;
    n.departed=true;n.hidden=true;n._help=null;n._invite=null;g.agentPhysics?.remove(n);g.agentPhysics?.unreserve(n);
    s.lastEvent=n.name+' deixou a comunidade.';
  }else if(p.kind==='role'){
    if(!n||PROTECTED.has(n.role)||!validRole(p.role)||!s.scarcity){s.pending=null;return false;}
    if(cargoCount(n))return false;identityOf(n);n.role=p.role;recordIdentityEvent(n,'role_changed',now,p.role);n._taskDay=null;n._tasks=null;n._taskKey=null;n._goal=null;n._nav=null;n._help=null;n._invite=null;n.seen=false;s.lastEvent=n.name+' passou a trabalhar como '+ROLES[n.role].label+'.';
  }else {s.pending=null;return false;}
  v.residents=activeResidents(g,v).length;s.pending=null;return true;
}
// Um encontro real consome no máximo uma porção por pessoa em cada refeição.
export function shareFamilyMeal(pair,now,reserved=0){
  const {a,b}=pair;
  if(pair.elapsed<1||a===b||a.departed||b.departed||a.village!==b.village||a.home!==b.home||a.task?.type!=='family'||b.task?.type!=='family')return 0;
  const meal=dayOf(now)+':'+(now%1440<960?'lunch':'dinner'),p=pantryOf(a.village);let eaten=0;
  for(const n of [a,b])if(n._familyMeal!==meal&&n.mind.needs.hunger>25&&p.food>=reserved+1){
    p.food--;n._familyMeal=meal;n.mind.needs.hunger=Math.max(0,n.mind.needs.hunger-45);trace(n.mind,'family_meal','refeição em casa',now);eaten++;
  }
  return eaten;
}
export function householdOf(g,n){return activeResidents(g,n.village).filter(q=>q!==n&&q.home===n.home);}
export function reputationLabel(v,now){const r=societyOf(v,now).reputation;return r>=60?'Amigo da vila':r>=25?'Respeitado':r>=8?'Conhecido':'Visitante';}
