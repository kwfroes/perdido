#!/usr/bin/env python3
"""Combine duas folhas já alinhadas, transparentes, de 240×256 em um atlas de 240×512.
Uso: python tools/build_stealth_sheet.py CARDINAIS.png DIAGONAIS.png SAIDA.png
Não extrai nem redimensiona arte bruta: revisão e alinhamento manual primeiro.
"""
import argparse
from pathlib import Path
from PIL import Image

CW, CH = 48, 64

def load(path):
    im = Image.open(path).convert('RGBA')
    if im.size != (5*CW, 4*CH):
        raise ValueError(f'{path}: tamanho {im.size}; esperado 240×256')
    for r in range(4):
        for c in range(5):
            a = im.crop((c*CW,r*CH,(c+1)*CW,(r+1)*CH)).getchannel('A')
            b = a.getbbox()
            if not b or a.getextrema()[0] != 0:
                raise ValueError(f'{path}: célula {r+1},{c+1} vazia ou sem transparência')
            if b[0] == 0 or b[2] == CW or b[1] == 0:
                raise ValueError(f'{path}: célula {r+1},{c+1} encosta na borda superior/lateral; revise sem cortar')
    return im

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('cardinais'); p.add_argument('diagonais'); p.add_argument('saida')
    a = p.parse_args()
    try:
        cardinal, diagonal = load(a.cardinais), load(a.diagonais)
    except (ValueError, OSError) as exc:
        p.error(str(exc))
    out = Image.new('RGBA',(240,512))
    out.paste(cardinal,(0,0));out.paste(diagonal,(0,256))
    Path(a.saida).parent.mkdir(parents=True, exist_ok=True)
    out.save(a.saida)
    print(f'OK: {a.saida} — 40 células; confira visualmente direção, ciclo e âncora.')

if __name__=='__main__':
    main()
