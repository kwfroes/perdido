"""Sprites originais de flora fria, pixel art RGBA, geração reproduzível."""
from PIL import Image, ImageDraw
from pathlib import Path
import random, math, sys
root=Path(__file__).resolve().parents[1]/'assets'
cold=root/'cold';cold.mkdir(exist_ok=True)
def save(im,name,folder=cold):
 path=folder/(name+'.png')
 # Preserva a revisão artística; --prototype permite reconstruir os desenhos antigos.
 if '--prototype' in sys.argv or not path.exists():im.save(path)
def tree(w,h,snow=False):
 r=random.Random(872); im=Image.new('RGBA',(96,144));d=ImageDraw.Draw(im)
 # tronco e raízes
 d.polygon([(39,143),(43,132),(44,80),(46,30),(52,26),(53,79),(52,131),(59,142),(52,143),(49,138),(46,143)],fill='#302821')
 d.polygon([(44,139),(46,85),(47,35),(50,34),(51,86),(50,135),(54,141),(49,137),(46,141)],fill='#79513a')
 d.line([(47,135),(48,81),(48,38)],fill='#af8053',width=2)
 for y in range(66,136,5):
  x=r.randint(46,50);d.line((x,y,x-1,y+2),fill='#553725')
 # whorls, distinctive upturned candelabra branches
 for sx,sy,ex,ey in [(48,79,13,49),(49,76,79,47),(48,62,6,34),(49,58,88,28),(48,50,26,17),(49,45,68,12),(48,43,48,6),(49,84,67,61)]:
  pts=[(sx,sy),(int((sx+ex)/2),sy-7),(ex,ey+8),(ex,ey)]
  d.line(pts,fill='#302821',width=5);d.line(pts,fill='#84543a',width=2)
 # crown leaf masses in back-to-front order
 for cx,cy,rx,ry in [(48,11,17,9),(26,19,18,10),(69,16,18,10),(9,33,9,11),(85,29,11,11),(16,47,15,10),(79,43,16,11),(36,32,20,11),(59,29,21,12),(48,42,20,10),(67,59,13,8)]:
  pts=[]
  for j in range(20):
   a=j*math.tau/20;rad=r.uniform(.83,1.12)
   pts.append((round(cx+math.cos(a)*rx*rad),round(cy+math.sin(a)*ry*rad)))
  d.polygon(pts,fill='#192e28')
  # Luz superior esquerda em massas pequenas, textura de agulhas em grupos.
  d.ellipse((cx-rx+2,cy-ry+2,cx+rx-2,cy+ry-2),fill='#284c37')
  for j in range(20):
   x=r.randrange(max(0,cx-rx+2),min(96,cx+rx-1));y=r.randrange(max(0,cy-ry),min(144,cy+ry))
   if ((x-cx)/rx)**2+((y-cy)/ry)**2>.72:continue
   l=r.randint(3,6);color=r.choice(['#3e6540','#507b48','#658850']) if y<cy else r.choice(['#34583b','#396443','#456b40'])
   d.polygon([(x-l,y+1),(x-2,y-3),(x+1,y-4),(x+l,y),(x+1,y+3)],fill=color)
   d.line((x-2,y-2,x+1,y-3),fill='#739453' if y<cy else '#52774a')
  for j in range(rx*3):
   x=r.randrange(max(0,cx-rx+2),min(96,cx+rx-1));y=r.randrange(max(0,cy-ry),min(144,cy+ry))
   if ((x-cx)/rx)**2+((y-cy)/ry)**2>.78:continue
   d.line((x,y,x+r.randint(-1,1),y-1),fill=r.choice(['#719453','#416644','#203d2d']))
  if snow:
   for j in range(7):
    x=r.randint(cx-rx//2,cx+rx//2);y=cy-r.randint(2,max(3,ry-2));n=r.randint(2,5)
    d.line((x,y,x+n,y),fill='#c5d8d9',width=2);d.line((x,y-1,x+n-1,y-1),fill='#e4eeee')
 return im.resize((w,h),Image.Resampling.NEAREST)
save(tree(96,144),'tree_araucaria');save(tree(96,144,True),'tree_araucaria_snow');save(tree(52,82),'tree_araucaria_young')
def bush(snow):
 r=random.Random(27);im=Image.new('RGBA',(42,32));d=ImageDraw.Draw(im)
 for x in range(8,36,5):d.line((21,30,x,12),fill='#594b32',width=2)
 for cx,cy in [(8,20),(14,13),(25,9),(33,18),(19,22),(29,24)]:
  d.ellipse((cx-8,cy-8,cx+8,cy+7),fill='#273d30')
  for _ in range(24):
   x=cx+r.randint(-6,6);y=cy+r.randint(-5,5)
   d.rectangle((x,y,x+2,y+1),fill=r.choice(['#426043','#698255','#83935c','#526f4b']))
   if snow and y<cy-2:d.point((x,y),fill='#e1eaea')
 return im
save(bush(False),'bush_frio');save(bush(True),'bush_frio_snow')
def grass(snow):
 r=random.Random(369);im=Image.new('RGBA',(32,26));d=ImageDraw.Draw(im)
 for _ in range(24):
  x=r.randint(3,28);y=r.randint(1,16);b=r.randint(10,22);pts=[(b,25),((b+x)//2,17),(x,y)]
  d.line(pts,fill=r.choice(['#46563a','#65764a','#92945b','#acaa71','#5e7952']))
  if snow:d.line((x,y,(b+x)//2,17),fill=r.choice(['#d4e4df','#9aaeb0','#eef6f3']))
 return im
save(grass(False),'plant_campo_frio');save(grass(True),'plant_geada')
im=Image.new('RGBA',(34,21));d=ImageDraw.Draw(im)
for ex,ey in [(1,9),(6,3),(13,1),(23,2),(32,10)]:
 d.line((17,20,ex,ey),fill='#344b36',width=2)
 for a in range(1,5):
  x=round(17+(ex-17)*a/5);y=round(20+(ey-20)*a/5)
  d.line((x-3,y-2,x+3,y-4),fill='#789060',width=2)
save(im,'plant_frio_fern')
def seed(d,x,y,roasted=False):
 d.polygon([(x,y+7),(x+1,y+3),(x+5,y),(x+7,y+1),(x+7,y+5),(x+4,y+9),(x+1,y+9)],fill='#432a22')
 d.polygon([(x+1,y+7),(x+2,y+3),(x+5,y+1),(x+6,y+2),(x+5,y+6),(x+3,y+8)],fill='#a36a42' if not roasted else '#cf9a56')
 d.line((x+2,y+5,x+4,y+2),fill='#dfb783')
im=Image.new('RGBA',(22,10));d=ImageDraw.Draw(im)
for x,y in [(0,0),(7,0),(14,0)]:seed(d,x,y)
save(im.resize((17,8),Image.Resampling.NEAREST),'pinhao_ground')
for name,roast in [('item_pinhao',False),('item_pinhao_assado',True),('diary_pinhao',False)]:
 im=Image.new('RGBA',(32,32));d=ImageDraw.Draw(im)
 for x,y in [(3,15),(12,5),(20,15)]:seed(d,x,y,roast)
 save(im,name,root/'items')
