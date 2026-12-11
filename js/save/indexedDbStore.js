import { SLOTS, SAVE_VERSION, validateSave, summarize } from './saveData.js';

// O banco não depende da versão do jogo, nem do cache do service worker.
export const DB_NAME = 'perdido-saves';
const TABLE = 'slots';
const legacyKey = slot => `perdido.save.${slot}`;
const validSlot = slot => Number.isInteger(slot) && slot >= 1 && slot <= SLOTS;
const invalidSlot = () => ({ ok: false, error: 'Espaço de save inválido.' });
const failure = e => ({ ok: false, error: 'Armazenamento de jogos indisponível: ' + (e?.message || e || 'erro de gravação.') });
const check = data => { try { return validateSave(data); } catch { return { ok: false, error: 'Save ilegível.' }; } };
const empty = slot => ({ slot, deleted: true, current: null, previous: null });

function readRecord(record) {
  if (!record || record.deleted) return { ok: false, missing: true, error: 'Espaço vazio.' };
  const r = check(record.current);
  if (r.ok) return r;
  // Não confundir um save futuro com corrupção: nunca voltar de versão automaticamente.
  if (record.current?.version > SAVE_VERSION) return r;
  const backup = check(record.previous);
  if (backup.ok) return { ...backup, recovered: true };
  if (record.legacyRaw != null) return { ok: false, error: 'Save legado ilegível; original preservado.' };
  return r;
}

export class IndexedDbSaveStore {
  constructor(db, legacyStorage) { this.db = db; this.legacyStorage = legacyStorage; this.kind = 'indexeddb'; }
  static async open({ indexedDB = globalThis.indexedDB, legacyStorage, dbName = DB_NAME } = {}) {
    const db = await new Promise((resolve, reject) => {
      const req = indexedDB.open(dbName, 1);
      let blocked = false;
      req.onupgradeneeded = () => req.result.createObjectStore(TABLE, { keyPath: 'slot' });
      req.onerror = () => reject(req.error);
      req.onblocked = () => { blocked = true; reject(new Error('Feche as outras abas do Perdido e recarregue.')); };
      req.onsuccess = () => { if (blocked) req.result.close(); else resolve(req.result); };
    });
    db.onversionchange = () => db.close();
    // Acesso ao localStorage também pode lançar SecurityError.
    const store = new IndexedDbSaveStore(db, legacyStorage);
    try { await store.migrateLegacy(); return store; } catch (e) { db.close(); throw e; }
  }
  legacy() { return this.legacyStorage === undefined ? globalThis.localStorage : this.legacyStorage; }

  // Resolve apenas após COMMIT. Qualquer falha interrompe a transação inteira.
  transact(mode, operation) {
    return new Promise((resolve, reject) => {
      let result, reason;
      const tx = this.db.transaction(TABLE, mode);
      const table = tx.objectStore(TABLE);
      const abort = e => { reason = e; try { tx.abort(); } catch { reject(e); } };
      tx.oncomplete = () => resolve(result);
      tx.onabort = () => reject(reason || tx.error || new Error('Gravação interrompida.'));
      try {
        operation(table, value => { result = value; }, fn => event => {
          try { fn(event.target.result); } catch (e) { abort(e); }
        });
      } catch (e) { abort(e); }
    });
  }

  async migrateLegacy() {
    // Uma marca por slot, inclusive vazios, evita ressuscitar partidas excluídas.
    // Não se remove nenhuma chave legada nesta migração.
    await this.transact('readwrite', (table, done, safe) => {
      for (let slot = 1; slot <= SLOTS; slot++) {
        table.get(slot).onsuccess = safe(existing => {
          if (existing) return;
          const raw = this.legacy()?.getItem(legacyKey(slot));
          if (raw == null) { table.put(empty(slot)); return; }
          let data;
          try { data = JSON.parse(raw); } catch { /* manter original */ }
          const r = check(data);
          table.put(r.ok || data?.version > SAVE_VERSION
            ? { slot, deleted: false, current: data, previous: null }
            : { slot, deleted: false, current: null, previous: null, legacyRaw: raw });
        });
      }
    });
  }

  async list() {
    const rows = await Promise.all(Array.from({ length: SLOTS }, (_, i) => this.load(i + 1)));
    return rows.map((r, i) => r.ok ? { slot: i + 1, summary: summarize(r.data), recovered: !!r.recovered }
      : r.missing ? { slot: i + 1, empty: true } : { slot: i + 1, broken: true, error: r.error });
  }
  async load(slot) {
    if (!validSlot(slot)) return invalidSlot();
    try {
      return await this.transact('readonly', (table, done, safe) => {
        table.get(slot).onsuccess = safe(record => done(readRecord(record)));
      });
    } catch (e) { return failure(e); }
  }
  async save(slot, data) {
    if (!validSlot(slot)) return invalidSlot();
    try {
      // Captura síncrona antes de qualquer callback: a sessão continua mutável.
      const snapshot = typeof structuredClone === 'function' ? structuredClone(data) : JSON.parse(JSON.stringify(data));
      const valid = check(snapshot); if (!valid.ok) return valid;
      return await this.transact('readwrite', (table, done, safe) => {
        table.get(slot).onsuccess = safe(record => {
          if (record?.current?.version > SAVE_VERSION) {
            done({ ok: false, error: 'Save de versão mais nova; preserve-o ou apague explicitamente o espaço.' }); return;
          }
          const prior = readRecord(record);
          table.put({ slot, deleted: false, current: snapshot, previous: prior.ok ? prior.data : null });
          done({ ok: true });
        });
      });
    } catch (e) { return failure(e); }
  }
  async remove(slot) {
    if (!validSlot(slot)) return invalidSlot();
    try {
      await this.transact('readwrite', table => { table.put(empty(slot)); });
      // Só após a exclusão explícita e confirmada no banco; a marca impede reimportação.
      try { this.legacy()?.removeItem(legacyKey(slot)); } catch { /* marca já persistida */ }
      return { ok: true };
    } catch (e) { return failure(e); }
  }
}
