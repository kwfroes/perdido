// Carregador compartilhado: limita a pressão de rede/decodificação na abertura
// e tenta recuperar o recurso original, sem esconder arquivos ausentes.
const browserHTTP = () => /^https?:$/.test(globalThis.location?.protocol || '');
const online = () => globalThis.navigator?.onLine !== false;
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

function attemptImage(src, timeoutMs, ImageClass) {
  return new Promise((resolve, reject) => {
    const img = new ImageClass();
    const settle = (ok, reason) => {
      clearTimeout(timer);
      img.onload = img.onerror = null;
      if (ok) resolve(img);
      else reject(new Error(reason));
    };
    const timer = setTimeout(() => {
      settle(false, 'tempo limite excedido');
      // Libera a requisição após o limite de espera.
      img.removeAttribute?.('src');
    }, timeoutMs);
    img.onload = () => settle(true);
    img.onerror = () => settle(false, 'imagem ausente ou inválida');
    try { img.src = src; } catch { settle(false, 'imagem ausente ou inválida'); }
  });
}

export async function loadImage(src, {
  ImageClass = globalThis.Image, http = browserHTTP(), isOnline = online,
  retryDelays = [250, 700], timeoutMs = 15000, sleep = pause,
} = {}) {
  let error;
  for (let i = 0; i <= retryDelays.length; i++) {
    if (i > 0) {
      if (!http || !isOnline()) break;
      await sleep(retryDelays[i - 1]);
    }
    const url = i === 0 ? src :
      src + (src.includes('?') ? '&' : '?') + '__perdido_asset_retry=' + Date.now() + '-' + i;
    try { return await attemptImage(url, timeoutMs, ImageClass); }
    catch (e) { error = e; }
  }
  throw new Error('Não foi possível carregar: ' + src + ' (' + error.message + ')');
}

// Mantém a ordenação das chaves, independentemente da ordem das respostas.
export async function loadImageEntries(entries, { concurrency = 10, onProgress, load = loadImage } = {}) {
  const result = new Array(entries.length);
  let next = 0, loaded = 0, failed = false;
  async function worker() {
    while (!failed && next < entries.length) {
      const i = next++;
      const [key, src] = entries[i];
      try {
        result[i] = [key, await load(src)];
      } catch (e) {
        failed = true;
        throw e;
      }
      onProgress?.(++loaded, entries.length);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, entries.length) }, worker));
  return result;
}
