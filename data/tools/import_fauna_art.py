"""Converte folhas artísticas RGBA em tiras nativas do motor.
Uso: python tools/import_fauna_art.py MACHO.png FEMEA.png GRALHA.png
Não desenha quadros, só recorta a grade, escala igualmente por espécie e
alinha a base de cada célula. O alfa parcial do gerador não chega ao atlas.
"""
from pathlib import Path
from PIL import Image
import argparse
ROOT=Path(__file__).resolve().parents[1]
def frames(path,cols,rows):
    im=Image.open(path).convert('RGBA')
    out=[]
    for y in range(rows):
        for x in range(cols):
            f=im.crop((round(x*im.width/cols),round(y*im.height/rows),
                       round((x+1)*im.width/cols),round((y+1)*im.height/rows)))
            a=f.getchannel('A').point(lambda p:255 if p>=128 else 0)
            b=a.getbbox()
            if not b:raise ValueError(f'Quadro vazio: {path} {x},{y}')
            if b[0]<=1 or b[1]<=1 or b[2]>=f.width-1 or b[3]>=f.height-1:
                raise ValueError(f'Quadro encostado na borda: {path} {x},{y}')
            f.putalpha(a)
            out.append(f.crop(b))
    return out
def scale_for(frames,cell):
    return min((cell[0]-2)/max(f.width for f in frames),cell[1]/max(f.height for f in frames))
def strip(raw,cell,scale,name):
    w,h=cell
    atlas=Image.new('RGBA',(w*len(raw),h))
    for i,f in enumerate(raw):
        # Premultiplicação feita pelo Pillow durante o resize; evita halos.
        f=f.resize((max(1,round(f.width*scale)),max(1,round(f.height*scale))),Image.Resampling.LANCZOS)
        a=f.getchannel('A').point(lambda p:255 if p>=112 else 0)
        f.putalpha(a)
        b=a.getbbox()
        if not b:raise ValueError(f'Quadro vazio após conversão {name} {i}')
        f=f.crop(b)
        if f.width>w or f.height>h:raise ValueError(f'Quadro maior que a célula: {name} {i}')
        atlas.alpha_composite(f,(i*w+(w-f.width)//2,h-f.height))
    atlas.save(ROOT/'assets/animals'/f'{name}.png',optimize=True)
def main():
    p=argparse.ArgumentParser()
    for n in ('male','female','bird'):p.add_argument(n)
    a=p.parse_args()
    m,f,b=frames(a.male,4,3),frames(a.female,4,3),frames(a.bird,5,2)
    deer=(58,42);bird=(36,28);d=scale_for(m+f,deer)
    strip(m,deer,d,'veado_campeiro');strip(f,deer,d,'veado_campeiro_f')
    strip(b,bird,scale_for(b,bird),'gralha_azul')
if __name__=='__main__':main()
