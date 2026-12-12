"""Separa o atlas aprovado de retratos da landing. Não toca nos sprites jogáveis.
Uso: python tools/build_landing_personagens_hd.py /caminho/atlas.png
"""
from PIL import Image
from pathlib import Path
import sys
root=Path(__file__).resolve().parents[1]
out=root/'assets/landing/personagens_hd'
out.mkdir(parents=True,exist_ok=True)
im=Image.open(sys.argv[1]).convert('RGBA')
for i,name in enumerate(('nawa','caua','helena','mateus')):
    cell=im.crop((round(i*im.width/4),0,round((i+1)*im.width/4),im.height))
    b=cell.getchannel('A').point(lambda a:255 if a>=48 else 0).getbbox()
    if not b or b[2]-b[0]<200 or b[3]-b[1]<600:
        raise ValueError(f'Retrato inválido: {name}')
    crop=cell.crop((max(0,b[0]-3),max(0,b[1]-3),min(cell.width,b[2]+3),min(cell.height,b[3]+3)))
    crop.save(out/f'{name}.webp','WEBP',quality=92,method=6,alpha_quality=100)
