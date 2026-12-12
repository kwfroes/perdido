"""Importa seis poses geradas (3x2) por espécie, preservando o quadro toca existente.
python tools/import_crab_art.py UCA.png GUAIAMUM.png ARATU.png
"""
from PIL import Image
from pathlib import Path
from import_fauna_art import frames, scale_for
import argparse

ROOT=Path(__file__).resolve().parents[1]
SPECS={'uca':(24,16,7),'guaiamum':(28,18,7),'aratu':(20,13,6)}
def convert(name,path):
    w,h,n=SPECS[name]
    out=ROOT/'assets/animals'/f'{name}.png'
    old=Image.open(out).convert('RGBA')
    assert old.size==(w*n,h)
    poses=frames(path,3,2)
    factor=scale_for(poses,(w,h))
    atlas=Image.new('RGBA',old.size)
    for i,p in enumerate(poses):
        p=p.resize((max(1,round(p.width*factor)),max(1,round(p.height*factor))),Image.Resampling.LANCZOS)
        p.putalpha(p.getchannel('A').point(lambda v:255 if v>=112 else 0))
        p=p.crop(p.getbbox())
        atlas.alpha_composite(p,(i*w+(w-p.width)//2,h-p.height))
    if n==7:atlas.paste(old.crop((6*w,0,7*w,h)),(6*w,0))
    atlas.save(out,optimize=True)

if __name__=='__main__':
    p=argparse.ArgumentParser()
    for k in SPECS:p.add_argument(k)
    a=p.parse_args()
    for k in SPECS:convert(k,getattr(a,k))
