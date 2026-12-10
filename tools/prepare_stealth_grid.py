#!/usr/bin/env python3
"""Normaliza uma geração 4×5 já REVISADA em grade RGBA 240×256.
Uso: python tools/prepare_stealth_grid.py RAW.png REFERENCIA.png OUT.png --scale .20
Escala uniforme para todas as poses; nunca estica ou corta uma pose.
Paleta da referência, alfa binário, baseline comum. Requer Pillow, NumPy.
Não corrige direção/pose/identidade: conferir visualmente antes de usar.
"""
import argparse
from pathlib import Path
import numpy as np
from PIL import Image

CW,CH=48,64

def prepare(src, reference, dst, scale, transparent_boxes=()):
    im=Image.open(src).convert('RGBA')
    # Repara somente lacunas brancas já identificadas pelo revisor na arte
    # bruta. Não elimina branco globalmente (olhos e roupas podem ser brancos).
    if transparent_boxes:
        a=np.array(im)
        for x0,y0,x1,y1 in transparent_boxes:
            region=a[y0:y1,x0:x1]
            region[region[:,:,:3].min(axis=2)>215,3]=0
        im=Image.fromarray(a,'RGBA')
    ref=np.asarray(Image.open(reference).convert('RGBA'))
    palette=np.unique(ref[ref[:,:,3]>=128,:3],axis=0).astype(np.int32)
    if not len(palette):raise ValueError('Referência sem cor opaca')
    out=Image.new('RGBA',(CW*5,CH*4))
    w,h=im.size
    for row in range(4):
        for col in range(5):
            crop=im.crop((round(col*w/5),round(row*h/4),round((col+1)*w/5),round((row+1)*h/4)))
            mask=crop.getchannel('A').point(lambda v: 255 if v>=128 else 0)
            b=mask.getbbox()
            if not b or b[0]==0 or b[1]==0 or b[2]==crop.width or b[3]==crop.height:
                raise ValueError(f'Pose {row+1},{col+1} vazia ou cortada na geração')
            crop.putalpha(mask);crop=crop.crop(b)
            nw,nh=max(1,round(crop.width*scale)),max(1,round(crop.height*scale))
            if nw>CW-2 or nh>CH-1:raise ValueError(f'Pose {row+1},{col+1} não cabe: {nw}×{nh}')
            crop=crop.resize((nw,nh),Image.Resampling.BOX)
            rgba=np.array(crop)
            active=rgba[:,:,3]>=128
            rgba[~active]=0
            colors=rgba[active,:3].astype(np.int32)
            if not len(colors):raise ValueError('Pose vazia após redimensionar')
            rgba[active,:3]=palette[((colors[:,None,:]-palette[None,:,:])**2).sum(axis=2).argmin(axis=1)]
            rgba[active,3]=255
            sprite=Image.fromarray(rgba,'RGBA')
            out.paste(sprite,(col*CW+(CW-nw)//2,row*CH+CH-nh))
    Path(dst).parent.mkdir(parents=True,exist_ok=True);out.save(dst,optimize=True)

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('src');p.add_argument('reference');p.add_argument('dst');p.add_argument('--scale',type=float,required=True)
    p.add_argument('--transparent-box',nargs=4,type=int,action='append',default=[]);a=p.parse_args();prepare(a.src,a.reference,a.dst,a.scale,a.transparent_box)
