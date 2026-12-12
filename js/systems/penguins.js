// Pinguim marinho: as visitas são sazonais, dentro do calendário fictício
// de 112 dias. O oceano fora da costa não precisa ser simulado.
import {clockInfo} from '../data/calendar.js';
import {WATER_KIND as WK,TERRAIN as TR,COLD,TILE as T} from '../world/constants.js';
import {animalSenses,perceive} from '../engine/perception.js';
import {avoidTarget,targetBlocked} from './agentMind.js';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export const PENGUIN_SEA_TILES=10, PENGUIN_SEA_RADIUS=480;
const waterDepth=(f,x,y)=>f.fields.dLand[Math.floor((y-1)/T)*f.world.W+Math.floor(x/T)]||0;
export const penguinSubmerged=a=>a.def.behavior==='penguin'&&(a._penguinDepth||0)>.85;
// A profundidade é apenas uma camada visual/estado transitório, não altera
// terreno, colisão, posição ou contrato do save.
export function penguinDiveStep(f,a,dt){
  if(!penguinWater(f,a.x,a.y)){a._penguinDepth=0;a._penguinSwimTime=0;a._penguinWaterT=0;return;}
  a._penguinSwimTime=(a._penguinSwimTime||0)+dt;
  a._penguinWaterT=(a._penguinWaterT||0)+dt;
  const plan=a._penguinPlan,cycle=(a._penguinSwimTime+(a.id%7)*.37)%(8+(a.id%4)*.7);
  // Submersão regular nos trajetos e mergulho explícito ao pescar.
  const fishing=plan?.kind==='fish'&&Number.isFinite(plan.feed);
  const deep=waterDepth(f,a.x,a.y)>=2;
  const diving=deep&&(fishing?plan.feed>=.15&&plan.feed<1.65:cycle>=2.2&&cycle<4.7);
  const target=diving?1:.30,current=a._penguinDepth||.30,delta=dt*2.3;
  a._penguinDepth=Math.max(0,Math.min(1,current+Math.max(-delta,Math.min(delta,target-current))));
}

export const penguinWater=(f,x,y)=>{
  const w=f.world,tx=Math.floor(x/T),ty=Math.floor((y-1)/T);
  if(tx<1||ty<1||tx>=w.W-1||ty>=w.H-1)return false;
  const i=ty*w.W+tx;
  return w.terrain[i]===TR.WATER&&w.waterKind?.[i]===WK.SEA&&f.fields.dLand[i]<=PENGUIN_SEA_TILES;
};
export const penguinLand=(f,x,y)=>{
  const w=f.world,tx=Math.floor(x/T),ty=Math.floor((y-1)/T);
  if(tx<1||ty<1||tx>=w.W-1||ty>=w.H-1)return false;
  const i=ty*w.W+tx;
  return w.terrain[i]!==TR.WATER&&w.cold?.[i]===COLD.COAST&&f.fields.dWater[i]<=3;
};
export function penguinPhase(a,minutes,season){
  if(!Number.isFinite(minutes))return [1,2].includes(season)?'visit':'away';
  const day=clockInfo(minutes).dayOfYear,offset=(a.herd??a.id)%4;
  const arrival=28+offset,departure=80+offset;
  if(day<arrival||day>=departure+4)return 'away';
  return day<arrival+2?'arrival':day>=departure?'departure':'visit';
}
const keep=r=>r.owner!=='water';
const targetKey=q=>'penguin:'+Math.floor(q.x/T)+','+Math.floor((q.y-1)/T);
function choosePoint(f,a,water,reason,threat){
  const w=f.world,tx=Math.floor(a.homeX/T),ty=Math.floor((a.homeY-1)/T),options=[];
  const [fw,fh]=a.def.foot,valid=(x,y)=>f.traversable(a,x,y);
  const radius=water?PENGUIN_SEA_RADIUS:260,tiles=Math.ceil(radius/T);
  for(let y=Math.max(1,ty-tiles);y<=Math.min(w.H-2,ty+tiles);y++)for(let x=Math.max(1,tx-tiles);x<=Math.min(w.W-2,tx+tiles);x++){
    const q={x:x*T+16,y:y*T+20},d=dist(a,q),home=dist(q,{x:a.homeX,y:a.homeY});
    if((reason==='fish'&&(f.foodCooldown?.get(targetKey(q))||0)>(f.minutes||0))||home>radius||d<(reason==='sea'?48:16)||!((water?penguinWater:penguinLand)(f,q.x,q.y))||targetBlocked(a.mind,targetKey(q),f.minutes||0))continue;
    const depth=f.fields.dLand[y*w.W+x];
    // Escolher primeiro um ponto próximo, ou mais distante da ameaça.
    let score=d+home*.16+a.rng()*70;
    if(reason==='fish'||reason==='departure'||reason==='sea')score+=water?(PENGUIN_SEA_TILES-depth)*42:0;
    if(reason==='flee'&&threat)score-=dist(q,threat)*1.4;
    if(reason==='land')score+=home*.45;
    options.push({q,score});
  }
  options.sort((a,b)=>a.score-b.score);
  return options.find(({q})=>!f.physics||f.physics.free(a,q.x,q.y,fw,fh,valid,true,keep))?.q||null;
}
export function penguinStep(f,a,dt,px,py){
  const phase=penguinPhase(a,f.minutes,f.season),wet=penguinWater(f,a.x,a.y),n=a.mind.needs;
  if(phase==='away')return;
  const stamp=(Number.isFinite(f.minutes)?clockInfo(f.minutes).year:0)+':'+phase;
  if(a._penguinPhase!==stamp){a._penguinPhase=stamp;a._penguinPlan=null;a._penguinWait=0;a._nav=null;a._avoid=null;}
  a._penguinSense=(a._penguinSense||0)-dt;
  let threat=null;
  if(a._penguinSense<=0){
    a._penguinSense=.22+(a.id%5)*.045;
    const profile=animalSenses(a),player=f._player||{x:px,y:py};
    threat=perceive(f.collision,a,player,{...profile,vision:Math.min(a.def.fear,profile.vision)},{dark:f.night,rain:f.rain,lit:f.playerLit});
    const heard=f.sounds?.hear(f.collision,a,profile,{rain:f.rain,after:a._penguinHeard||0,filter:e=>e.source===f._player});
    if(heard)a._penguinHeard=heard.event;
    threat ||= heard&&heard.strength>.18?heard:null;
    if(threat){a._penguinThreat={x:threat.x,y:threat.y};a._penguinAlarm=2.5;}
  }
  a._penguinAlarm=Math.max(0,(a._penguinAlarm||0)-dt);
  const startled=a._penguinAlarm>0;
  // Filtragem por fase + necessidades; peixe é um recurso ecológico
  // abstrato, não uma retirada de inventário ou captura de trutas.
  // Cada indivíduo permanece na água por 28–46 s reais (56–92 min
  // do jogo) antes de retornar voluntariamente, salvo cansaço/anoitecer.
  const seaBudget=28+(a.id%10)*2;
  const inactive=f.night||!f.isActive(a.def,a);
  let desire=startled?'flee':phase==='departure'?'departure':inactive||n.fatigue>78?'land':wet&&(a._penguinWaterT||0)>=seaBudget?'land':n.hunger>45?'fish':wet?'sea':null;
  if(phase==='arrival'&&wet&&!startled)desire='land';
  let plan=a._penguinPlan;
  if(plan&&((desire==='flee'&&plan.kind!=='flee')||(desire==='departure'&&plan.kind!=='departure')||(desire==='land'&&['fish','sea','roam'].includes(plan.kind))||(desire==='fish'&&plan.kind==='sea')||!f.traversable(a,plan.target.x,plan.target.y))){
    plan=a._penguinPlan=null;a._nav=null;a._avoid=null;
  }
  a._penguinWait=Math.max(0,(a._penguinWait||0)-dt);
  if(!plan&&a._penguinWait<=0){
    const kind=desire||(wet?'sea':a.rng()<.42?'fish':'roam');
    if(kind==='land'&&!wet&&(inactive||n.fatigue>78)){
      a.state='rest';a.anim='rest';a.resting=true;a.mind.goal='rest';return;
    }
    const water=['fish','flee','departure','sea'].includes(kind);
    let target=choosePoint(f,a,water,kind,a._penguinThreat);
    if(!target&&kind==='flee')target=choosePoint(f,a,false,kind,a._penguinThreat);
    if(target){a._penguinPlan=plan={kind,target,stuck:0};a._nav=null;a._avoid=null;}
    else a._penguinWait=.7;
  }
  if(plan){
    const {kind,target}=plan;
    a.mind.goal=kind==='fish'?'forage':kind==='departure'?'migrate':kind==='flee'?'flee':kind==='land'?'rest':'routine';
    a.mind.reason=kind==='fish'?'procura peixes no mar':kind==='departure'?'migração sazonal':kind==='flee'?'ameaça percebida':kind==='land'?'volta à costa':kind==='sea'?'exploração marinha':'exploração costeira';
    if(dist(a,target)<3){
      if(kind==='fish'&&wet){
        if((f.foodCooldown?.get(targetKey(target))||0)>(f.minutes||0)){a._penguinPlan=null;a._penguinWait=.4;return;}
        // Apenas a chegada a uma mancha marinha válida permite saciedade.
        plan.feed=(plan.feed||0)+dt;a.state='swim';a.anim='swim';
        if(plan.feed<2.2)return;
        n.hunger=Math.max(0,n.hunger-42);n.thirst=Math.max(0,n.thirst-28);
        (f.foodCooldown ||= new Map()).set(targetKey(target),(f.minutes||0)+90);
      }
      a._penguinPlan=null;a._nav=null;a._avoid=null;
      a._penguinWait=kind==='departure'?1.4:kind==='fish'?.4:kind==='sea'?.25:1.2+a.rng()*2;
    }else{
      a.state=wet?'swim':kind==='flee'?'run':'walk';a.anim=a.state;
      const speed=wet?a.def.swimSpeed:kind==='flee'?a.def.runSpeed:a.def.speed;
      const moved=f.step(a,target.x,target.y,speed,dt);
      if(!['planning','yield','waiting'].includes(a._nav?.status))plan.stuck=moved>.01?0:plan.stuck+dt;
      plan.elapsed=(plan.elapsed||0)+dt;
      if(plan.stuck>2.5||plan.elapsed>30){avoidTarget(a.mind,targetKey(target),f.minutes||0,20);a._penguinPlan=null;a._nav=null;a._avoid=null;a._penguinWait=.4;}
      // Animação muda no quadro em que cruza a margem.
      if(penguinWater(f,a.x,a.y)){a.state='swim';a.anim='swim';}
      else if(wet){a.state='walk';a.anim='walk';}
      return;
    }
  }
  if(penguinWater(f,a.x,a.y)){a.state='swim';a.anim='swim';}
  else if(inactive||n.fatigue>78){a.state='rest';a.anim='rest';a.resting=true;}
  else{a.state='idle';a.anim='look';}
}
