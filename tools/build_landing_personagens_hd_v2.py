"""Recorta o atlas revisado da vitrine. Mantém os atlas jogáveis intactos.
Uso: python tools/build_landing_personagens_hd_v2.py /caminho/atlas.png
"""
from pathlib import Path
from PIL import Image
import sys

root=Path(__file__).resolve().parents[1]
im=Image.open(sys.argv[1]).convert('RGBA')
out=root/'assets/landing/personagens_hd_v2'
out.mkdir(parents=True,exist_ok=True)
mask=im.getchannel('A').point(lambda a:255 if a>=48 else 0)
runs=[]
start=None
for x in range(im.width):
    occupied=mask.crop((x,0,x+1,im.height)).getbbox() is not None
    if occupied and start is None:
        start=x
    if not occupied and start is not None:
        runs.append((start,x))
        start=None
if start is not None:
    runs.append((start,im.width))
if len(runs)!=4:
    raise ValueError(f'Esperadas quatro silhuetas isoladas, encontradas {len(runs)}')
bounds=[0]+[(runs[i][1]+runs[i+1][0])//2 for i in range(3)]+[im.width]
for i,name in enumerate(('nawa','caua','helena','mateus')):
    cell=im.crop((bounds[i],0,bounds[i+1],im.height))
    b=cell.getchannel('A').point(lambda a:255 if a>=48 else 0).getbbox()
    if not b or b[2]-b[0]<200 or b[3]-b[1]<600:
        raise ValueError(f'Retrato inválido: {name}')
    crop=cell.crop((max(0,b[0]-4),max(0,b[1]-4),min(cell.width,b[2]+4),min(cell.height,b[3]+4)))
    p=out/f'{name}.webp'
    crop.save(p,'WEBP',quality=92,method=4,alpha_quality=100)
    print(name,crop.size,p.stat().st_size)
