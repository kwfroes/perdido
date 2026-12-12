"""Converte as duas folhas de ícones 4x2 em PNGs de inventário e medalhas.
Uso: python tools/import_item_art.py frutos_do_mar.png itens.png
Moldura original: diary_casa.png (preservada; paleta bronze/prata).
"""
from pathlib import Path
from PIL import Image
import numpy as np
import sys

ROOT=Path(__file__).resolve().parents[1]/'assets/items'
SEA=['item_carne_aratu','item_carne_guaiamum','item_carne_uca','item_ostra_crua',
     'item_aratu_assado','item_guaiamum_assado','item_uca_assado','item_ostra_assada']
LAND=['item_carne_veado','item_veado_assado','item_couro_cru','item_pinhao',
      'item_pinhao_assado','item_lona','motif_palafita','motif_frio']

def extract(path,names):
    sheet=Image.open(path).convert('RGBA')
    result={}
    for i,name in enumerate(names):
        x,y=i%4,i//4;w,h=sheet.size
        im=sheet.crop((x*w//4,y*h//2,(x+1)*w//4,(y+1)*h//2))
        im.putalpha(im.getchannel('A').point(lambda v:255 if v>=128 else 0))
        box=im.getbbox()
        if box is None:raise ValueError('Célula vazia: '+name)
        result[name]=im.crop(box)
    return result

def fit(im,w,h):
    im=im.copy();im.thumbnail((w,h),Image.Resampling.LANCZOS)
    im.putalpha(im.getchannel('A').point(lambda v:255 if v>=128 else 0))
    return im.crop(im.getbbox())

def icon(im,name):
    w,h=(24,24) if 'pinhao' in name else (28,27)
    im=fit(im,w,h)
    out=Image.new('RGBA',(32,32))
    out.alpha_composite(im,((32-im.width)//2,(32-im.height)//2))
    out.save(ROOT/(name+'.png'),optimize=True)

def medal(im,name,silver=False):
    # Reutiliza a silhueta e o relevo do aro original, sem copiar a casa do centro.
    source=Image.open(ROOT/'diary_casa.png').convert('RGBA').resize((32,32),Image.Resampling.NEAREST)
    a=np.asarray(source).copy()
    y,x=np.indices((32,32));radius=np.hypot(x-15.5,y-15.5)
    ring=radius>=11.8
    l=(.25*a[:,:,0]+.65*a[:,:,1]+.10*a[:,:,2])
    if silver:
        palette=np.array([1.12,1.19,1.27])
        rgb=np.clip(l[:,:,None]*palette+10,0,255)
        inner=np.array([31,40,47])
    else:
        palette=np.array([1.30,.90,.61])
        rgb=np.clip(l[:,:,None]*palette+5,0,255)
        inner=np.array([51,34,24])
    a[:,:,:3][ring]=rgb[ring].astype(np.uint8)
    # Fundo interno discreto, com sombra de borda.
    shade=np.clip(1-radius/12,0,1)*13
    a[:,:,:3][~ring]=np.clip(inner+shade[:,:,None],0,255)[~ring].astype(np.uint8)
    a[:,:,3][~ring]=255
    out=Image.fromarray(a)
    motif=fit(im,19,19);overlay=Image.new('RGBA',(32,32))
    overlay.alpha_composite(motif,((32-motif.width)//2,(32-motif.height)//2))
    mask=np.asarray(overlay).copy();mask[:,:,3][radius>=11.5]=0
    out.alpha_composite(Image.fromarray(mask))
    out.save(ROOT/(name+'.png'),optimize=True)

if __name__=='__main__':
    icons={**extract(sys.argv[1],SEA),**extract(sys.argv[2],LAND)}
    for name,im in icons.items():
        if name.startswith('item_'):icon(im,name)
    for name,src,silver in [('diary_uca','item_carne_uca',False),('diary_ostras','item_ostra_crua',False),
                            ('diary_pinhao','item_pinhao',False),('diary_palafita','motif_palafita',True),
                            ('diary_frio','motif_frio',True)]:
        medal(icons[src],name,silver)
