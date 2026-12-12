"""Sprites originais pixel art do uçá; sem interpolação, fundo transparente."""
from PIL import Image,ImageDraw
from pathlib import Path
import sys
A=Path('assets')
def crab(phase=0,eat=False):
 im=Image.new('RGBA',(24,16));d=ImageDraw.Draw(im)
 dark='#382b29';legs='#8e513b';shell='#40565a';light='#708078';rust='#b66c48'
 # pernas arqueadas, duas fases alternadas; uma pata toca a base a cada quadro
 for side in [-1,1]:
  for k in range(4):
   x=12+side*(4+k%2);y=8+k//2
   ex=12+side*(9+(k%2));ey=10+k+((phase+k+(side==1))%2)
   d.line([(x,y),(ex-side*2,ey-2),(ex,min(15,ey+1))],fill=dark,width=2)
   d.line([(x,y),(ex-side*2,ey-2),(ex,min(15,ey))],fill=legs,width=1)
 # carapaça azul acinzentada com contorno de barro
 d.polygon([(5,7),(7,4),(15,4),(18,7),(18,10),(15,12),(8,12),(5,10)],fill=dark)
 d.polygon([(6,7),(8,5),(15,5),(17,7),(17,10),(14,11),(8,11),(6,10)],fill=shell)
 d.line((8,6,14,6),fill=light,width=1);d.line((8,8,15,8),fill='#53665e')
 d.line((9,5,8,2),fill=dark,width=1);d.line((15,5,16,2),fill=dark,width=1)
 d.point((8,2),fill='#b79e6e');d.point((16,2),fill='#b79e6e')
 # pinças (uçá não é caranguejo-violinista: assimetria discreta)
 for x,y,s in [(4,5+(phase%2),-1),(20,4+(eat%2),1)]:
  d.line((12+s*5,8,x,y+2),fill=dark,width=2)
  d.polygon([(x-s*2,y),(x+s*1,y-2),(x+s*3,y),(x+s*2,y+3),(x,y+4),(x-s*2,y+2)],fill=dark)
  d.polygon([(x-s,y),(x+s,y-1),(x+s*2,y),(x+s,y+2),(x,y+3),(x-s,y+1)],fill=rust)
  d.point((x+s,y+1),fill='#d49362')
 d.point((2 if phase%2 else 21,15),fill=legs)
 return im
den=Image.new('RGBA',(24,16));d=ImageDraw.Draw(den)
d.ellipse((3,6,21,15),fill='#4a3d30');d.ellipse((4,6,20,13),fill='#8e7556');d.ellipse((7,7,17,12),fill='#302e27')
d.line((7,12,15,13),fill='#a08965');d.point((3,10),fill='#9a805e');d.point((20,10),fill='#a08864')
sheet=Image.new('RGBA',(24*7,16))
for i,im in enumerate([crab(),*[crab(i) for i in range(4)],crab(1,True),den]):sheet.paste(im,(i*24,0))
if not (A/'animals/uca.png').exists() or '--force-prototypes' in __import__('sys').argv:sheet.save(A/'animals/uca.png')
for name,cooked in [('carne_uca',False),('uca_assado',True)]:
 im=crab();d=ImageDraw.Draw(im)
 if cooked:
  px=im.load()
  for y in range(im.height):
   for x in range(im.width):
    r,g,b,a=px[x,y]
    if a and max(r,g,b)>70:px[x,y]=(min(192,r+45),max(51,g-19),max(30,b-27),a)
 icon=Image.new('RGBA',(32,32));icon.paste(im,(4,8));
 path=A/f'items/item_{name}.png'
 if '--force-prototypes' in sys.argv or not path.exists():icon.save(path)
medal=Image.new('RGBA',(32,32));d=ImageDraw.Draw(medal)
d.ellipse((2,2,29,29),fill='#493022');d.ellipse((3,3,28,28),fill='#bb8a51');d.ellipse((6,6,25,25),fill='#78543b')
medal.alpha_composite(crab(),(4,6));
if '--force-prototypes' in sys.argv or not (A/'items/diary_uca.png').exists():medal.save(A/'items/diary_uca.png')
