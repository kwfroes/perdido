"""Separates the approved generated wildlife atlas for the landing (not game sprites).
Usage: python tools/build_landing_fauna_hd.py /path/to/approved-atlas.png
Keeps the original alpha and saves lossless WebP files for the public web page.
"""
from pathlib import Path
from PIL import Image
import sys

root = Path(__file__).resolve().parents[1]
out = root / 'assets/landing/fauna_hd'
out.mkdir(parents=True, exist_ok=True)
im = Image.open(sys.argv[1]).convert('RGBA')
if im.size != (1254, 1254):
    raise ValueError('The approved atlas must be 1254 x 1254 pixels.')
names = ['garca','jabuti','teiu','coruja','tatu_bola','uca','guaiamum','aratu','gralha_azul','veado_campeiro','graxaim_do_campo','pinguim_magalhaes','gato','cachorro']
xs = [0, 312, 625, 952, 1254]
ys = [0, 330, 580, 945, 1254]
for i, name in enumerate(names):
    x, y = i % 4, i // 4
    cell = im.crop((xs[x], ys[y], xs[x+1], ys[y+1]))
    bbox = cell.getchannel('A').point(lambda a: 255 if a >= 48 else 0).getbbox()
    if not bbox or max(bbox[2]-bbox[0], bbox[3]-bbox[1]) < 120:
        raise ValueError(f'Invalid portrait: {name}')
    crop = (max(0,bbox[0]-3), max(0,bbox[1]-3), min(cell.width,bbox[2]+3), min(cell.height,bbox[3]+3))
    cell.crop(crop).save(out / f'{name}.webp', 'WEBP', lossless=True, method=6, exact=False)
