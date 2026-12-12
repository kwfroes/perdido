"""Arte de solo frio a partir da textura original do projeto, sem suavizar pixels."""
from PIL import Image, ImageDraw
from pathlib import Path
import random,sys
root=Path(__file__).resolve().parents[1]
if (root/'assets/tilesets/cold_ground_32.png').exists() and '--prototype' not in sys.argv:
 raise SystemExit('Arte existente preservada. Use --prototype em uma cópia.')
src=Image.open(root/'assets/tilesets/ground_32.png').convert('RGBA')
out=Image.new('RGBA',(96,128))
# Campo, litoral pedregoso, geada e neve. Tons frios preservam a granulação.
pal=[((105,133,91),.48),((145,145,130),.23),((169,186,172),.29),((222,234,237),.13)]
for row,(base,contrast) in enumerate(pal):
 for v in range(3):
  tile=src.crop((v*32,0,v*32+32,32))
  pix=tile.load();rng=random.Random(4430+row*73+v)
  for y in range(32):
   for x in range(32):
    r,g,b,a=pix[x,y];l=(r+2*g+b)/4
    n=(l-80)*contrast
    pix[x,y]=tuple(max(0,min(255,round(c+n))) for c in base)+(255,)
  d=ImageDraw.Draw(tile)
  if row==1:
   for _ in range(32):
    x,y=rng.randrange(32),rng.randrange(32);d.point((x,y),fill=(108,117,113,255))
    if x<31:d.point((x+1,y),fill=(175,176,158,255))
  elif row==2:
   for _ in range(34):
    x,y=rng.randrange(32),rng.randrange(32)
    d.point((x,y),fill=(208,223,213,255))
    if rng.random()<.35 and x<31:d.point((x+1,y),fill=(221,231,220,255))
  elif row==3:
   for _ in range(24):
    x,y=rng.randrange(32),rng.randrange(32);d.point((x,y),fill=(205,222,225,255))
    if rng.random()<.45 and x<31:d.point((x+1,y),fill=(239,247,245,255))
  out.paste(tile,(v*32,row*32))
out.save(root/'assets/tilesets/cold_ground_32.png')
