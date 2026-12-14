// 0.1.6 — Hidratação e veneno (a regra está em js/systems/vitals.js).
//   Beber: de frente para água doce (rio, lago, vau) ou para a margem alagada da CHEIA; na talha da casa; ou a cabaça com água (mochila).
//   Água do MAR: dá para beber, mas piora a sede.
//   Água é um alvo único: se há mais de uma coisa a fazer (beber, encher a cabaça, pescar), o E abre um menu pequeno.
//   Veneno: sai com tempo, descanso e comida; cataplasma (erva + argila) dobra a velocidade; esforço piora (ver Vitals).
import { TILE as TS, TERRAIN as TR, WATER_KIND as WK } from '../world/constants.js';
import { VITALS } from '../systems/vitals.js';
import { ITEMS } from '../data/items.js';

export class HydrationMixin {
  // que água está logo à frente? { kind: 'fresh'|'sea', x, y } ou null. Cheia (margem alagada) conta como água de rio.
  waterAhead() {
    if (this.cave || this.boat.sailing || this.wreck) return null;
    const p = this.player, [fx, fy] = p.facingVec, w = this.world;
    for (const d of [28, 44]) {
      const x = p.x + fx * d, y = p.y + fy * d - 4, tx = Math.floor(x / TS), ty = Math.floor(y / TS); if (tx < 0 || ty < 0 || tx >= w.W || ty >= w.H) continue;
      if(this.harborWalkable?.(x,y))continue;
      const i = ty * w.W + tx;
      if (w.terrain[i] === TR.WATER) return { kind: w.brackish?.[i] ? 'brackish' : (w.waterKind[i] || WK.SEA) === WK.SEA ? 'sea' : 'fresh', x: Math.round(x), y: Math.round(y) };
      if(this.tideDepthAt?.(x,y+1))return {kind:'brackish',x:Math.round(x),y:Math.round(y)};
      if (this.floodedAt && this.floodedAt(i)) return { kind: 'fresh', x: Math.round(x), y: Math.round(y) };
    }
    return null;
  }
  // alvo de água: beber / encher a cabaça / pescar
  waterTarget() {
    const s = this.waterAhead(); if (!s) return null;
    const v = this.vitals, opts = [], thirsty = v.water < VITALS.DRINK_FULL;
    if (thirsty || s.kind !== 'fresh') opts.push({ op: 'drink', label: s.kind === 'brackish' ? 'Beber água salobra' : s.kind === 'sea' ? 'Beber água do mar' : 'Beber água', hint: s.kind !== 'fresh' ? 'não potável: piora a sede' : `+${VITALS.RIVER_SIP}`, kind: s.kind });
    const fill = s.kind === 'fresh' ? this.fillTarget() : null, fish = this.fishTarget();
    if (fill) opts.push({ op: 'fill', label: 'Encher a cabaça', hint: 'água doce', t: fill });
    if (fish) opts.push({ op: 'fish', label: fish.label, t: fish });
    if (!opts.length) return null;
    // só pesca ou só encher: mantém o comportamento de antes (alvo próprio)
    if (opts.length === 1 && opts[0].t) return opts[0].t;
    if (s.kind === 'sea' && !thirsty && opts.length === 1) return null;        // mar com sede cheia e nada a fazer: não oferece
    return { pseudo: 'water', opts, spot: s, label: opts.length === 1 ? opts[0].label : 'Água…', text: '', x: s.x, y: s.y };
  }
  waterAct(t) {
    const run = (o) => o.op === 'drink' ? this.drinkWater(o.kind) : o.op === 'fill' ? this.pseudoAct(o.t) : this.pseudoAct(o.t);
    if (t.opts.length === 1) return run(t.opts[0]) || true;
    this.menu.show('Água', t.opts.map(o => ({ label: o.label, hint: o.hint, run: () => run(o) }))); return true;
  }
  drinkWater(kind) {
    const v = this.vitals; if (kind === 'fresh' && v.water >= VITALS.DRINK_FULL) { this.toast('Você não está com sede.', 1.8); return true; }
    if (this._drinkCd > this.time) return true; this._drinkCd = this.time + 0.5;
    const d = v.drink(kind==='brackish'?'sea':kind);
    if (kind === 'brackish') this.toast('Água salobra! Não é potável. Procure água doce.',3);
    else if (kind === 'sea') this.toast(`Água salgada! A sede piorou (${Math.round(d)} hidratação). Beba de rio ou lago.`, 3);
    else this.toast(`Você bebeu água (+${Math.round(d)} hidratação).`, 1.8);
    return true;
  }
  // mochila: cabaça com água (beber) e cataplasma (cura)
  useDrinkItem(k) {
    const v = this.vitals, it = ITEMS[k]; if (v.water >= VITALS.DRINK_FULL) { this.toast('Você não está com sede.', 1.8); return false; }
    const d = v.drink('fresh', it.drink); this.items[k]--; if (!this.items[k]) delete this.items[k]; this.give('cabaca', 1);
    this.toast(`Você bebeu da cabaça (+${Math.round(d)} hidratação).`, 2); return true;
  }
  useCureItem(k) {
    const v = this.vitals; if (v.poison <= 0) { this.toast('Você não está envenenado.', 1.8); return false; }
    if (v.poultice > 0) { this.toast('A cataplasma já está fazendo efeito.', 1.8); return false; }
    v.applyPoultice(); this.items[k]--; if (!this.items[k]) delete this.items[k];
    this.toast('Cataplasma na picada: o veneno sai 2x mais rápido por ~4 h. Descanse e coma.', 3.5); return true;
  }
  // morder / ferroar: dose de veneno; avisos
  envenenar(dose, text) {
    const v = this.vitals; v.poisonBy(dose); this.toast(text || 'Você foi picado! Está envenenado: descanse, coma e não se esforce (andar pode).', 4);
  }
  // animais perigosos: aviso (chocalho/pinças) e picada. Quem está na canoa ou nadando não é alcançado.
  faunaEvents() {
    for (const ev of this.fauna.drainEvents()) {
      const A = ev.a.def.ambush, safe = this.boat.sailing || this.player.swimming || this.wreck || this.sleeping;
      if(!safe&&['warn','bite','catWarn','catStrike','boaWarn','boaBite'].includes(ev.kind))this.cancelRest();
      if(ev.kind==='anacondaWarn'||ev.kind==='anacondaBite'){
        if(!this.boat.sailing&&!this.wreck&&!this.sleeping&&!this.cave){
          this.cancelRest();
          if(ev.kind==='anacondaWarn')this.toast('A sucuri ergueu a cabeça. Afaste-se!',3);
          else{this.vitals.hp=Math.max(0,this.vitals.hp-16);if(this.vitals.dead)this.vitals.cause='sucuri';this.hitFx={x:this.player.x,y:this.player.y-12,t:.25};this.toast('A sucuri mordeu para se defender. Não há veneno.',3);}
        }continue;
      }
      if(ev.kind==='caimanWarn'||ev.kind==='caimanBite'){
        if(!this.boat.sailing&&!this.wreck&&!this.sleeping&&!this.cave){
          this.cancelRest();
          if(ev.kind==='caimanWarn')this.toast('Jacaré em posição de ataque! Afaste-se da margem.',3);
          else{this.vitals.hp=Math.max(0,this.vitals.hp-24);if(this.vitals.dead)this.vitals.cause='jacare';this.hitFx={x:this.player.x,y:this.player.y-12,t:.25};this.toast('O jacaré deu um bote!',3);}
        }continue;
      }
      if(ev.kind==='catWarn'){if(!safe)this.toast('O felino está acuado. Afaste-se devagar!',3);continue;}
      if(ev.kind==='catStrike'){if(!safe){this.vitals.hp=Math.max(0,this.vitals.hp-22);if(this.vitals.dead)this.vitals.cause='felino';this.hitFx={x:this.player.x,y:this.player.y-12,t:.25};this.toast('O felino atacou para se defender!',3);}continue;}
      if(ev.kind==='boaWarn'){if(!safe)this.toast('A jiboia ergueu a cabeça. Afaste-se com cuidado.',3);continue;}
      if(ev.kind==='boaBite'){if(!safe){this.vitals.hp=Math.max(0,this.vitals.hp-8);if(this.vitals.dead)this.vitals.cause='jiboia';this.hitFx={x:this.player.x,y:this.player.y-12,t:.25};this.toast('A jiboia mordeu para se defender. Não há veneno.',3);}continue;}
      if(ev.kind==='ucaRetreat'){if(!safe)this.mark('uca');continue;}
      if (ev.kind === 'warn') { if (!safe) this.toast(A.warnText, 3); }
      else if (ev.kind === 'bite' && !safe) { this.envenenar(A.dose, A.biteText); this.hitFx = { x: this.player.x, y: this.player.y - 12, t: 0.25 }; }
    }
  }
  // avisos de sede e de veneno (chamado a cada quadro com o relógio rodando)
  hydrationWarn() {
    const v = this.vitals; if (v.dead) return;
    const low = v.water < VITALS.LOW_WATER, zero = v.water <= 0;
    if (zero && !this._warnW0) this.toast('Desidratado: você perde vida e não se recupera. Beba água doce!', 4); this._warnW0 = zero;
    if (low && !zero && !this._warnW) this.toast('Você está com sede. Beba água de rio ou lago (nunca do mar).', 3.5); this._warnW = low && !zero;
    const zc = this.inCaatinga(); if (zc && !this._wasZ) this.toast('Caatinga: calor e pouca água. Leve a cabaça cheia e cuidado com cobras.', 4); this._wasZ = zc;
    if (v.poisoned) { v.poisoned = false; }
    if (v.cured) { v.cured = false; this.toast('O veneno passou.', 3); }
    const hi = v.poison >= 90; if (hi && !this._warnP) this.toast('O veneno está forte! Pare de se esforçar: só andar, descanse e coma.', 4); this._warnP = hi;
  }
  deathCause() { const c = this.vitals.cause; return c === 'sucuri' ? 'Uma sucuri derrubou você.' : c === 'jacare' ? 'Um jacaré derrubou você.' : c === 'felino' ? 'Um grande felino derrubou você.' : c === 'jiboia' ? 'A mordida da jiboia derrubou você.' : c === 'hipotermia' ? 'O frio extremo derrubou você.' : c === 'hipertermia' ? 'O calor extremo derrubou você.' : c === 'abelhas' ? 'As ferroadas do enxame derrubaram você.' : c === 'veneno' ? 'O veneno venceu suas forças.' : c === 'sede' ? 'A sede e o calor derrubaram você.' : c === 'fome' ? 'A fome derrubou você.' : ''; }
}
