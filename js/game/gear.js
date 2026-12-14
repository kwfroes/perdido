import {cancelBroodAt} from '../systems/ecology.js';
import { allowsHand } from './activeHand.js';
// 0.2.1 — Equipamento (cabeça e corpo), ninho de calango (cavar ovos enterrados) e a caveira de boi.
//   Cabeça: capacete de caveira (caveira + corda + 2 folhas): o calor da Caatinga pesa metade (+15% de sede em vez de +30%) e a chuva tira 15% menos de resistência.
//   Corpo: capa de folhas (8 folhas + 2 cordas): a resistência cai 40% mais devagar na chuva e 25% na trovoada.
//   Vestir: I > item > Usar (de novo: tira). O item continua na mochila (se ela se perde na morte, o equipamento vai junto). Só o ícone aparece (o personagem não muda de desenho).
//   Ninho de calango (só na CHUVA: Chuvas e Trovoadas): terra mexida; com uma pá (madeira ou ferro) rende de 2 a 8 ovos (fixos por ninho, pela semente). O ninho cavado só volta
//   no ano seguinte (112 dias). Ovo cru faz mal (-3 de vida): asse na fogueira. Ingrediente da lenda Calango ligeiro.
import { ITEMS } from '../data/items.js';
import { gearFactors } from '../systems/vitals.js';

export const SLOT_LABEL = { head: 'cabeça', body: 'corpo', feet: 'pés' };
export function validGear(equip,items) {
  const e={}; for(const slot of ['head','body','feet']){const k=equip?.[slot];e[slot]=k&&items?.[k]>0&&ITEMS[k]?.use==='wear'&&ITEMS[k].slot===slot?k:null;}return e;
}
// Carta local: luneta funciona apenas com luz e visibilidade, fora de interiores e da cabine.
export function surveyRadius(items,{hour=0,rain=0,snow=false,indoors=false,swimming=false}={}) {
  return items?.luneta>0&&hour>=6&&hour<18&&rain<.3&&!snow&&!indoors&&!swimming?5:3;
}
export class GearMixin {
  // valida o que está vestido (o item pode ter ido embora) e atualiza os fatores dos status
  gearSync() {
    Object.assign(this.equip,validGear(this.equip,this.items));
    this.vitals.gear = gearFactors(this.equip);
  }
  surveyRadius() {
    // A primeira revelação usa o mesmo clima das próximas atualizações.
    if(!this.weather.now){this.weather.update(this.clock.minutes,0);this.weather.setSnow(this.climateLocal?.().snow);}
    const w=this.weather.now;
    return surveyRadius(this.items,{hour:this.clock.info.hour,rain:w?.rain,snow:w?.snow,indoors:!!(this.cave||this.boat.cabin),swimming:!!this.player.swimming});
  }
  useWearItem(k) {
    const slot = ITEMS[k]?.slot, e = this.equip;
    if(!SLOT_LABEL[slot]||ITEMS[k]?.use!=='wear'||!(this.items[k]>0))return false;
    if (e[slot] === k) { e[slot] = null; this.gearSync(); this.toast(`Você tirou: ${ITEMS[k].label.toLowerCase()}.`, 2); return true; }
    e[slot] = k; this.gearSync();
    this.toast(`Você vestiu: ${ITEMS[k].label.toLowerCase()} (${SLOT_LABEL[slot]}).`, 2.4); return true;
  }
  // ---- ovo de coruja: o ninho (toco) tem de 1 a 3 ovos ----
  takeOwlEgg(p) {
    if (p.empty) return true;
    p.taken = (p.taken || 0) + 1; p.empty = p.taken >= (p.n || 1); this.delta.harvest.set(`ovos:${Math.round(p.x)}:${Math.round(p.y)}`, String(p.taken));
    if(p.empty)cancelBroodAt(this,p);
    this.give('ovo_coruja', 1); this.gain('coleta', 6);
    this.toast(p.empty ? 'Pegou o último ovo do ninho. Vai na Gemada de coruja.' : `Pegou um ovo de coruja (restam ${p.n - p.taken} no ninho). Vai na Gemada de coruja.`, 3.2);
    if (p.empty) this.interaction.target = null; return true;
  }
  // ---- ninho de calango ----
  nestKey(p) { return `ninho:${Math.round(p.x)}:${Math.round(p.y)}`; }
  hasSpade() { return this.items.pa_ferro&&allowsHand(this,'pa_ferro') ? 'spade_iron' : this.items.pa_madeira&&allowsHand(this,'pa_madeira') ? 'spade_wood' : null; }
  nestAction(p) {
    if (p.dug) return { kind: 'leafInfo', label: 'Ninho vazio', why: 'Já cavei este ninho. O calango só bota de novo no ano que vem.' };
    if (!this.hasSpade()) return { kind: 'leafInfo', label: 'Ninho de calango', why: 'Há ovos enterrados aqui. Cave com uma pá (de madeira ou de ferro).' };
    return { kind: 'nest', label: 'Cavar o ninho' };
  }
  digNest(p) {
    const tool = this.hasSpade(); if (!tool || p.dug) return true;
    this.player.swing = { t: 0, tool }; this.wearTool(tool, 1);
    this.delta.harvest.set(this.nestKey(p), String(this.clock.info.day + 112));
    cancelBroodAt(this,p);
    p.dug = true; p.imgKey = p.v % 2 ? 'prop_calango_cova_b' : 'prop_calango_cova_a';
    const n = p.n || 4; this.give('ovo_calango', n); this.gain('coleta', 4);
    this.toast(`+${n} ovos de calango  (total ${this.items.ovo_calango}). Crus fazem mal: asse na fogueira.`, 3.4); return true;
  }
  // estação e dias: o ninho só aparece na chuva; cavado, vira cova até a estação passar
  applyNests(info) {
    if (!this.fauna || !this.fauna.props) return;
    const wet = info.season === 0 || info.season === 3;
    for (const p of this.fauna.props) {
      if (p.kind === 'owl_egg') {                                                       // 0.2.2: ninho de coruja com 1 a 3 ovos; tira um por vez
        const n = p.n || 1, legacy = this.delta.removed.has(`ovo:${Math.round(p.x)}:${Math.round(p.y)}`);   // saves antigos: o ovo único já foi pego
        p.taken = legacy ? n : Math.min(n, parseInt(this.delta.harvest.get(`ovos:${Math.round(p.x)}:${Math.round(p.y)}`) || '0', 10) || 0); p.empty = p.taken >= n;
      } else if (p.kind === 'calango_ninho') {
        const mark = this.delta.harvest.get(this.nestKey(p)); p.dug = !!mark && info.day < +mark;
        p.hidden = !wet; p.imgKey = p.dug ? (p.v % 2 ? 'prop_calango_cova_b' : 'prop_calango_cova_a') : `prop_calango_ninho_${'abc'[p.v % 3]}`;
      } else if (p.kind === 'toca_chao') p.imgKey = `prop_toca_chao_${'abc'[p.v % 3]}`;
    }
  }
}
