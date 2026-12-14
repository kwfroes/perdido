"""Sprite original de capivara: 16 poses no estilo pixel art, 52 x 34."""
raise SystemExit('Protótipo da 0.5.0d desativado: use tools/import_freshwater_art.py com a arte aprovada. Não sobrescreva os sprites finais.')
from PIL import Image, ImageDraw
from pathlib import Path
import random
ROOT=Path(__file__).resolve().parents[1]
W,H=52,34
FRAMES=['idle','look','walk0','walk1','walk2','walk3','run0','run1','run2','run3','eat','rest','swim0','swim1','swim2','swim3']
def frame(name):
 im=Image.new('RGBA',(W,H));d=ImageDraw.Draw(im)
 dark='#49352b';shadow='#6b4a35';mid='#93704c';light='#b6976b';top='#c5a679'
 crouch=name=='rest';eat=name=='eat';swim=name.startswith('swim')
 run=name.startswith('run');walk=name.startswith('walk') or run
 phase=int(name[-1]) if walk or swim else 0; bob=(phase%2) if run or swim else 0
 yshift=4 if crouch else -bob
 def poly(pts,c):d.polygon([(x,y+yshift) for x,y in pts],fill=c)
 def line(pts,c,w=1):d.line([(x,y+yshift) for x,y in pts],fill=c,width=w)
 def ell(box,c):d.ellipse((box[0],box[1]+yshift,box[2],box[3]+yshift),fill=c)
 # Laterais distantes; patas curtas, robustas, e sem cauda aparente.
 feet=[[-2,0,2,0],[0,-2,0,2],[2,0,-2,0],[0,2,0,-2]][phase] if walk else [0]*4
 if not swim and not crouch:
  for k,x in enumerate([12,22,33,41]):
   ex=x+feet[k]*(2 if run else 1);poly([(x-3,21),(x+2,21),(ex+2,29),(ex+4,31),(ex-2,31),(ex-3,28)],dark)
   poly([(x-2,22),(x+1,22),(ex+1,28),(ex+2,29),(ex-1,29),(ex-2,27)],shadow if k%2==0 else mid)
 # Corpo em barril, curva traseira e pescoço quase contínuo.
 poly([(5,15),(7,10),(15,7),(25,7),(32,9),(39,14),(42,21),(37,26),(27,28),(13,27),(6,23),(4,19)],dark)
 poly([(6,15),(9,11),(16,8),(25,8),(31,10),(37,14),(40,21),(35,25),(24,27),(13,26),(7,22),(5,19)],mid)
 poly([(7,15),(10,11),(16,9),(24,9),(31,11),(33,15),(19,14),(11,18),(7,20)],light)
 poly([(7,22),(14,24),(25,24),(34,22),(38,19),(38,23),(34,26),(24,27),(13,26)],shadow)
 # Cabeça retangular grande, focinho rombo, olhos e orelhas altas.
 hy=5 if eat else -1 if name=='look' else 0
 def head(pts,c):poly([(x,y+hy) for x,y in pts],c)
 head([(28,12),(31,7),(35,5),(40,6),(44,9),(47,12),(48,18),(45,22),(38,23),(32,21),(29,17)],dark)
 head([(30,12),(33,8),(36,7),(40,7),(43,10),(46,12),(47,17),(44,21),(38,22),(33,20),(30,17)],mid)
 head([(32,10),(35,8),(40,8),(43,11),(42,13),(36,12),(32,15)],light)
 head([(40,13),(45,12),(47,15),(47,18),(44,20),(40,19),(39,16)],'#806044')
 head([(45,13),(47,14),(47,16),(45,16)],'#4a3a30')
 ell((32,3+hy,37,9+hy),dark);ell((33,4+hy,36,7+hy),'#a28057')
 ell((39,4+hy,42,8+hy),shadow)
 ell((40,11+hy,42,12+hy),'#332b24');ell((40,11+hy,40,11+hy),'#e8d8ae')
 line([(42,19+hy),(46,19+hy)],'#513b2b')
 # Pelagem irregular, sombreamento sutil em pixel de 1–2.
 rng=random.Random(271)
 for k in range(120):
  x=rng.randrange(7,39);y=rng.randrange(9,26)+yshift
  if 0<=y<H and im.getpixel((x,y))[3] and im.getpixel((x,y))[:3] not in [(73,53,43),(107,74,53)]:
   col=rng.choice(['#a38257','#a88a60','#856344','#96794f','#c0a075']);d.point((x,y),fill=col)
 if crouch:
  d.polygon([(11,29),(19,28),(25,30),(33,30),(35,32),(10,32)],fill=shadow)
 if eat:
  d.line([(44,28),(48,32),(50,29)],fill='#648249',width=1)
 if not swim:
  aligned=Image.new("RGBA",(W,H));aligned.alpha_composite(im,(0,H-im.getbbox()[3]));return aligned
 return im
sheet=Image.new('RGBA',(W*len(FRAMES),H))
for i,n in enumerate(FRAMES):sheet.alpha_composite(frame(n),(i*W,0))
sheet.save(ROOT/'assets/animals/capivara.png')
