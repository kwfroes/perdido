// Exercita o contrato com um IndexedDB de teste assíncrono, incluindo abort/commit.
// Não substitui teste em navegador/dispositivo real.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { testSaveRollback } from '../js/save/saveDiagnostics.js';
import { parseImport } from '../js/save/saveFile.js';
import { IndexedDbSaveStore } from '../js/save/indexedDbStore.js';
import { getSaveStore, setSaveStore } from '../js/save/saveStore.js';

function fakeIndexedDB() {
  let rows = new Map(), initialized = false, queue = Promise.resolve(), failNext = false;
  const db = {
    createObjectStore() {}, close() {},
    transaction(_table, mode) {
      let pending = [], work, aborted = false, finished = false, resolve;
      const tx = { error: null, abort() { if (aborted || finished) throw new Error('inactive'); aborted = true; },
        objectStore() { return {
          get(key) { const req = {}; pending.push(() => req.onsuccess?.({ target: { result: structuredClone(work.get(key)) } })); return req; },
          put(value) { const copy = structuredClone(value); pending.push(() => work.set(copy.slot, copy)); }
        }; }
      };
      const prior = queue;
      queue = new Promise(r => { resolve = r; });
      prior.then(() => setTimeout(() => {
        work = new Map(rows);
        try {
          while (pending.length && !aborted) pending.shift()();
          if (mode === 'readwrite' && failNext) { failNext = false; throw new Error('QuotaExceededError'); }
          if (aborted) throw new Error('AbortError');
          if (mode === 'readwrite') rows = work;
          finished = true; tx.oncomplete?.();
        } catch (e) { tx.error = e; finished = true; tx.onabort?.(); }
        finally { resolve(); }
      }, 0));
      return tx;
    }
  };
  return {
    open() { const r = { result: db }; setTimeout(() => { if (!initialized) { initialized = true; r.onupgradeneeded?.(); } r.onsuccess?.(); }, 0); return r; },
    fail() { failNext = true; },
    row(slot) { return structuredClone(rows.get(slot)); },
    corrupt(slot, data) { rows.get(slot).current = data; }
  };
}
const sample = (x = 100) => ({ version: 1, code: 'V3-G-TESTE', fingerprint: 'mundo-original',
  player: { x, y: 2 }, clock: { minutes: 10, day: 1 }, delta: {},
  agents: { fingerprint: 'mundo-original', records: [{ id: 'npc-1' }] } });
const entries = new Map([['perdido.save.1', JSON.stringify(sample())], ['perdido.save.2', '{ilegível']]);
const legacy = { getItem: k => entries.get(k), removeItem: k => entries.delete(k) };
const indexedDB = fakeIndexedDB();
const open = () => IndexedDbSaveStore.open({ indexedDB, legacyStorage: legacy });
let s = await open();
assert.deepEqual((await s.load(1)).data, sample(), 'migração integral, incluindo fingerprint dos agentes');
assert.equal((await s.list())[1].broken, true);
assert.equal((await s.list())[2].empty, true);
assert.equal(entries.size, 2, 'legado preservado');

const data = sample(200);
const save = s.save(1, data); data.player.x = 999;
assert.equal((await save).ok, true);
assert.equal((await s.load(1)).data.player.x, 200, 'snapshot independente');
assert.equal(indexedDB.row(1).previous.player.x, 100);
indexedDB.fail();
assert.equal((await s.save(1, sample(300))).ok, false);
assert.equal((await s.load(1)).data.player.x, 200);
assert.equal(indexedDB.row(1).previous.player.x, 100, 'abort mantém ambas as cópias');

indexedDB.corrupt(1, { version: 1 });
let recovered = await s.load(1);
assert.equal(recovered.recovered, true);
assert.equal(recovered.data.player.x, 100);
assert.equal((await s.list())[0].recovered, true);
assert.equal((await s.save(1, sample(400))).ok, true);
assert.equal(indexedDB.row(1).previous.player.x, 100, 'cópia ruim não substitui backup');
assert.equal((await s.save(1, { version: 1 })).ok, false);
assert.equal((await s.load(1)).data.player.x, 400);
const a = s.save(1, sample(500)), b = s.save(1, sample(600));
assert.equal((await a).ok && (await b).ok, true);
assert.equal((await s.load(1)).data.player.x, 600);
assert.equal(indexedDB.row(1).previous.player.x, 500);

s = await open();
assert.equal((await s.load(1)).data.player.x, 600, 'reabertura não importa por cima');
indexedDB.corrupt(1, { version: 99 });
assert.match((await s.load(1)).error, /mais nova/);
assert.equal((await s.save(1, sample())).ok, false);
indexedDB.fail();
assert.equal((await s.remove(1)).ok, false);
assert.equal(entries.has('perdido.save.1'), true);
assert.equal((await s.remove(1)).ok, true);
entries.set('perdido.save.1', JSON.stringify(sample()));
entries.set('perdido.save.3', JSON.stringify(sample()));
s = await open();
assert.equal((await s.load(1)).missing, true, 'não ressuscita slot apagado');
assert.equal((await s.load(3)).missing, true, 'migração única também para slots vazios');
assert.equal((await s.load(2)).ok, false);
assert.equal((await s.save(2, sample())).ok, true);
assert.equal(entries.get('perdido.save.2'), '{ilegível', 'original corrompido mantido no legado');
assert.equal((await s.load(0)).ok, false);

// Falha de abertura não pode parecer que todos os espaços estão vazios.
const old = globalThis.indexedDB;
globalThis.indexedDB = { open() { throw new Error('SecurityError'); } };
setSaveStore(null);
const unavailable = await getSaveStore();
assert.equal(unavailable.kind, 'unavailable');
assert.ok((await unavailable.list()).every(row => row.broken));
assert.equal((await unavailable.save(1, sample())).ok, false);
globalThis.indexedDB = old;
setSaveStore(null);
assert.equal((await testSaveRollback(sample(),fakeIndexedDB())).ok,true,'simulação isolada de rollback');
console.log('IndexedDB: migração, commit, rollback, recuperação, versão futura, exclusão e falha de abertura OK (API simulada).');

if (process.env.PERDIDO_TEST_SAVE) {
  const parsed = parseImport(readFileSync(process.env.PERDIDO_TEST_SAVE, 'utf8'));
  assert.equal(parsed.ok, true, parsed.error);
  const original = parsed.data;
  const actualStorage = fakeIndexedDB();
  const st = await IndexedDbSaveStore.open({ indexedDB: actualStorage, legacyStorage: { getItem: k => k === 'perdido.save.1' ? JSON.stringify(original) : null } });
  assert.deepEqual((await st.load(1)).data, original);
  assert.equal((await st.save(1, original)).ok, true);
  assert.deepEqual((await st.load(1)).data, original);
  console.log('Save completo legado: conteúdo, atlas e fingerprints preservados.');
}
