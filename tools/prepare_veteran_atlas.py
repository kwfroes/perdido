#!/usr/bin/env python3
"""Importa as duas folhas autorais RGBA 4x5 do Veterano, sem redesenhar a arte.
Uso: python tools/prepare_veteran_atlas.py CARDINAL.png DIAGONAL.png --front-back CORRECAO.png
As linhas de entrada são S,N,L,O e SE,SO,NO,NE; saída S,N,L,O,SE,SO,NO,NE.
"""
import argparse
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage
from build_diagonal_sheet import shrink

ROOT = Path(__file__).resolve().parents[1]
CW, CH = 48, 64
TARGET = 63

def rows(path, count=4):
    arr = np.asarray(Image.open(path).convert('RGBA'))
    mask = arr[:,:,3] > 128
    labels, _ = ndimage.label(ndimage.binary_dilation(mask, iterations=3))
    parts = []
    for i, sl in enumerate(ndimage.find_objects(labels), 1):
        if sl is None:
            continue
        m = mask[sl] & (labels[sl] == i)
        if m.sum() > 800:
            parts.append((sl[0].start, sl[1].start, arr[sl], m))
    if len(parts) != count*5:
        raise ValueError(f'{path}: {len(parts)} figuras; esperadas {count*5}')
    parts.sort(key=lambda p: p[0])
    return [sorted(parts[r:r+5], key=lambda p: p[1]) for r in range(0,count*5,5)]

def build(card, diag, front_back=None):
    directions = rows(card) + rows(diag)
    if front_back: directions[:2] = rows(front_back,2)
    # A correção frontal foi gerada em outra resolução; normalizar cada
    # direção com escala única para todos os quadros e altura máxima comum.
    sheet = Image.new('RGBA',(CW*5,CH*8))
    for r, row in enumerate(directions):
        scale = TARGET / max(np.ptp(np.where(p[3])[0])+1 for p in row)
        for c, (_,_,a,m) in enumerate(row):
            f = shrink(a,m,scale)
            h,w = f.shape[:2]
            # Ancoragem pelo tronco (não pela ponta do sapato durante a passada).
            center = np.where(f[int(h*.20):int(h*.62), :, 3]>0)[1].mean()
            x = round(CW/2-center)
            y = CH-h
            if min(x,y)<0 or x+w>CW or y+h>CH:
                raise ValueError(f'quadro {r},{c} excede célula')
            sheet.paste(Image.fromarray(f),(c*CW+x,r*CH+y))
    return sheet

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('cardinal');ap.add_argument('diagonal');ap.add_argument('--front-back')
    ap.add_argument('--out',type=Path,default=ROOT/'assets/npcs/veteran_walk.png')
    args=ap.parse_args()
    sheet=build(args.cardinal,args.diagonal,args.front_back)
    args.out.parent.mkdir(parents=True,exist_ok=True)
    sheet.save(args.out)
    print(f'{args.out}: {sheet.size}, 40 quadros')
if __name__=='__main__': main()
