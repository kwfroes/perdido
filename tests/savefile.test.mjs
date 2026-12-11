// 0.2.2 — Exportar/importar save em arquivo (módulo puro).   node tests/savefile.test.mjs
import { makeExport, parseImport, fnv1a, isNewer, versionParts, FILE_FORMAT, MAX_IMPORT_BYTES, downloadText } from '../js/save/saveFile.js';
const R = []; const ok = (n, c, e = '') => { R.push([c, n, e]); if (!c) console.log(`  FALHA | ${n} | ${e}`); };
const save = (o = {}) => ({ version: 1, code: 'V3-E-ABCD-2345', fingerprint: 'deadbeef', savedAt: 1700000000000, playTime: 3700, clock: { minutes: 5000, day: 4, seasonLabel: 'Chuvas' }, player: { x: 100, y: 200, character: 'female' }, delta: { removed: [], added: [] }, items: { pedra: 3, ovo_calango: 8 }, vitals: { hp: 90, water: 55.5, poison: 12 }, ...o });

// ---- exportar ----
const e = makeExport(save(), { slot: 2, gameVersion: '0.2.2', now: Date.UTC(2026, 10, 28, 12, 0, 0) });
const env = JSON.parse(e.text);
ok('nome do arquivo: código, dia e espaço, só caracteres seguros', e.name === 'perdido_V3-E-ABCD-2345_dia4_espaco2.perdido.json', e.name);
ok('nome sem caracteres perigosos mesmo com semente estranha', /^[A-Za-z0-9._-]+$/.test(makeExport(save({ code: 'V3-E-ILHA ÃÇÕ/..\\x' }), { slot: 1 }).name));
ok('envelope: formato, versão do jogo, data, espaço e o save inteiro', env.format === FILE_FORMAT && env.gameVersion === '0.2.2' && env.exportedAt === '2026-11-28T12:00:00.000Z' && env.slot === 2 && env.data.items.ovo_calango === 8);
ok('soma de verificação = FNV-1a do texto do save', env.check === fnv1a(JSON.stringify(env.data)) && /^[0-9a-f]{8}$/.test(env.check));
ok('fnv1a: determinístico e sensível a 1 caractere', fnv1a('abc') === fnv1a('abc') && fnv1a('abc') !== fnv1a('abd') && fnv1a('') === '811c9dc5');

// ---- importar: ida e volta ----
let r = parseImport(e.text);
ok('ida e volta: o save importado é igual ao exportado, com resumo e versão de origem', r.ok && JSON.stringify(r.data) === JSON.stringify(save()) && r.summary.code === 'V3-E-ABCD-2345' && r.summary.day === 4 && r.from === '0.2.2', JSON.stringify(r).slice(0, 200));
ok('aceita também o save "cru" (sem envelope), como o do navegador/Supabase', parseImport(JSON.stringify(save())).ok === true);
ok('aceita arquivo salvo com BOM/linhas extras no fim', parseImport(e.text + '\n\n').ok === true);

// ---- importar: rejeições com mensagem clara ----
const bad = (txt, re, nome) => { const x = parseImport(txt); ok(nome, !x.ok && re.test(x.error), x.error); };
bad('', /vazio/, 'arquivo vazio');
bad('   \n ', /vazio/, 'só espaços');
bad('isto não é json', /não é um JSON válido/, 'texto qualquer');
bad(e.text.slice(0, e.text.length - 40), /JSON válido|cortado/, 'arquivo cortado ao meio');
bad(JSON.stringify({ format: 'outro-jogo', data: {} }), /Formato desconhecido/, 'envelope de outro formato');
bad(JSON.stringify({ format: FILE_FORMAT, check: 'x' }), /falta o campo "data"/, 'envelope sem o save');
{ const t = JSON.parse(e.text); t.data.items.pedra = 99999; bad(JSON.stringify(t), /alterado ou está danificado/, 'conteúdo editado depois de exportar (soma não confere)'); }
{ const t = JSON.parse(e.text); delete t.check; const x = parseImport(JSON.stringify(t)); ok('sem a soma (arquivo montado à mão) ainda vale, se o save for válido', x.ok); }
bad(JSON.stringify(save({ version: 99 })), /mais nova/, 'save de uma versão mais nova do jogo');
bad(JSON.stringify(save({ code: 'banana' })), /Código do mundo inválido/, 'código de mundo inválido');
bad(JSON.stringify(save({ clock: { minutes: 'x' } })), /números inválidos/, 'números inválidos');
{ const s = save(); delete s.player; bad(JSON.stringify(s), /incompleto/, 'save incompleto (sem jogador)'); }
bad('[1,2,3]', /sem versão|vazio|ilegível/, 'JSON que não é um objeto de save');
bad('null', /vazio|ilegível/, 'null');
bad('x'.repeat(MAX_IMPORT_BYTES + 1), /grande demais/, 'arquivo enorme é recusado antes de tentar ler');

// ---- versões ----
ok('versionParts: 0.2.2, 0.2.2a, lixo', JSON.stringify(versionParts('0.2.2')) === '[0,2,2]' && JSON.stringify(versionParts('0.2.2a')) === '[0,2,2]' && versionParts('x') === null);
ok('isNewer: arquivo de jogo mais novo avisa; igual ou mais velho, não', isNewer('0.3.0', '0.2.9') && isNewer('1.0.0', '0.9.9') && isNewer('0.2.3', '0.2.2') && !isNewer('0.2.2', '0.2.2') && !isNewer('0.1.9', '0.2.0') && !isNewer(null, '0.2.0'));

// ---- download (DOM simulado) ----
{ let clicked = null, appended = 0, removed = 0, blob = null, revoked = null; const a = { style: {}, click() { clicked = { href: this.href, name: this.download }; } };
  const doc = { createElement: () => a, body: { appendChild() { appended++; }, removeChild() { removed++; } } }, url = { createObjectURL: (b) => { blob = b; return 'blob:x'; }, revokeObjectURL: (u) => { revoked = u; } };
  const okd = downloadText('a.perdido.json', '{"a":1}', doc, url); await new Promise(r => setTimeout(r, 1700));
  ok('downloadText: cria o link, clica, limpa e libera a URL', okd === true && clicked.href === 'blob:x' && clicked.name === 'a.perdido.json' && appended === 1 && removed === 1 && revoked === 'blob:x' && blob.size === 7, JSON.stringify({ okd, clicked, appended, removed, revoked }));
  ok('downloadText: sem DOM devolve false (não quebra)', downloadText('a', 'b', null, null) === false); }

const f = R.filter(r => !r[0]); console.log(`\n${R.length - f.length} de ${R.length} verificações passaram.`); process.exit(f.length ? 1 : 0);
