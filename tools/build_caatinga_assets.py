#!/usr/bin/env python3
"""
Converte as folhas da CAATINGA (geradas por IA) em sprites do jogo. Reprodutível: rode de novo se uma folha for substituída.

Uso (na raiz do projeto):   python tools/build_caatinga_assets.py PASTA_COM_AS_FOLHAS
  (a pasta tem: caatinga_cactos.png, caatinga_arvores.png, caatinga_chuva.png, caatinga_chao.png, icones_caatinga.png,
   cascavel.png, escorpiao.png, sarue.png, tatu_bola.png, calango.png)

Saída:
  assets/animals/<animal>.png       tira horizontal, todos os quadros na MESMA célula (base na última linha, corpo centrado): o mesmo formato
                                    dos outros animais. Olham para a DIREITA (virado para a esquerda = espelho, o jogo já faz isso).
  assets/caatinga/<planta>.png      plantas, rochas e restos: base centrada (o jogo desenha pela base: x = centro, y = chão)
  assets/tilesets/caatinga_ground_32.png   9 blocos de 32 px (3 colunas x 3 linhas), SEM emenda: terra batida, terra rachada, terra com brotos
  assets/items/item_<id>.png        ícones de inventário (22 px de altura, como os outros)
  js/data/caatingaSprites.js        (gerado) células, quadros, tamanhos, pares seca/chuva. js/data/animalSprites.js junta os animais deste arquivo.

Reaproveita as funções de tools/build_animal_assets.py (extração por ordem de leitura, redução com contorno, tira com base fixa).
Requer: Pillow, numpy, scipy.
"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import build_animal_assets as B

# ---------------------------------------------------------------- animais: folha -> (quadros em ordem de leitura, referência (item, 'w'|'h', px no jogo))
ANIMALS = {
    'cascavel':  ('cascavel.png',  ['walk0', 'walk1', 'walk2', 'walk3', 'rest', 'coil', 'alert', 'rattle', 'strike', 'recoil'], (0, 'w', 44)),
    'escorpiao': ('escorpiao.png', ['walk0', 'walk1', 'walk2', 'walk3', 'idle', 'alert', 'sting', 'rest'], (0, 'w', 16)),
    'sarue':     ('sarue.png',     ['walk0', 'walk1', 'walk2', 'walk3', 'idle', 'sniff', 'eat', 'look', 'hiss', 'sleep', 'dead', 'baby_walk', 'baby_idle'], (0, 'w', 32)),
    'tatu_bola': ('tatu_bola.png', ['walk0', 'walk1', 'walk2', 'walk3', 'idle', 'sniff', 'alert', 'curl', 'ball', 'uncurl'], (0, 'w', 22)),
    'calango':   ('calango.png',   ['walk0', 'walk1', 'walk2', 'walk3', 'idle', 'display', 'display_low', 'alert', 'sprint'], (0, 'w', 20)),
}
# quadros com "efeito" desenhado fora do corpo (os tracinhos de exclamação do tatu): só o maior pedaço fica
ONLY_BIGGEST = {('tatu_bola', 6)}

# ---------------------------------------------------------------- plantas: nome por item, em ordem de leitura
CACTOS = ['mandacaru_p', 'mandacaru_g', 'xiquexique', 'mandacaru_s', 'palmatoria', 'palmatoria_fruto', 'macambira', 'coroa_de_frade', 'cacto_morto']
ARVORES = ['juazeiro', 'umbuzeiro_seco', 'catingueira_seca', 'arvore_morta_g', 'arvore_morta_p', 'arbusto_seco_g', 'arbusto_seco_p',
           'capim_seco_a', 'capim_seco_b', 'tronco_seco', 'caveira_boi', 'lajedo']
CHUVA = ['catingueira_chuva', 'umbuzeiro_chuva', 'arbusto_chuva', 'mandacaru_flor', 'palmatoria_flor', 'capim_verde_a', 'capim_verde_b', 'florzinhas']
# versão da chuva -> a seca que ela substitui (mesma altura: a troca por estação não "pula")
CHUVA_DE = {'catingueira_chuva': 'catingueira_seca', 'umbuzeiro_chuva': 'umbuzeiro_seco', 'arbusto_chuva': 'arbusto_seco_g', 'mandacaru_flor': 'mandacaru_g',
            'palmatoria_flor': 'palmatoria', 'capim_verde_a': 'capim_seco_a', 'capim_verde_b': 'capim_seco_b'}
FLORZINHAS_PX = 16
REF_CACTOS = ('mandacaru_g', 'h', 130)                       # mandacaru grande: 130 px de altura
REF_ARVORES = ('juazeiro', 'w', 100)                         # juazeiro: 100 px de largura (a árvore comum do jogo tem 96)
FINOS = {'juazeiro': 0.5, 'catingueira_seca': 0.30, 'umbuzeiro_seco': 0.30, 'arvore_morta_g': 0.30, 'arvore_morta_p': 0.30,
         'arbusto_seco_g': 0.30, 'arbusto_seco_p': 0.30, 'catingueira_chuva': 0.35, 'arbusto_chuva': 0.35, 'umbuzeiro_chuva': 0.40}   # galhos finos: limiar de opacidade menor

# restos do fundo branco vistos entre os galhos (buraquinhos que a extração não tirou): viram transparentes
SEM_BRANCO = {'umbuzeiro_seco', 'arbusto_chuva'}

ICONES = ['item_umbu', 'item_figo_india', 'item_fruto_mandacaru', 'item_raquete', 'item_argila_rachada']
ICONE_ALTURA = 22                                            # o maior ícone tem 22 px de altura (os do jogo têm de 13 a 22)
CHAO_NOMES = [['terra_a', 'terra_b', 'terra_c'], ['rachada_a', 'rachada_b', 'rachada_c'], ['brotos_a', 'brotos_b', 'brotos_c']]


def dims(m):
    ys, xs = np.where(m); return int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)


def down(rgb, m, s, thr=0.5):
    """Como B.downscale, mas com limiar de opacidade ajustável (galhos finos somem com 0.5)."""
    if thr == 0.5: return B.downscale(rgb, m, s)
    ys, xs = np.where(m); rgb = rgb[ys.min():ys.max() + 1, xs.min():xs.max() + 1].astype(np.float32); m = m[ys.min():ys.max() + 1, xs.min():xs.max() + 1].astype(np.float32)
    nw, nh = max(1, round(m.shape[1] * s)), max(1, round(m.shape[0] * s))
    prem = np.dstack([rgb * m[:, :, None], m * 255])
    ch = [np.array(Image.fromarray(prem[:, :, j], mode='F').resize((nw, nh), Image.BOX)) for j in range(4)]
    al = ch[3] / 255; keep = al > thr; arr = np.zeros((nh, nw, 4), np.uint8)
    for j in range(3): arr[:, :, j] = np.where(keep, np.clip(ch[j] / np.maximum(al, 1e-3), 0, 255), 0)
    arr[:, :, 3] = np.where(keep, 255, 0)
    ys, xs = np.where(arr[:, :, 3] > 0)
    return arr[ys.min():ys.max() + 1, xs.min():xs.max() + 1] if len(ys) else arr


def pad_cells(arr, cw, ch, n, pad=1):
    """1 px de folga transparente de cada lado de cada célula (a ponta de uma cauda nunca encosta na borda do quadro)."""
    out = np.zeros((ch, (cw + 2 * pad) * n, 4), np.uint8)
    for i in range(n): out[:, i * (cw + 2 * pad) + pad:i * (cw + 2 * pad) + pad + cw] = arr[:, i * cw:(i + 1) * cw]
    return out, cw + 2 * pad, ch


def plant_items(path, dil=14, min_area=300):
    """Plantas de galhos finos viram vários pedaços; aqui os pedaços próximos (dilatação) formam UM item. Ordem de leitura: linhas pela base."""
    rgb = np.array(Image.open(path).convert('RGB')).astype(int); fg = B.fg_mask(rgb)
    grp, _ = ndi.label(ndi.binary_dilation(fg, iterations=dil), structure=np.ones((3, 3))); comps = []
    for i, sl in enumerate(ndi.find_objects(grp), 1):
        m = (grp[sl] == i) & fg[sl]
        if m.sum() >= min_area: comps.append({'sl': sl, 'm': m, 'y1': sl[0].stop, 'x0': sl[1].start})
    comps.sort(key=lambda c: c['y1']); rows = []
    for c in comps:
        for r in rows:
            if abs(c['y1'] - r[0]['y1']) < 110: r.append(c); break
        else: rows.append([c])
    return [(rgb[c['sl']], c['m']) for r in rows for c in sorted(r, key=lambda c: c['x0'])]


def biggest_piece(m):
    lab, n = ndi.label(m, structure=np.ones((3, 3)))
    if n <= 1: return m
    sizes = ndi.sum(m, lab, range(1, n + 1)); return lab == (1 + int(np.argmax(sizes)))


def seamless(t, band):
    """Tira a emenda: mistura as bordas com o bloco deslocado de meio bloco (o miolo dele é a borda original, sem corte)."""
    h, w, _ = t.shape; r = np.roll(np.roll(t, h // 2, 0), w // 2, 1)
    x = np.minimum(np.arange(w), w - 1 - np.arange(w)); y = np.minimum(np.arange(h), h - 1 - np.arange(h))
    mx = 0.5 + 0.5 * np.cos(np.pi * np.clip(x / band, 0, 1)); my = 0.5 + 0.5 * np.cos(np.pi * np.clip(y / band, 0, 1))
    m = np.maximum(mx[None, :], my[:, None])[:, :, None]; return t * (1 - m) + r * m


def seam_error(t):
    """Diferença média entre as bordas opostas (emenda) menos a diferença média entre pixels vizinhos de dentro (0 = emenda invisível)."""
    inner = (np.abs(t[:, 1:] - t[:, :-1]).mean() + np.abs(t[1:] - t[:-1]).mean()) / 2
    return (np.abs(t[:, 0] - t[:, -1]).mean() + np.abs(t[0] - t[-1]).mean()) / 2 - inner


def ground_tiles(path):
    a = np.array(Image.open(path).convert('RGB')).astype(int)
    fg = ndi.binary_opening(~((a > 235).all(axis=2)), iterations=3); lab, _ = ndi.label(fg); boxes = []
    for sl in ndi.find_objects(lab):
        h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        if h > 200: boxes.append((sl[0].start, sl[1].start, h, w))
    if len(boxes) != 9: sys.exit(f'{os.path.basename(path)}: achei {len(boxes)} blocos, esperava 9')
    boxes.sort(key=lambda b: (round(b[0] / 150), b[1])); out = []; info = []
    for (y, x, h, w) in boxes:
        # a janela de 32 px sai de dentro do bloco grande (a borda clara fica de fora); procuro a janela cujas bordas opostas mais combinam
        cand = []
        for win in (h - 12, h - 24, h - 40):
            for dy in range(6, h - 6 - win + 1, 4):
                for dx in range(6, w - 6 - win + 1, 4):
                    t = np.array(Image.fromarray(a[y + dy:y + dy + win, x + dx:x + dx + win].astype('uint8')).resize((32, 32), Image.BOX)).astype(float)
                    cand.append((seam_error(t), win, dy, dx, t))
        e0 = min(cand, key=lambda c: c[0] + 0.02 * (h - c[1]))     # leve preferência pelas janelas maiores (mais fiéis ao desenho)
        t = e0[4]
        opts = [(seam_error(t), 0)] + [(seam_error(seamless(t, b)), b) for b in (6, 8, 10, 12, 14, 16)]   # faixa 0 = deixa como veio (a mistura às vezes piora)
        best = min(opts); u = t if best[1] == 0 else seamless(t, best[1])
        out.append(u.clip(0, 255).round().astype('uint8')); info.append((round(seam_error(np.array(Image.fromarray(a[y + 4:y + h - 4, x + 4:x + w - 4].astype('uint8')).resize((32, 32), Image.BOX)).astype(float)), 2), round(best[0], 2), e0[1], best[1]))
    return out, info


def main():
    if len(sys.argv) != 2: sys.exit(__doc__)
    U = sys.argv[1]; P = lambda n: os.path.join(U, n)
    adir = os.path.join(ROOT, 'assets', 'animals'); cdir = os.path.join(ROOT, 'assets', 'caatinga'); tdir = os.path.join(ROOT, 'assets', 'tilesets'); idir = os.path.join(ROOT, 'assets', 'items')
    for d in (adir, cdir, tdir, idir): os.makedirs(d, exist_ok=True)

    # ---- animais
    animals = {}
    for name, (f, names, ref) in ANIMALS.items():
        its = B.items(P(f))
        if len(its) != len(names): sys.exit(f'{f}: achei {len(its)} itens, esperava {len(names)} ({", ".join(names)})')
        its = [(rgb, biggest_piece(m) if (name, i) in ONLY_BIGGEST else m) for i, (rgb, m) in enumerate(its)]
        s = B.scale_of(its, ref); arr, cw, ch = pad_cells(*B.strip([B.downscale(rgb, m, s) for rgb, m in its]), n=len(its))
        Image.fromarray(arr, 'RGBA').save(os.path.join(adir, f'{name}.png'))
        animals[name] = {'cell': [cw, ch], 'frames': names}; print(f'{name:10} escala {s:.4f}  célula {cw}x{ch}  {len(names)} quadros')

    # ---- plantas
    props = {}
    def save(name, arr):
        if name in SEM_BRANCO: arr = arr.copy(); arr[(arr[:, :, :3] > 225).all(axis=2), 3] = 0
        props[name] = list(B.save_prop(arr, os.path.join(cdir, f'{name}.png'))); print(f'{name:20} {props[name][0]}x{props[name][1]}')
    its = plant_items(P('caatinga_cactos.png'))
    if len(its) != len(CACTOS): sys.exit(f'caatinga_cactos.png: achei {len(its)} itens, esperava {len(CACTOS)}')
    k = CACTOS.index(REF_CACTOS[0]); sc = REF_CACTOS[2] / dims(its[k][1])[1 if REF_CACTOS[1] == 'h' else 0]
    for n, (rgb, m) in zip(CACTOS, its): save(n, down(rgb, m, sc, FINOS.get(n, 0.5)))
    its = plant_items(P('caatinga_arvores.png'))
    if len(its) != len(ARVORES): sys.exit(f'caatinga_arvores.png: achei {len(its)} itens, esperava {len(ARVORES)}')
    k = ARVORES.index(REF_ARVORES[0]); sa = REF_ARVORES[2] / dims(its[k][1])[0 if REF_ARVORES[1] == 'w' else 1]
    for n, (rgb, m) in zip(ARVORES, its): save(n, down(rgb, m, sa, FINOS.get(n, 0.5)))
    its = plant_items(P('caatinga_chuva.png'))
    if len(its) != len(CHUVA): sys.exit(f'caatinga_chuva.png: achei {len(its)} itens, esperava {len(CHUVA)}')
    for n, (rgb, m) in zip(CHUVA, its):
        if n == 'florzinhas': sc2 = FLORZINHAS_PX / max(dims(m))
        else: sc2 = props[CHUVA_DE[n]][1] / dims(m)[1]          # mesma altura da seca (a largura do arquivo pode diferir, a base fica no mesmo ponto)
        save(n, down(rgb, m, sc2, FINOS.get(n, 0.5)))

    # ---- chão
    tiles, info = ground_tiles(P('caatinga_chao.png')); sheet = np.zeros((96, 96, 3), np.uint8)
    for i, t in enumerate(tiles): sheet[(i // 3) * 32:(i // 3) * 32 + 32, (i % 3) * 32:(i % 3) * 32 + 32] = t
    Image.fromarray(sheet, 'RGB').save(os.path.join(tdir, 'caatinga_ground_32.png'))
    print('chão: emenda (antes, depois, janela px, faixa):', info)

    # ---- ícones
    its = B.items(P('icones_caatinga.png'))
    if len(its) != len(ICONES): sys.exit(f'icones_caatinga.png: achei {len(its)} itens, esperava {len(ICONES)}')
    si = ICONE_ALTURA / max(dims(m)[1] for _, m in its); icons = {}
    for n, (rgb, m) in zip(ICONES, its):
        a = B.downscale(rgb, m, si); Image.fromarray(a, 'RGBA').save(os.path.join(idir, f'{n}.png')); icons[n] = [a.shape[1], a.shape[0]]; print(f'{n:22} {a.shape[1]}x{a.shape[0]}')

    meta = {'seasonal': {dry: wet for wet, dry in CHUVA_DE.items()}}
    js = ('// GERADO por tools/build_caatinga_assets.py: não edite à mão.\n'
          '// CAATINGA_ANIMALS: mesmo formato de ANIMAL_SPRITES (js/data/animalSprites.js junta os dois). Tira em assets/animals/<animal>.png, virados para a DIREITA.\n'
          f'export const CAATINGA_ANIMALS = {json.dumps(animals, ensure_ascii=False, indent=1)};\n'
          '// CAATINGA_PROPS: [largura, altura] de assets/caatinga/<nome>.png (base centrada: x = centro, y = chão).\n'
          f'export const CAATINGA_PROPS = {json.dumps(props, ensure_ascii=False)};\n'
          '// CAATINGA_SEASONAL: planta seca -> a mesma planta na chuva (mesma altura). Capim e flores da chuva não têm par: são só da chuva.\n'
          f'export const CAATINGA_SEASONAL = {json.dumps(meta["seasonal"], ensure_ascii=False)};\n'
          '// CAATINGA_GROUND: 9 blocos de 32 px sem emenda (colunas = variações; linhas = terra batida, terra rachada, terra com brotos).\n'
          f'export const CAATINGA_GROUND = {json.dumps({"file": "assets/tilesets/caatinga_ground_32.png", "tile": 32, "cols": 3, "rows": ["terra", "rachada", "brotos"]}, ensure_ascii=False)};\n'
          '// CAATINGA_ICONS: [largura, altura] de assets/items/<nome>.png (nomes provisórios: o item do jogo ainda não existe).\n'
          f'export const CAATINGA_ICONS = {json.dumps(icons, ensure_ascii=False)};\n')
    open(os.path.join(ROOT, 'js', 'data', 'caatingaSprites.js'), 'w', encoding='utf-8').write(js)
    print('OK: assets/animals, assets/caatinga, assets/tilesets/caatinga_ground_32.png, assets/items e js/data/caatingaSprites.js')


if __name__ == '__main__': main()
