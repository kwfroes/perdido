"""Aplica materiais ilustrados à geometria nativa dos atlas, sem mudar nenhum alfa.
Uso: python tools/import_nautical_art.py materiais.png raiz_dos_atlas_originais
Requer Pillow e numpy. A origem deve conter os atlas ANTES da revisão.
"""
from pathlib import Path
from PIL import Image, ImageDraw
import numpy as np
import sys, math

ROOT=Path(__file__).resolve().parents[1]
BASE=Path(sys.argv[2])
sheet=Image.open(sys.argv[1]).convert('RGBA')

def cell(col,row):
    w,h=sheet.size
    im=sheet.crop((col*w//2,row*h//2,(col+1)*w//2,(row+1)*h//2))
    im.putalpha(im.getchannel('A').point(lambda v:255 if v>=128 else 0))
    return im.crop(im.getbbox())

def tex(col,row,size):
    a=cell(col,row)
    # Remove bordas e variação de opacidade; os materiais ficam dentro do contorno existente.
    w,h=a.size;a=a.crop((w//9,h//9,w-w//9,h-h//9)).resize(size,Image.Resampling.LANCZOS)
    v=np.asarray(a.convert('L'),dtype=float)
    return np.clip((v-np.median(v))/max(12,np.std(v)), -2.0,2.0)

deck_tex=tex(1,0,(80,44))
hull_tex=tex(0,1,(80,44))
cloth_tex=tex(1,1,(48,48))

def sample(t,x,y):
    return t[np.mod(np.floor(y).astype(int),t.shape[0]),np.mod(np.floor(x).astype(int),t.shape[1])]

def paint(im,angle,kind):
    data=np.asarray(im.convert('RGBA')).copy()
    rgb=data[:,:,:3].astype(float)
    r,g,b=np.moveaxis(rgb,-1,0)
    alpha=data[:,:,3]>0
    h,w=alpha.shape
    y,x=np.indices((h,w))
    cx=w/2;cy=116 if kind.startswith('sail') else h/2
    z=(y-cy)/(.72 if kind.startswith('sail') else .87 if kind=='reinforced' else 1)
    u=np.cos(angle)*(x-cx)+np.sin(angle)*z
    v=-np.sin(angle)*(x-cx)+np.cos(angle)*z
    brown=alpha&(r>g*1.10)&(g>b*1.08)&(r>46)&(b<145)
    fabric=alpha&(r>145)&(g>125)&(b>85)&(r<g*1.24)&(g>b*1.04) if kind=='sail_top' else np.zeros_like(alpha)
    brown &= ~fabric
    # Mantém cada costura e nervura: modula a tonalidade, não substitui pixels estruturais.
    wood=sample(deck_tex,v*.95+13,u*.86+9)
    curve=sample(hull_tex,u*.85+37,v*.70+16)
    shade=np.clip((-(x-cx)*.12-(y-cy)*.10),-10,10)
    deep=(r<135)
    variation=np.where(deep,curve*12.0,wood*13.0)+shade
    if kind=='reinforced':
        # Escurece o porão perto das bordas e nas extremidades, preservando bancos e aros.
        well=(r<150)&(r>74)
        variation+=np.where(well, 8-18*np.clip(np.abs(v)/15,0,1)**1.6-7*np.clip(np.abs(u)/42,0,1)**2,0)
    elif kind=='sail_hull':
        # Luz sobre o convés; sombra junto às amuradas e na popa.
        variation+=np.where(r>130,8-14*np.clip(np.abs(v)/26,0,1)**1.4,0)
    elif kind=='pier':
        # Sombra da madeira nas laterais, sem alterar largura/encaixe.
        variation+=np.where(r>130,6-10*np.clip(np.abs(u)/(w/4),0,1)**2,0)
    # Rebaixamento das sombras principais e enriquecimento cromático sob luz morna.
    rgb[brown,0]=r[brown]*.98+variation[brown]+2
    rgb[brown,1]=g[brown]*.91+variation[brown]*.77
    rgb[brown,2]=b[brown]*.80+variation[brown]*.51
    # Vela: tecido e sombra em dobras, com o mastro e as posições preservados.
    cloth=sample(cloth_tex,x*.72,y*.72)
    rgb[fabric,0]=r[fabric]+cloth[fabric]*9
    rgb[fabric,1]=g[fabric]+cloth[fabric]*8
    rgb[fabric,2]=b[fabric]+cloth[fabric]*6
    data[:,:,:3]=np.clip(np.round(rgb),0,255).astype(np.uint8)
    return Image.fromarray(data)

def atlas(rel,cw,ch,cols,rows,kind):
    source=Image.open(BASE/rel).convert('RGBA');assert source.size==(cw*cols,ch*rows)
    out=Image.new('RGBA',source.size)
    for row in range(rows):
        for col in range(cols):
            sx,sy=col*cw,row*ch
            a=(col*math.pi/2+math.pi if kind=='pier' else row*math.pi/4-math.pi/2)
            out.paste(paint(source.crop((sx,sy,sx+cw,sy+ch)),a,kind),(sx,sy))
    assert out.getchannel('A').tobytes()==source.getchannel('A').tobytes()
    out.save(ROOT/rel,optimize=True)
    return out

def icon(im,path):
    a=im.crop(im.getbbox());a.thumbnail((30,30),Image.Resampling.LANCZOS)
    a.putalpha(a.getchannel('A').point(lambda v:255 if v>=128 else 0))
    out=Image.new('RGBA',(32,32));out.alpha_composite(a,((32-a.width)//2,(32-a.height)//2));out.save(ROOT/path,optimize=True)

can=atlas('assets/boat/reinforced_hull.png',112,100,4,8,'reinforced')
empty=can.crop((5,232,107,272));empty.save(ROOT/'assets/environment/canoe_reinforced.png',optimize=True)
atlas('assets/harbor/sail_hull.png',192,192,4,8,'sail_hull')
atlas('assets/harbor/sail_top.png',192,192,4,8,'sail_top')
pier=atlas('assets/harbor/pier_atlas.png',160,160,4,1,'pier')
a=cell(0,0);a.thumbnail((38,38),Image.Resampling.LANCZOS);a.putalpha(a.getchannel('A').point(lambda v:255 if v>=128 else 0));a=a.crop(a.getbbox())
yard=Image.new('RGBA',(40,40));yard.alpha_composite(a,((40-a.width)//2,39-a.height));yard.save(ROOT/'assets/harbor/yard.png',optimize=True)

# Passarela 1x1: a mesma pegada, tábua a cada oito pixels, duas orientações.
walk=Image.new('RGBA',(64,32))
for direction in range(2):
    a=Image.new('RGBA',(32,32),'#503b27');d=ImageDraw.Draw(a)
    for i in range(4):
        y=i*8+1
        d.rectangle((1,y,30,y+5),fill=['#b88750','#a77545'][i%2])
        d.line((1,y,30,y),fill='#d1a06a')
        for x in (4,26):d.rectangle((x,y+2,x+1,y+3),fill='#65503a')
    for x in (1,28):
        for y in (1,28):d.rectangle((x,y,x+2,y+2),fill='#674729')
    if direction:a=a.transpose(Image.Transpose.ROTATE_90)
    walk.paste(paint(a,direction*math.pi/2,'pier'),(direction*32,0))
walk.save(ROOT/'assets/harbor/walkway_atlas.png',optimize=True)
icon(empty,'assets/items/item_kit_canoa_reforcada.png')
icon(pier.crop((160,0,320,160)),'assets/items/item_kit_pier.png')
icon(walk.crop((0,0,32,32)),'assets/items/item_kit_walkway.png')
