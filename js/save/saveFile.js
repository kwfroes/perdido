// Formato JSON legado (migração e testes; exportação pública usa portableSave.js) — exportar e importar um save como ARQUIVO (até o Supabase: backup, passar do computador para o celular, guardar uma cópia).
//   Arquivo: JSON com um envelope { format: 'perdido-save', gameVersion, exportedAt, slot, check, data: <o save, igual ao do navegador/Supabase> }.
//   `check` = soma de verificação (FNV-1a) do texto do save: detecta arquivo cortado ou editado à mão por engano (não é proteção contra trapaça).
//   Importar aceita o envelope e também um save "cru" (o mesmo JSON sem envelope). O save passa pelo MESMO validateSave do jogo antes de ser aceito.
import { validateSave, summarize } from './saveData.js';

export const FILE_FORMAT = 'perdido-save';
export const MAX_IMPORT_BYTES = 25 * 1024 * 1024;           // um save de mundo grande tem alguns MB; passou disso, não é um save

export function fnv1a(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}
const safe = (t) => String(t).replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '');
// { name, text } prontos para baixar
export function makeExport(data, { slot = 0, gameVersion = '', now = Date.now() } = {}) {
  const body = JSON.stringify(data);
  const env = { format: FILE_FORMAT, gameVersion, exportedAt: new Date(now).toISOString(), slot, check: fnv1a(body), data };
  const day = (data.clock && data.clock.day) || 1;
  return { name: `perdido_${safe(data.code)}_dia${day}_espaco${slot}.perdido.json`, text: JSON.stringify(env) };
}
// texto do arquivo -> { ok, data, summary, from } | { ok:false, error }
export function parseImport(text) {
  if (typeof text !== 'string' || !text.trim()) return { ok: false, error: 'O arquivo está vazio.' };
  if (text.length > MAX_IMPORT_BYTES) return { ok: false, error: 'O arquivo é grande demais para ser um save do Perdido.' };
  let j; try { j = JSON.parse(text); } catch { return { ok: false, error: 'Isto não é um arquivo de save do Perdido (não é um JSON válido). O arquivo pode estar cortado.' }; }
  let data = j, from = null;
  if (j && j.format === FILE_FORMAT) {
    if (!j.data || typeof j.data !== 'object') return { ok: false, error: 'O arquivo não traz o jogo salvo (falta o campo "data").' };
    if (typeof j.check === 'string' && j.check !== fnv1a(JSON.stringify(j.data))) return { ok: false, error: 'O arquivo foi alterado ou está danificado (a soma de verificação não confere). Exporte de novo do jogo.' };
    data = j.data; from = j.gameVersion || null;
  } else if (j && j.format) return { ok: false, error: `Formato desconhecido ("${String(j.format).slice(0, 30)}"). Só abro arquivos exportados pelo Perdido.` };
  const v = validateSave(data); if (!v.ok) return { ok: false, error: v.error };
  return { ok: true, data: v.data, summary: summarize(v.data), from };
}
// versão "1.2.3a" -> [1,2,3] para avisar quando o arquivo vem de um jogo mais novo
export function versionParts(v) { const m = /^(\d+)\.(\d+)\.(\d+)/.exec(String(v || '')); return m ? [+m[1], +m[2], +m[3]] : null; }
export function isNewer(a, b) { const x = versionParts(a), y = versionParts(b); if (!x || !y) return false; for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; }
// baixa um arquivo de texto (navegador). Devolve true se conseguiu iniciar o download.
export function downloadText(name, text, doc = globalThis.document, url = globalThis.URL) {
  return downloadSave(name, text, 'application/json', doc, url);
}
export function downloadSave(name, data, mime = 'application/octet-stream', doc = globalThis.document, url = globalThis.URL) {
  try {
    const blob = new Blob([data], { type: mime }), href = url.createObjectURL(blob), a = doc.createElement('a');
    a.href = href; a.download = name; a.style.display = 'none'; doc.body.appendChild(a); a.click();
    setTimeout(() => { try { doc.body.removeChild(a); url.revokeObjectURL(href); } catch { /* ignora */ } }, 1500); return true;
  } catch { return false; }
}
