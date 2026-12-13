import { INSIDE_OK, STYLES } from './houseIn.js';
// R1 — Estruturas colocáveis (fogueira, forno, canoa nova; depois abrigo, cama, baú e bancada): usar item, prévia, validação e criação.
// Métodos da partida (Session) separados por assunto. São instalados no protótipo da Session por js/game/session.js
// (installMixins): dentro deles, `this` continua sendo a partida — o comportamento é o mesmo de antes da divisão.
import { TILE as TS } from '../world/constants.js';
import { FIRE } from '../systems/fire.js';
import { canoeBudget } from '../systems/canoeWear.js';
import { OBJECT_DEFS } from '../data/objects.js';
import { ITEMS } from '../data/items.js';

export class PlacementMixin {
  // usar o item selecionado na mochila: comer ou colocar no mundo
  useSelected() {
    const cur = this.inventory.listFor(this.items)[this.inventory.sel]; if (!cur) return false;   // lista da categoria atual
    if (ITEMS[cur[0]].place) return this.startPlacing(cur[0]);
    if (ITEMS[cur[0]].use === 'light') { if(this.activeHand&&this.activeHand!=='tocha')this.selectHand('tocha'); return this.lightTorch(); }
    if (ITEMS[cur[0]].use === 'sharpen') return this.sharpen();
    if (ITEMS[cur[0]].use === 'heal') { const v = this.vitals; if (v.hp >= v.maxHp) { this.toast('Sua vida já está cheia.', 1.8); return false; }
      v.hp = Math.min(v.maxHp, v.hp + ITEMS[cur[0]].heal); this.items[cur[0]]--; if (!this.items[cur[0]]) delete this.items[cur[0]]; this.toast(`Você passou o unguento: +${ITEMS[cur[0]].heal} vida.`, 2.2); return true; }
    if (ITEMS[cur[0]].use === 'wear') return this.useWearItem(cur[0]);
    if (ITEMS[cur[0]].use === 'drink') return this.useDrinkItem(cur[0]);
    if (ITEMS[cur[0]].use === 'cure') return this.useCureItem(cur[0]);
    return this.eatSelected();
  }
  startPlacing(k) {
    if (this.boat.sailing) { this.toast('Desembarque para montar.', 2); return false; }
    if (this.player.swimming) { this.toast('Nadando não dá para montar nada.', 2); return false; }
    if (this.cave && this.cave.isHouse) { const t = ITEMS[k].place, ok = INSIDE_OK.has(t) || (t === 'fogueira' && STYLES[this.cave.style].fireInside);
      if (!ok) { this.toast(t === 'fogueira' ? 'Fogueira dentro de casa só na oca. Aqui, use um fogão de barro.' : 'Isso não cabe dentro de casa.', 3); return false; } }
    else if (this.cave && ITEMS[k].place !== 'torch_wall') { this.toast('Aqui dentro não dá: pouco espaço e pouco ar. Só tochas fixas.', 3); return false; }
    this.inventory.open = false; this.placing = { item: k, type: ITEMS[k].place, x: this.player.x, y: this.player.y, ok: false, why: '' }; this.placeTrack();
    this.toast(this.touchMode ? 'Escolha o lugar e toque em ✓.' : 'Escolha o lugar: E coloca, Esc cancela.', 3); return true;
  }
  // posição da prévia: logo à frente do jogador
  placeTrack() {
    const pl = this.placing, p = this.player, [fx, fy] = p.facingVec; if(pl.type==='pier'){this.pierTrack(pl);return;}if(pl.type==='walkway'){this.walkwayTrack(pl);return;}
    const k = pl.type === 'canoe_reinforced' ? 2.3 : pl.type === 'canoe' ? 1.8 : /^(casa_1|oca_1|palafita_1)$/.test(pl.type) ? 2.6 : pl.type === 'abrigo' ? 1.2 : 1; pl.x = Math.round(p.x + fx * 30 * k); pl.y = Math.round(p.y + fy * 22 * k + (fy >= 0 ? 8 : -2));
    if (pl.type === 'abrigo') { const f = this.fires.list.find(f => Math.hypot(f.x - pl.x, f.y - pl.y) < 48); if (f) { pl.x = f.x; pl.y = f.y + 8; } }   // 5B: encaixa em cima da fogueira
    const r = this.canPlace(pl.type, pl.x, pl.y); pl.ok = r.ok; pl.why = r.why;
  }
  canPlace(type, x, y, ignoreObj=null) {
    if(!this.cave&&this.tide?.active&&type!=='palafita_1'){const d=OBJECT_DEFS[type]?.collider,r=/^(casa_1|oca_1|palafita_1)$/.test(type)?72:type==='abrigo'?40:(d?.w||32)/2,h=/^(casa_1|oca_1|palafita_1)$/.test(type)?72:type==='abrigo'?30:(d?.h||20);for(let ty=Math.floor((y-h)/TS);ty<=Math.floor((y-1)/TS);ty++)for(let tx=Math.floor((x-r)/TS);tx<=Math.floor((x+r)/TS);tx++)if(this.tide.potential(this.tide.index(tx*TS+16,ty*TS+16)))return {ok:false,why:'Zona de maré: monte em terra firme.'};}
    if(!this.cave&&type!=='palafita_1'){const c=OBJECT_DEFS[type]?.collider,w=type==='abrigo'?80:c?.w||32,h=type==='abrigo'?30:c?.h||20;if(this.harborOverlaps?.({x:x-w/2,y:y-h,w,h}))return {ok:false,why:'Deixe a plataforma livre.'};}
    if (type === 'abrigo') return this.canPlaceAbrigo(x, y);
    if (/^(casa_1|oca_1|palafita_1)$/.test(type) && !this.cave) {           // 5C.2: base da casa só em terreno limpo
      const b = this.houseBlockers(x, y); if (this.placing) this.placing.blockers = b;
      if (b.length) return { ok: false, why: this.blockerSummary(b) };
    }
    if (type === 'palafita_1') {                                              // palafita: só na beira da água (até 3 tiles)
      const tx = Math.floor(x / TS), ty = Math.floor(y / TS); let near = false;
      for (let dy = -3; dy <= 4 && !near; dy++) for (let dx = -4; dx <= 4; dx++) if (this.world.at(tx + dx, ty + dy) === 3) { near = true; break; }
      if (!near || this.cave) return { ok: false, why: 'A palafita fica na beira de rio, lago ou mar.' };
      const why=this.palafitaReason(x,y);if(why)return {ok:false,why};
    }
    const c = OBJECT_DEFS[type].collider, x0 = x - c.w / 2, y0 = y - c.h, x1 = x + c.w / 2, y1 = y;
    for (const [px, py] of [[x0, y0], [x1, y0], [x0, y1 - 1], [x1, y1 - 1], [x, y - c.h / 2]]) {
      if (px <= 0 || py <= 0 || px >= this.area.W * TS || py >= this.area.H * TS || (this.area.at(Math.floor(px / TS), Math.floor(py / TS)) === 3 && !(type==='palafita_1'&&this.stiltGround(px,py)))) return { ok: false, why: 'Não dá para montar na água.' };
      if (this.area.at(Math.floor(px / TS), Math.floor(py / TS)) === 4) return { ok: false, why: this.cave && this.cave.isHouse ? 'Encostado demais na parede.' : 'Tem rocha no caminho.' };
    }
    for (const r of this.collision.query(x0, y0, x1, y1)) if ((!ignoreObj || r.owner!==ignoreObj) && r.w && x0 < r.x + r.w && x1 > r.x && y0 < r.y + r.h && y1 > r.y) return { ok: false, why: 'Tem alguma coisa no caminho.' };
    const f = this.player.footBox; if (x0 < f.x + f.w && x1 > f.x && y0 < f.y + f.h && y1 > f.y) return { ok: false, why: 'Afaste-se um pouco.' };
    for (const o of this.index.near(x - 24, y - 24, x + 24, y + 24, [])) if (o!==ignoreObj && o.hit && Math.hypot(o.x - x, o.y - y) < 20) return { ok: false, why: 'Perto demais de outra coisa.' };
    if (type === 'canoe' || type === 'canoe_reinforced') {                                                         // canoa nova: na beira, com água para lançar
      const ok = !!this.boat.launchPoint(x,y,type==='canoe_reinforced',false);
      return ok ? { ok: true, why: '' } : { ok: false, why: 'Monte a canoa na beira da água.' };
    }
    const b = this.boat; if (b.state === 'beached' || b.state === 'moored') { const bx = b.state === 'beached' && this.canoeObj ? this.canoeObj.x : b.x, by = b.state === 'beached' && this.canoeObj ? this.canoeObj.y : b.y; if (Math.hypot(bx - x, by - y) < 46) return { ok: false, why: 'Perto demais da canoa.' }; }
    return { ok: true, why: '' };
  }
  // abrigo: não tem colisor (só estacas) e PODE ficar sobre uma fogueira; só não vale na água/rocha nem em cima de outro abrigo
  canPlaceAbrigo(x, y) {
    for (const [px, py] of [[x - 40, y - 2], [x + 40, y - 2], [x, y - 30]]) {
      const t = px > 0 && py > 0 && px < this.area.W * TS && py < this.area.H * TS ? this.area.at(Math.floor(px / TS), Math.floor(py / TS)) : 3;
      if (t === 3) return { ok: false, why: 'Não dá para montar na água.' }; if (t === 4) return { ok: false, why: 'Tem rocha no caminho.' };
    }
    if (this.homes.some(h => h.type === 'abrigo' && Math.hypot(h.x - x, h.y - y) < 70)) return { ok: false, why: 'Já tem um abrigo aqui.' };
    for (const r of this.collision.query(x - 42, y - 6, x + 42, y)) if (r.w && x - 42 < r.x + r.w && x + 42 > r.x && y - 6 < r.y + r.h && y > r.y && !(r.owner && r.owner.type === 'fogueira')) return { ok: false, why: 'As estacas batem em alguma coisa.' };
    return { ok: true, why: '' };
  }
  placeStep(act) {
    const pl = this.placing; if (!act) return; if(pl.type==='pier'){this.placePier(pl);return;}if(pl.type==='walkway'){this.placeWalkway(pl);return;}
    if ((pl.type==='canoe'||pl.type==='canoe_reinforced') && pl.ok) {if(Object.keys(this.boat.cargo?.items||{}).length){this.toast('Esvazie a carga do veleiro antes de substituir.',3);return;}const r=this.canPlace(pl.type,pl.x,pl.y);pl.ok=r.ok;pl.why=r.why;if(!this.items[pl.item]){this.toast('Kit indisponível.',2);return;}}
    if(pl.type==='palafita_1'){const r=this.canPlace(pl.type,pl.x,pl.y);pl.ok=r.ok;pl.why=r.why;if(!this.items[pl.item])return;}
    if (!pl.ok) { this.toast(pl.why || 'Não dá para montar aqui.', 1.8); return; }
    this.items[pl.item]--; if (!this.items[pl.item]) delete this.items[pl.item]; if (!/^casa|^cama|^bau|^bancada|^abrigo/.test(pl.type)) this.gain('construcao', 10);
    if (pl.type === 'fogueira' || pl.type === 'fogao') { const f = this.fires.add(pl.x, pl.y, FIRE.WOOD_MIN); f.kind = pl.type; if (this.cave && this.cave.isHouse) f.scene = this.cave.id; this.attachFire(f);
      if (pl.type === 'fogao') { this.placing = null; this.interaction.target = null; this.toast('Fogão montado. Põe lenha e acende (E). A chuva não apaga.', 2.8); return; } }   // o kit já traz 1 madeira
    else if (pl.type === 'forno') { const f = this.furnaces.add(pl.x, pl.y); this.attachFurnace(f); }
    else if (pl.type === 'canoe' || pl.type === 'canoe_reinforced') {                                                // a canoa antiga (se houver) é desmontada
      const old = !!this.canoeObj || this.boat.state !== 'none'; this.hideCanoe(); this.canoeObj = null; this.boat.state = 'none';
      const reinforced=pl.type==='canoe_reinforced';if(reinforced)this.mark?.('reforcar_canoa');this.makeBuiltCanoe(pl.x, pl.y, true, reinforced); const max = canoeBudget(this.world, true, reinforced);
      this.canoe = { max, dur: max, built: true, reinforced, repairs: 0, broken: false, warned: 0 };
      this.placing = null; this.interaction.target = null; this.toast(`${reinforced?'Canoa reforçada':'Canoa nova'} pronta! Aguenta bem mais que a velha.${old ? ' A antiga foi desmontada.' : ''}`, 3); return;
    }
    else if (OBJECT_DEFS[pl.type] && OBJECT_DEFS[pl.type].dir === 'home') { this.placeHome(pl.type, pl.x, pl.y); this.placing = null; this.interaction.target = null; return; }   // 5B
    else if (pl.type === 'torch_wall') {                                          // tocha fixa: objeto acrescentado ao mapa ativo (mundo ou caverna)
      const spec = { type: 'torch_wall', x: pl.x, y: pl.y }; spec.id = `+torch_wall:${spec.x}:${spec.y}`; this.delta.add(spec); this.addObject(spec, spec.id);
      this.placing = null; this.interaction.target = null; this.toast('Tocha fixa acesa.', 2); return;
    }
    this.placing = null; this.interaction.target = null;
    this.toast(pl.type === 'forno' ? 'Forno montado. Coloque 2 minérios e 1 carvão (E).' : 'Fogueira montada. Chegue perto e acenda (E).', 2.8);
  }
  drawPlacing(ctx) {
    if (this.placing && this.placing.blockers && this.placing.blockers.length && !this.placing.ok) {   // contorno no que atrapalha
      ctx.strokeStyle = 'rgba(240,96,79,0.9)'; ctx.lineWidth = 1;
      for (const o of this.placing.blockers) { const r = o.collider || o.hit || { x: o.x - 8, y: o.y - 8, w: 16, h: 8 }; ctx.strokeRect(Math.round(r.x) - 1.5, Math.round(r.y) - 1.5, r.w + 3, r.h + 3); }
      const f = this.houseFootprint(this.placing.x, this.placing.y); ctx.setLineDash([3, 3]); ctx.strokeStyle = 'rgba(255,220,160,0.6)'; ctx.strokeRect(f.x0 + 0.5, f.y0 + 0.5, f.x1 - f.x0, f.y1 - f.y0); ctx.setLineDash([]); }
    const pl = this.placing; if (!pl) return; if(pl.type==='walkway'){ctx.globalAlpha=.65;this.drawWalkway(ctx,pl);ctx.globalAlpha=1;ctx.strokeStyle=pl.ok?'#6fe07f':'#f0604f';ctx.strokeRect(pl.x-16,pl.y-16,32,32);return;}if(pl.type==='pier'){ctx.globalAlpha=.65;this.drawPier(ctx,{...pl,level:1});ctx.globalAlpha=1;ctx.strokeStyle=pl.ok?'#6fe07f':'#f0604f';ctx.strokeRect(pl.x-(pl.dir%2?64:32),pl.y-(pl.dir%2?32:64),pl.dir%2?128:64,pl.dir%2?64:128);return;} const img = this.assets[pl.type], c = OBJECT_DEFS[pl.type].collider || { w: 84, h: 6 };
    ctx.fillStyle = pl.ok ? 'rgba(90,220,110,0.35)' : 'rgba(230,70,60,0.4)'; ctx.fillRect(pl.x - c.w / 2 - 2, pl.y - c.h - 1, c.w + 4, c.h + 3);
    ctx.globalAlpha = 0.6; ctx.drawImage(img, Math.round(pl.x - img.width / 2), Math.round(pl.y - img.height)); ctx.globalAlpha = 1;
    ctx.strokeStyle = pl.ok ? '#6fe07f' : '#f0604f'; ctx.lineWidth = 1; ctx.strokeRect(Math.round(pl.x - c.w / 2 - 2) + 0.5, Math.round(pl.y - c.h - 1) + 0.5, c.w + 3, c.h + 2);
  }
  // botões ✓ / ✕ do modo toque (na tela)
  drawPlaceButtons(ctx, vw, vh) {
    this.placeHits = null; if (!this.placing) return;
    const y = vh - 34, okR = { x: Math.round(vw / 2) - 40, y, w: 34, h: 24 }, noR = { x: Math.round(vw / 2) + 6, y, w: 34, h: 24 };
    ctx.font = '8px monospace'; ctx.fillStyle = '#f3e9d8'; const tip = this.placing.ok ? `${this.placing.type==='pier'?'Píer':this.placing.type==='walkway'?'Passarela':OBJECT_DEFS[this.placing.type].label}: escolha o lugar` : this.placing.why; ctx.fillText(tip, Math.round(vw / 2 - ctx.measureText(tip).width / 2), y - 5);
    if (!this.touchMode) return;
    for (const [r, t, on] of [[okR, '✓', this.placing.ok], [noR, '✕', true]]) {
      ctx.fillStyle = on ? 'rgba(24,18,12,0.85)' : 'rgba(24,18,12,0.5)'; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.strokeStyle = on ? '#d9a066' : '#6b5a45'; ctx.strokeRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1);
      ctx.font = 'bold 14px monospace'; ctx.fillStyle = t === '✓' ? (on ? '#6fe07f' : '#6b5a45') : '#f0604f'; ctx.fillText(t, r.x + r.w / 2 - ctx.measureText(t).width / 2, r.y + 17);
    }
    this.placeHits = { ok: { x: okR.x - 4, y: okR.y - 6, w: okR.w + 8, h: okR.h + 12 }, cancel: { x: noR.x - 4, y: noR.y - 6, w: noR.w + 8, h: noR.h + 12 } };
  }
}
