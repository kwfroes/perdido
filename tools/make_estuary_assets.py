"""Arte original pixel art do estuário, com transparência e âncora estável."""
from PIL import Image,ImageDraw
from pathlib import Path
A=Path('assets')
def crab(name,phase=0,eat=False):
 w,h=(28,18) if name=='guaiamum' else (20,13)
 im=Image.new('RGBA',(w,h));d=ImageDraw.Draw(im);cx=w//2
 dark,legs,shell,mid,light,claw=('#263743','#4a7482','#416577','#64889b','#98b8ba','#759fad') if name=='guaiamum' else ('#382721','#9b4538','#843a2f','#bc5841','#e18c65','#ce694a')
 cy=h//2;rx=6 if w==28 else 4
 for side in [-1,1]:
  for k in range(4):
   x=cx+side*(rx-1);y=cy+k//2
   end=cx+side*(w//2-2-k%2);ey=min(h-1,cy+3+k+(phase+k+(side==1))%2)
   pts=[(x,y),(end-side*2,ey-3),(end,ey)]
   d.line(pts,fill=dark,width=2);d.line(pts,fill=legs,width=1)
 d.polygon([(cx-rx-1,cy-1),(cx-rx+1,cy-4),(cx+rx-1,cy-4),(cx+rx+1,cy-1),(cx+rx,cy+3),(cx+3,cy+4),(cx-3,cy+4),(cx-rx,cy+3)],fill=dark)
 d.polygon([(cx-rx,cy-1),(cx-rx+1,cy-3),(cx+rx-1,cy-3),(cx+rx,cy-1),(cx+rx-1,cy+2),(cx+2,cy+3),(cx-2,cy+3),(cx-rx+1,cy+2)],fill=shell)
 d.line((cx-rx+2,cy-2,cx+rx-2,cy-2),fill=light);d.line((cx-rx+2,cy,cx+rx-2,cy),fill=mid)
 for side in [-1,1]:
  x=cx+side*(rx-2);d.line((x,cy-3,x+side,cy-6),fill=dark);d.point((x+side,cy-6),fill=light)
  x=cx+side*(w//2-4);y=cy-3+((phase+side)%2 if not eat else 2)
  d.line((cx+side*rx,cy,x,y+3),fill=dark,width=2)
  r=4 if name=='guaiamum' and side==1 else 2
  d.polygon([(x-side*2,y+1),(x,y-r),(x+side*r,y-1),(x+side*r,y+2),(x,y+4),(x-side*2,y+3)],fill=dark)
  d.polygon([(x-side,y+1),(x,y-r+1),(x+side*(r-1),y),(x+side*(r-1),y+2),(x,y+3)],fill=claw)
  d.point((x,y),fill=light)
 d.point((cx+(-1 if phase%2 else 1)*(w//2-2),h-1),fill=legs)
 return im
def burrow():
 im=Image.new('RGBA',(28,18));d=ImageDraw.Draw(im)
 d.ellipse((2,6,25,17),fill='#4b3d32');d.ellipse((3,6,24,16),fill='#8b6f53');d.ellipse((6,7,22,14),fill='#302e27')
 d.line((7,14,20,15),fill='#b09a72');d.point((4,11),fill='#b09a72')
 return im
def oyster(full=True):
 im=Image.new('RGBA',(24,12));d=ImageDraw.Draw(im)
 # Irregular shells with ridges and dark seams, clustered on substrate.
 d.polygon([(1,9),(4,4),(10,5),(15,2),(22,5),(23,10),(18,11),(3,11)],fill='#4f5347')
 spots=[(6,7,5,4),(17,7,5,4),(12,4,4,3)] if full else [(6,8,3,3),(17,8,2,2)]
 for x,y,r,h in spots:
  d.polygon([(x-r,y),(x-2,y-h),(x+1,y-h),(x+r,y-1),(x+r-1,y+2),(x,y+3),(x-r+1,y+2)],fill='#353e39')
  d.polygon([(x-r+1,y),(x-2,y-h+1),(x+1,y-h+1),(x+r-1,y-1),(x+r-2,y+2),(x,y+2),(x-r+2,y+1)],fill='#aaac8a')
  d.line((x-2,y-h+2,x+1,y+2),fill='#696f5f');d.line((x,y-h+1,x+2,y+1),fill='#d2cdb0')
 return im
def tint(im,cooked):
 q=im.copy()
 if cooked:
  p=q.load()
  for y in range(q.height):
   for x in range(q.width):
    r,g,b,a=p[x,y]
    if a and max(r,g,b)>70:p[x,y]=(min(200,r+55),max(60,g-15),max(30,b-35),a)
 return q
def icon(im,k):
 q=Image.new('RGBA',(32,32));q.alpha_composite(im,((32-im.width)//2,(32-im.height)//2));
 path=A/f'items/item_{k}.png'
 if '--force-prototypes' in __import__('sys').argv or not path.exists():q.save(path)
for name in ['guaiamum','aratu']:
 frames=[crab(name),*[crab(name,i) for i in range(4)],crab(name,1,True)]
 if name=='guaiamum':frames.append(burrow())
 w,h=frames[0].size;sheet=Image.new('RGBA',(w*len(frames),h))
 for i,im in enumerate(frames):sheet.paste(im,(i*w,0))
 if not (A/f'animals/{name}.png').exists() or '--force-prototypes' in __import__('sys').argv:sheet.save(A/f'animals/{name}.png')
 icon(frames[0],f'carne_{name}');icon(tint(frames[0],True),f'{name}_assado')
sheet=Image.new('RGBA',(48,12));sheet.paste(oyster(),(0,0));sheet.paste(oyster(False),(24,0));
if not (A/'animals/ostra.png').exists() or '--force-prototypes' in __import__('sys').argv:sheet.save(A/'animals/ostra.png')
icon(oyster(),'ostra_crua');icon(tint(oyster(),True),'ostra_assada')
m=Image.new('RGBA',(32,32));d=ImageDraw.Draw(m);d.ellipse((2,2,29,29),fill='#483226');d.ellipse((3,3,28,28),fill='#c3955f');d.ellipse((6,6,25,25),fill='#78543b');m.alpha_composite(oyster(),(4,10));
if '--force-prototypes' in __import__('sys').argv or not (A/'items/diary_ostras.png').exists():m.save(A/'items/diary_ostras.png')
def fish(name):
 im=Image.new('RGBA',(42,18));d=ImageDraw.Draw(im)
 dark='#344546';base='#a7b6a7' if name=='tainha' else '#829f91';light='#d0cfb3';mid='#6a8479'
 d.polygon([(2,4),(10,8),(17,3),(30,4),(37,7),(40,9),(37,12),(29,15),(17,14),(10,11),(2,15),(5,9)],fill=dark)
 d.polygon([(3,5),(11,9),(17,4),(30,5),(36,7),(39,9),(36,11),(29,14),(17,13),(11,10),(3,14),(6,9)],fill=base)
 d.line((12,9,35,10),fill=mid);d.line((17,12,29,13),fill=light);d.polygon([(17,4),(21,1),(25,4)],fill=mid)
 d.polygon([(23,9),(18,12),(22,13)],fill=mid);d.point((36,8),fill=dark);d.point((37,8),fill=light)
 if name=='robalo':d.line((12,8,33,8),fill='#435c51',width=1)
 else:
  for y in [6,8,10]:d.line((16,y,29,y+1),fill='#8c9f93')
 if not (A/f'fish/peixe_{name}.png').exists() or '--force-prototypes' in __import__('sys').argv:im.save(A/f'fish/peixe_{name}.png')
fish('tainha');fish('robalo')
