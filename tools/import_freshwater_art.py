"""Recorta e normaliza arte externa original, sem redesenhar os pixels.
Uso: python tools/import_freshwater_art.py adult|young|plants imagem.png
Arte fonte: atlas gerado, 4×4 (capivaras), 4×2 (plantas)."""
from PIL import Image
from pathlib import Path
import sys
root=Path(__file__).resolve().parents[1]
kind,source=sys.argv[1:3]
source=Image.open(source).convert('RGBA')
rows=2 if kind=='plants' else 4
frames=[]
for row in range(rows):
    for col in range(4):
        im=source.crop((col*source.width//4,row*source.height//rows,(col+1)*source.width//4,(row+1)*source.height//rows))
        box=im.getchannel('A').point(lambda v:255 if v>=128 else 0).getbbox()
        if not box: raise ValueError(f'célula vazia {row},{col}')
        if box[0]<=1 or box[1]<=1 or box[2]>=im.width-1 or box[3]>=im.height-1: raise ValueError(f'célula cortada {row},{col}')
        frames.append(im.crop(box))
def render(im,scale):
    im=im.resize((max(1,round(im.width*scale)),max(1,round(im.height*scale))),Image.Resampling.LANCZOS)
    im.putalpha(im.getchannel('A').point(lambda v:255 if v>=128 else 0))
    return im
if kind in ('adult','young','caiman','caiman_young'):
    w,h={'adult':(52,34),'young':(34,24),'caiman':(72,38),'caiman_young':(44,25)}[kind]
    # Escala única para toda a folha, sem distorcer corrida, alerta ou descanso.
    scale=min((w-2)/max(im.width for im in frames),(h-2)/max(im.height for im in frames[:12]))
    sheet=Image.new('RGBA',(w*16,h))
    for i,im in enumerate(frames):
        native=render(im,scale)
        # Apoio terrestre na última linha; nado na linha de água recortada pelo motor.
        actual=native.getchannel('A').getbbox()
        native=native.crop(actual)
        base=h if i<12 else round(h*22/34)
        if native.height>base or native.width>w:raise ValueError('sprite não cabe na célula')
        sheet.alpha_composite(native,(i*w+(w-native.width)//2,base-native.height))
    dest=root/'assets/animals'/{'adult':'capivara.png','young':'capivara_f.png','caiman':'jacare.png','caiman_young':'jacare_f.png'}[kind]
else:
    sheet=Image.new('RGBA',(32*8,32))
    for i,im in enumerate(frames):
        # Folhas flutuantes centradas; caules ancorados ao solo.
        mw,mh=(28,24) if i<4 else (28,29)
        native=render(im,min(mw/im.width,mh/im.height))
        native=native.crop(native.getchannel('A').getbbox())
        y=(32-native.height)//2+2 if i<4 else 30-native.height
        sheet.alpha_composite(native,(i*32+(32-native.width)//2,y))
    dest=root/'assets/environment/freshwater_plants.png'
sheet.save(dest)
print(dest,sheet.size)
