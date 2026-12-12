"""Importa a folha 3x3 de equipamento 0.4.5: python tools/import_exploration_art.py folha.png."""
from pathlib import Path
from PIL import Image, ImageEnhance
import sys
ROOT=Path(__file__).resolve().parents[1]/'assets/items'
KEYS=['chapeu_palha','manto_fibra','couro_curtido','casaco_couro','gorro_couro','botas_couro','sandalias_trancadas','bussola','luneta']
src=Image.open(sys.argv[1]).convert('RGBA')
w,h=src.size
for i,key in enumerate(KEYS):
    x,y=i%3,i//3
    im=src.crop((x*w//3,y*h//3,(x+1)*w//3,(y+1)*h//3))
    im.putalpha(im.getchannel('A').point(lambda v:255 if v>=128 else 0))
    if not im.getbbox():raise ValueError('Célula vazia: '+key)
    im=im.crop(im.getbbox())
    if key=='couro_curtido':
        # Distingue a pele curtida da pele crua mais clara.
        im=ImageEnhance.Brightness(im).enhance(.77)
    im.thumbnail((28,28),Image.Resampling.LANCZOS)
    im.putalpha(im.getchannel('A').point(lambda v:255 if v>=128 else 0))
    im=im.crop(im.getbbox())
    out=Image.new('RGBA',(32,32));out.alpha_composite(im,((32-im.width)//2,(32-im.height)//2))
    out.save(ROOT/('item_'+key+'.png'),optimize=True)
