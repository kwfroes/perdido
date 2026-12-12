"""Converte a folha de três peixes em sprites nativos de 42x18 px.
Uso: python tools/import_fish_art.py folha.png
Ordem das linhas: tainha, robalo, truta. Fundo transparente.
"""
from pathlib import Path
from PIL import Image
import sys

ROOT=Path(__file__).resolve().parents[1]
NAMES=('tainha','robalo','truta')

def convert(path):
    sheet=Image.open(path).convert('RGBA')
    for i,name in enumerate(NAMES):
        row=sheet.crop((0,i*sheet.height//3,sheet.width,(i+1)*sheet.height//3))
        row.putalpha(row.getchannel('A').point(lambda v:255 if v>=128 else 0))
        box=row.getbbox()
        if box is None:
            raise ValueError(f'Linha vazia: {name}')
        row=row.crop(box)
        scale=min(40/row.width,16/row.height)
        row=row.resize((round(row.width*scale),round(row.height*scale)),Image.Resampling.LANCZOS)
        row.putalpha(row.getchannel('A').point(lambda v:255 if v>=128 else 0))
        row=row.crop(row.getbbox())
        frame=Image.new('RGBA',(42,18))
        frame.alpha_composite(row,((42-row.width)//2,(18-row.height)//2))
        frame.save(ROOT/'assets'/'fish'/f'peixe_{name}.png',optimize=True)

if __name__=='__main__':
    convert(sys.argv[1])
