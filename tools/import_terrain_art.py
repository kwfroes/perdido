"""Importa 5 materiais de chão e os 2 estados do banco de ostras.
Uso: python tools/import_terrain_art.py terrenos.png ostras.png
Pillow/numpy. Mantém atlas nativos e ordem de variantes. Sem alteração de terreno lógico.
"""
from pathlib import Path
from PIL import Image
import numpy as np
import sys

ROOT=Path(__file__).resolve().parents[1]/'assets'

def tile_variants(sheet,col,row,target):
    # Célula 512×512 aproximadamente; recuo de 4% evita mistura entre biomas.
    w,h=sheet.size
    x0,x1=col*w//3,(col+1)*w//3
    y0,y1=row*h//2,(row+1)*h//2
    dx,dy=(x1-x0)//24,(y1-y0)//24
    a=sheet.crop((x0+dx,y0+dy,x1-dx,y1-dy)).resize((96,96),Image.Resampling.LANCZOS)
    raw=np.asarray(a.convert('RGB'),dtype=float)
    # Aproxima a luminosidade do jogo sem apagar a nova textura.
    raw+=np.array(target)-raw.mean(axis=(0,1))
    raw=np.clip(raw,0,255)
    tiles=[raw[0:32,0:32].copy(),raw[32:64,32:64].copy(),raw[64:96,64:96].copy()]
    base=tiles[0].copy()
    # Suaviza apenas a descontinuidade oposta do tile base, mantendo grão e relevo.
    for i,t in enumerate([.5,.27,.09]):
        left,right=base[:,i,:].copy(),base[:,-1-i,:].copy()
        base[:,i,:]=left*(1-t)+right*t
        base[:,-1-i,:]=right*(1-t)+left*t
        top,bottom=base[i,:,:].copy(),base[-1-i,:,:].copy()
        base[i,:,:]=top*(1-t)+bottom*t
        base[-1-i,:,:]=bottom*(1-t)+top*t
    yy,xx=np.indices((32,32))
    dist=np.minimum.reduce([xx,yy,31-xx,31-yy])
    blend=np.clip((4-dist)/4,0,1)[:,:,None]
    out=[base]+[tile*(1-blend)+base*blend for tile in tiles[1:]]
    return [Image.fromarray(np.clip(np.round(tile),0,255).astype(np.uint8)).convert('RGBA') for tile in out]

def terrain(path):
    sheet=Image.open(path).convert('RGB')
    specs=[(0,0,(103,91,70)),(1,0,(100,121,85)),(2,0,(127,127,117)),(0,1,(153,169,153)),(1,1,(215,230,235))]
    groups=[tile_variants(sheet,c,r,mean) for c,r,mean in specs]
    mud=Image.new('RGBA',(96,32));cold=Image.new('RGBA',(96,128))
    for n,t in enumerate(groups[0]):mud.paste(t,(n*32,0))
    for row,group in enumerate(groups[1:]):
        for n,t in enumerate(group):cold.paste(t,(n*32,row*32))
    mud.save(ROOT/'tilesets/mangrove_ground_32.png',optimize=True)
    cold.save(ROOT/'tilesets/cold_ground_32.png',optimize=True)

def oysters(path):
    sheet=Image.open(path).convert('RGBA')
    atlas=Image.new('RGBA',(48,12))
    for i in range(2):
        a=sheet.crop((i*sheet.width//2,0,(i+1)*sheet.width//2,sheet.height))
        a.putalpha(a.getchannel('A').point(lambda v:255 if v>=128 else 0))
        a=a.crop(a.getbbox())
        f=min(23/a.width,11/a.height)
        a=a.resize((max(1,round(a.width*f)),max(1,round(a.height*f))),Image.Resampling.LANCZOS)
        a.putalpha(a.getchannel('A').point(lambda v:255 if v>=128 else 0))
        a=a.crop(a.getbbox())
        atlas.alpha_composite(a,(i*24+(24-a.width)//2,12-a.height))
    atlas.save(ROOT/'animals/ostra.png',optimize=True)

if __name__=='__main__':
    terrain(sys.argv[1]);oysters(sys.argv[2])
