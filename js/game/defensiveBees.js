// Colônias defensivas — camada determinística sobre o mapa original. Cada
// enxame tem uma posição/estado coletivo; as abelhas individuais são visuais.
import { BIOME, TERRAIN, TILE } from '../world/constants.js';
import { mulberry32 } from '../world/noise.js';
import { occluders } from '../engine/perception.js';
import { CONFIG } from '../core/config.js';

export const DEFENSIVE_BEES=Object.freeze({
  WARN:54, RUN_WARN:86, CROUCH_WARN:38, CRAWL_WARN:26, WARN_TIME:.95,
  LEASH:180, CHASE_MAX:7, SPEED:102, RETURN_SPEED:90, STING_RANGE:20,
  STING_INTERVAL:1.2, DAMAGE:7, COOLDOWN:4, SMOKE:72, HONEY_DAYS:5,
  SPACING:340, SPAWN_CLEAR:300, LIGHT_GUARDS:3, GUARDS:6, SWARM:16
});
const B=DEFENSIVE_BEES;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clear=(c,h,ax,ay,bx,by)=>occluders(c,ax,ay,bx,by).every(r=>r.owner===h);
const finite=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y);
export function colonySpecs(world,fingerprint){
  const {W,H,terrain,biome,start}=world,T=world.T||TILE;
  if(!terrain||!biome||!start||W<8||H<8)return [];
  // Não consome RNG do gerador, não inclui colônias na impressão digital
  // do mundo e não altera árvores, uruçu ou seus IDs.
  const rng=mulberry32(((parseInt(fingerprint,16)||0)^0x6fd1f5ad)>>>0);
  const occupied=new Set();
  for(const o of world.objects||[]){
    const tx=Math.floor(o.x/T),ty=Math.floor((o.y-1)/T);
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
      const x=tx+dx,y=ty+dy;if(x>=0&&x<W&&y>=0&&y<H)occupied.add(y*W+x);
    }
  }
  const out=[],limit=Math.max(2,Math.min(16,Math.round(W*H/10000)));
  for(let k=0;k<Math.max(1200,limit*900)&&out.length<limit;k++){
    const tx=2+Math.floor(rng()*(W-4)),ty=2+Math.floor(rng()*(H-4)),i=ty*W+tx;
    if(![BIOME.FOREST,BIOME.MEADOW,BIOME.CLEARING].includes(biome[i])||world.islet?.[i]||world.reserved?.[i]||occupied.has(i))continue;
    let dry=true;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(terrain[(ty+dy)*W+tx+dx]===TERRAIN.WATER)dry=false;
    if(!dry)continue;
    const p={type:'hive_defensive',x:tx*T+T/2,y:ty*T+T*3/4,flip:false};
    if(dist(p,start)<B.SPAWN_CLEAR||out.some(o=>dist(o,p)<B.SPACING))continue;
    // Não nasce junto de outra colmeia, nem em ponto de interesse.
    if((world.pois||[]).some(q=>finite(q)&&dist(p,q)<180))continue;
    p.id=`${p.type}:${p.x}:${p.y}`;out.push(p);
  }
  return out;
}
export function makeColony(hive){
  return {hive,x:hive.x,y:hive.y,state:'idle',timer:0,sting:0,alarm:0,disturbed:false};
}
function move(s,p,speed,dt){
  const dx=p.x-s.x,dy=p.y-s.y,d=Math.hypot(dx,dy);
  if(d>.001){const f=Math.min(1,dt*speed/d);s.x+=dx*f;s.y+=dy*f;}
}
const transition=(s,state,t=0)=>{s.state=state;s.timer=t;s.alarm=0;};
export function provokeColony(s,p=null){
  if(s.state==='defend')return; // repetir interação não reinicia o tempo de perseguição
  s.disturbed=true;s.lastKnown=p?{x:p.x,y:p.y}:null;s.lost=0;
  transition(s,'defend',B.CHASE_MAX);
  s.sting=.45;
}
function returnHome(s){s.disturbed=false;s.lastKnown=null;s.lost=0;transition(s,'return');}
export function warningRadius(p){
  if(p.running)return B.RUN_WARN;
  return p.posture==='crawl'?B.CRAWL_WARN:p.posture==='crouch'?B.CROUCH_WARN:B.WARN;
}
// Função de estado isolada de Canvas/inventário. A sessão fornece estímulos
// observados e recebe eventos de aviso/picada; tempo em segundos reais ativos.
export function stepColony(s,dt,env){
  if(!Number.isFinite(dt)||dt<=0)return [];
  const p=env.player,h=s.hive,events=[];
  const safe=!!(env.safe||env.smoke||env.storm), awake=!env.night&&!env.storm;
  const near=!!(p&&!safe&&awake&&(env.heard||(dist(p,h)<=warningRadius(p)&&env.visible)));
  switch(s.state){
    case 'idle':
      if(near){transition(s,'warning',B.WARN_TIME);events.push('warn');}
      break;
    case 'warning':
      if(!near){transition(s,'idle');break;}
      s.timer-=dt;
      if(s.timer<=0){transition(s,'defend',B.CHASE_MAX);s.sting=.45;s.lastKnown=env.visible?{x:p.x,y:p.y}:env.soundPoint||null;s.lost=0;events.push('defend');}
      break;
    case 'defend':
      if(safe||!p||(!awake&&!s.disturbed)||dist(h,p)>B.LEASH||s.timer<=0){returnHome(s);break;}
      s.timer-=dt;s.sting-=dt;
      // A posição exata do jogador só é renovada com contato visual do
      // enxame. Atrás de obstáculo, segue a última posição/som e desiste.
      if(env.trackVisible??env.visible){s.lastKnown={x:p.x,y:p.y};s.lost=0;}
      else if(env.heard&&env.soundPoint){s.lastKnown={...env.soundPoint};s.lost=0;}
      else s.lost=(s.lost||0)+dt;
      if(!s.lastKnown||s.lost>1.1){returnHome(s);break;}
      move(s,s.lastKnown,B.SPEED,dt);
      if(dist(s,h)>B.LEASH){returnHome(s);break;}
      if(s.sting<=0&&dist(s,p)<=B.STING_RANGE&&env.canSting){s.sting=B.STING_INTERVAL;events.push('sting');}
      break;
    case 'return':
      move(s,h,B.RETURN_SPEED,dt);
      if(dist(s,h)<.01){s.x=h.x;s.y=h.y;transition(s,'cooldown',B.COOLDOWN);}
      break;
    case 'cooldown':
      s.timer-=dt;if(s.timer<=0)transition(s,'idle');break;
  }
  // Alarme espacial para a percepção de outros agentes; não é um ataque.
  if(s.state==='warning'||s.state==='defend'){
    s.alarm-=dt;if(s.alarm<=0){events.push('alarm');s.alarm=.55;}
  }
  return events;
}

export function protection(game){
  // Só o que está efetivamente vestido e na mochila. Não torna imune.
  const e=game.equip||{},it=game.items||{};
  return (e.head==='capacete_caveira'&&it.capacete_caveira>0 ? .9 : 1)*
    (e.body==='capa_folhas'&&it.capa_folhas>0 ? .7 : 1);
}
export function smoked(game,x,y){
  return !!game.fires?.list.some(f=>f.lit&&f.fuel>0&&!f.scene&&f.kind==='fogueira'&&Math.hypot(f.x-x,f.y-y)<=B.SMOKE);
}
export function initDefensiveBees(game,specs,save=null){
  game.defensiveBees=new Map();
  for(const spec of specs){
    const {x,y}=spec;
    // Saves antigos podem ter uma construção no novo ponto: nunca a mova.
    const hit=[...game.collision.query(x-16,y-18,x+16,y+8)].some(r=>r.x<x+16&&r.x+r.w>x-16&&r.y<y+8&&r.y+r.h>y-18);
    if(hit||game.delta.removed.has(spec.id))continue;
    // Um save legado pode ter o jogador justamente sobre o novo tronco.
    const p=game.player,foot=CONFIG.PLAYER;
    if(!save?.scene&&!game.boat?.sailing&&Math.abs(p.x-x)<(14+foot.FOOT_W)/2&&p.y>y-8&&p.y-foot.FOOT_H<y){game.delta.removed.add(spec.id);continue;}
    const hive=game.makeObject(spec);hive.id=spec.id;
    game.objects.push(hive);game.index.add(hive);
    if(hive.collider)hive._crect=game.collision.add(hive.collider,hive);
    // Objeto fixo, sem estados sazonais.
    game.defensiveBees.set(hive.id,makeColony(hive));
  }
  // Apenas estados coletivos válidos são restaurados; o formato do save
  // antigo permanece compatível. IDs de eventos sonoros são transitórios.
  if(save?.fingerprint!==game.fingerprint)return;
  const data=save?.beeColonies;
  if(!data||!Array.isArray(data.active))return;
  const clamp=(v,max)=>Number.isFinite(v)?Math.max(0,Math.min(max,v)):0;
  game._beeHurtT=clamp(data.hurtT,B.STING_INTERVAL);
  for(const q of data.active.slice(0,32)){
    const s=game.defensiveBees.get(q?.id);
    if(!s||!['warning','defend','return','cooldown'].includes(q.state)||!finite(q)||dist(s.hive,q)>B.LEASH+1)continue;
    s.x=q.x;s.y=q.y;s.state=q.state;
    s.timer=clamp(q.timer,q.state==='warning'?B.WARN_TIME:q.state==='cooldown'?B.COOLDOWN:B.CHASE_MAX);
    s.sting=clamp(q.sting,B.STING_INTERVAL);s.disturbed=!!q.disturbed;s.lost=clamp(q.lost,1.1);
    s.lastKnown=finite(q.lastKnown)&&dist(s.hive,q.lastKnown)<=B.LEASH+1?{x:q.lastKnown.x,y:q.lastKnown.y}:null;
  }
}
export function defensiveBeesToJSON(game){
  return {hurtT:game._beeHurtT||0,active:[...(game.defensiveBees?.values()||[])].filter(s=>s.state!=='idle').map(s=>({
    id:s.hive.id,x:s.x,y:s.y,state:s.state,timer:s.timer,sting:s.sting,disturbed:s.disturbed,lastKnown:s.lastKnown||null,lost:s.lost||0
  }))};
}
export function updateDefensiveBees(game,dt){
  if(!game.defensiveBees?.size)return;
  const p=game.player,v=game.vitals;
  const storm=game.fires.heavyRain(game.weather.now),safe=!!(game.cave||game.wreck||game.boat.sailing||p.swimming||v.dead);
  const night=game.clock.isNight;
  game._beeHurtT=Math.max(0,(game._beeHurtT||0)-dt);
  for(const s of game.defensiveBees.values()){
    const h=s.hive;
    if(s.state==='idle'&&(safe||dist(h,p)>B.RUN_WARN+50||night||storm))continue;
    const visible=!safe&&clear(game.collision,h,h.x,h.y-10,p.x,p.y-2);
    const smoke=!safe&&(smoked(game,h.x,h.y)||smoked(game,p.x,p.y));
    // Som da ação no instante em que foi emitido, nunca posição revelada de longe.
    const sound=!safe&&game.sounds?.hear(game.collision,h,{hearing:110},{after:s.heard||0,rain:game.weather.raining,
      filter:e=>e.source===p&&['run','tool','bow','impact'].includes(e.kind)});
    s.noiseT=Math.max(0,(s.noiseT||0)-dt);
    if(sound){s.heard=sound.event;if(dist(h,sound)<=110){s.noiseT=1.3;s.soundPoint={x:sound.x,y:sound.y};}}
    const heard=s.noiseT>0&&dist(h,p)<=110;
    const trackVisible=!safe&&clear(game.collision,h,s.x,s.y-10,p.x,p.y-10);
    const events=stepColony(s,dt,{player:p,visible,heard,soundPoint:s.soundPoint,night,storm,safe,smoke,trackVisible,canSting:trackVisible});
    for(const e of events){
      if(e==='warn')game.toast('Zumbido de alerta! Afaste-se da colmeia ou use fumaça.',2.8);
      else if(e==='defend')game.toast('Enxame defensivo! Fuja para longe da colmeia.',3);
      else if(e==='alarm'&&!game.cave)game.sounds?.emit(h,'bee_alarm',s.x,s.y,125);
      else if(e==='sting'&&!v.dead&&game._beeHurtT<=0){
        // Intervalo global impede dano acumulado em um único quadro, mesmo com dois enxames.
        game._beeHurtT=B.STING_INTERVAL;
        const dmg=Math.max(1,Math.round(B.DAMAGE*protection(game)));
        v.hp=Math.max(0,v.hp-dmg);if(v.hp===0)v.cause='abelhas';
        game.hitFx={x:p.x,y:p.y-12,t:.25};
        game.toast(`Ferroadas! -${dmg} de vida. Afaste-se do enxame.`,2);
      }
    }
  }
}
export function defensiveHoneyAction(game,h){
  const day=game.clock.info.day,ready=!(+game.delta.harvest.get(h.id)>day);
  if(!ready)return {kind:'leafInfo',label:'Colmeia defensiva',why:'O mel ainda está se renovando. Volte outro dia.'};
  if(game.fires.heavyRain(game.weather.now))return {kind:'leafInfo',label:'Colmeia defensiva',why:'A chuva forte impede coletar o mel.'};
  return {kind:'defensiveHoney',label:smoked(game,h.x,h.y)?'Coletar mel (fumaça)':'Coletar mel (perigo!)'};
}
export function collectDefensiveHoney(game,h){
  const s=game.defensiveBees?.get(h.id),p=game.player;
  if(!s||game.cave||game.boat.sailing||p.swimming||dist(h,p)>CONFIG.INTERACT_RANGE+6||
    !clear(game.collision,h,h.x,h.y-10,p.x,p.y-2)||defensiveHoneyAction(game,h).kind!=='defensiveHoney')return true;
  const calm=smoked(game,h.x,h.y);
  if(calm){if(s.state==='defend'||s.state==='warning')returnHome(s);}
  else provokeColony(s,p);
  game.delta.harvest.set(h.id,String(game.clock.info.day+B.HONEY_DAYS));
  const n=2+game.extra('coleta');game.give('mel_silvestre',n);game.gain('coleta',4);
  game.toast(calm?`+${n} mel silvestre. A fumaça acalmou a colônia.`:`+${n} mel silvestre. O enxame saiu em defesa!`,3);
  return true;
}

export function drawDefensiveBees(game,ctx,camX,camY,vw,vh){
  if(game.cave||!game.defensiveBees)return;
  const t=game.time,night=game.clock.isNight,storm=game.fires.heavyRain(game.weather.now);
  for(const s of game.defensiveBees.values()){
    const active=s.state==='defend'||s.state==='return',alert=s.state==='warning';
    if(!active&&!alert&&(night||storm))continue;
    if(s.x<camX-48||s.x>camX+vw+48||s.y<camY-48||s.y>camY+vh+48)continue;
    const n=active?B.SWARM:alert?10:game.weather.raining?B.LIGHT_GUARDS:B.GUARDS;
    for(let i=0;i<n;i++){
      const a=t*(3+(i%4)*.45)+i*2.399+s.hive.x*.015,r=(active?12:7)+(i%5)*3;
      const x=Math.round(s.x+Math.cos(a)*r),y=Math.round(s.y-18+Math.sin(a*1.12)*r*.65);
      ctx.fillStyle='#382514';ctx.fillRect(x-1,y-1,7,4);
      ctx.fillStyle=active||alert?'#ec9840':'#d3a84b';ctx.fillRect(x,y,5,2);
      ctx.fillStyle='#392218';ctx.fillRect(x+1,y,1,2);ctx.fillRect(x+4,y,1,2);
      ctx.fillStyle='#f4f0d5';ctx.fillRect(x+1,y-(Math.floor(t*28+i)%2?2:3),3,1);
    }
    if(alert){ctx.save();ctx.font='bold 10px monospace';ctx.textAlign='center';ctx.fillStyle='#ffd27b';ctx.fillText('!',s.x,s.y-40);ctx.restore();}
  }
}
