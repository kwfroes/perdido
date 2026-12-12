"""Pixel art original do manguezal V4. Executar na raiz do projeto."""
from PIL import Image,ImageDraw
from pathlib import Path
import random, math, sys
root=Path('assets/mangrove');root.mkdir(exist_ok=True)
def save_prototype(im,name):
 path=root/(name+'.png')
 if '--prototype' in sys.argv or not path.exists():im.save(path)
def tree(name,w,h,palette,seed,roots):
 r=random.Random(seed);im=Image.new('RGBA',(w,h));d=ImageDraw.Draw(im);cx=w//2
 dark='#302c24';bark='#59412b';light='#826348'
 for i in range(roots):
  end=cx+int((i/(roots-1)-.5)*(w-12));base=h-3-r.randrange(0,5);mid=(cx+end)//2
  d.line([(cx+r.randint(-4,4),h-32),(mid,h-17),(end,base)],fill=dark,width=6)
  d.line([(cx,h-32),(mid,h-17),(end,base-1)],fill=bark,width=3)
 d.polygon([(cx-6,h-16),(cx-4,h-49),(cx+3,h-57),(cx+6,h-15)],fill=dark)
 d.line([(cx-2,h-17),(cx,h-52)],fill=light,width=3)
 for x,y in [(cx-22,h-54),(cx+20,h-61),(cx-12,h-72),(cx+12,h-79)]:
  d.line([(cx,h-27),(cx+(x-cx)//2,h-46),(x,y)],fill=dark,width=5)
  d.line([(cx,h-28),(x,y)],fill=bark,width=2)
 # clustered irregular canopies: outline, shadow, main leaf mass, highlights
 for j in range(21):
  a=r.random()*math.tau;rad=r.random()**.5
  x=int(cx+math.cos(a)*rad*(w*.34));y=int(h*.31+math.sin(a)*rad*h*.19)
  rx=r.randint(8,14);ry=r.randint(7,11)
  d.ellipse((x-rx,y-ry,x+rx,y+ry),fill=palette[0])
  d.ellipse((x-rx+1,y-ry+1,x+rx-2,y+ry-3),fill=palette[1])
  d.ellipse((x-rx+2,y-ry+2,x+rx-4,y+ry-5),fill=palette[2])
  for _ in range(10):
   xx=x+r.randint(-rx+3,rx-3);yy=y+r.randint(-ry+2,ry-3)
   if ((xx-x)/rx)**2+((yy-y)/ry)**2<.8:d.rectangle((xx,yy,xx+r.randint(1,3),yy+1),fill=r.choice(palette[2:]))
 save_prototype(im,name)
tree('tree_mangue_vermelho',84,88,['#24392b','#345036','#456b3c','#608547','#79964e'],25,7)
tree('tree_mangue_preto',72,79,['#273b2e','#36513b','#547545','#6b8c53','#8aab63'],27,4)
tree('tree_mangue_branco',66,73,['#34402e','#486044','#67824e','#85a162','#a0ab71'],32,4)
r=random.Random(12)
im=Image.new('RGBA',(34,15));d=ImageDraw.Draw(im)
for x in range(3,33,4):
 y=r.randrange(2,7);d.line((x,13,x-1,y),fill='#514432',width=2);d.point((x-1,y),fill='#9b8060')
save_prototype(im,'mangue_raizes')
im=Image.new('RGBA',(24,14));d=ImageDraw.Draw(im)
for _ in range(12):
 x=r.randrange(2,21);y=r.randrange(2,11);d.line((x,y,x+2,y+1),fill=r.choice(['#5c6137','#8e784c','#403d29']),width=2)
save_prototype(im,'mangue_folhas')
im=Image.new('RGB',(96,32));d=ImageDraw.Draw(im)
for n in range(3):
 x0=n*32;d.rectangle((x0,0,x0+31,31),fill=['#71634b','#74654d','#6a604a'][n])
 for _ in range(125):
  x=x0+r.randrange(1,30);y=r.randrange(1,31);d.line((x,y,x+r.randrange(1,3),y),fill=r.choice(['#685942','#817258','#89795c','#594e3d','#716c50']))
 for _ in range(8):
  x=x0+r.randrange(2,28);y=r.randrange(2,29);d.line((x,y,x+3,y),fill='#9a896b')
ground=Path('assets/tilesets/mangrove_ground_32.png')
if '--prototype' in sys.argv or not ground.exists():im.save(ground)
