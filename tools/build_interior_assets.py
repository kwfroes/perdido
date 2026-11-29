"""Converte as folhas geradas (piso_*, parede_lateral_*, rodape_*) nos arquivos do jogo:
   assets/home/piso_<estilo>.png   128x32  : 4 pisos 32x32 (sem contorno)
   assets/home/lat_<estilo>.png    32xN    : coluna esquerda (x 0..16) e direita (16..32): topo (HC px), miolo (12 px, repete) e ponta de baixo (HB px)
   assets/home/rodape_<estilo>.png 96x8    : 3 faixas de 32x8
   Uso: python tools/build_interior_assets.py PASTA_COM_AS_FOLHAS   (a PASTA tem piso_quilombola.png etc.)"""
import sys, os
from PIL import Image
import numpy as np
from scipy import ndimage as ndi
SRC = sys.argv[1] if len(sys.argv) > 1 else '.'
OUT = sys.argv[2] if len(sys.argv) > 2 else '.'
def comps(path, thr=236, dil=3, minarea=2500):
    im = Image.open(path).convert('RGB'); a = np.array(im).astype(int)
    mask = a.min(axis=2) < thr
    lab, n = ndi.label(ndi.binary_dilation(mask, iterations=dil))
    out = []
    for sl in ndi.find_objects(lab):
        ys, xs = sl; sub = mask[sl]
        if sub.sum() < minarea: continue
        yy, xx = np.where(sub)
        out.append((xs.start + xx.min(), ys.start + yy.min(), xs.start + xx.max() + 1, ys.start + yy.max() + 1))
    return im, out
def cut(im, box, thr=236):
    c = im.crop(box); a = np.array(c).astype(int)
    white = a.min(axis=2) >= thr
    lab, n = ndi.label(white); edge = set(lab[0, :]) | set(lab[-1, :]) | set(lab[:, 0]) | set(lab[:, -1]); edge.discard(0)
    bg = np.isin(lab, list(edge)); bg = bg | (ndi.binary_dilation(bg, iterations=1) & (a.min(axis=2) >= 215))
    return Image.fromarray(np.dstack([a.astype(np.uint8), np.where(bg, 0, 255).astype(np.uint8)]), 'RGBA')
def shrink(im, w, h):
    a = np.array(im).astype(float); al = a[:, :, 3:4] / 255
    pm = Image.fromarray(np.dstack([a[:, :, :3] * al, a[:, :, 3:4]]).astype(np.uint8), 'RGBA').resize((w, h), Image.BOX)
    b = np.array(pm).astype(float); A = b[:, :, 3:4] / 255
    rgb = np.where(A > 0.01, b[:, :, :3] / np.maximum(A, 0.01), 0)
    return Image.fromarray(np.dstack([np.clip(rgb, 0, 255), np.where(A > 0.5, 255, 0)]).astype(np.uint8), 'RGBA')
HC, HB, BODY = 20, 20, 12
for st in ['quilombola', 'indigena', 'ribeirinho']:
    # piso
    im, cs = comps(f'{SRC}/piso_{st}.png'); cs = sorted(cs, key=lambda b: b[0]); assert len(cs) == 4, (st, 'piso', len(cs))
    sheet = Image.new('RGBA', (128, 32))
    for i, b in enumerate(cs):
        ins = (b[0] + 5, b[1] + 5, b[2] - 5, b[3] - 5)      # tira a franja da borda (a IA deixa 1-2 px mais escuros)
        sheet.paste(shrink(cut(im, ins).convert('RGBA'), 32, 32), (i * 32, 0))
    sheet.save(f'{OUT}/piso_{st}.png')
    # rodapé
    im, cs = comps(f'{SRC}/rodape_{st}.png', minarea=1500); cs = sorted(cs, key=lambda b: b[0]); assert len(cs) == 3, (st, 'rodape', len(cs))
    sheet = Image.new('RGBA', (96, 8))
    for i, b in enumerate(cs): sheet.paste(shrink(cut(im, b), 32, 8), (i * 32, 0))
    sheet.save(f'{OUT}/rodape_{st}.png')
    # lateral: 6 peças (esquerda: topo, miolo, base; direita: idem)
    im, cs = comps(f'{SRC}/parede_lateral_{st}.png', minarea=3000)
    cs = sorted(cs, key=lambda b: (b[0] + b[2]) / 2); mid = (cs[0][0] + cs[-1][2]) / 2
    left = sorted([b for b in cs if (b[0] + b[2]) / 2 < mid], key=lambda b: b[1]); right = sorted([b for b in cs if (b[0] + b[2]) / 2 >= mid], key=lambda b: b[1])
    assert len(left) == 3 and len(right) == 3, (st, 'lat', len(left), len(right))
    col = []
    for side in (left, right):
        parts = []
        for b, hh in zip(side, (HC, None, HB)):
            w0 = b[2] - b[0]; h0 = b[3] - b[1]; s = 16 / w0; hs = hh or max(1, round(h0 * s))
            p = shrink(cut(im, b), 16, hs); parts.append(p)
        top = parts[0].resize((16, HC), Image.NEAREST) if parts[0].height != HC else parts[0]
        midp = parts[1]; y0 = max(0, (midp.height - BODY) // 2); body = midp.crop((0, y0, 16, y0 + BODY))
        bot = parts[2]
        col.append((top, body, bot))
    sheet = Image.new('RGBA', (32, HC + BODY + HB))
    for k, (t, b, bt) in enumerate(col):
        sheet.paste(t, (k * 16, 0)); sheet.paste(b, (k * 16, HC)); sheet.paste(bt, (k * 16, HC + BODY))
    sheet.save(f'{OUT}/lat_{st}.png')
    print(st, 'ok', [(b[2] - b[0], b[3] - b[1]) for b in left])
