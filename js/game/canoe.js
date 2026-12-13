import {travelOffer,travelOffers} from './regionTravel.js';
// R1 — Canoa (C1/C1.1): embarcar, desgaste, conserto, quebra, tábua, restos e canoa nova.
// Métodos da partida (Session) separados por assunto. São instalados no protótipo da Session por js/game/session.js
// (installMixins): dentro deles, `this` continua sendo a partida — o comportamento é o mesmo de antes da divisão.
import { TILE as TS } from '../world/constants.js';
import { CHARACTERS } from '../data/characters.js';
import { seaRepairRisk } from '../systems/marinePhysics.js';
import { CANOE, canoeBudget } from '../systems/canoeWear.js';
import { WRECK_SPRITES } from '../data/wreckSprites.js';
import { TERRAIN as TRN } from '../world/constants.js';
import { HOME } from './home.js';

export class CanoeMixin {
  // ---- C1: canoa com desgaste, conserto, quebra e canoa nova ----
  showCanoe() { const c = this.canoeObj; if (!c) return; this.delta.removed.delete(c.id); if (!this.objects.includes(c)) { this.objects.push(c); this.index.add(c); if (c.collider) c._crect = this.collision.add(c.collider, c); } }
  hideCanoe() { const c = this.canoeObj; if (!c) return; if (this.objects.includes(c)) this.removeObject(c); if (this.allIds.has(c.id)) this.delta.remove(c.id); }
  makeBuiltCanoe(x, y, show, reinforced=false,sailboat=false) {
    this.boat.reinforced=reinforced;this.boat.sailboat=sailboat;this.boat.cabin=false;const o = this.makeObject({ type: reinforced?'canoe_reinforced':'canoe', x, y }); o.id = `+canoa:${x}:${y}`; this.canoeObj = o; this.boat.obj = o; this.builtCanoe = { x, y };
    if (show) { this.objects.push(o); this.index.add(o); if (o.collider) o._crect = this.collision.add(o.collider, o); this.boat.state = 'beached'; this.boat.x = x; this.boat.y = y; }
    return o;
  }
  // terminal: a canoa achada volta inteira para a praia onde o mundo a gerou
  restoreFoundCanoe() {
    this.rescueBoatPassenger();const b = this.boat; if (b.sailing) { this.player.x = this.world.start.x; this.player.y = this.world.start.y; }
    this.hideCanoe(); this.wreck = null; this.task = null; this.builtCanoe = null; this.player.wading = false;
    b.reinforced=false;b.sailboat=false;b.cabin=false;b.cargo={items:{},dur:{},cargo:true};this.canoeObj = this.foundCanoe; b.obj = this.foundCanoe; if (this.foundCanoe) { this.showCanoe(); b.state = 'beached'; b.x = this.foundCanoe.x; b.y = this.foundCanoe.y; } else b.state = 'none';
    const max = canoeBudget(this.world, false); this.canoe = { max, dur: max, built: false, repairs: 0, broken: false, warned: 0 };
  }
  // dá para consertar? (canoa abaixo de 90% e material na mochila) — só então o E abre o menu; senão embarca direto
  canRepair() { return this.canoeFrac < 0.9 && Object.entries(this.repairProfile().cost).every(([k, q]) => (this.items[k] || 0) >= q); }
  get canoeName() { return this.canoe.sailboat?'Veleiro':this.canoe.reinforced?'Canoa reforçada':this.canoe.built?'Canoa nova':'Canoa velha'; }
  // Bancada náutica: a mesma bancada de trabalho, mas em terra e perto de água navegável.
  nearBoatBench(reinforced=false) {
    if(this.cave||this.boat.sailing||this.player.swimming||this.wreck)return false;
    if(this.cheatBench)return true; // terminal de desenvolvimento
    const p=this.player;
    return this.homes.some(h=>h.type==='bancada'&&!h.inHouse&&Math.hypot(h.x-p.x,h.y-p.y)<=HOME.BENCH_R&&!this.boat.isWater(h.x,h.y-1)&&!!this.boat.launchPoint(h.x,h.y,reinforced,false));
  }
  canOfferUpgrade() { const b=this.boat;return this.canoe.built&&!!this.builtCanoe&&!this.canoe.reinforced&&!this.canoe.broken&&!this.cave&&!this.player.swimming&&['beached','moored'].includes(b.state)&&Math.hypot(this.player.x-b.x,this.player.y-b.y)<94; }
  upgradeReason() {
    if(!this.canOfferUpgrade())return 'Canoa indisponível';
    if(!this.nearBoatBench(true))return 'Precisa de bancada perto de água navegável';
    if(!this.items.machado_ferro&&!this.items.machado_platina)return 'Precisa de machado de ferro ou superior';
    if(!Object.entries(CANOE.UPGRADE).every(([k,q])=>(this.items[k]||0)>=q))return '10 madeiras nobres, 2 madeiras, 4 barras de ferro e 2 cordas';
    const b=this.boat;if(b.state==='beached'){const r=this.canPlace('canoe_reinforced',b.x,b.y,this.canoeObj);if(!r.ok)return r.why;}else if(!b.fits(b.x,b.y,true))return 'Ancore em água mais aberta';
    return '';
  }
  upgradeCanoe() {
    const why=this.upgradeReason();if(why){this.toast(why,3);return false;}
    const b=this.boat,c=this.canoe,{x,y,dir,state}=b,old=this.builtCanoe,frac=this.canoeFrac;
    for(const [k,q] of Object.entries(CANOE.UPGRADE)){this.items[k]-=q;if(!this.items[k])delete this.items[k];}
    this.hideCanoe();this.makeBuiltCanoe(old.x,old.y,state==='beached',true);Object.assign(b,{x,y,dir,state});
    c.reinforced=true;c.max=Math.min(100000000,c.max*CANOE.REINFORCED_MULT);c.dur=Math.min(c.max,c.max*(frac+.25));c.warned=CANOE.WARN.filter(t=>this.canoeFrac<t).length;
    this.gain('construcao',10);this.mark?.('reforcar_canoa');this.toast('Canoa reforçada pronta!',3);return true;
  }
  get canoeFrac() { return this.canoe.max ? this.canoe.dur / this.canoe.max : 0; }
  repairProfile(atSea=this.boat.sailing){const R=CANOE.REPAIR,h=!atSea&&this.portForBoat?.();return {...R,place:atSea?'mar':h?h.level===2?'estaleiro':'píer':'praia',cost:{madeira:h?1:2,corda:1},frac:h?.level===2?.5:.25,minutes:atSea?60:(h?h.level===2?10:15:30)*(this.player?.def?.talent?.landRepairTime??1)};}
  repairRisk(){return seaRepairRisk(this.seaForces,this.sb('navegacao'),this.fires.heavyRain(this.weather.now),this.canoe.sailboat,this.canoe.reinforced);}
  repairGain(R=this.repairProfile()) { const c = this.canoe; return c.max * R.frac * (c.built ? 1 : Math.pow(CANOE.REPAIR.decay, c.repairs)); }
  canoeStoragePoint(){
    const b=this.boat,p=this.player;
    if(this.cave||this.wreck||p.swimming||p.wading||!this.canoe.built||this.canoe.broken||b.state!=='moored'||b.sailboat||this.boatPassengers().length||Math.hypot(p.x-b.x,p.y-b.y)> (b.reinforced?94:76))return null;
    const t=this.tide;
    for(let r=30;r<=70;r+=8)for(let i=0;i<16;i++){
      const a=i*Math.PI/8,x=Math.round(p.x+Math.cos(a)*r),y=Math.round(p.y+Math.sin(a)*r);
      if(Math.hypot(x-b.x,y-b.y)>110||this.harborWalkable(x,y-1)||t?.potential(t.index(x,y-1))||!this.footFreeOnLand(x,y))continue;
      const d=b.reinforced?45:30;
      if([-d,0,d].some(dx=>[-14,0].some(dy=>!this.footFreeOnLand(x+dx,y+dy)||t?.potential(t.index(x+dx,y+dy-1)))))continue;
      if(!this.canPlace(b.reinforced?'canoe_reinforced':'canoe',x,y,this.canoeObj).ok)continue;
      // Ponto de relançamento permanente, inclusive na maré baixa.
      const cb=b.tidalWater;b.tidalWater=null;let launch;try{launch=b.launchPoint(x,y,b.reinforced,false);}finally{b.tidalWater=cb;}
      if(launch)return {x,y};
    }
    return null;
  }
  storeCanoe(){
    const q=this.canoeStoragePoint();if(!q){this.toast('Sem área seca livre para guardar a canoa.',3);return false;}
    const b=this.boat,reinforced=b.reinforced;this.hideCanoe();this.makeBuiltCanoe(q.x,q.y,true,reinforced);this.interaction.target=null;
    this.toast('Canoa guardada em terra. O casco permanece como estava.',3);return true;
  }
  openCanoeMenu(atSea) {
    const c = this.canoe, b = this.boat, R = this.repairProfile(atSea), cost = Object.entries(R.cost), has = cost.every(([k, q]) => (this.items[k] || 0) >= q);
    const pct = Math.round(this.canoeFrac * 100), gain = Math.round(this.repairGain(R) / c.max * 100), opts = [];
    if (!atSea) opts.push({ label: 'Embarcar', hint: b.grounded?'Aguarde a maré alta':b.canNavigate ? '' : 'precisa do remo', disabled: !b.canNavigate||b.grounded, run: () => { this.interaction.target = { isBoat: true, direct: true }; this.boatAction(); } });
    if(!atSea)opts.push(...this.boatPetOptions());
    if(!atSea&&b.state==='moored'&&c.built&&!b.sailboat){const q=this.canoeStoragePoint();opts.push({label:'Guardar canoa em terra',hint:q?'Preserva o casco':'Sem margem seca livre',disabled:!q,run:()=>this.storeCanoe()});}
    opts.push({ label: atSea ? 'Consertar no mar' : 'Consertar', hint: `${R.cost.madeira} madeira + 1 corda · +${gain}% · ${R.minutes} min · ${R.place}${atSea?', '+Math.round(this.repairRisk()*100)+'% falha':''}`, disabled: !has || c.dur >= c.max, run: () => this.startRepair(atSea) });
    if(b.sailboat)opts.push({label:'Abrir carga',run:()=>this.inventory.openChest(b.cargo)});
    if(!atSea&&this.portForBoat?.())opts.push({label:'Píer / estaleiro',run:()=>this.openHarbor(this.portForBoat())});
    if(!atSea&&this.canOfferUpgrade()){const why=this.upgradeReason();opts.push({label:'Reforçar casco',hint:why||'Madeira nobre + ferro · 2× capacidade',disabled:!!why,run:()=>this.upgradeCanoe()});}
    this.menu.show(`${this.canoeName} · ${pct}%`, opts);
  }
  startRepair(atSea) {
    const R = this.repairProfile(atSea); if(this.canoe.dur>=this.canoe.max||this.canoe.broken)return false; if (!Object.entries(R.cost).every(([k, q]) => (this.items[k] || 0) >= q)) { this.toast('Faltam materiais para consertar.', 2.5); return false; }
    this.task = { kind: 'repair', sea: !!atSea, t: 0, need:R.minutes, profile:R };
    this.toast(atSea ? 'Consertando no mar... (Esc cancela). Pode não dar certo.' : 'Consertando a canoa... (Esc cancela)', 2.5); return true;
  }
  taskStep(gameMin) {
    const k = this.task; if (!k) return; k.t += gameMin; if (k.t < k.need) return;
    this.task = null; if (k.kind === 'build') { this.buildDone(k); return; }                   // 5B: etapa da casa
    const R = k.profile||this.repairProfile(k.sea), c = this.canoe;
    if(!Object.entries(R.cost).every(([it,q])=>(this.items[it]||0)>=q)){this.toast('Reparo cancelado: faltam materiais.');return;}
    for (const [it, q] of Object.entries(R.cost)) { this.items[it] -= q; if (!this.items[it]) delete this.items[it]; }
    if (k.sea && (this.rng || Math.random)() < this.repairRisk()) { this.toast('O conserto no mar não deu certo. A madeira e a corda se perderam.', 3); return; }
    const g = this.repairGain(R); c.dur = Math.min(c.max, c.dur + g); c.repairs++; this.gain('navegacao', 8); if(['píer','estaleiro'].includes(R.place))this.mark?.('reparo_porto'); c.warned = CANOE.WARN.filter(t => this.canoeFrac < t).length;
    this.toast(`${this.canoeName} ${c.sailboat?'consertado':'consertada'}: +${Math.round(g / c.max * 100)}% (agora ${Math.round(this.canoeFrac * 100)}%).${c.built ? '' : ' A madeira velha aguenta cada vez menos.'}`, 3);
  }
  wearCanoe(d, rowDistance=d) {
    const c = this.canoe; if (c.broken || d <= 0) return; d *= 1 - this.sb('navegacao'); c.dur = Math.max(0, c.dur - d);
    this._rowAcc = (this._rowAcc || 0) + Math.max(0,rowDistance); if (this._rowAcc >= 150) { this._rowAcc -= 150; this.gain('navegacao', 1); this.mark('remar'); }   // S3
    const n = CANOE.WARN.filter(t => this.canoeFrac < t).length;
    if (n > c.warned) { c.warned = n; const pct = Math.round(CANOE.WARN[n - 1] * 100);
      this.toast(n === CANOE.WARN.length ? `A canoa está se desfazendo (${pct}%)! Volte para a terra ou conserte.` : `A canoa está gasta: ${pct}% restante.`, 3.5); }
    if (c.dur <= 0) this.breakCanoe();
  }
  // a canoa se parte. No mar: agarrado a uma tábua, a correnteza leva até a praia mais próxima (se der); longe demais: morre.
  breakCanoe() {
    const b = this.boat, c = this.canoe, p = this.player, sea = b.sailing;
    const at = b.state === 'beached' && this.canoeObj ? { x: this.canoeObj.x, y: this.canoeObj.y, land: true } : { x: b.x, y: b.y, land: false };
    this.rescueBoatPassenger();if(Object.keys(b.cargo?.items||{}).length){this.toast('A carga se perdeu no naufrágio.',4);b.cargo={items:{},dur:{},cargo:true};}b.cabin=false;c.dur = 0; c.broken = true; this.task = null; this.menu.close();
    this.hideCanoe(); this.canoeObj = null; b.obj = null; b.state = 'none'; b.moving = false; this.builtCanoe = null;
    if (!sea) {                                                       // em terra: a canoa partida fica na praia; ancorada: pedaços boiando
      if (at.land) this.addWreck('wreck_hull', at.x, at.y); else this.debris = { x: at.x, y: at.y, t: 0 };
      this.toast('A canoa se desfez.', 2.5); return;
    }
    this.debris = { x: p.x, y: p.y, t: 0 };                           // pedaços boiando onde ela quebrou (some sozinho)
    const r = this.shorePath(p.x, p.y), reach = 15 + this.vitals.energy * 0.35;   // tiles que você aguenta boiar (energia cheia: 50)
    if (!r || r.tiles > reach) {
      this.die({ at: r ? r.land : { x: this.world.start.x + 24, y: this.world.start.y }, text: 'A canoa se partiu longe da costa. Sem forças para chegar à praia, você afundou...' });
      return;
    }
    this.wreck = { path: r.path, i: 1, t: 0 }; p.wading = true; p.swing = null; this.interaction.target = null;
    this.toast('A canoa se partiu! Agarrado a uma tábua, a correnteza te leva para a praia.', 3.5);
  }
  // caminho pela água (8 direções) até a água colada numa terra onde dá para pisar
  shorePath(x, y) {
    const w = this.world, W = w.W, H = w.H, T = w.terrain, tx = Math.floor(x / TS), ty = Math.floor(y / TS);
    if(!Number.isFinite(x)||!Number.isFinite(y)||tx<0||ty<0||tx>=W||ty>=H)return null;
    const prev = new Int32Array(W * H).fill(-1), q = new Int32Array(W * H); let qh = 0, qt = 0; const s = ty * W + tx; prev[s] = s; q[qt++] = s;
    while (qh < qt) {
      const i = q[qh++], cx = i % W, cy = (i / W) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = cx + dx, ny = cy + dy; if (nx < 1 || ny < 1 || nx >= W - 1 || ny >= H - 1) continue;
        const j = ny * W + nx; if (T[j] === TRN.WATER) continue; const lx = nx * TS + 16, ly = ny * TS + 22; if (!this.footFreeOnLand(lx, ly)) continue;
        const path = []; for (let k = i; ; k = prev[k]) { path.push({ x: (k % W) * TS + 16, y: ((k / W) | 0) * TS + 18 }); if (k === s) break; }
        path.reverse(); path.push({ x: lx, y: ly }); return { path, tiles: path.length - 1, land: { x: lx, y: ly } }; }
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const j = ny * W + nx; if (prev[j] >= 0 || T[j] !== TRN.WATER) continue; prev[j] = i; q[qt++] = j; }
    }
    return null;
  }
  wreckStep(dt) {
    const k = this.wreck, p = this.player; let m = 50 * dt;                  // a correnteza carrega devagar (50 px/s)
    this.vitals.energy = Math.max(0, this.vitals.energy - 1.0 * dt);
    while (m > 0 && k.i < k.path.length) { const t = k.path[k.i], d = Math.hypot(t.x - p.x, t.y - p.y);
      if (d <= m) { p.x = t.x; p.y = t.y; k.i++; m -= d; } else { p.x += (t.x - p.x) / d * m; p.y += (t.y - p.y) / d * m; m = 0; } }
    k.t += dt;
    k.dx = k.i < k.path.length ? k.path[k.i].x - p.x : k.dx; k.dy = k.i < k.path.length ? k.path[k.i].y - p.y : k.dy;
    if (k.i >= k.path.length) { const lp = k.path[k.path.length - 2] || p; this.addWreck('wreck_beach', Math.round((p.x + lp.x) / 2 + 22), Math.round((p.y + lp.y) / 2 + 4), true); this.wreck = null; p.wading = false; p.facing = 'down'; this.toast('Você chegou à praia, exausto. A canoa se perdeu: faça uma nova (I, Fabricar).', 4); }
  }
  // restos da canoa no chão (salvos em delta.added, como as toras); near: procura um lugar livre perto
  addWreck(type, x, y, near = false) {
    if (near) { const ok = (px, py) => this.footFreeOnLand(px, py) && !this.index.near(px - 24, py - 16, px + 24, py + 16, []).some(o => o.hit);
      const c = [[0, 0], [-44, 0], [0, 26], [0, -26], [44, 10], [-44, 20], [30, 30], [-30, -30]].map(([dx, dy]) => [x + dx, y + dy]).find(([px, py]) => ok(px, py)); if (!c) return null; [x, y] = c; }
    const spec = { type, x: Math.round(x), y: Math.round(y) }; spec.id = `+${type}:${spec.x}:${spec.y}`; this.delta.add(spec); return this.addObject(spec, spec.id);
  }
  // boiando agarrado à tábua: sprite próprio por personagem (frente/costas pela direção em que a correnteza leva; 2 quadros de balanço)
  drawWreck(ctx) {
    const p = this.player, k = this.wreck, tag = (CHARACTERS[p.characterId] && CHARACTERS[p.characterId].canoe) || 'f', img = this.assets[`float_${tag}`];
    const back = k && k.dy < 0 && Math.abs(k.dy) > Math.abs(k.dx) * 0.4, f = (back ? 2 : 0) + (Math.floor(this.time * 1.6) % 2), [cw, ch] = WRECK_SPRITES.float.cell;
    if (!img) { p.draw(ctx, this.assets.characters[p.characterId]); return; }
    ctx.drawImage(img, f * cw, 0, cw, ch, Math.round(p.x - cw / 2), Math.round(p.y - ch + 6), cw, ch);
  }
  // pedaços boiando onde a canoa quebrou: somem devagar (60 s reais), não vão no save
  drawDebris(ctx) {
    const d = this.debris, im = this.assets.wreck_float; if (!d || !im) return; const a = Math.max(0, 1 - d.t / 60); if (a <= 0) { this.debris = null; return; }
    const bob = Math.round(Math.sin(this.time * 2) * 1); ctx.globalAlpha = a; ctx.drawImage(im, Math.round(d.x - im.width / 2 + d.t * 0.4), Math.round(d.y - im.height / 2 + bob)); ctx.globalAlpha = 1;
  }
  drawTask(ctx, vw, vh) {
    const k = this.task; if (!k) return; const f = Math.min(1, k.t / k.need), w = 120, x = Math.round((vw - w) / 2), y = vh - 64;
    ctx.fillStyle = 'rgba(24,18,12,0.85)'; ctx.fillRect(x - 4, y - 13, w + 8, 22); ctx.font = '8px monospace'; ctx.fillStyle = '#f3e9d8';
    const t = k.kind === 'build' ? `${k.stage.label}...` : k.sea ? 'Consertando no mar...' : 'Consertando a canoa...'; ctx.fillText(t, x, y - 4);
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x, y, w, 4); ctx.fillStyle = '#d9a066'; ctx.fillRect(x, y, Math.round(w * f), 4);
  }
  drawSailPlayer(ctx){const b=this.boat,p=this.player,q=b.sailSeat(b.cabin?-16:48,0);ctx.save();ctx.translate(q.x-p.x,q.y-p.y);p.draw(ctx,this.assets.characters[p.characterId]);ctx.restore();}
  // E: pegar o remo, embarcar, desembarcar. Devolve true se tratou a tecla.
  boatAction() {
    const t = this.interaction.target, b = this.boat;
    if(t?.isHarbor&&this.nearHarbor()){this.openHarbor(this.nearHarbor());return true;}
    if(b.sailing&&b.sailboat){const opts=[{label:b.cabin?'Sair da cabine':'Entrar na cabine',hint:'Abrigo · vela recolhida na cabine',run:()=>{b.cabin=!b.cabin;b.moving=false;}},{label:'Abrir carga',run:()=>this.inventory.openChest(b.cargo)},{label:'Atracar / desembarcar',disabled:b.cabin||!b.landingPoint((x,y)=>this.footFreeOnLand(x,y)),run:()=>{if(!this.disembarkWithPet())this.toast('Sem espaço seguro para todos.',3);}}];for(const o of travelOffers(this))if(o.plan)opts.push({label:o.label,hint:o.blocked||o.advice||'',disabled:!!o.blocked,run:()=>{const now=travelOffer(this,o.plan.to);if(now&&!now.blocked)this.travelRequest=now;}});if(this.canRepair())opts.push({label:'Consertar',run:()=>this.openCanoeMenu(true)});this.menu.show('Veleiro · '+Math.round(this.canoeFrac*100)+'% casco',opts);return true;}
    if (b.sailing) {
      if(b.grounded){if(this.disembarkWithPet())this.toast('Você saiu da canoa encalhada.',3);else this.toast('Aguarde a maré alta: não há desembarque seguro.',3);return true;}
      const offers=travelOffers(this);
      if(offers.length){
        const options=[];
        for(const offer of offers){
          if(offer.plan)options.push({label:(offer.visited?'Voltar: ':'Navegar: ')+offer.name,hint:offer.blocked||(this.boatPassenger()?'A bordo: '+this.boatPassenger().companion.name+(this.companionList().length>1?' · outro fica':''):this.companionList?.().length?'Pets em terra ficam aqui':offer.advice|| (offer.visited?'Visitada':'Nova região')),disabled:!!offer.blocked,run:()=>{const now=travelOffer(this,offer.plan.to);if(now&&!now.blocked)this.travelRequest=now;else this.toast('Rota indisponível.',3);}});
          else options.push({label:'Fim do mundo navegável',disabled:true});
        }
        if(this.canRepair())options.push({label:'Consertar canoa',run:()=>this.openCanoeMenu(true)});
        options.push({label:'Cancelar',run:()=>{}});
        this.menu.show('Travessia · '+Math.round(this.canoeFrac*100)+'% casco',options);this.menu.kind='travel';return true;
      }
      if (this.disembarkWithPet()) { this.toast('Você desembarcou. A canoa fica ancorada aqui.', 2.5); return true; }
      if (this.canRepair()) { this.openCanoeMenu(true); return true; }
      this.toast('Chegue mais perto da terra para desembarcar.', 2); return true;
    }
    if (t && t === this.paddleObj) { b.hasPaddle = true; this.removeObject(t); this.delta.remove(t.id); this.toast('+1 remo. Agora dá para usar a canoa.', 2.5); return true; }
    if (t && (t === this.canoeObj || t.isBoat)) {
      if ((b.grounded || (b.state==='moored'&&this.canoe.built&&this.canoeStoragePoint()) || b.sailboat || this.portForBoat?.() || this.canRepair() || this.boatPetChoices().length || (this.canOfferUpgrade() && this.nearBench())) && !t.direct) { this.openCanoeMenu(false); return true; }   // gasta e com material: menu (embarcar / consertar)
      if(b.grounded){this.toast('Aguarde a maré alta para navegar.',3);return true;}
      if (!b.canNavigate) return false;                                              // sem remo: mostra o texto da canoa
      if (b.board(this.player)) {
        if (this.canoeObj && this.objects.includes(this.canoeObj)) { this.removeObject(this.canoeObj); this.delta.remove(this.canoeObj.id); }
        this.toast(b.sailboat?'À vela! WASD navega; E abre ações do veleiro.':'Remando! WASD move, E perto de terra desembarca.', 3); return true;
      }
      this.toast('A água aqui é rasa demais para a canoa.', 2); return true;
    }
    return false;
  }
}
