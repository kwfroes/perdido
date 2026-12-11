// Formato portátil estável, independente da versão do jogo e do banco local.
// Suite 1 = UTF-8 JSON, gzip, AES-256-GCM com IV aleatório de 96 bits.
// A chave comum é pública no cliente: protege contra corrupção/edição casual,
// NÃO é segredo, DRM, assinatura de servidor ou garantia de anti-cheat.
import { FILE_FORMAT, MAX_IMPORT_BYTES, makeExport, parseImport } from './saveFile.js';
import { validateSave } from './saveData.js';

export const PORTABLE_VERSION = 1;
export const PORTABLE_MIME = 'application/octet-stream';
export const MAX_PORTABLE_BYTES = 26 * 1024 * 1024;
export const ACCEPT_LEGACY_JSON = false; // JSON somente no conversor temporário
const MAGIC = new Uint8Array([80, 69, 82, 68, 73, 68, 79, 0]); // PERDIDO\0
const SUITE = 1, IV_BYTES = 12, HEADER_BYTES = 10 + IV_BYTES, TAG_BYTES = 16;
const KEY_LABEL = 'Perdido:portable-save:v1:AES-256-GCM:public-compatibility-key';
const encoder = new TextEncoder();
const decode = bytes => new TextDecoder('utf-8', { fatal: true }).decode(bytes);
const large = () => new Error('O arquivo é grande demais para ser um save do Perdido.');
const fail = error => ({ ok: false, error });
const hasMagic = bytes => bytes.length >= MAGIC.length && MAGIC.every((v, i) => bytes[i] === v);
function supported() {
  if (!globalThis.crypto?.subtle || typeof globalThis.crypto.getRandomValues !== 'function'
      || typeof CompressionStream !== 'function' || typeof DecompressionStream !== 'function') {
    throw new Error('Formato .perdido indisponível neste navegador. Use Chrome/Edge atualizado em HTTPS ou localhost; seu save local continua intacto.');
  }
}
async function key() {
  const raw = await crypto.subtle.digest('SHA-256', encoder.encode(KEY_LABEL));
  return crypto.subtle.importKey('raw', raw, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}
const algorithm = header => ({ name: 'AES-GCM', iv: header.subarray(10), additionalData: header, tagLength: 128 });

// Limita também a saída DESCOMPRIMIDA, antes de acumular mais dados.
async function collect(stream, max) {
  const reader = stream.getReader(), parts = [];
  let length = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > max) { await reader.cancel().catch(() => {}); throw large(); }
      parts.push(value);
    }
  } finally { reader.releaseLock(); }
  const result = new Uint8Array(length);
  let offset = 0;
  for (const part of parts) { result.set(part, offset); offset += part.byteLength; }
  return result;
}
function transform(bytes, stream, max) {
  return collect(new Blob([bytes]).stream().pipeThrough(stream), max);
}

export async function makePortableExport(data, options = {}) {
  supported();
  const valid = validateSave(data);
  if (!valid.ok) throw new Error(valid.error);
  // Captura antes de qualquer await para evitar alterações durante a exportação.
  const legacy = makeExport(valid.data, options);
  const plain = encoder.encode(legacy.text);
  if (plain.byteLength > MAX_IMPORT_BYTES) throw large();
  const packed = await transform(plain, new CompressionStream('gzip'), MAX_PORTABLE_BYTES - HEADER_BYTES - TAG_BYTES);
  const header = new Uint8Array(HEADER_BYTES);
  header.set(MAGIC); header[8] = PORTABLE_VERSION; header[9] = SUITE;
  header.set(crypto.getRandomValues(new Uint8Array(IV_BYTES)), 10);
  const cipher = new Uint8Array(await crypto.subtle.encrypt(algorithm(header), await key(), packed));
  const bytes = new Uint8Array(header.byteLength + cipher.byteLength);
  bytes.set(header); bytes.set(cipher, header.byteLength);
  return { name: legacy.name.replace(/\.json$/, ''), bytes, originalBytes: plain.byteLength };
}

export async function parsePortableImport(input, { name = '', allowLegacy = ACCEPT_LEGACY_JSON } = {}) {
  try {
    const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
    if (!bytes.length) return fail('O arquivo está vazio.');
    if (bytes.byteLength > MAX_PORTABLE_BYTES) return fail(large().message);
    if (!hasMagic(bytes)) {
      // Um .perdido não pode ser silenciosamente tratado como JSON adulterado.
      if (/\.perdido$/i.test(name)) return fail('Formato .perdido inválido ou danificado. Use um arquivo oficial exportado pelo jogo.');
      if (!allowLegacy) return fail('Importação aceita somente .perdido. Para JSON legado, use Converter JSON legado.');
      if (bytes.byteLength > MAX_IMPORT_BYTES) return fail(large().message);
      let text; try { text = decode(bytes); } catch { return fail('Isto não é um arquivo de save válido do Perdido.'); }
      const result = parseImport(text);
      return result.ok ? { ...result, legacy: true } : result;
    }
    if (bytes.length < HEADER_BYTES + TAG_BYTES) return fail('Arquivo .perdido cortado ou danificado.');
    if (bytes[8] !== PORTABLE_VERSION) return fail('Versão do formato .perdido não suportada. Preserve o arquivo e atualize o jogo.');
    if (bytes[9] !== SUITE) return fail('Algoritmo do arquivo .perdido não suportado.');
    supported();
    let packed;
    try {
      packed = await crypto.subtle.decrypt(algorithm(bytes.subarray(0, HEADER_BYTES)), await key(), bytes.subarray(HEADER_BYTES));
    } catch { return fail('O arquivo .perdido foi alterado ou está danificado (autenticação não confere).'); }
    let plain;
    try { plain = await transform(packed, new DecompressionStream('gzip'), MAX_IMPORT_BYTES); }
    catch (e) { return fail(/grande demais/.test(e.message) ? e.message : 'O conteúdo comprimido do .perdido está danificado.'); }
    const text = decode(plain);
    // Exige o envelope oficial no formato binário; raw JSON é somente legado.
    const envelope = JSON.parse(text);
    if (envelope?.format !== FILE_FORMAT || typeof envelope.check !== 'string') return fail('Envelope interno do .perdido inválido.');
    const result = parseImport(text);
    return result.ok ? { ...result, legacy: false, portableVersion: PORTABLE_VERSION } : result;
  } catch (e) {
    return fail(e instanceof SyntaxError ? 'Conteúdo do arquivo .perdido inválido.' : e?.message || 'Não foi possível abrir o save.');
  }
}

export async function readSaveFile(file, options = {}) {
  if (!file) return fail('Nenhum arquivo selecionado.');
  if (file.size > MAX_PORTABLE_BYTES) return fail(large().message);
  if (/\.json$/i.test(file.name || '') && file.size > MAX_IMPORT_BYTES) return fail(large().message);
  try { return await parsePortableImport(await file.arrayBuffer(), { ...options, name: file.name || '' }); }
  catch { return fail('Não consegui ler o arquivo.'); }
}
