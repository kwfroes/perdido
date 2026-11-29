// 0.2.0 — Caatinga: colheitas que dão ÁGUA (umbu, figo-da-índia, fruto de mandacaru, raquete de palmatória).
//   Cada planta tem a sua pausa no save (delta.harvest, chave "<coisa>:<id>" = dia em que volta a dar): umbu 3 dias, figo 3, fruto de mandacaru 3, raquete 5.
//   Estação (js/systems/seasons.js troca o desenho): umbuzeiro com fruto na chuva (Chuvas e Trovoadas); mandacaru florido idem (dá fruto);
//   palmatória: Chuvas flor, Trovoadas fruto; a raquete se corta o ano todo, com lâmina (facão ou adaga: sem os espinhos).
import { ITEMS } from '../data/items.js';

const WAIT = { umbu: 3, figo: 3, mand: 3, raquete: 5 };
export class CaatingaMixin {
  caatReady(what, t) { const m = this.delta.harvest.get(`${what}:${t.id}`); return !m || this.clock.info.day >= +m; }
  hasBlade() { return !!(this.items.facao_ferro || this.items.facao_platina || this.items.adaga); }
  // ação do alvo (ou null se não é planta de colheita da Caatinga)
  caatAction(t) {
    const v = t.viewType || t.type;
    if (v === 'umbuzeiro_chuva') return this.caatReady('umbu', t) ? { kind: 'caat', what: 'umbu', item: 'umbu', n: [2, 4], label: 'Colher umbu' } : { kind: 'leafInfo', why: 'Já colhi os umbus maduros. Volte em uns dias.', label: 'Umbuzeiro' };
    if (v === 'mandacaru_flor') return this.caatReady('mand', t) ? { kind: 'caat', what: 'mand', item: 'fruto_mandacaru', n: [1, 2], label: 'Colher fruto de mandacaru', thorn: true } : { kind: 'leafInfo', why: 'Já tirei os frutos maduros. Volte em uns dias.', label: 'Mandacaru' };
    if (/^palmatoria/.test(v)) {
      if (v === 'palmatoria_fruto' && this.caatReady('figo', t)) return { kind: 'caat', what: 'figo', item: 'figo_india', n: [1, 3], label: 'Colher figo-da-índia', thorn: true };
      return this.caatReady('raquete', t) ? { kind: 'caat', what: 'raquete', item: 'raquete', n: [1, 1], label: this.hasBlade() ? 'Cortar raquete' : 'Palmatória (precisa de lâmina)', blade: true } : { kind: 'leafInfo', why: 'Já cortei as raquetes boas. Volte em uns dias.', label: 'Palmatória' };
    }
    return null;
  }
  caatAct(t, a) {
    if (a.blade && !this.hasBlade()) { this.toast('Os espinhos! Para cortar a raquete sem se ferir, é preciso uma lâmina (facão ou adaga).', 3.5); return true; }
    const n = a.n[0] + Math.floor(this.rand() * (a.n[1] - a.n[0] + 1)) + (a.what === 'raquete' ? 0 : this.extra('coleta'));
    this.delta.harvest.set(`${a.what}:${t.id}`, String(this.clock.info.day + WAIT[a.what]));
    this.give(a.item, n); this.gain('coleta', 3);
    this.toast(`+${n} ${ITEMS[a.item].label.toLowerCase()}  (total ${this.items[a.item]})`, 2.4);
    return true;
  }
}
