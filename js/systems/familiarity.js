import {catFoodMultiplier} from './veteranCatLessons.js';
// Vínculo ficcional com fauna silvestre. Nada é consumido pela mera aproximação.
// Relógio em minutos do jogo; oferta pendente em segundos reais, nunca em save.
import { lineOfSight, perceive, animalSenses } from '../engine/perception.js';
import { clamp, ensurePlan, finishPlan, remember, nextStep, planStep } from './agentMind.js';
export const OFFER_RANGE=28, OFFER_SECONDS=1.4, OFFER_INTERVAL=180, DAILY_OFFERS=2;
const distance=(a,p)=>Math.hypot(a.x-p.x,a.y-p.y);
export function restoreFamiliarity(data,now){
  const day=Math.floor(now/1440);
  return {trust:Number.isFinite(data?.trust)?clamp(data.trust):0,
    day, feeds:data?.day===day&&Number.isFinite(data.feeds)?Math.max(0,Math.min(DAILY_OFFERS,Math.floor(data.feeds))):0,
    lastFed:Number.isFinite(data?.lastFed)&&data.lastFed<=now?Math.max(0,data.lastFed):null};
}
export function familiarityStatus(a){
  const t=a.familiarity?.trust||0;
  return a.companion?'companheiro':t>=80?'familiarizado':t>=45?'tolerante':t>=15||a.state==='curious'||a.state==='accepting'?'curioso':'selvagem';
}
function record(a,now){
  const day=Math.floor(now/1440);
  if(!a.familiarity)a.familiarity=restoreFamiliarity(null,now);
  if(a.familiarity.day!==day){a.familiarity.day=day;a.familiarity.feeds=0;}
  return a.familiarity;
}
export function canOffer(f,a,ctx,now,range=OFFER_RANGE){
  if(!a?.def?.familiar||!ctx?.safe||!Number.isFinite(now)||!f.present(a)||a.sheltered||a._blockedSpawn||a.hp===0||
    !a.def.familiar.foods.includes(ctx.item)||a.fleeT>0||!a.companion&&!f.isActive(a.def)||distance(a,ctx.player)>range||distance(a,ctx.player)<10)return false;
  const n=a.mind.needs,r=record(a,now),threat=a.mind.memory.threat;
  return n.hunger>=26&&n.thirst<92&&n.fatigue<92&&r.feeds<DAILY_OFFERS&&(r.lastFed===null||now-r.lastFed>=OFFER_INTERVAL)&&
    !(threat?.expires>=now&&distance(a,threat)<100)&&lineOfSight(f.collision,a.x,a.y-2,ctx.player.x,ctx.player.y-2);
}
export function frightenFamiliar(a,now){
  if(!a.def.familiar)return;
  const r=record(a,now);
  r.trust=Math.max(0,r.trust-12);
}
export function familiarizeStep(f,a,dt,active,danger=false){
  if(!a.def.familiar||!f.familiarContext||!Number.isFinite(f.minutes))return false;
  const ctx=f.familiarContext,now=f.minutes,p=ctx.player,offer=f.offer?.id===a.id?f.offer:null;
  const clear=()=>{a._lureStuck=0;if(a.mind.goal==='familiarize'){finishPlan(a.mind,now);f.startIdle(a,.5,1.5);}};
  // Oferta é cancelada sem custo quando perde contexto; perigos têm prioridade.
  if(danger||!active||!canOffer(f,a,ctx,now,offer?OFFER_RANGE:a.def.familiar.range)||distance(a,p)<10){
    if(offer){f.offer=null;ctx.cancel?.('O animal recuou; alimento guardado.');}
    clear();return false;
  }
  const d=distance(a,p),r=a.familiarity,profile=animalSenses(a);
  // Alimento visível ou cheiro local em terreno desobstruído. Sem percepção
  // omnisciente; não atrai de fora da tela, nem atravessa troncos/paredes.
  const sensed=perceive(f.collision,a,p,profile,{dark:f.night,rain:f.rain})||d<=48||offer;
  if(!sensed){clear();return false;}
  if(p.moving&&p.posture==='stand'&&d<50){
    if(offer){f.offer=null;ctx.cancel?.('Você se moveu; a oferta foi interrompida.');}
    clear();return false;
  }
  a._senseFace=[p.x-a.x,p.y-a.y];a.facing=p.x>=a.x?1:-1;
  a.mind.goal='familiarize';a.mind.reason=offer?'alimento oferecido':'investiga alimento';
  ensurePlan(a.mind,'familiarize',['approach','consume'],now,String(a.id));
  remember(a.mind,'player',{x:p.x,y:p.y,sense:'vision'},now,20);
  const comfort=Math.max(18,a.def.familiar.comfort-r.trust*.06);
  if(offer){
    if(planStep(a.mind)==='approach')nextStep(a.mind,now);
    a.state='accepting';a.anim=a.def.anims.eat?'eat':'idle';offer.elapsed+=dt;
    if(offer.elapsed>=OFFER_SECONDS){
      // O callback da sessão revalida mão/estoque e debita exatamente uma unidade.
      const accepted=ctx.consume?.(a,offer)===true;
      f.offer=null;
      if(accepted){r.trust=clamp(r.trust+a.def.familiar.gain*(ctx.trustMult??1)*catFoodMultiplier(a,ctx.catLesson));r.lastFed=now;r.feeds++;a.mind.needs.hunger=Math.max(0,a.mind.needs.hunger-42);ctx.accepted?.(a);}
      clear();
    }
    return true;
  }
  if(d>comfort+2){
    const k=(d-comfort)/d;
    a.state='walk';a.anim='walk';
    const moved=f.step(a,a.x+(p.x-a.x)*k,a.y+(p.y-a.y)*k,a.def.speed*.7,dt);
    if(moved<.01&&!['planning','yield','waiting'].includes(a._nav?.status)){a._lureStuck=(a._lureStuck||0)+dt;}
    else a._lureStuck=0;
    if(a._lureStuck>2){a._lureStuck=0;clear();a.fleeT=1;a.lastThreat={x:p.x,y:p.y};return false;}
  }else{a.state='curious';a.anim=a.def.anims.look?'look':'idle';}
  return true;
}
