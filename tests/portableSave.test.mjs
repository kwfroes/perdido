import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { makePortableExport, parsePortableImport, readSaveFile, MAX_PORTABLE_BYTES, PORTABLE_VERSION } from '../js/save/portableSave.js';
import { makeExport, parseImport, MAX_IMPORT_BYTES } from '../js/save/saveFile.js';

const sample = { version: 1, code: 'V3-E-TESTE', fingerprint: 'fingerprint-terreno', clock: { minutes: 3000, day: 3 },
  player: { x: 100, y: 200, character: 'female' }, delta: {}, items: { file_peixe: 5 }, agents: { fingerprint: 'fingerprint-terreno', animals: [{ id: 1, species:'gato', x:100, y:200, familiarity:{trust:90}, companion: { bonded:true, mode:'follow', anchor:{x:100,y:200}, last:{x:100,y:200}, name: 'Félix' } }] }, notes: 'ação 🌊 '.repeat(500) };
const utf8 = s => new TextEncoder().encode(s);
const opts = { slot: 2, gameVersion: '0.3.8b', now: 1000 };
const a = await makePortableExport(sample, opts), b = await makePortableExport(sample, opts);
assert.match(a.name, /espaco2\.perdido$/);
assert.equal(a.bytes[8], PORTABLE_VERSION);
assert.notDeepEqual(a.bytes.slice(10,22), b.bytes.slice(10,22), 'IV aleatório por arquivo');
assert.notDeepEqual(a.bytes, b.bytes);
assert.ok(a.bytes.length < a.originalBytes, 'compactação real');
assert.ok(!new TextDecoder().decode(a.bytes).includes('fingerprint-terreno'));
for (const ex of [a,b]) {
  const read = await parsePortableImport(ex.bytes, { name: ex.name });
  assert.equal(read.ok, true, read.error);
  assert.equal(read.legacy, false);
  assert.equal(read.from, '0.3.8b');
  assert.deepEqual(read.data, sample);
}
const f = new File([a.bytes], a.name, { type: 'application/octet-stream' });
assert.deepEqual((await readSaveFile(f)).data, sample);
assert.deepEqual((await readSaveFile(new File([a.bytes], 'renomeado.bin'))).data, sample);
const legacy = makeExport(sample, opts);
assert.equal((await readSaveFile(new File([legacy.text], legacy.name))).ok,false);
assert.equal((await readSaveFile(new File([legacy.text], legacy.name), {allowLegacy:true})).legacy, true);
assert.equal((await parsePortableImport(utf8(JSON.stringify(sample)), {allowLegacy:true})).legacy, true);
assert.equal((await parsePortableImport(utf8(legacy.text), { allowLegacy: false })).ok, false);
assert.equal((await parsePortableImport(utf8(legacy.text), { name: 'falso.perdido' })).ok, false);
for (const pos of [10, 21, 22, a.bytes.length-1]) {
  const changed = a.bytes.slice(); changed[pos] ^= 0x10;
  const read = await parsePortableImport(changed, { name: a.name });
  assert.equal(read.ok, false); assert.match(read.error, /alterado ou está danificado/);
}
for (const [pos, regex] of [[0,/inválido/],[8,/Versão/],[9,/Algoritmo/]]) {
  const changed = a.bytes.slice(); changed[pos] ^= 0x10;
  const read = await parsePortableImport(changed, { name: a.name });
  assert.equal(read.ok, false); assert.match(read.error, regex);
}
for (const cut of [0, 9, 22, a.bytes.length-1]) assert.equal((await parsePortableImport(a.bytes.slice(0, cut), { name: a.name })).ok, false);
assert.equal((await readSaveFile(new File(['texto errado'], 'ruim.json'))).ok, false);
let readCalled = false;
assert.equal((await readSaveFile({ name: 'grande.perdido', size: MAX_PORTABLE_BYTES+1, arrayBuffer() { readCalled=true; } })).ok, false);
assert.equal(readCalled, false);
assert.equal((await readSaveFile({ name: 'grande.json', size: MAX_IMPORT_BYTES+1, arrayBuffer() { readCalled=true; } })).ok, false);
assert.equal(readCalled, false);
await assert.rejects(makePortableExport({ version: 1 }), /incompleto/);
// Mesmo arquivo autenticado com chave pública não pode expandir além do orçamento.
const keyLabel = 'Perdido:portable-save:v1:AES-256-GCM:public-compatibility-key';
const key = await crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', utf8(keyLabel)), 'AES-GCM', false, ['encrypt']);
const pack = async bytes => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
async function forge(packed) {
  const h = a.bytes.slice(0,22); h.set(crypto.getRandomValues(new Uint8Array(12)),10);
  const encrypted = new Uint8Array(await crypto.subtle.encrypt({ name:'AES-GCM', iv:h.subarray(10), additionalData:h, tagLength:128 }, key, packed));
  const out = new Uint8Array(22+encrypted.length); out.set(h); out.set(encrypted,22); return out;
}
assert.match((await parsePortableImport(await forge(await pack(new Uint8Array(MAX_IMPORT_BYTES+1))))).error, /grande demais/);
assert.match((await parsePortableImport(await forge(utf8('não gzip')))).error, /comprimido/);
assert.match((await parsePortableImport(await forge(await pack(utf8(JSON.stringify(sample)))))).error, /Envelope interno/);
const missingCrypto = Object.getOwnPropertyDescriptor(globalThis, 'crypto');
Object.defineProperty(globalThis, 'crypto', { configurable:true, value:undefined });
try {
  await assert.rejects(makePortableExport(sample), /HTTPS ou localhost/);
  assert.equal((await parsePortableImport(a.bytes)).ok,false);
  assert.equal((await parsePortableImport(utf8(legacy.text),{allowLegacy:true})).ok,true, 'JSON somente no conversor');
} finally { Object.defineProperty(globalThis,'crypto',missingCrypto); }
console.log('Formato portátil: roundtrip, IV, autenticação, versões, truncamento, tamanho, migração e indisponibilidade OK.');
if (process.env.PERDIDO_TEST_SAVE) {
  const raw = readFileSync(process.env.PERDIDO_TEST_SAVE);
  const old = parseImport(raw.toString('utf8'));
  assert.equal(old.ok, true, old.error);
  const converted = await makePortableExport(old.data, { slot: 1, gameVersion:'0.3.8b' });
  const result = await parsePortableImport(converted.bytes);
  assert.deepEqual(result.data, old.data, 'toda a partida idêntica: região, atlas e fingerprints');
  console.log(`Save completo legado: ${raw.length} → ${converted.bytes.length} bytes (${(100*(1-converted.bytes.length/raw.length)).toFixed(1)}% menor).`);
  if (process.env.PERDIDO_TEST_OUTPUT) writeFileSync(process.env.PERDIDO_TEST_OUTPUT, converted.bytes);
}
