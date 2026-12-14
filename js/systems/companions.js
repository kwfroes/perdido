// Vínculo ficcional; o mesmo Animal já existente continua com corpo, sede,
// fome, fadiga, memória e navegação. Não cria uma cópia nem teletransporta.
import {lineOfSight} from '../engine/perception.js';
import {trace} from './agentMind.js';
export const BOND_TRUST=80, CALL_RANGE=320, BOND_RANGE=28, MAX_COMPANIONS=2;
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y), point=p=>({x:p.x,y:p.y});
const validPoint=(q,w)=>q&&Number.isFinite(q.x)&&Number.isFinite(q.y)&&q.x>=0&&q.y>=0&&q.x<w.W*w.T&&q.y<w.H*w.T;
export const bonded=a=>!!(a?.def?.familiar&&a.companion);
export const companions=f=>f.animals.filter(a=>bonded(a)&&f.present(a));
export function restoreCompanion(a,raw,world){
  if(!a.def.familiar||a.young||!raw||raw.bonded!==true||(a.familiarity?.trust??0)<BOND_TRUST)return null;
  const anchor=validPoint(raw.anchor,world)?point(raw.anchor):point(a);
  const last=validPoint(raw.last,world)?point(raw.last):point(a);
  const name=typeof raw.name==='string'&&/^[\p{L}\p{N} '-]{1,20}$/u.test(raw.name)?raw.name:a.def.label;
  return {bonded:true,mode:raw.mode==='wait'?'wait':'follow',anchor,last,name,...(raw.aboard===true?{aboard:true,...(raw.cabin?{cabin:true}:{})}:{}),...(raw.shelter&&typeof raw.shelter.house==='string'&&Number.isFinite(raw.shelter.x)&&Number.isFinite(raw.shelter.y)?{shelter:{...raw.shelter}}:{})};
}
export function canBond(f,a,ctx){
  return !!(a?.def?.familiar&&!a.young&&!bonded(a)&&f.animals.includes(a)&&f.present(a)&&!a.sheltered&&!a._blockedSpawn&&
    ctx?.calm&&!ctx.player.moving&&!(a.fleeT>0)&&d(a,ctx.player)>=10&&d(a,ctx.player)<=BOND_RANGE&&
    (a.familiarity?.trust||0)>=BOND_TRUST&&!f.offer&&companions(f).length<MAX_COMPANIONS&&
    !f.archivedCompanionSpecies?.has(a.species)&&!companions(f).some(q=>q.species===a.species)&&lineOfSight(f.collision,a.x,a.y-2,ctx.player.x,ctx.player.y-2));
}
export function bond(f,a,ctx){
  if(!canBond(f,a,ctx))return false;
  a.companion={bonded:true,mode:'follow',anchor:point(a),last:point(ctx.player),name:a.species==='gato'?'Gato-do-mato':'Cachorro-do-mato'};
  a.fleeT=0;a._escape=null;a._nav=null;a.mind.plan=null;a.mind.goal='routine';a.mind.hold=0;
  trace(a.mind,'bond','vínculo com jogador',f.minutes);return true;
}
export function commandCompanion(f,a,cmd,p,land=true){
  if(!bonded(a)||a.companion.aboard||a.companion.shelter||!f.present(a)||!['follow','wait','call'].includes(cmd)||!land||d(a,p)>CALL_RANGE)return false;
  const c=a.companion;if(cmd==='wait'){c.mode='wait';c.anchor=point(a);}
  else{c.mode='follow';c.last=point(p);a._called=cmd==='call'?14:5;}
  a._compTarget=null;a._compThink=0;a._nav=null;a._compStuck=0;a._trailIndex=null;
  trace(a.mind,'command',cmd,f.minutes);return true;
}
// Rastro terrestre curto e contínuo; não conecta lados de rio, interiores
// ou teleporte. Só é aproveitado quando o animal alcança um ponto do rastro.
export function recordTrail(f,p,land){
  if(!land){f._trailBreak=true;return;}
  const trail=f._ownerTrail ||= [],last=trail.at(-1);
  if(f._trailBreak||last&&d(last,p)>160){trail.length=0;f._trailBreak=false;}
  if(!trail.length||d(trail.at(-1),p)>=28){trail.push({...point(p),seq:f._trailSeq=(f._trailSeq||0)+1});if(trail.length>180)trail.shift();}
}
function nearbyTrail(f,a){
  const trail=f._ownerTrail||[];
  // Descobre um rastro apenas na vizinhança física e por visão/cheiro local.
  const old=a._trailIndex??-1;
  for(let i=trail.length-1;i>=0;i--){const t=trail[i];
    if(t.seq>=old&&d(a,t)<60&&lineOfSight(f.collision,a.x,a.y-2,t.x,t.y-2)){a._trailIndex=t.seq;return trail[Math.min(i+2,trail.length-1)];}
  }
  return null;
}
function freeTarget(f,a,p,max=36){
  return f.physics.findFree(a,p.x,p.y,...a.def.foot,(x,y)=>f.traversable(a,x,y),max);
}
function explore(f,a,center){
  const base=a.species==='gato'?92:75;
  for(let k=0;k<10;k++){
    const angle=a.rng()*Math.PI*2,r=35+a.rng()*base;
    const t={x:center.x+Math.cos(angle)*r,y:center.y+Math.sin(angle)*r*.8};
    if(f.physics.free(a,t.x,t.y,...a.def.foot,(x,y)=>f.traversable(a,x,y))&&
       f.nav.segment(a,a,t,...a.def.foot,(x,y)=>f.traversable(a,x,y)))return t;
  }
  return null;
}
function intention(a,state,reason){
  a._compState=state;a.mind.reason=reason;
  if(a.mind.goal!=='companion_'+state){a.mind.goal='companion_'+state;a.mind.plan=null;a.mind.hold=0;}
}
function idle(a,state,reason,rest=false){
  intention(a,state,reason);a.state=rest?'rest':'idle';a.anim=rest?'rest':'sit';a.resting=rest;
  a._compTarget=null;return true;
}
export function companionStep(f,a,dt,p,land){
  if(!bonded(a)||!f.physics||!f.nav)return false;
  const c=a.companion,n=a.mind.needs,cat=a.species==='gato';a._called=Math.max(0,(a._called||0)-dt);
  a._compThink=(a._compThink||0)-dt;a._compPause=Math.max(0,(a._compPause||0)-dt);
  const range=cat?150:122,comfort=cat?60:45,dist=d(a,p),visible=land&&dist<=230&&lineOfSight(f.collision,a.x,a.y-2,p.x,p.y-2);
  // Ao se cruzar com o jogador, dá passagem por um ponto lateral livre,
  // inclusive quando o jogador está bloqueado e ainda pressiona movimento.
  if(land&&(p.moving||f.ownerWalking)&&dist<25&&!a._yieldPoint){
    const dx=a.x-p.x,dy=a.y-p.y,L=Math.max(1,dist);
    for(const side of [1,-1]){
      const q={x:a.x-dy/L*side*28+dx/L*9,y:a.y+dx/L*side*28+dy/L*9};
      if(f.physics.free(a,q.x,q.y,...a.def.foot,(x,y)=>f.traversable(a,x,y))&&f.nav.segment(a,a,q,...a.def.foot,(x,y)=>f.traversable(a,x,y))){a._yieldPoint=q;a._yieldT=.9;a._nav=null;break;}
    }
  }
  if(a._yieldPoint){
    a._yieldT-=dt;const q=a._yieldPoint;
    if(a._yieldT>0&&d(a,q)>3){a.state='walk';a.anim='walk';intention(a,'yield','dá passagem');f.step(a,q.x,q.y,56,dt);return true;}
    a._yieldPoint=null;a._compTarget=null;a._nav=null;
  }
  let trail=null;
  if(c.mode==='follow'){
    if(visible||land&&a._called>0&&dist<=CALL_RANGE){c.last=point(p);a._trailIndex=null;}
    else if(land&&(trail=nearbyTrail(f,a)))c.last=point(trail);
  }
  const center=c.mode==='wait'?c.anchor:c.last,cd=d(a,center);
  // Chuva/necessidades têm prioridade local. O animal não precisa caminhar
  // junto a cada quadro; volta ao grupo quando a necessidade termina.
  const leash=c.mode==='wait'?84:range;
  const urgent=n.thirst>72||n.fatigue>76||n.hunger>72;
  const needGoal=['drink','rest','hunt','flee'].includes(a.mind.goal);
  if(!a._called&&cd<leash&&(urgent||needGoal&&(n.thirst>38||n.fatigue>25||n.hunger>38))){
    if(a._compState!=='needs'){a._thinkT=0;a.mind.hold=0;a._compState='needs';a._compTarget=null;}
    if(f.mindStep(a,dt,p.x,p.y,true)){a._compState='needs';return true;}
  }
  if(n.fatigue>93&&cd<leash*2&&!a._called)return idle(a,'rest','cansaço',true);
  // No rio e nas cavernas o companheiro espera em terra; sem seguir canoa.
  const returning=cd>(a._compState==='return'?comfort:leash)||a._called>0&&cd>comfort;
  const following=c.mode==='follow'&&land&&(visible||trail||cd>comfort);
  let goal=a._compTarget;
  if(returning||following&&p.moving&&cd>comfort+12){
    if(a._compState!=='return'||!goal||a._compThink<=0&&(!a._compCenter||d(a._compCenter,center)>38)){
      const dd=Math.max(1,cd),offset=Math.min(comfort,cd*.55);
      const t={x:center.x+(a.x-center.x)/dd*offset,y:center.y+(a.y-center.y)/dd*offset};
      goal=freeTarget(f,a,t,40)||freeTarget(f,a,center,40);
      a._compTarget=goal;a._compCenter=point(center);a._compThink=.55;a._nav=null;
    }
    intention(a,'return',c.mode==='wait'?'retorna ao local de espera':'reencontra o jogador');
  }else{
    if(a._compState==='return'){a._compTarget=null;goal=null;a._compPause=1.5+a.rng()*3;}
    if(a._compPause>0||!land&&c.mode==='follow')return idle(a,'wait','aguarda em terra firme',n.fatigue>45);
    // Intervalos variáveis: gato se afasta mais, canídeo retorna com maior frequência.
    if(!goal||a._compState!=='explore'||d(a,goal)<5||a._compThink<=-9){
      if(a._compState==='explore'&&goal){a._compPause=2+a.rng()*4;return idle(a,'idle','observa os arredores',n.fatigue>55);}
      goal=explore(f,a,center);a._compTarget=goal;a._compThink=0;a._nav=null;
    }
    intention(a,'explore','exploração independente');
  }
  if(!goal){a._compPause=2;return idle(a,'wait','procura passagem segura',n.fatigue>50);}
  if(a._compRetry>0){a._compRetry-=dt;return idle(a,'wait','passagem bloqueada',n.fatigue>50);}
  a.state='walk';a.anim='walk';
  const speed=a._compState==='return'?(cd>185?Math.max(130,a.def.runSpeed):Math.max(82,a.def.runSpeed*.9)):a.def.speed*(cat?1.2:1.5);
  const moved=f.step(a,goal.x,goal.y,speed,dt);
  if(moved>.01)a._compStuck=0;
  else if(!['planning','yield','waiting'].includes(a._nav?.status))a._compStuck=(a._compStuck||0)+dt;
  if((a._compStuck||0)>2||a._nav?.failures>=2){a._compStuck=0;a._compRetry=2.5;a._compTarget=null;a._nav=null;return idle(a,'wait','rota indisponível');}
  return true;
}
export const companionStatus=a=>!bonded(a)?'selvagem':a.companion.aboard?(a.companion.cabin?'na cabine':'a bordo'):a.companion.shelter?'abrigado em casa':a.fleeT>0?'assustado':a._compState==='tide'?'buscando terra firme':a.companion.mode==='wait'?'esperando':({return:'retornando',explore:'explorando',needs:'atendendo necessidades',rest:'descansando',wait:'aguardando',idle:'observando',yield:'dando passagem',shelter:'buscando abrigo'})[a._compState]||'acompanhando';
