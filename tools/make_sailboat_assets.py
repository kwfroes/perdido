"""Original pixel art, 8 directions; 192px cell. Cabin roof/sail overlays."""
from PIL import Image,ImageDraw
from pathlib import Path
import sys
import math,random
ROOT=Path(__file__).resolve().parents[1]
if (ROOT/'assets/harbor/sail_hull.png').exists() and '--prototype' not in sys.argv:
    raise SystemExit('Arte existente preservada. Use --prototype apenas em uma cópia para reconstruir os protótipos.')
D=ROOT/'assets/harbor';D.mkdir(exist_ok=True)
C=192
hull=Image.new('RGBA',(C,C*8));tops=Image.new('RGBA',(C*4,C*8))
for i in range(8):
 a=i*math.pi/4-math.pi/2
 def pt(u,v,z=0):return (round(96+u*math.cos(a)-v*math.sin(a)),round(116+(u*math.sin(a)+v*math.cos(a))*.72-z))
 def poly(d,p,col,z=0,outline=None):d.polygon([pt(u,v,z) for u,v in p],fill=col,outline=outline)
 def rect(d,u,v,U,V,col,z=0,outline=None):poly(d,[(u,v),(U,v),(U,V),(u,V)],col,z,outline)
 def line(d,u,v,U,V,col,z=0,w=1):d.line([pt(u,v,z),pt(U,V,z)],fill=col,width=w)
 im=Image.new('RGBA',(C,C));d=ImageDraw.Draw(im)
 shape=[(-78,-19),(-58,-28),(33,-27),(59,-17),(79,0),(59,17),(33,27),(-58,28),(-78,19)]
 poly(d,shape,'#39281f',-7,'#292522');poly(d,shape,'#7f5131',0,'#342c23')
 inner=[(-70,-16),(-53,-23),(30,-22),(52,-14),(69,0),(52,14),(30,22),(-53,23),(-70,16)]
 poly(d,inner,'#b58650',4,'#d4a46c')
 for u in range(-62,54,7):
  w=20 if u<35 else max(7,20-(u-35)//2)
  line(d,u,-w,u,w,'#88603b',4)
  line(d,u+1,-w,u+1,w,'#c79b63',4)
 for v in [-22,22]:
  line(d,-60,v,34,v,'#e0ae70',7,3)
 rect(d,-65,-22,-2,22,'#835637',13,'#39281e')
 rect(d,-62,-19,-5,19,'#b88b54',14,'#69472d')
 for u in range(-58,-7,8):line(d,u,-17,u,17,'#795539',14)
 for v in [-20,20]:line(d,-63,v,-4,v,'#d9ac75',16,3)
 rect(d,7,-16,13,16,'#8d5e37',7,'#513924')
 rect(d,48,-9,56,9,'#695039',10,'#d3a66b')
 hull.alpha_composite(im,(0,i*C))
 for f in range(4):
  im=Image.new('RGBA',(C,C));d=ImageDraw.Draw(im)
  if f!=2:
   rect(d,-66,-23,-1,23,'#624327',26,'#342a21')
   rect(d,-65,-22,-2,22,'#98663d',31,'#49331f')
   for u in range(-62,-3,7):line(d,u,-21,u,21,'#b17e4a',31)
   for v in [-19,19]:line(d,-64,v,-3,v,'#d0a16c',32,2)
   rect(d,-46,-8,-31,8,'#385b60',32,'#49331f')
  x,y=pt(16,0,7);xx,yy=pt(16,0,84)
  d.line((x,y,xx,yy),fill='#473322',width=5);d.line((x-1,y,xx-1,yy),fill='#bd8b53',width=2)
  if f in (0,3):
   z=82 if f==0 else 59
   p=[pt(16,0,z),pt(16,0,21),pt(65 if f==0 else 50,3,22)]
   d.polygon(p,fill='#dfd2a7',outline='#796b4c')
   d.line([p[0],pt(32,1,49 if f==0 else 38),p[2]],fill='#b4a77e',width=2)
   d.line([pt(16,0,21),pt(65,3,21)],fill='#59432b',width=3)
   if f==3:d.line([pt(16,0,59),pt(16,0,79)],fill='#aa9672',width=2)
  else:
   d.line([pt(16,0,22),pt(56,0,22)],fill='#9c865b',width=6)
   d.line([pt(16,0,23),pt(56,0,23)],fill='#e2d0a4',width=3)
  tops.alpha_composite(im,(f*C,i*C))
# Weathered planks and three damage tiers, preserving transparent edges.
rng=random.Random(241)
for sprite in [hull,tops]:
 for yy in range(sprite.height):
  for xx in range(sprite.width):
   r,g,b,a=sprite.getpixel((xx,yy))
   if a and r>90 and r>g*1.12 and g>b*1.08 and rng.random()<.14:
    f=rng.choice([.88,.94,1.07,1.12]);sprite.putpixel((xx,yy),(min(255,int(r*f)),min(255,int(g*f)),min(255,int(b*f)),a))
atlas=Image.new('RGBA',(C*4,C*8))
for st in range(4):
 im=hull.copy()
 if st:
  for i in range(8):
   rr=random.Random(426+i)
   for _ in range(st*23):
    x=rr.randrange(18,174);y=rr.randrange(i*C+60,i*C+175);r,g,b,a=im.getpixel((x,y))
    if a and r>g*1.1 and r<190:
     im.putpixel((x,y),(int(r*.65),int(g*.62),int(b*.58),a))
 atlas.alpha_composite(im,(st*C,0))
atlas.save(D/'sail_hull.png');tops.save(D/'sail_top.png')
yard=Image.new('RGBA',(40,40));d=ImageDraw.Draw(yard)
d.rectangle((2,22,37,28),fill='#67472d',outline='#362b21')
for x in [5,29]:d.rectangle((x,22,x+5,37),fill='#936741',outline='#493522')
d.rectangle((1,13,38,23),fill='#b98752',outline='#45321f')
d.line((3,15,36,15),fill='#dec18b',width=2)
d.rectangle((5,4,22,13),fill='#715037',outline='#3c2b21');d.rectangle((9,7,18,11),fill='#a8a597')
d.line((25,10,35,16),fill='#473922',width=3);d.line((29,7,36,11),fill='#9faaa4',width=4)
yard.save(D/'yard.png')
pier=Image.open(D/'pier_atlas.png').crop((160,0,320,160));pier.thumbnail((30,30));ico=Image.new('RGBA',(32,32));ico.alpha_composite(pier,((32-pier.width)//2,(32-pier.height)//2));ico.save(ROOT/'assets/items/item_kit_pier.png')
ico=Image.new('RGBA',(32,32));d=ImageDraw.Draw(ico);d.polygon([(3,16),(8,7),(27,11),(29,23),(9,27)],fill='#d8c69c',outline='#75664b');d.line((8,7,11,22,29,23),fill='#a29169',width=2);d.line((12,10,26,13),fill='#f4e2bc',width=2);ico.save(ROOT/'assets/items/item_lona.png')
