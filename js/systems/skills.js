// S3 — habilidades por uso (XP), marcos do Diário e evolução das qualidades (lógica pura, testável sem navegador).
//   9 habilidades sobem com o uso; nível 0..10; cada nível dá 2,5% de bônus (até 25% no nível 10).
//   A XP também vai para as QUALIDADES do personagem (vigor, metabolismo, fôlego, resistência), mas só é FIXADA dormindo.
//   Morrer: cada habilidade perde 10% da XP; essa XP fica na trouxa e volta ao pegá-la.
import {restoreFaunaDiary,recordFauna} from "./faunaDiary.js";
export const SKILLS = {
  coleta:     { label: 'Coleta',          quality: 'metabolism', bonus: 'chance de +1 ao colher e pegar' },
  corte:      { label: 'Corte',           quality: 'vigor',      bonus: 'menos golpes em árvores e arbustos' },
  mineracao:  { label: 'Mineração',       quality: 'vigor',      bonus: 'menos golpes e chance de minério extra' },
  fogo:       { label: 'Fogo e cozinha',  quality: 'metabolism', bonus: 'lenha e carvão duram mais' },
  navegacao:  { label: 'Navegação',       quality: 'lung',       bonus: 'menos desgaste, deriva e esforço no mar; conserto falha menos' },
  construcao: { label: 'Construção',      quality: 'hardiness',  bonus: 'etapas da casa mais rápidas' },
  exploracao: { label: 'Exploração',      quality: 'hardiness',  bonus: 'correr, remar e golpear gastam menos energia' },
  caca:       { label: 'Caça',            quality: 'vigor',      bonus: 'mais flechas recuperadas' },
  pesca:      { label: 'Pesca',           quality: 'lung',       bonus: 'janela da fisgada maior' },
};
export const SKILL_ORDER = Object.keys(SKILLS);
export const XP_AT = [0, 30, 80, 150, 240, 360, 510, 700, 930, 1200, 1520];   // XP total para cada nível
export const XP_RULES = { PER_LEVEL: 0.025, DEATH_LOSS: 0.10, QUAL_XP: 120, QUAL_MAX_GAIN: 15, QUAL_CAP: 90 };
// marcos do Diário: a primeira vez dá XP extra
export const MILESTONES = {
  lenda_ensinada:{text:'Sabedoria compartilhada',hint:'Aprenda uma lenda com um líder.',skill:'exploracao',xp:25},
  lendas_todas:{text:'Guardião das tradições',hint:'Aprenda todas as lendas bloqueadas.',skill:'exploracao',xp:50},
  fauna:{text:'Olhar Naturalista',hint:'Registre 10 espécies no Diário de Fauna.',skill:'exploracao',xp:50},
  fauna_completa:{text:'Guardião da Biodiversidade',hint:'Descubra as três curiosidades das 34 espécies do diário.',skill:'exploracao',xp:60},
  paciencia_felina:{text:'Paciência felina',hint:'Aprendizado do viajante: confiança dobrada por alimento aceito pelo gato-do-mato selvagem. Aproxime-se com calma, ofereça filé de peixe cru e espere.',skill:'exploracao',xp:0,secret:true,lesson:true},
  viajante_encontro:{text:'Caminhos que se Cruzam',hint:'Converse com um viajante misterioso.',skill:'exploracao',xp:25,secret:true},
  comunidade_visita:{text:'Gente da Ilha',hint:'Converse com um morador pela primeira vez.',skill:'exploracao',xp:10},
  comunidade_doacao:{text:'Mãos que Ajudam',hint:'Entregue uma doação aceita pela vila.',skill:'exploracao',xp:20},
  comunidade_troca:{text:'Troca Justa',hint:'Conclua uma troca com uma vila.',skill:'exploracao',xp:20},
  comunidade_amizade:{text:'Entre Amigos',hint:'Converse com um morador que confia em você.',skill:'exploracao',xp:30},
  animal_oferta:{text:'Um Gesto de Confiança',hint:'Que um animal aceite sua oferta de alimento.',skill:'exploracao',xp:15},
  companheiro_gato:{text:'Amigo da Mata',hint:'Crie vínculo com um gato-do-mato.',skill:'exploracao',xp:30},
  companheiro_cao:{text:'Lealdade Selvagem',hint:'Crie vínculo com um cachorro-do-mato.',skill:'exploracao',xp:30},
  companhia_dupla:{text:'Juntos na Jornada',hint:'Tenha um gato e um cachorro como companheiros.',skill:'exploracao',xp:40},
  primeira_colheita:{text:'O Que a Terra Dá',hint:'Colha uma plantação madura.',skill:'coleta',xp:25},
  reforcar_canoa:{text:'Casco de Ferro',hint:'Construa ou reforce sua canoa.',skill:'construcao',xp:35},
  veleiro:{text:'Ao Sabor do Vento',hint:'Construa um veleiro.',skill:'navegacao',xp:50},
  pier:{text:'Primeiro Píer',hint:'Construa um píer.',skill:'construcao',xp:20},
  explorar_travessia_terrestre:{text:'Além da Fronteira',hint:'Atravesse uma fronteira continental a pé.',skill:'exploracao',xp:30},
  navegar_primeira_regiao:{text:'Além do Horizonte',hint:'Conclua uma travessia regional.',skill:'navegacao',xp:30},
  navegar_retorno:{text:'O Caminho de Volta',hint:'Retorne a uma região visitada.',skill:'navegacao',xp:25},
  atlas_completo:{text:'Cartógrafo dos Nove Mares',hint:'Visite as nove regiões por travessias.',skill:'exploracao',xp:60},
  estaleiro:{text:'Mestre do Estaleiro',hint:'Amplie seu píer para estaleiro.',skill:'construcao',xp:40},
  reparo_porto:{text:'Marujos de Volta',hint:'Conclua um reparo no píer ou estaleiro.',skill:'navegacao',xp:20},
  casa_ampliada:{text:'Lar em Crescimento',hint:'Amplie sua casa para dois cômodos.',skill:'construcao',xp:30},
  segundo_andar:{text:'Um Teto Mais Alto',hint:'Conclua o segundo andar da casa.',skill:'construcao',xp:40},
  onca:{text:'Rainha da Mata',hint:'Observe uma onça-pintada em liberdade.',skill:'exploracao',xp:35},
  onca_preta:{text:'Sombra da Mata',hint:'Observe uma onça melânica em liberdade.',skill:'exploracao',xp:50,secret:true},
  sucuarana:{text:'Passos silenciosos',hint:'Observe uma suçuarana em liberdade.',skill:'exploracao',xp:30},
  jiboia:{text:'Silêncio da Serpente',hint:'Observe uma jiboia em seu habitat.',skill:'exploracao',xp:30},
  frio:{text:'Além do Frio',hint:'Durma uma noite fria protegida e mantenha o equilíbrio térmico.',skill:'exploracao',xp:35},
  pinhao:{text:'Sementes da Serra',hint:'Recolha pinhões sem derrubar uma araucária.',skill:'coleta',xp:20},
  fogueira:  { text: 'A primeira fogueira acesa',       skill: 'fogo',       xp: 20 },
  arvore:    { text: 'A primeira árvore derrubada',     skill: 'corte',      xp: 15 },
  pedra:     { text: 'A primeira rocha partida',        skill: 'mineracao',  xp: 15 },
  ferro:     { text: 'A primeira barra de ferro',       skill: 'fogo',       xp: 30 },
  remar:     { text: 'O primeiro passeio de canoa',     skill: 'navegacao',  xp: 20 },
  caverna:   { text: 'A primeira caverna',              skill: 'exploracao', xp: 30 },
  cristal:   { text: 'O primeiro cristal',              skill: 'mineracao',  xp: 40 },
  abrigo:    { text: 'A primeira estrutura montada',    skill: 'construcao', xp: 20 },
  casa:      { text: 'A casa pronta',                   skill: 'construcao', xp: 60 },
  dormir:    { text: 'A primeira noite numa cama',      skill: 'exploracao', xp: 15 },
  lenda:     { text: 'A primeira lenda preparada',      skill: 'fogo',       xp: 30 },
  caca:      { text: 'A primeira caça',                 skill: 'caca',       xp: 30 },
  palafita:  {text:'Casa sobre as Águas',hint:'Conclua uma palafita sobre a faixa de maré.',skill:'construcao',xp:40},
  ostras:    {text:'Tesouro do Estuário',hint:'Colha ostras maduras sem destruir o banco.',skill:'coleta',xp:25},
  uca:       { text: 'Guardião das Tocas', hint:'Presencie um uçá entrando na própria toca.', skill:'exploracao', xp:20 },
  peixe:     { text: 'O primeiro peixe',                skill: 'pesca',      xp: 30 },
};

// Conhecimento anterior à aventura: não cria XP pendente/dormida, nem marcos.
export function initialSkillState(levels = {}) {
  const xp = {};
  for (const k of SKILL_ORDER) xp[k] = XP_AT[levels[k] ?? 0] ?? 0;
  return { xp };
}
export function levelOf(xp) { let L = 0; while (L < 10 && xp >= XP_AT[L + 1]) L++; return L; }
export class Skills {
  constructor(saved) {
    const s = saved || {};
    this.xp = {}; this.pending = {}; this.gained = {};
    for (const k of SKILL_ORDER) this.xp[k] = Math.max(0, +(s.xp && s.xp[k]) || 0);
    for (const q of ['vigor', 'metabolism', 'lung', 'hardiness']) { this.pending[q] = Math.max(0, +(s.pending && s.pending[q]) || 0); this.gained[q] = Math.max(0, (s.gained && s.gained[q]) | 0); }
    this.journal = Array.isArray(s.journal) ? s.journal.filter(id => MILESTONES[id]) : [];
    this.fauna = restoreFaunaDiary(s.fauna);
    this.explored = new Set(Array.isArray(s.explored) ? s.explored : []);
  }
  level(k) { return levelOf(this.xp[k]); }
  bonus(k) { return this.level(k) * XP_RULES.PER_LEVEL; }
  // devolve { up: novo nível } se subiu
  add(k, n) {
    if (!SKILLS[k] || !(n > 0)) return null; const L0 = this.level(k); this.xp[k] += n;
    const q = SKILLS[k].quality; this.pending[q] += n; const L1 = this.level(k); return L1 > L0 ? { up: L1 } : null;
  }
  mark(id) { if (!MILESTONES[id] || this.journal.includes(id)) return null; this.journal.push(id); return MILESTONES[id]; }
  // dormir: fixa nas qualidades o que foi aprendido (a cada QUAL_XP, +1; até +15 por qualidade, teto 90). Devolve { q: +n }
  consolidate(traits) {
    const out = {};
    for (const q of Object.keys(this.pending)) {
      let n = Math.floor(this.pending[q] / XP_RULES.QUAL_XP); if (!n) continue;
      n = Math.min(n, XP_RULES.QUAL_MAX_GAIN - this.gained[q], XP_RULES.QUAL_CAP - (traits[q] || 50));
      this.pending[q] -= Math.floor(this.pending[q] / XP_RULES.QUAL_XP) * XP_RULES.QUAL_XP;
      if (n > 0) { traits[q] = (traits[q] || 50) + n; this.gained[q] += n; out[q] = n; }
    }
    return out;
  }
  // morrer: tira 10% de cada habilidade e devolve o que tirou (vai para a trouxa)
  takeDeathLoss() { const lost = {}; for (const k of SKILL_ORDER) { const n = Math.floor(this.xp[k] * XP_RULES.DEATH_LOSS); if (n > 0) { this.xp[k] -= n; lost[k] = n; } } return lost; }
  giveBack(lost) { for (const [k, n] of Object.entries(lost || {})) if (SKILLS[k]) this.xp[k] += n; }
  observeFauna(k,now,encounter) { return recordFauna(this.fauna,k,now,encounter); }
  toJSON() { return { fauna:restoreFaunaDiary(this.fauna), xp: { ...this.xp }, pending: { ...this.pending }, gained: { ...this.gained }, journal: [...this.journal], explored: [...this.explored] }; }
}
