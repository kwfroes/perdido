// Despachante: escolhe o gerador pela versão do código do mundo. v1 está congelado (js/world/generator.js).
import { generateWorld as generateV1 } from './generator.js';
import { generateWorld as generateV2 } from './generator2.js';
import { generateWorld as generateV3 } from './generator3.js';
import { generateWorld as generateV4 } from './generator4.js';
import { generateWorld as generateV5 } from './generator5.js';

export function generateWorld(code, opts) {
  if (code.version === 1) return generateV1(code, opts);
  if (code.version === 2) return generateV2(code, opts);
  if (code.version === 5) return generateV5(code, opts);
  if (code.version === 4) return generateV4(code, opts);
  if (code.version === 3) return generateV3(code, opts);
  return Promise.reject(new Error(`Gerador v${code.version} indisponível`));
}
