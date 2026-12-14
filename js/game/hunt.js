import {stockAvailable,takeStock} from '../systems/wildStocks.js';
import {lifeProfile} from '../systems/populationLife.js';
import {isRiverHunter} from '../systems/riverHunters.js';
import {nearFreshwaterPlant} from '../world/freshwater.js';
import {fishSpecies,faunaEncounter} from "../systems/faunaDiary.js";
import {fishAt} from './estuary.js';
import {scheduleRenewal,removeWildlife} from '../systems/ecology.js';
import { allowsHand, heldItem } from './activeHand.js';
// 5C.1 — Caça e pesca.
//   Caça: teiú e aves têm vida; captura furtiva de aves com adaga; lança (de perto: pedra 1, ferro 2) ou facão (1); arco atira flecha na direção do bicho (até ~6 tiles;
//         flecha osso 1, ferro 2; 50% volta para a mochila, +Caça). Sem a adaga, só espanta. Ferido, o bicho foge.
//   Pesca: vara + anzol + minhoca, de frente para a água (rio, lago, mar): a boia afunda depois de uns segundos; E na hora fisga.
//          Cedo: puxa vazio; tarde: o peixe leva a isca (e às vezes o anzol). Mar: cavala (2 filés); lago: tilápia; rio/vau: lambari.
//   Arpão: sombras de peixe na água rasa (beira de lago/rio, vau, beira do mar); E perto: 45% (+Pesca) de acertar.
//   Minhocas: aparecem no chão de terra/grama depois da chuva (some quando seca). Só isca (não é comida).
//   Sal: pote com água do mar (feito na beira do mar) na fogueira acesa → ~2 h → 2 de sal.
import { TILE as TS, TERRAIN as TR, WATER_KIND as WK } from '../world/constants.js';
import { ITEMS, HUNT, FISH } from '../data/items.js';
import { drawBeeSwarm } from './bees.js';
import { lineOfSight } from '../engine/perception.js';

const HUNTABLE = new Set(Object.keys(HUNT.HP));
// Colisão varrida da flecha, em coordenadas de tela do mundo. Primeiro
// contato ganha, inclusive uma parede fina entre dois quadros.
export function segmentCircleT(ax,ay,bx,by,cx,cy,r){
  const dx=bx-ax,dy=by-ay,ox=ax-cx,oy=ay-cy,L=dx*dx+dy*dy;
  const C=ox*ox+oy*oy-r*r;if(C<=0)return 0;if(!L)return Infinity;
  const B=2*(ox*dx+oy*dy),D=B*B-4*L*C;if(D<0)return Infinity;
  const t=(-B-Math.sqrt(D))/(2*L);return t>=0&&t<=1?t:Infinity;
}
export function segmentRectT(ax,ay,bx,by,r){
  let lo=0,hi=1;
  for(const [v,d,min,max] of [[ax,bx-ax,r.x,r.x+r.w],[ay,by-ay,r.y,r.y+r.h]]){
    if(!d){if(v<min||v>max)return Infinity;continue;}
    let a=(min-v)/d,b=(max-v)/d;if(a>b)[a,b]=[b,a];
    lo=Math.max(lo,a);hi=Math.min(hi,b);if(lo>hi)return Infinity;
  }return lo;
}
const WORM_MAX = 6, SHADOW_MAX = 3;
const dist = (a, b, x, y) => Math.hypot(a - x, b - y);

export class HuntMixin {
  initHunt() { this.shots = []; this.worms = []; this.shadows = []; this.fishing = null; this.catchFx = null; this._wormT = 0; this._shadowT = 0; }
  // ---------- caça ----------
  meleeWeapon() { return Object.keys(HUNT.MELEE).find(k => this.items[k]&&allowsHand(this,k)) || null; }
  arrowKind() { return Object.keys(HUNT.ARROW).find(k => this.items[k]) || null; }
  huntingAllowed(){return !this.cave&&!this.wreck&&!this.boat?.sailing&&!this.player.swimming;}
  huntable(a,melee=false){
    if(!a||!HUNTABLE.has(a.species)||!this.fauna.animals.includes(a)||!this.fauna.present(a)||a.sheltered||a._blockedSpawn||a.hp===0||isRiverHunter(a)&&a.state==='dive')return false;
    const bird=HUNT.BIRDS[a.species];
    if(!bird)return true;
    if(melee)return a.state!=='fly'&&a.state!=='circle'&&(a.alt||0)<=2&&(a.lift||0)<=2;
    return (a.alt||0)+(a.lift||0)<=HUNT.LOW_FLIGHT;
  }
  huntPoint(a){
    const bird=HUNT.BIRDS[a.species];
    const game=a.species==='sucuri'&&a.young?{hitY:4,hitRadius:9}:a.species==='jacare'&&a.young?{hitY:7,hitRadius:12}:a.species==='capivara'&&a.young?{hitY:9,hitRadius:8}:HUNT.GAME?.[a.species];return {x:a.x,y:a.y-(bird?bird.hitY*(a.renderScale||1)+(a.alt||0)+(a.lift||0):(game?.hitY||6)*(a.renderScale||1)),r:(bird?.hitRadius||game?.hitRadius||12)*(a.renderScale||1)};
  }
  wallTime(ax,ay,bx,by){
    let hit=Infinity;
    for(const r of this.collision.query(Math.min(ax,bx),Math.min(ay,by),Math.max(ax,bx),Math.max(ay,by)))
      if(r.owner==='wall')hit=Math.min(hit,segmentRectT(ax,ay,bx,by,r));
    return hit;
  }
  canCaptureBird(t){
    const p=this.player,b=HUNT.BIRDS[t?.species];
    return !!(b&&this.huntingAllowed()&&this.items.adaga&&allowsHand(this,'adaga')&&p.posture==='crawl'&&!p.swing&&!p.wading&&!p.inWater&&this.huntable(t,true)&&
      !(t.fleeT>0)&&!(t._alertT>0)&&dist(t.x,t.y,p.x,p.y)<=b.capture&&lineOfSight(this.collision,p.x,p.y-2,t.x,t.y-2));
  }
  huntActionFor(t) {
    const label=t.young&&t.def.young?t.def.young.label:t.def.label, bird=HUNT.BIRDS[t.species], info=why=>({kind:'catchInfo',label,why});
    if (!this.items.adaga) return info('Sem a adaga não dá para aproveitar a caça. Faça uma na bancada.');
    if(!this.huntingAllowed()||!this.huntable(t))return info('Fora do alcance.');
    if(this.canCaptureBird(t))return {kind:'birdCapture',label:'Capturar furtivamente'};
    const p=this.player,w=this.meleeWeapon(),d=dist(t.x,t.y,p.x,p.y);
    if (w&&this.huntable(t,true)&&d<=(bird?24:HUNT.MELEE_RANGE)&&(!(bird||HUNT.GAME?.[t.species])||lineOfSight(this.collision,p.x,p.y-2,t.x,t.y-2)))
      return {kind:'melee',weapon:w,label:`Golpear (${ITEMS[w].label.toLowerCase()})`};
    if (this.items.arco&&allowsHand(this,'arco')&&this.arrowKind()&&d<=HUNT.BOW_RANGE) {const q=this.huntPoint(t);return this.wallTime(p.x,this.bowY(),q.x,q.y)<1?info('Trajetória bloqueada.'): {kind:'shoot',label:'Atirar (arco)'};}
    return info(heldItem(this)?'Troque o item na mão (H / Mão) para caçar.':bird?'Aproxime-se rastejando sem alertar a ave, ou use um arco.':w?'Chegue mais perto para golpear.':'Rápido demais para pegar com a mão. Faça uma lança ou um arco.');
  }
  captureBird(t){
    if(!this.canCaptureBird(t)){this.toast('A ave percebeu você ou saiu do alcance.',2);return true;}
    this.hurtAnimal(t,HUNT.HP[t.species]);return true;
  }
  hurtAnimal(a,dmg,origin=null) {
    if(!this.huntable(a)||!Number.isFinite(dmg)||dmg<=0)return false;
    if (a.hp == null) a.hp = lifeProfile(a)&&a.young?lifeProfile(a).juvenileHP: ['jacare','sucuri'].includes(a.species)&&a.young?3:a.species==='capivara'&&a.young?2:HUNT.HP[a.species] || 1;
    a.hp = Math.max(0,a.hp-dmg); a.fleeT = 4; a.hitT = 0.3;
    if(!this.cave)this.sounds?.emit(this.player,'impact',a.x,a.y);
    a.lastThreat=origin||{x:this.player.x,y:this.player.y};
    if (a.hp > 0) { this.toast(`Acertou! ${a.young&&a.def.young?a.def.young.label:a.def.label} fugiu ferido.`,2); return false; }
    this.agentPhysics?.remove(a);
    const speciesBird=HUNT.BIRDS[a.species],bird=speciesBird&&lifeProfile(a)&&a.young?{...speciesBird,meat:1,feathers:1}:speciesBird,game=lifeProfile(a)&&a.young&&HUNT.GAME?.[a.species]?{meat:1,hide:0}:HUNT.GAME?.[a.species],meat=HUNT.MEAT[a.species],count=bird?.meat||game?.meat||1;
    const removed=removeWildlife(this,a);
    if(bird){
      // Uma nova ave ocupa o território depois do intervalo, inclusive após save.
      if(!removed){a._predated=true;a._returnAt=this.clock.minutes+bird.returnDays*1440;}
      a.flight=null;a.alt=0;a.lift=0;
      this.give('pena',bird.feathers);
    }else if(!removed){
      this.fauna.animals=this.fauna.animals.filter(x=>x!==a);(this.caught ||= new Set()).add(a.id);scheduleRenewal(this,a);
    }
    if (this.interaction.target === a) this.interaction.target = null;
    this.give(meat,count);if(game?.hide)this.give('couro_cru',game.hide);this.gain('caca',20);this.mark('caca');
    this.toast(`Caçou: ${(a.young&&a.def.young?a.def.young.label:a.def.label).toLowerCase()}! +${count} ${ITEMS[meat].label.toLowerCase()}${bird?' e +'+bird.feathers+' pena(s)':game?.hide?' e +'+game.hide+' couro':''}.`,3);return true;
  }
  melee(t,a){
    const bird=HUNT.BIRDS[t?.species],p=this.player;
    if(!this.huntingAllowed()||!this.items.adaga||!a?.weapon||!this.items[a.weapon]||!allowsHand(this,a.weapon)||!HUNT.MELEE[a.weapon]||!this.huntable(t,true)||
      dist(t.x,t.y,p.x,p.y)>(bird?24:HUNT.MELEE_RANGE)||((bird||HUNT.GAME?.[t.species])&&!lineOfSight(this.collision,p.x,p.y-2,t.x,t.y-2)))return false;
    const tool = a.weapon === 'lanca_ferro' ? 'spear_iron' : a.weapon === 'lanca_pedra' ? 'spear_stone' : a.weapon === 'facao_platina' ? 'plat_machete' : 'machete';
    p.setPosture?.('stand');p.swing={t:0,tool};this.vitals.strike();this.wearTool(tool,1);this.gain('caca',3);
    this.hurtAnimal(t,HUNT.MELEE[a.weapon]);return true;
  }
  bowY(){const p=this.player;return p.y-(p.posture==='crawl'?10:p.posture==='crouch'?16:22);}
  shoot(t) {
    const k=this.arrowKind(),p=this.player;
    if(!k||!this.items.arco||!allowsHand(this,'arco')||!this.items.adaga||!this.huntingAllowed()||!this.huntable(t)||dist(t.x,t.y,p.x,p.y)>HUNT.BOW_RANGE)return false;
    const sx=p.x,sy=this.bowY(),q=this.huntPoint(t),tx=q.x,ty=q.y;
    if(this.wallTime(sx,sy,tx,ty)<1)return false;
    const L=Math.hypot(tx-sx,ty-sy)||1,v=HUNT.ARROW_SPEED;
    this.items[k]--;if(!this.items[k])delete this.items[k];this.wearTool('bow',1);
    this.sounds?.emit(p,'bow',p.x,p.y);
    this.shots.push({x:sx,y:sy,vx:(tx-sx)/L*v,vy:(ty-sy)/L*v,run:0,kind:k});
    p.facing=Math.abs(tx-sx)>Math.abs(t.y-p.y)?(tx>sx?'right':'left'):(t.y>p.y?'down':'up');
    return true;
  }
  shotsStep(dt) {
    if(this.cave){this.shots=[];return;}
    for(const s of this.shots){
      const ax=s.x,ay=s.y,v=Math.hypot(s.vx,s.vy)||1,travel=Math.min(v*dt,Math.max(0,HUNT.BOW_RANGE*1.3-s.run));
      const bx=ax+s.vx/v*travel,by=ay+s.vy/v*travel;
      let first=this.wallTime(ax,ay,bx,by),hit=null;
      for(const a of this.fauna.animals){
        if(!HUNTABLE.has(a.species)||!this.fauna.present(a)||a.sheltered||a._blockedSpawn||a.hp===0)continue;
        if(isRiverHunter(a)&&a.state==='dive'||HUNT.BIRDS[a.species]&&(a.alt||0)+(a.lift||0)>HUNT.LOW_FLIGHT)continue;
        const q=this.huntPoint(a),t=segmentCircleT(ax,ay,bx,by,q.x,q.y,q.r);
        if(t<first){first=t;hit=a;}
      }
      const t=Number.isFinite(first)?first:1;s.x=ax+(bx-ax)*t;s.y=ay+(by-ay)*t;s.run+=travel*t;
      if(hit){s.done=true;this.gain('caca',4);this.hurtAnimal(hit,HUNT.ARROW[s.kind],{x:s.x-s.vx/v*40,y:s.y-s.vy/v*40});}
      else if(Number.isFinite(first)||s.run>=HUNT.BOW_RANGE*1.3-.001)s.done=true;
      if(s.done&&this.rand()<HUNT.RECOVER+this.sb('caca'))this.give(s.kind,1);
    }
    this.shots=this.shots.filter(s=>!s.done);
  }
  drawShots(ctx) {
    for (const s of this.shots) { const L = Math.hypot(s.vx, s.vy) || 1, dx = s.vx / L * 9, dy = s.vy / L * 9;
      ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(s.x - dx, s.y - dy); ctx.lineTo(s.x, s.y); ctx.stroke();
      ctx.fillStyle = s.kind === 'flecha_ferro' ? '#9aa4ad' : '#efe6d2'; ctx.fillRect(Math.round(s.x) - 1, Math.round(s.y) - 1, 2, 2); }
  }
  // alvo do arco: o bicho de caça mais perto à frente, até o alcance
  bowTarget() {
    if (!this.items.arco || !allowsHand(this,'arco') || !this.arrowKind() || !this.items.adaga || !this.huntingAllowed()) return null;
    const p = this.player, [fx, fy] = p.facingVec; let best = null, bd = HUNT.BOW_RANGE;
    for (const a of this.fauna.animals) {
      if(!HUNTABLE.has(a.species)||!this.fauna.present(a)||a.sheltered||a._blockedSpawn||a.hp===0||isRiverHunter(a)&&a.state==='dive'||HUNT.BIRDS[a.species]&&(a.alt||0)+(a.lift||0)>HUNT.LOW_FLIGHT)continue;
      const dx = a.x - p.x, dy = a.y - p.y, d = Math.hypot(dx, dy); if (d > bd || d < 8) continue;
      if ((dx * fx + dy * fy) / d < 0.55) continue; const q=this.huntPoint(a);if(this.wallTime(p.x,this.bowY(),q.x,q.y)<1)continue;bd=d;best=a;
    }
    return best;
  }
  // ---------- pesca ----------
  nearSea() { if (this.cave) return false; const p = this.player, tx = Math.floor(p.x / TS), ty = Math.floor(p.y / TS), w = this.world;
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const x = tx + dx, y = ty + dy; if (x >= 0 && y >= 0 && x < w.W && y < w.H && w.terrain[y * w.W + x] === TR.WATER && w.waterKind[y * w.W + x] === WK.SEA) return true; }
    return false; }
  waterInFront() {
    if (this.cave || this.boat.sailing || this.player.swimming) return null; const p = this.player, [fx, fy] = p.facingVec, w = this.world;
    const wet = (d) => { const x = p.x + fx * d, y = p.y + fy * d - 4, tx = Math.floor(x / TS), ty = Math.floor(y / TS);
      if (tx < 0 || ty < 0 || tx >= w.W || ty >= w.H||this.harborWalkable?.(x,y)) return null; const i = ty * w.W + tx; return w.terrain[i] === TR.WATER ? { x: Math.round(x), y: Math.round(y), kind: w.waterKind[i] || WK.SEA } : null; };
    if (!wet(28) && !wet(44)) return null;                                     // precisa estar na beira
    for (const d of [104, 88, 72, 56]) { const s = wet(d); if (s) return s; }  // a linha vai longe: a boia cai bem à frente
    return wet(44) || wet(28);
  }
  // 5C.2: cabaça vazia de frente para água doce
  fillTarget() { if (!this.items.cabaca || this.cave || this.boat.sailing) return null; const p = this.player, [fx, fy] = p.facingVec, w = this.world; let s = null;
    for (const d of [28, 44]) { const x = p.x + fx * d, y = p.y + fy * d - 4, tx = Math.floor(x / TS), ty = Math.floor(y / TS), i = ty * w.W + tx;   // a água logo à frente
      if(this.harborWalkable?.(x,y))continue;
      if(this.tideDepthAt?.(x,y+1))return null;
      if (tx >= 0 && ty >= 0 && tx < w.W && ty < w.H && w.terrain[i] === TR.WATER) { if(w.brackish?.[i])return null; s = { x: Math.round(x), y: Math.round(y), kind: w.waterKind[i] || WK.SEA }; break; } }
    if (!s || s.kind === WK.SEA) return null;
    return { pseudo: 'fill', spot: s, label: 'Encher a cabaça', text: '', x: s.x, y: s.y }; }
  fishTarget() {
    if (!this.items.vara || !allowsHand(this,'vara')) return null; const s = this.waterInFront(); if (!s) return null;
    const hook = FISH.HOOK.find(k => this.items[k]), bait = FISH.BAIT.find(k => this.items[k]);
    return { pseudo: 'fish', spot: s, label: !hook ? 'Pescar (falta anzol)' : !bait ? 'Pescar (falta isca)' : !stockAvailable(this,'fish',s)?'Cardume se recuperando':fishAt(this,s).estuary?'Pescar no estuário':fishAt(this,s).cold?'Pescar em água fria':'Pescar', text: '', x: s.x, y: s.y };
  }
  startFishing(t) {
    if(!this.items.vara||!allowsHand(this,'vara')){this.toast('Equipe a vara para pescar.',2);return true;}
    const hook = FISH.HOOK.find(k => this.items[k]), bait = FISH.BAIT.find(k => this.items[k]);
    if (!hook) { this.toast('Falta um anzol (de osso ou de ferro).', 2.5); return true; }
    if (!bait) { this.toast('Falta isca. Depois da chuva aparecem minhocas no chão.', 3); return true; }
    if(!stockAvailable(this,'fish',t.spot)){this.toast('Cardume em recuperação. Procure outro ponto ou volte mais tarde.',2.5);return true;}
    this.items[bait]--; if (!this.items[bait]) delete this.items[bait]; this.wearTool('rod', 1);
    const F = fishAt(this,t.spot), wait = F.wait[0] + this.rand() * (F.wait[1] - F.wait[0]);
    this.fishing = { spot: t.spot, t: 0, bite: wait, window: F.window * (1 + 2 * this.sb('pesca')), hook, F };
    this.toast('Linha na água... espere a boia afundar e aperte E.', 2.5); return true;
  }
  fishInput(act, input) {
    const f = this.fishing; if (!f) return;
    if (input.wasPressed('Escape')) { this.fishing = null; this.toast('Recolheu a linha.', 1.5); return; }
    if (!act) return;
    if (f.t < f.bite) { this.fishing = null; this.toast('Puxou cedo demais: a isca se perdeu.', 2.2); return; }
    if (f.t <= f.bite + f.window) {                                     // fisgou!
      if(!takeStock(this,'fish',f.spot)){this.fishing=null;this.toast('O cardume se dispersou. Tente outro ponto.',2.5);return;}
      const n = f.F.meat; this.give('file_peixe', n); this.gain('pesca', 12); this.mark('peixe'); this.recordFauna?.(fishSpecies(f.F),faunaEncounter(this,{kind:'fish',x:f.spot.x,y:f.spot.y})); this.fishing = null;
      this.catchFx = { img: f.F.img, t: 1.4 }; this.toast(`Pegou ${f.F.article||'uma'} ${f.F.label}! +${n} filé${n > 1 ? 's' : ''} de peixe.`, 2.8); return;
    }
  }
  fishStep(dt) {
    const f = this.fishing; if (!f) return; f.t += dt;
    if (f.t > f.bite + f.window) {                                      // passou da hora: o peixe levou a isca
      this.fishing = null; const lost = this.rand() < (FISH.HOOK_LOSS[f.hook] || 0);
      if (lost) { this.items[f.hook]--; if (!this.items[f.hook]) delete this.items[f.hook]; }
      this.toast(lost ? 'O peixe levou a isca e o anzol!' : 'O peixe levou a isca. Fique de olho na boia.', 2.5);
    }
    if (this.catchFx) { this.catchFx.t -= dt; if (this.catchFx.t <= 0) this.catchFx = null; }
  }
  drawFishing(ctx) {
    const f = this.fishing, p = this.player, a = this.assets;
    if (f) { const st = f.t < f.bite - 1.2 ? 0 : f.t < f.bite ? 1 : f.t <= f.bite + f.window ? 2 : 3, bob = st < 2 ? Math.round(Math.sin(this.time * 3)) : 0;
      const hx = p.x + (/left/i.test(p.facing) ? -8 : 8), hy = p.y - 30;
      ctx.strokeStyle = 'rgba(240,240,230,0.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo((hx + f.spot.x) / 2, Math.min(hy, f.spot.y) - 14, f.spot.x, f.spot.y + bob); ctx.stroke();
      const im = a[`boia_${st}`]; if (im) ctx.drawImage(im, Math.round(f.spot.x - im.width / 2), Math.round(f.spot.y - im.height / 2 + bob)); }
    if (this.catchFx) { const im = a[this.catchFx.img]; if (im) { const up = Math.round((1.4 - this.catchFx.t) * 10); ctx.drawImage(im, Math.round(p.x - im.width / 2), Math.round(p.y - 72 - up)); } }
  }
  // ---------- minhocas (depois da chuva) e sombras de peixe (arpão) ----------
  groundStep(dt) {
    if (this.cave) return; const w = this.weather, p = this.player, W = this.world;
    if (w.wet < 0.2 && this.worms.length) this.worms = [];
    else this.worms=this.worms.filter(q=>stockAvailable(this,'worm',q));
    this._wormT -= dt;
    if (w.wet >= 0.35 && !w.raining && this.worms.length < WORM_MAX && this._wormT <= 0) {
      this._wormT = 1.5;
      for (let k = 0; k < 6; k++) { const x = p.x + (this.rand() - 0.5) * 520, y = p.y + (this.rand() - 0.5) * 300, tx = Math.floor(x / TS), ty = Math.floor(y / TS);
        if (tx < 1 || ty < 1 || tx >= W.W - 1 || ty >= W.H - 1) continue; const t = W.terrain[ty * W.W + tx];
        if ((t === TR.GRASS || t === TR.DIRT) && this.footFree(x, y) && dist(x, y, p.x, p.y) > 60 && stockAvailable(this,'worm',{x,y})) { this.worms.push({ x: Math.round(x), y: Math.round(y), ph: this.rand() * 6 }); break; } }
    }
    this._shadowT -= dt; this.shadows = this.shadows.filter(s => (s.life -= dt) > 0&&stockAvailable(this,'fish',s));
    if (this.items.arpao && this.shadows.length < SHADOW_MAX && this._shadowT <= 0) {
      this._shadowT = 2; const F = this.fauna.fields;
      for (let k = 0; k < 10; k++) { const x = p.x + (this.rand() - 0.5) * 520, y = p.y + (this.rand() - 0.5) * 300, tx = Math.floor(x / TS), ty = Math.floor(y / TS);
        if (tx < 1 || ty < 1 || tx >= W.W - 1 || ty >= W.H - 1) continue; const i = ty * W.W + tx;
        if (this.shadowFits(x, y) && F && F.dLand[i] <= 3 && stockAvailable(this,'fish',{x,y})) { const kind = W.waterKind[i]; this.shadows.push({ x: Math.round(x), y: Math.round(y), kind, life: 18 + this.rand() * 10, vx: (this.rand() - 0.5) * 10, vy: (this.rand() - 0.5) * 6 }); break; } }
    }
    for (const s of this.shadows) { const nx = s.x + s.vx * dt, ny = s.y + s.vy * dt, i = Math.floor(ny / TS) * W.W + Math.floor(nx / TS);
      if (this.shadowFits(nx, ny)&&stockAvailable(this,'fish',{x:nx,y:ny})) { s.x = nx; s.y = ny; s.kind=W.waterKind[i]||s.kind; } else { s.vx = -s.vx; s.vy = -s.vy; } }
  }
  // abelhas de uruçu: 10 por colmeia ocupada, 4 de casa e 6 campeiras que procuram flores num raio (js/game/bees.js)
  drawBees(ctx, camX, camY, vw, vh) { drawBeeSwarm(this, ctx, camX, camY, vw, vh); }
  // a sombra é desenhada centrada e tem até ~40x16 px: só vale onde o retângulo inteiro (com folga) é água
  shadowFits(x, y) { const W = this.world, hw = 24, hh = 12;
    for (const [dx, dy] of [[-hw, -hh], [hw, -hh], [-hw, hh], [hw, hh], [0, 0], [-hw, 0], [hw, 0], [0, -hh], [0, hh]]) { const tx = Math.floor((x + dx) / TS), ty = Math.floor((y + dy) / TS);
      if (tx < 0 || ty < 0 || tx >= W.W || ty >= W.H || W.terrain[ty * W.W + tx] !== TR.WATER) return false; } return true; }
  drawGroundLife(ctx) {
    const a = this.assets;
    for (const s of this.shadows) { const im = a[s.kind === WK.SEA ? 'sombra_mar' : s.kind === WK.LAKE ? 'sombra_lago' : 'sombra_rio']; if (!im) continue;
      ctx.globalAlpha = Math.min(1, s.life / 3) * 0.85; ctx.save(); ctx.translate(Math.round(s.x), Math.round(s.y)); if (s.vx < 0) ctx.scale(-1, 1); ctx.drawImage(im, -im.width / 2, -im.height / 2); ctx.restore(); ctx.globalAlpha = 1; }
    for (const w of this.worms) { const im = a[`minhoca_${Math.floor(this.time * 2 + w.ph) % 2}`]; if (im) ctx.drawImage(im, Math.round(w.x - im.width / 2), Math.round(w.y - im.height)); }
  }
  // alvos que não são objetos do mundo: minhoca, sombra de peixe (arpão), água (vara), bicho longe (arco)
  pseudoTarget() {
    const p = this.player, R = 26;
    const w = this.worms.find(o => dist(o.x, o.y, p.x, p.y) < R&&stockAvailable(this,'worm',o)); if (w) return { pseudo: 'worm', ref: w, label: 'Pegar minhoca', text: '', x: w.x, y: w.y };
    if (this.items.arpao&&allowsHand(this,'arpao')) { const s = this.shadows.find(o => dist(o.x, o.y, p.x, p.y) < 56&&stockAvailable(this,'fish',o)); if (s) return { pseudo: 'harpoon', ref: s, label: 'Arpoar', text: '', x: s.x, y: s.y }; }
    return null;
  }
  pseudoAct(t) {
    if(t.pseudo==='freshwaterPlant'){
      const q=!this.cave&&!this.wreck&&!this.boat.sailing&&nearFreshwaterPlant(this.world,this.player);
      if(q&&q.plantIndex===t.plantIndex)this.dialog.show(q.name,q.text);
      return true;
    }
    if (t.pseudo === 'worm') { if(!this.worms.includes(t.ref)||dist(t.ref.x,t.ref.y,this.player.x,this.player.y)>28)return true;
      if(!takeStock(this,'worm',t.ref)){this.worms=this.worms.filter(o=>o!==t.ref);this.toast('Solo em recuperação.',1.8);return true;}
      this.recordFauna?.('minhoca',faunaEncounter(this,{kind:'worm',x:t.ref.x,y:t.ref.y})); this.worms = this.worms.filter(o => o !== t.ref); const n = 1 + this.extra('coleta'); this.give('minhoca', n); this.gain('coleta', 1);
      this.toast(`+${n} minhoca${n > 1 ? 's' : ''} (isca)  (total ${this.items.minhoca})`, 1.8); return true; }
    if (t.pseudo === 'harpoon') { if(!this.items.arpao||!allowsHand(this,'arpao'))return true; const s = t.ref;if(!this.shadows.includes(s)||dist(s.x,s.y,this.player.x,this.player.y)>=56||!stockAvailable(this,'fish',s))return true;
      this.shadows = this.shadows.filter(o => o !== s); this.wearTool('harpoon', 1); this.player.swing = { t: 0, tool: 'harpoon' };
      if (this.rand() < FISH.HARPOON_CHANCE + this.sb('pesca')&&takeStock(this,'fish',s)) { const F = fishAt(this,s); this.give('file_peixe', F.meat); this.gain('pesca', 10); this.mark('peixe'); this.recordFauna?.(fishSpecies(F),faunaEncounter(this,{kind:'fish',x:s.x,y:s.y}));
        this.catchFx = { img: F.img, t: 1.4 }; this.toast(`Arpoou ${F.article||'uma'} ${F.label}! +${F.meat} filé${F.meat > 1 ? 's' : ''}.`, 2.5); }
      else { this.gain('pesca', 2); this.toast('Errou: o peixe sumiu na água.', 2); }
      return true; }
    if (t.pseudo === 'fish') return this.startFishing(t);
    if (t.pseudo === 'water') return this.waterAct(t);
    if (t.pseudo === 'fill') { this.items.cabaca--; if (!this.items.cabaca) delete this.items.cabaca; this.give('cabaca_cheia', 1); this.toast('Encheu a cabaça.', 1.5); return true; }
    if (t.pseudo === 'farm') return this.farmAct(t);
    if (t.pseudo === 'bow') return this.shoot(t.ref);
    return false;
  }
}
