"""Transforma capturas reais e extrai quadros dos atlas originais para a landing.
Execute tools/capture_landing.mjs antes (capturas em /tmp ou SHOTS).
Não altera os recursos utilizados pelo jogo.
"""
from PIL import Image,ImageOps
from pathlib import Path
import os
root=Path(__file__).resolve().parents[1]
out=root/'assets/landing'
out.mkdir(exist_ok=True)
shots=Path(os.environ.get('SHOTS','/tmp'))
for name in ('mata','caatinga','mangue','serra','pinguins'):
    im=Image.open(shots/f'landing-{name}.png').convert('RGB')
    im.save(out/f'{name}.webp',quality=88,method=6)
ImageOps.fit(Image.open(shots/'landing-mata.png').convert('RGB'),(1200,630),method=Image.Resampling.LANCZOS).save(out/'social.jpg',quality=91,optimize=True)
def sprite(file,name,w,h,col=0,row=0):
    im=Image.open(root/file).convert('RGBA').crop((col*w,row*h,(col+1)*w,(row+1)*h))
    bbox=im.getbbox()
    if not bbox:raise ValueError(name)
    im.crop(bbox).save(out/f'{name}.png',optimize=True)
for name,w,h,col in [
    ('garca',62,39,0),('jabuti',32,19,4),('teiu',44,18,4),
    ('coruja',38,23,0),('uca',24,16,0),('guaiamum',28,18,0),('aratu',20,13,0),
    ('gralha_azul',36,28,0),('veado_campeiro',58,42,0),('graxaim_do_campo',46,28,0),
    ('pinguim_magalhaes',38,34,0),('tatu_bola',28,16,4)]:
    sprite(f'assets/animals/{name}.png',name,w,h,col)
for name,file in [('gato','gato_do_mato_walk'),('cachorro','cachorro_do_mato_walk')]:
    sprite(f'assets/animals/directional/{file}.png',name,52,48,4,2)
for name,file in [('nawa','player_sheet'),('caua','player_male_sheet'),('helena','explorer_f_sheet'),('mateus','explorer_m_sheet')]:
    sprite(f'assets/characters/{file}.png',name,48,64,4)
