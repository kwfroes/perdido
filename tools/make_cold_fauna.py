"""Sprites originais para a fauna fria do Perdido. Tiras RGBA em pixels nativos.
Nenhuma dependência externa além de Pillow. Os protótipos de veado e gralha
só são regravados com --prototype; os PNGs artísticos oficiais são importados
por import_fauna_art.py. A execução padrão preserva os sprites revisados.
"""
from pathlib import Path
import sys
from PIL import Image, ImageDraw
A=Path(__file__).resolve().parents[1]/'assets'
def gralha(pose):
    im=Image.new('RGBA',(36,28));d=ImageDraw.Draw(im)
    dark='#152230';black='#243140';blue='#306fa7';mid='#438bcb';light='#75b4df';shadow='#254c80';feet='#695c56'
    fly=pose.startswith('fly'); peck=pose.startswith('peck'); hop=pose.startswith('hop')
    y=6 if fly else 2 if pose=='hop1' else 0
    def poly(pts,c): d.polygon([(x,z-y) for x,z in pts],fill=c)
    # Cabeça voltada à direita, cauda longa à esquerda.
    poly([(3,20),(5,17),(12,18),(15,13),(20,10),(22,8),(26,8),(29,11),(33,12),(29,14),(27,17),(25,21),(19,23),(13,23),(3,25),(1,24)],dark)
    poly([(4,21),(12,20),(17,14),(23,13),(27,16),(24,21),(19,22),(13,22),(4,24)],blue)
    poly([(5,22),(13,20),(16,19),(14,22),(4,23)],shadow)
    if peck:
        # Bico inclinado ao chão, sem mover a âncora.
        poly([(19,15),(23,14),(28,16),(29,19),(33,22),(30,23),(26,21),(23,20)],black)
        d.point((27,18-y),fill='#c3ac85')
    else:
        poly([(22,9),(26,9),(28,11),(29,13),(27,16),(23,17),(20,14)],black)
        poly([(29,11),(33,12),(29,13)],'#343d45')
        d.point((26,11-y),fill='#d6cab2')
    if fly:
        phase=int(pose[-1])
        wings=[[(12,18),(10,8),(13,1),(18,2),(24,15),(20,19)],[(12,18),(4,13),(8,10),(24,15),(22,20)],[(12,16),(9,20),(13,26),(18,25),(24,18)]][phase]
        # Clip within frame, wings shift independent of body altitude.
        w=[(x,max(0,z-y)) for x,z in wings];d.polygon(w,fill=dark)
        if phase==0:d.line([(13,2),(16,5),(21,14-y)],fill=mid,width=2)
        elif phase==1:d.line([(8,10-y),(17,14-y),(22,16-y)],fill=mid,width=2)
        else:d.line([(12,18-y),(14,24-y),(20,20-y)],fill=mid,width=2)
    else:
        poly([(12,17),(18,14),(23,16),(21,20),(14,21)],shadow)
        poly([(14,17),(18,15),(21,16),(19,18),(15,20)],mid)
        poly([(15,16),(18,16),(18,17),(15,18)],light)
        if pose!='rest':
            for x in (17,21):
                d.line((x,22-y,x+(1 if pose=='hop0' else 0),25-y),fill=feet)
                d.line((x-1,25-y,x+2,25-y),fill=dark)
        else:d.line((16,23,22,23),fill=dark)
    return im
def strip(name,frames,fn,cell):
    im=Image.new('RGBA',(cell[0]*len(frames),cell[1]))
    for i,f in enumerate(frames):
        frame=fn(f);bbox=frame.getbbox();im.paste(frame.crop(bbox),(i*cell[0]+bbox[0],cell[1]-(bbox[3]-bbox[1])))
    im.save(A/'animals'/f'{name}.png')
if '--prototype' in sys.argv: strip('gralha_azul',['idle','look','hop0','hop1','peck0','peck1','fly0','fly1','fly2','rest'],gralha,(36,28))
def truta():
    im=Image.new('RGBA',(42,18));d=ImageDraw.Draw(im)
    d.polygon([(1,4),(9,8),(15,4),(23,3),(31,4),(39,7),(41,9),(38,12),(30,14),(16,14),(9,11),(1,15),(4,9)],fill='#303b3d')
    d.polygon([(3,5),(10,9),(16,5),(23,4),(31,5),(38,8),(39,9),(37,11),(29,13),(17,13),(10,10),(3,13),(5,9)],fill='#899d86')
    d.polygon([(12,10),(20,9),(34,9),(37,11),(28,13),(17,13)],fill='#d0c9a9')
    d.line((12,8,35,9),fill='#c47a83',width=2)
    d.polygon([(17,4),(22,1),(27,4)],fill='#6d7a64');d.polygon([(22,10),(17,14),(21,15),(26,11)],fill='#677e73')
    for p in [(15,6),(19,5),(22,7),(26,5),(29,7),(33,6),(9,8),(4,7),(4,11),(23,2)]:d.point(p,fill='#3e4b44')
    d.point((36,8),fill='#202d30');d.point((37,8),fill='#e3d6b4')
    im.save(A/'fish'/'peixe_truta.png')
if '--prototype' in sys.argv or not (A/'fish'/'peixe_truta.png').exists():truta()

def veado(pose,male=True):
    im=Image.new('RGBA',(58,42));d=ImageDraw.Draw(im)
    dark='#402c25';mid='#9e7654';light='#c8a77a';shade='#735641';tan='#dbc29a';ink='#3b3028'
    walking=pose.startswith('walk');running=pose.startswith('run');eat=pose=='eat';rest=pose=='rest'
    phase=int(pose[-1]) if walking or running else 0
    y=1 if running and phase in (1,3) else 0
    if rest:y=-5
    def poly(points,c):d.polygon([(x,z-y) for x,z in points],fill=c)
    def limb(x,z,dx,dy,c):
        tip=(x+dx,dy-y);k=(x+round(dx*.65),z+7-y);d.line([(x,z-y),k,tip],fill=dark,width=4);d.line([(x,z-y),k,tip],fill=c,width=2);d.line((tip[0]-1,tip[1],tip[0]+1,tip[1]),fill=ink,width=2)
    if not rest:
        # far legs behind the body; each gait shifts diagonally opposite pairs.
        stride=[-4,1,4,-1][phase] if walking else [-9,7,9,-5][phase] if running else 0
        limb(17,28,stride,40,shade);limb(35,28,-stride,40,shade)
    # neck and torso
    poly([(5,19),(9,15),(13,15),(20,16),(30,15),(35,17),(40,16),(44,11),(48,12),(51,16),(54,18),(53,21),(47,22),(44,25),(39,29),(29,32),(16,31),(9,28),(6,24)],dark)
    poly([(8,20),(12,17),(20,18),(31,17),(37,18),(40,20),(38,27),(29,30),(18,29),(10,27),(8,24)],mid)
    poly([(10,18),(19,18),(31,18),(35,19),(28,21),(16,21),(10,23)],light)
    poly([(10,26),(17,28),(29,29),(36,26),(34,30),(19,30),(10,28)],shade)
    poly([(8,20),(4,22),(4,25),(9,24)],tan)
    if eat:
        # lower muzzle: paint out the old head above the neck.
        d.rectangle((40,8-y,56,19-y),fill=(0,0,0,0))
        poly([(36,18),(42,19),(45,26),(47,29),(53,33),(53,36),(49,38),(44,35),(41,29),(38,27)],dark)
        poly([(38,20),(41,21),(44,28),(48,31),(52,34),(50,36),(46,34),(42,28),(39,26)],mid);d.point((48,33-y),fill=ink)
    else:
        poly([(37,20),(42,15),(44,12),(48,13),(50,16),(53,18),(52,20),(47,21),(43,25),(39,28)],mid)
        poly([(42,17),(44,14),(47,15),(47,20),(44,22),(41,24)],tan);d.point((49,16-y),fill=ink)
        poly([(44,13),(40,8),(43,8),(47,12)],dark);poly([(44,12),(42,9),(44,10),(46,12)],light)
        poly([(47,13),(50,8),(53,9),(51,14)],dark);d.point((51,10-y),fill=light)
    if male:
        if eat: base=(46,29-y);sign=1
        else:base=(45,12-y);sign=-1
        x,z=base
        branches=[[(x,z),(x-3,z+sign*5),(x-5,z+sign*12)],[(x-3,z+sign*5),(x-8,z+sign*8),(x-9,z+sign*12)],[(x-5,z+sign*8),(x-2,z+sign*12)],[(x+2,z),(x+4,z+sign*6),(x+4,z+sign*11)],[(x+4,z+sign*6),(x+8,z+sign*10)]]
        for pts in branches:d.line([(max(0,min(57,x)),max(0,min(41,z))) for x,z in pts],fill=dark,width=2);d.line([(max(0,min(57,x)),max(0,min(41,z))) for x,z in pts],fill='#ae9676',width=1)
    if rest:
        poly([(12,30),(17,33),(30,33),(37,30),(36,35),(31,37),(10,37),(8,34)],shade)
    else:
        limb(12,28,-stride,40,mid);limb(37,27,stride,40,mid)
    return im
deerframes=['idle','look','walk0','walk1','walk2','walk3','run0','run1','run2','run3','eat','rest']
if '--prototype' in sys.argv: strip('veado_campeiro',deerframes,lambda pose:veado(pose,True),(58,42))
if '--prototype' in sys.argv: strip('veado_campeiro_f',deerframes,lambda pose:veado(pose,False),(58,42))
def deer_item(name):
    im=Image.new('RGBA',(32,32));d=ImageDraw.Draw(im)
    if name=='couro_cru':
        d.polygon([(3,6),(8,3),(13,8),(20,7),(24,3),(29,7),(24,15),(28,22),(24,28),(18,24),(12,24),(7,29),(2,24),(7,17)],fill='#563d2c')
        d.polygon([(5,7),(8,5),(13,10),(20,9),(24,5),(27,8),(22,15),(26,22),(23,26),(18,22),(12,22),(7,26),(4,23),(9,17)],fill='#ad885f');d.line((12,11,17,21),fill='#795d44',width=2)
    else:
        cooked='assado' in name;d.polygon([(4,18),(9,9),(18,6),(27,10),(29,16),(25,22),(17,27),(8,25)],fill='#59362d')
        d.polygon([(6,18),(11,11),(18,8),(25,11),(27,16),(23,21),(17,25),(9,23)],fill='#96613e' if cooked else '#a9483c')
        d.line((11,13,21,11),fill='#d2a16d' if cooked else '#d77e69',width=2);d.line((11,20,21,17),fill='#66422e' if cooked else '#71352f',width=2)
        d.line((23,14,26,17),fill='#e3c5a2',width=2)
    path=A/'items'/f'item_{name}.png'
    if '--prototype' in sys.argv or not path.exists():im.save(path)
for name in ('couro_cru','carne_veado','veado_assado'):deer_item(name)
