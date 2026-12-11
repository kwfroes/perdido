#!/usr/bin/env python3
"""Normalize a reviewed transparent 5x5 quadruped contact sheet (5 base directions).
Rows: down/up/right/upRight/downRight. Columns: 4 walk phases + idle.
Find transparent column gutters per row (generated grids can drift horizontally).
Uniform scale; palette derived from source; no clipping or stretching.
"""
import argparse
from pathlib import Path
import numpy as np
from PIL import Image

CW, CH, AX, AY = 52, 48, 26, 43

def runs(active):
    start = None
    for i, on in enumerate([*active, False]):
        if on and start is None:
            start = i
        elif not on and start is not None:
            yield start, i
            start = None

def prepare(src, dst, scale=.215, columns=5):
    im = Image.open(src).convert('RGBA')
    rgba = np.array(im)
    mask = rgba[:,:,3] >= 128
    if not mask.any():
        raise ValueError('empty image')
    # A shared palette, selected from opaque source pixels only.
    opaque = rgba[mask,:3]
    strip = Image.fromarray(opaque.reshape(1,-1,3), 'RGB')
    q = strip.quantize(colors=40, method=Image.Quantize.MEDIANCUT)
    palette = np.array(q.getpalette()[:120]).reshape(-1,3).astype(np.int32)
    out = Image.new('RGBA',(CW*columns,CH*5))
    for row in range(5):
        y0, y1 = round(row*im.height/5), round((row+1)*im.height/5)
        rm = mask[y0:y1]
        bands = list(runs(rm.any(axis=0)))
        if len(bands)!=columns or rm[0].any() or rm[-1].any():
            raise ValueError(f'row {row+1}: expected {columns} isolated sprites and transparent row gutters; got {bands}')
        for col,(x0,x1) in enumerate(bands):
            if x0==0 or x1==im.width:
                raise ValueError('sprite touches source border')
            a = rgba[y0:y1,x0:x1].copy()
            a[:,:,3] = np.where(a[:,:,3]>=128,255,0)
            sprite=Image.fromarray(a,'RGBA')
            sprite=sprite.crop(sprite.getchannel('A').getbbox())
            w,h=max(1,round(sprite.width*scale)),max(1,round(sprite.height*scale))
            bottom=AY+(3 if row in (1,3) else 0)
            if w>CW-2 or h>bottom-1:
                raise ValueError(f'row {row+1} col {col+1} too large: {w}x{h}')
            a=np.array(sprite.resize((w,h),Image.Resampling.BOX))
            solid=a[:,:,3]>=128
            a[~solid]=0
            colors=a[solid,:3].astype(np.int32)
            a[solid,:3]=palette[((colors[:,None,:]-palette[None,:,:])**2).sum(axis=2).argmin(axis=1)]
            a[solid,3]=255
            out.paste(Image.fromarray(a,'RGBA'),(col*CW+AX-w//2,row*CH+bottom-h))
    Path(dst).parent.mkdir(parents=True,exist_ok=True)
    out.save(dst,optimize=True)

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('source');p.add_argument('output');p.add_argument('--scale',type=float,default=.215);p.add_argument('--columns',type=int,choices=[3,5],default=5)
    a=p.parse_args();prepare(a.source,a.output,a.scale,a.columns)
