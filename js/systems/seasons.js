import {PINHAO_TREES} from '../data/coldObjects.js';
import {pinhaoStateOn,pinhaoWindow} from '../data/calendar.js';
import { OBJECT_DEFS } from '../data/objects.js';
import { FRUIT_ANCHORS } from '../data/fruits.js';
import { treeHash, fruitStateOn, siriguelaView, fruitWindow } from '../data/calendar.js';
import { CAATINGA_VIEW, CAATINGA_WET_ONLY } from '../data/caatingaObjects.js';

// Aplica o calendário às frutíferas do mundo: amadurecimento das frutas (dia a dia) e a "roupa" da siriguela (folhas, galhos nus, flores).
// Só muda o DESENHO e o texto: colisor e posição continuam os do objeto gerado. Barato: roda quando o dia (ou a estação) muda.
const SPECIES_OF = { banana_4: 'banana', coco_4: 'coco', siri_4: 'siri', siri_dry: 'siri', pitanga_bush: 'pitanga' };

export class Seasons {
  constructor(objects, assets, delta = null) {
    this.pinhaos=objects.filter(o=>PINHAO_TREES.has(o.type));
    this.assets = assets; this.delta = delta;            // delta: colheitas (a fruta colhida só volta na próxima safra)
    this.trees = objects.filter(o => SPECIES_OF[o.type]).map(o => {
      o.species = SPECIES_OF[o.type]; o.hash = treeHash(o.x, o.y);
      const anchorsType = o.species === 'siri' ? 'siri_4' : o.type, n = FRUIT_ANCHORS[anchorsType].length;
      o.fruitCount = o.fruitN > 0 ? o.fruitN : 1 + (o.hash >>> 7) % n;          // quantos cachos esta árvore dá (fixo por árvore)
      return o;
    });
    // Caatinga: o mundo guarda a versão SECA; a estação troca o desenho (colisor e posição não mudam)
    this.caat = objects.filter(o => CAATINGA_VIEW[o.type] || CAATINGA_WET_ONLY.has(o.type));
  }
  add(o) { if(PINHAO_TREES.has(o.type)&&!this.pinhaos.includes(o))this.pinhaos.push(o); if ((CAATINGA_VIEW[o.type] || CAATINGA_WET_ONLY.has(o.type)) && !this.caat.includes(o)) this.caat.push(o);
    if (SPECIES_OF[o.type] && !this.trees.includes(o)) { o.species = SPECIES_OF[o.type]; o.hash = treeHash(o.x, o.y); o.fruitCount = 1 + (o.hash >>> 7) % 6; this.trees.push(o); } }
  remove(o) { const p=this.pinhaos.indexOf(o);if(p>=0)this.pinhaos.splice(p,1); const i = this.trees.indexOf(o); if (i >= 0) this.trees.splice(i, 1); const j = this.caat.indexOf(o); if (j >= 0) this.caat.splice(j, 1); }
  img(type, flip) { return (flip ? this.assets.flipped : this.assets)[type]; }
  apply(info) {
    const a = this.assets;
    for(const o of this.pinhaos){
      const h=treeHash(o.x,o.y),win=pinhaoWindow(info.day);
      o.pinhaoN=pinhaoStateOn(info.day,h)&&!this.delta?.harvested(o.id,win)?2+(h>>>8)%4:0;
      o.pinhaoImg=a.pinhao_ground;
    }
    for (const o of this.caat) { const v = CAATINGA_VIEW[o.type]; if (v) o.setView(v[info.season], this.img(v[info.season], o.flip)); else o.hidden = !(info.season === 0 || info.season === 3); }
    for (const o of this.trees) {
      if (o.species === 'siri') {
        const v = siriguelaView(info.season, info.dayOfSeason, o.hash), type = v.leaves ? 'siri_4' : 'siri_dry';
        o.setView(type, this.img(type, o.flip));
        o.fruit = v.leaves ? fruitStateOn('siri', info.day, o.hash) : null;
        o.flowerN = v.flowers; o.flowerImgs = v.flowers ? (o.flip ? a.flowersFlipped : a.flowers) : null;
      } else o.fruit = fruitStateOn(o.species, info.day, o.hash);
      if (o.fruit && this.delta && o.id && this.delta.harvested(o.id, fruitWindow(o.species, info.day, o.hash))) o.fruit = null;
      o.fruitN = o.fruit ? o.fruitCount : 0;
    }
  }
  // contagem por estado (para o HUD de depuração e os testes)
  census() { const c = {}; for (const o of this.trees) { const k = `${o.species}:${o.fruit || (o.flowerN ? 'flor' : '-')}`; c[k] = (c[k] || 0) + 1; } return c; }
}
export { SPECIES_OF };
