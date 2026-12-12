// Jiboia: caça de emboscada, sem veneno. O alvo só existe enquanto presente e
// percebido; a imobilização tem concessão curta, nunca sobrevive fora da simulação.
import {quadrupedDirection,quadrupedWalkFrame} from '../data/quadrupedSprites.js';
import {SERPENT_WALK} from '../data/serpentSprites.js';
import {animalSenses,perceive,lineOfSight} from '../engine/perception.js';
import {OBJECT_DEFS} from '../data/objects.js';
import {TERRAIN,TILE} from '../world/constants.js';
export const isBoaPrey=q=>!!q&&['calango','sarue','sanhaco','teiu'].includes(q.species);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clear=(f,a,b)=>lineOfSight(f.collision,a.x,a.y-2,b.x,b.y-2);
const ground=q=>isBoaPrey(q)&&!q.companion&&!q._predated&&!q._blockedSpawn&&!q.sheltered&&q.alt<=2&&q.lift<=2&&!['fly','circle','den'].includes(q.state);
const landPrey=(f,q)=>{
  const w=f.world;if(!w?.terrain)return true;
  const x=Math.floor(q.x/TILE),y=Math.floor((q.y-1)/TILE);
  if(x<0||y<0||x>=w.W||y>=w.H)return false;
  return w.terrain[y*w.W+x]!==TERRAIN.WATER;
};
const available=(f,a,q)=>ground(q)&&landPrey(f,q)&&f.present(q)&&(!(q._boaHeldUntil>(f._t||0))||q._boaHeldBy===a.id);
const face=(a,q)=>{a.facing=q.x>=a.x?1:-1;a._senseFace=[q.x-a.x,q.y-a.y];};
function pose(a,state,anim,goal){a.state=state;a.anim=anim;a.mind.goal=goal;a.resting=state==='rest';}
function release(a,b){if(b.prey?._boaHeldBy===a.id){delete b.prey._boaHeldBy;delete b.prey._boaHeldUntil;}b.prey=null;}
function wait(a,b){release(a,b);b.phase='wait';b.t=9+a.rng()*12;b.target=null;b.stuck=0;b.coverCheck=0;pose(a,'idle','idle','routine');}
// Cobertura real: consulta o índice vivo (árvores cortadas deixam de contar).
// Não oferece invisibilidade nem altera o sprite; somente reduz detecção animal.
const coverType=o=>!o.hidden&&/^(?:rock_|bush_|tree_|pitanga_bush|plant_bigleaf|plant_fern|plant_grass)/.test(o.type)&&!/(?:rubble|stump|seedling|sapling|dead)/.test(o.type);
function coverObjects(f,a,r){
  return (f.resourceIndex?.near(a.x-r,a.y-r,a.x+r,a.y+r,[])||f.world?.objects||[])
    .filter(o=>coverType(o)&&distance(a,o)<=r);
}
const coverRadius=o=>Math.min(48,Math.max(22,(OBJECT_DEFS[o.type]?.radius||12)+14));
export function boaVisibility(a){
  const b=a._boa;
  if(!b)return .35;
  if(b.phase==='wait')return b.covered ? .20 : .35;
  if(b.phase==='stalk')return .43;
  if(b.phase==='windup')return b.ambush&&b.covered ? .24 : .58;
  return 1;
}
function coverTarget(f,a,objects){
  const [w,h]=a.def.foot;
  let best=null,score=Infinity;
  const candidates=objects.slice().sort((u,v)=>distance(a,u)-distance(a,v)).slice(0,10);
  for(const o of candidates){
    const r=coverRadius(o),offset=Math.min(r-3,Math.max(14,(OBJECT_DEFS[o.type]?.collider?.w||14)/2+w/2+4));
    for(let k=0;k<8;k++){
      const ang=k*Math.PI/4,q={x:o.x+Math.cos(ang)*offset,y:o.y+Math.sin(ang)*offset};
      if(!f.traversable(a,q.x,q.y)||!f.physics.free(a,q.x,q.y,w,h,null,true))continue;
      const d=distance(a,q);if(d>150||d<3)continue;
      const weight=d+(!clear(f,a,q)?24:0)+(/^(?:bush_|plant_)/.test(o.type)?0:5);
      if(weight<score){best=q;score=weight;}
    }
  }
  return best;
}
function coverStep(f,a,b,dt,digest=false){
  if(!f.physics?.free||!f.traversable)return false;
  if(b.phase==='cover'){
    const arrived=b.target&&distance(a,b.target)<4;
    if(arrived||!b.target||b.t<=0||(b.stuck||0)>1.4){
      wait(a,b);b.coverCheck=arrived?2:14;
      if(!arrived)b.t=5+a.rng()*5; // abrigo inacessível: não insiste no mesmo destino.
      return false;
    }
    pose(a,'walk','walk',digest?'rest':'routine');
    const moved=f.step(a,b.target.x,b.target.y,a.def.speed*(digest ? .7 : 1),dt);
    if(moved>.02)b.stuck=0;else if(a._nav?.status!=='planning')b.stuck=(b.stuck||0)+dt;
    return true;
  }
  if(b.coverCheck>0)return false;
  b.coverCheck=5;
  const objects=coverObjects(f,a,160),covered=objects.some(o=>distance(a,o)<=coverRadius(o));
  if(covered&&!b.covered)b.t=Math.max(b.t,15+a.rng()*10);
  b.covered=covered;
  if(covered)return false;
  const q=coverTarget(f,a,objects);
  if(!q)return false; // pode descansar no aberto se não há abrigo acessível.
  b.phase='cover';b.target=q;b.stuck=0;b.t=18;return true;
}
function windup(a,b,ambush){
  b.phase='windup';b.ambush=ambush;b.t=ambush ? .18 : .38;pose(a,'idle','alert','hunt');
}
function flee(f,a,b,p,dt){
  pose(a,'flee','run','flee');const d=distance(a,p)||1;
  const q={x:a.x+(a.x-p.x)/d*75,y:a.y+(a.y-p.y)/d*75};
  const moved=f.step(a,q.x,q.y,a.def.runSpeed,dt);
  if(moved<.02){b.target=f.pickTarget(a,25,80,a.x,a.y);if(b.target&&distance(b.target,p)>d)f.step(a,b.target.x,b.target.y,a.def.speed,dt);}
}
export function boaStep(f,a,dt,px,py){
  const b=a._boa||=( {phase:'wait',t:1+a.rng()*4,cd:0,scan:0,prey:null} );
  const now=Number.isFinite(f.minutes)?f.minutes:(f._t||0)*2, human=f._player||{x:px,y:py}, pd=distance(a,human);
  b.cd=Math.max(0,b.cd-dt);b.t-=dt;b.scan-=dt;b.coverCheck=(b.coverCheck||0)-dt;
  const safe=f.playerSafe||human.swimming, env={dark:f.night,rain:f.rain,lit:f.playerLit};
  const seen=!safe&&pd<56&&perceive(f.collision,a,human, {...animalSenses(a),vision:56},env);
  // Moradores são humanos também: presença física e percepção local.
  // Não são presas e uma reação a eles nunca gera dano no jogador.
  let villager=null,vd=56;
  if(f.physics?.query)for(const body of f.physics.query({x:a.x-56,y:a.y-56,w:112,h:112})){
    const n=body.agent;if(body.kind!=='npc'||n.hidden||n.departed||n._blockedSpawn)continue;
    const d=distance(a,n);if(d>=vd||!perceive(f.collision,a,n,{...animalSenses(a),vision:56,touch:18},{dark:f.night,rain:f.rain}))continue;
    villager=n;vd=d;
  }
  const threat=seen&&(!villager||pd<=vd)?human:villager;
  const threatDist=threat?distance(a,threat):Infinity;
  if(b.phase==='defend'){
    if(safe||pd>38||!clear(f,a,human)){wait(a,b);return;}
    face(a,human);pose(a,'idle','alert','flee');
    if(b.t<=0){if(pd<=23){f.events.push({kind:'boaBite',a});pose(a,'idle','strike','flee');}b.cd=7;b.phase='retreat';b.t=1.7;b.threat={x:human.x,y:human.y};}
    return;
  }
  if(seen&&pd<=20&&b.cd<=0){
    release(a,b);b.covered=false;b.phase='defend';b.t=.75;face(a,human);pose(a,'idle','alert','flee');f.events.push({kind:'boaWarn',a});return;
  }
  if(b.phase==='retreat'||threatDist<37){
    release(a,b);b.covered=false;if(b.phase!=='retreat'){b.phase='retreat';b.t=1.7;}
    if(threat)b.threat={x:threat.x,y:threat.y};
    if(b.t<=0&&!threat){b.threat=null;wait(a,b);return;}
    if(!b.threat){wait(a,b);return;}
    flee(f,a,b,b.threat,dt);return;
  }
  if(a.boaDigestUntil>now){
    release(a,b);a.mind.needs.hunger=Math.min(15,a.mind.needs.hunger);
    if(coverStep(f,a,b,dt,true))return;
    pose(a,'rest','digest','rest');return;
  }
  if(a.boaDigestUntil){delete a.boaDigestUntil;wait(a,b);}
  const q=b.prey;
  if(['stalk','windup','constrict'].includes(b.phase)){
    if(!available(f,a,q)||distance(a,q)>115){wait(a,b);return;}
    const d=distance(a,q);face(a,q);
    if(b.phase==='constrict'){
      if(d>26||!clear(f,a,q)){wait(a,b);return;}
      q._boaHeldBy=a.id;q._boaHeldUntil=(f._t||0)+.25;
      pose(a,'idle','constrict','hunt');
      if(b.t<=0){q._predated=true;q._returnAt=now+4320;f.physics?.remove(q);release(a,b);a.mind.needs.hunger=0;a.boaDigestUntil=now+2160;pose(a,'rest','digest','rest');b.phase='wait';b.coverCheck=2;}
      return;
    }
    if(b.phase==='windup'){
      pose(a,'idle','alert','hunt');
      if(b.t<=0){
        if(d>25||!clear(f,a,q)){wait(a,b);return;}
        b.phase='constrict';b.t=2; q._boaHeldBy=a.id;q._boaHeldUntil=(f._t||0)+.25;pose(a,'idle','strike','hunt');
      }
      return;
    }
    // Reavalia a visão; não persegue um alvo atrás de uma parede.
    if(b.t<=0||d>60||!clear(f,a,q)){wait(a,b);return;}
    if(d<=22){windup(a,b,false);return;}
    pose(a,'walk','walk','hunt');
    if(f.step(a,q.x,q.y,a.def.speed*.72,dt)<.02)b.stuck=(b.stuck||0)+dt;else b.stuck=0;
    if(b.stuck>1.2){b.stuck=0;wait(a,b);}
    return;
  }
  if(a.mind.needs.hunger>=43&&b.scan<=0){
    b.scan=b.phase==='wait' ? .25 : .6;let best=null,bd=112;
    // Aves pequenas não têm corpo sólido no índice; consulta restrita ao
    // intervalo e no máximo quatro vezes por segundo por serpente ativa.
    for(const p of f.animals){if(!available(f,a,p))continue;const d=distance(a,p);if(d>=bd)continue;
      if(perceive(f.collision,a,p,animalSenses(a),env)){best=p;bd=d;}}
    if(best&&bd<=21){
      b.prey=best;face(a,best);windup(a,b,b.phase==='wait');return;
    }
    // Presas distantes não provocam perseguição infinita. Uma jiboia
    // escondida espera a oportunidade; só tenta aproximações curtas.
    if(best&&bd<=48&&(b.phase==='roam'||b.phase==='wait'&&b.t<=0&&!b.covered)){
      b.prey=best;b.phase='stalk';b.t=4;b.stuck=0;b.covered=false;return;
    }
  }
  if((b.phase==='wait'||b.phase==='cover')&&coverStep(f,a,b,dt))return;
  if(b.phase==='roam'&&b.target&&b.t>0){
    pose(a,'walk','walk','routine');
    const m=f.step(a,b.target.x,b.target.y,a.def.speed,dt);
    if(m>.02)b.stuck=0;else if(a._nav?.status!=='planning')b.stuck=(b.stuck||0)+dt;
    if(distance(a,b.target)<4||(b.stuck||0)>1.2)wait(a,b);return;
  }
  if(b.t<=0){b.target=f.pickTarget(a,25,Math.min(160,a.def.home));if(b.target){b.phase='roam';b.covered=false;b.t=8;return;}wait(a,b);}
  pose(a,'idle','idle','routine');
}

// A orientação vem do deslocamento real, não do alvo; a histerese reduz
// alternâncias perto dos limites entre diagonais e direções axiais.
export function trackSerpent(a,ox,oy){
  if(!['walk','run'].includes(a.anim))return;
  const dx=a.x-ox,dy=a.y-oy,d=Math.hypot(dx,dy);
  if(d<.005||d>16)return;
  a._serpentDir=quadrupedDirection(dx,dy,a._serpentDir||(a.facing<0?'left':'right'));
  a._serpentDistance=((a._serpentDistance||0)+d)%(SERPENT_WALK.stepDist*4);
}
// Nunca rotaciona uma imagem lateral. Cada orientação usa sua própria
// perspectiva pintada; apenas esquerda/direita usam o espelho horizontal.
export function drawSerpent(ctx,a,img){
  if(!['walk','run'].includes(a.anim)||!img)return false;
  const dir=a._serpentDir||(a.facing<0?'left':'right');
  const {row,col,flip}=quadrupedWalkFrame(SERPENT_WALK,dir,a._serpentDistance||0,true);
  const [cw,ch]=SERPENT_WALK.cell,[ax,ay]=SERPENT_WALK.anchor;
  ctx.save();ctx.globalAlpha=a.alpha??1;ctx.imageSmoothingEnabled=false;
  ctx.translate(Math.round(a.x),Math.round(a.y));
  if(flip)ctx.scale(-1,1);
  ctx.drawImage(img,col*cw,row*ch,cw,ch,-ax,-ay,cw,ch);
  ctx.restore();return true;
}
