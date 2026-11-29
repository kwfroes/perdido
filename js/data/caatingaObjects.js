// 0.2.0 — Objetos da Caatinga (definições; a arte está em assets/caatinga/ e js/data/caatingaSprites.js, gerado).
// Tipo = nome do arquivo (como em objects.js). collider = base do tronco/touceira (a copa é só visual); null = decorativo.
//   Pares seca/chuva: o mundo guarda sempre a versão SECA; a estação troca o desenho (js/systems/seasons.js) sem mexer no colisor.
//   Chuva = Chuvas e Trovoadas; seca = Estiagem e Seca. Palmatória: Chuvas flor, Trovoadas fruto.
import { CAATINGA_PROPS } from './caatingaSprites.js';

const D = (label, collider, shadow, radius, text, extra = {}) => ({ label, collider, shadow, radius, text, ...extra });
const DEFS = {
  mandacaru_g:       D('Mandacaru', { w: 20, h: 10 }, { w: 34, h: 9 }, 18, 'Um mandacaru alto, de braços cheios de espinhos. A polpa guarda água, mas ela é amarga e machuca: melhor deixar.'),
  mandacaru_flor:    D('Mandacaru (florido)', { w: 20, h: 10 }, { w: 34, h: 9 }, 18, 'O mandacaru floriu: as flores brancas abrem à noite e, depois delas, vêm os frutos.'),
  mandacaru_p:       D('Mandacaru novo', { w: 14, h: 8 }, { w: 22, h: 7 }, 12, 'Um mandacaru ainda jovem, mas já cheio de espinhos.'),
  mandacaru_s:       D('Cacto-coluna', { w: 12, h: 8 }, { w: 16, h: 6 }, 10, 'Uma coluna verde e espinhosa, sem braços.'),
  xiquexique:        D('Xique-xique', { w: 30, h: 10 }, { w: 40, h: 8 }, 18, 'Cacto baixo, de caules em feixe. Os espinhos são pequenos e muitos.'),
  palmatoria:        D('Palmatória', { w: 30, h: 10 }, { w: 40, h: 8 }, 18, 'Palma de raquetes verdes, cheias de espinhos finos. Dá figo-da-índia quando chove.'),
  palmatoria_flor:   D('Palmatória (florida)', { w: 30, h: 10 }, { w: 40, h: 8 }, 18, 'A palmatória floriu. Daqui a pouco os frutos aparecem.'),
  palmatoria_fruto:  D('Palmatória (com figo)', { w: 30, h: 10 }, { w: 40, h: 8 }, 18, 'A palmatória está carregada de figos-da-índia, vermelhos de maduros.'),
  macambira:         D('Macambira', { w: 24, h: 8 }, { w: 34, h: 7 }, 14, 'Touceira de folhas duras e serrilhadas. Corta a canela de quem não olha o chão.'),
  coroa_de_frade:    D('Coroa-de-frade', { w: 14, h: 7 }, { w: 18, h: 5 }, 10, 'Um cacto redondo com uma coroa vermelha no topo.'),
  cacto_morto:       D('Cacto caído', { w: 70, h: 9 }, { w: 90, h: 8 }, 26, 'Um cacto grosso que secou e tombou. Por dentro, só fiapos.'),
  tronco_seco:       D('Tronco seco', { w: 56, h: 9 }, { w: 70, h: 8 }, 22, 'Um tronco seco, branqueado pelo sol. Serve de lenha.'),
  caveira_boi:       D('Caveira de boi', null, null, 14, 'A caveira de um boi, branqueada pelo sol. A estiagem foi dura por aqui.', { hit: { w: 34, h: 14 } }),
  lajedo:            D('Lajedo', { w: 108, h: 16 }, { w: 120, h: 10 }, 40, 'Uma laje de granito rosada, quente de sol. Rocha nua: não há nada a tirar daqui.'),
  juazeiro:          D('Juazeiro', { w: 26, h: 12 }, { w: 74, h: 14 }, 34, 'O juazeiro fica verde o ano todo. A copa funda dá a única sombra boa do sertão.'),
  umbuzeiro_seco:    D('Umbuzeiro', { w: 26, h: 10 }, { w: 76, h: 12 }, 30, 'O umbuzeiro, sem folhas na estiagem. As raízes guardam água.'),
  umbuzeiro_chuva:   D('Umbuzeiro (com umbu)', { w: 26, h: 10 }, { w: 76, h: 12 }, 30, 'O umbuzeiro folhou e deu frutos amarelos: os umbus.'),
  catingueira_seca:  D('Catingueira', { w: 14, h: 8 }, { w: 40, h: 9 }, 18, 'A catingueira sem folha parece morta, mas rebrota com a primeira chuva.'),
  catingueira_chuva: D('Catingueira (folhada)', { w: 14, h: 8 }, { w: 40, h: 9 }, 18, 'A catingueira folhou com a chuva e ficou toda amarelo-verde.'),
  arvore_morta_g:    D('Árvore seca', { w: 16, h: 8 }, { w: 34, h: 8 }, 18, 'Uma árvore seca, de galhos retorcidos e cinzentos.'),
  arvore_morta_p:    D('Árvore seca (pequena)', { w: 12, h: 7 }, { w: 24, h: 6 }, 12, 'Uma árvore pequena e seca.'),
  arbusto_seco_g:    D('Arbusto seco', { w: 36, h: 10 }, { w: 50, h: 8 }, 20, 'Um arbusto de galhos finos e secos. Dá gravetos.'),
  arbusto_seco_p:    D('Arbusto seco (pequeno)', { w: 22, h: 7 }, { w: 30, h: 6 }, 13, 'Um arbusto seco, baixo.'),
  arbusto_chuva:     D('Arbusto (folhado)', { w: 36, h: 10 }, { w: 50, h: 8 }, 20, 'O arbusto folhou com a chuva.'),
  capim_seco_a:      D('Capim seco', null, null, 8, ''),
  capim_seco_b:      D('Capim seco', null, null, 8, ''),
  capim_verde_a:     D('Capim', null, null, 8, ''),
  capim_verde_b:     D('Capim', null, null, 8, ''),
  florzinhas:        D('Florzinhas', null, null, 6, ''),
};
// 0.2.1 — abrigos de bicho (arte: assets/caatinga/lajedo_toca_*.png e pedra_fresta_*.png). `den` = boca da toca, em px a partir da base (dx já para flip = falso);
// o escorpião e parte das cascavéis nascem aí. Não são colhíveis: só rocha e abrigo. Tamanhos fixos (não vêm do arquivo gerado).
const SHELTERS = {
  lajedo_toca:    { img: 'lajedo_toca', sprite: [132, 60], den: { dx: -40, dy: 9 },  ...D('Lajedo com toca', { w: 108, h: 18 }, { w: 124, h: 10 }, 42, 'Uma laje de granito com uma toca escura embaixo. Bicho gosta de se abrigar do sol e da chuva num lugar assim: cuidado onde pisa.') },
  lajedo_toca_b:  { img: 'lajedo_toca_b', sprite: [132, 60], den: { dx: 45, dy: 9 },   ...D('Lajedo com toca', { w: 108, h: 18 }, { w: 124, h: 10 }, 42, 'Uma laje de granito com uma toca escura embaixo. Bicho gosta de se abrigar do sol e da chuva num lugar assim: cuidado onde pisa.') },
  pedra_fresta:   { img: 'pedra_fresta', sprite: [48, 33], den: { dx: -6, dy: 9 },  ...D('Pedra com fresta', { w: 38, h: 10 }, { w: 44, h: 8 }, 24, 'Uma pedra com uma fresta escura na base. Dá para um bichinho se esconder aí.') },
  pedra_fresta_b: { img: 'pedra_fresta_b', sprite: [48, 33], den: { dx: 4, dy: 9 },   ...D('Pedra com fresta', { w: 38, h: 10 }, { w: 44, h: 8 }, 24, 'Uma pedra com uma fresta escura na base. Dá para um bichinho se esconder aí.') },
};
export const CAATINGA_DEFS = {};
for (const [k, d] of Object.entries(SHELTERS)) CAATINGA_DEFS[k] = { dir: 'caatinga', ...d };
for (const [k, d] of Object.entries(DEFS)) {
  if (!CAATINGA_PROPS[k]) throw new Error(`caatingaObjects: sem arte para ${k}`);
  CAATINGA_DEFS[k] = { img: k, dir: 'caatinga', sprite: CAATINGA_PROPS[k], ...d };
}
// o que o gerador v3 sorteia (tipos SECOS): [tipo, peso]. Sólidos têm colisor; decorativos não.
export const CAATINGA_SOLID = [['pedra_fresta', 3.5], ['pedra_fresta_b', 3.5], ['catingueira_seca', 14], ['umbuzeiro_seco', 4], ['arvore_morta_g', 3], ['arvore_morta_p', 5], ['mandacaru_g', 7], ['mandacaru_p', 7], ['mandacaru_s', 4],
  ['xiquexique', 9], ['palmatoria', 8], ['macambira', 8], ['coroa_de_frade', 4], ['arbusto_seco_g', 14], ['arbusto_seco_p', 14], ['tronco_seco', 3], ['cacto_morto', 1.5]];
export const CAATINGA_DECOR = [['capim_seco_a', 30], ['capim_seco_b', 20], ['florzinhas', 8], ['caveira_boi', 0.5]];
// planta seca -> como aparece em cada estação (0 Chuvas, 1 Estiagem, 2 Seca, 3 Trovoadas). Chave ausente = igual o ano todo.
export const CAATINGA_VIEW = {
  catingueira_seca: ['catingueira_chuva', 'catingueira_seca', 'catingueira_seca', 'catingueira_chuva'],
  umbuzeiro_seco:   ['umbuzeiro_chuva', 'umbuzeiro_seco', 'umbuzeiro_seco', 'umbuzeiro_chuva'],
  arbusto_seco_g:   ['arbusto_chuva', 'arbusto_seco_g', 'arbusto_seco_g', 'arbusto_chuva'],
  mandacaru_g:      ['mandacaru_flor', 'mandacaru_g', 'mandacaru_g', 'mandacaru_flor'],
  palmatoria:       ['palmatoria_flor', 'palmatoria', 'palmatoria', 'palmatoria_fruto'],
  capim_seco_a:     ['capim_verde_a', 'capim_seco_a', 'capim_seco_a', 'capim_verde_a'],
  capim_seco_b:     ['capim_verde_b', 'capim_seco_b', 'capim_seco_b', 'capim_verde_b'],
};
export const CAATINGA_WET_ONLY = new Set(['florzinhas']);   // só existem na chuva (escondidas na seca)
export const WET_SEASONS = [0, 3];
