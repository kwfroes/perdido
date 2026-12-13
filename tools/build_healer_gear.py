"""Normalize generated 6x3 accessory atlas into 24x28 px cells, keeping alpha.
Usage: python tools/build_healer_gear.py path/to/generated.png
"""
from PIL import Image
import sys
from pathlib import Path
p=Image.open(sys.argv[1]).convert('RGBA')
w,h=p.size
out=Image.new('RGBA',(6*24,3*28))
for r in range(3):
 for c in range(6):
  q=p.crop((round(w*c/6),round(h*r/3),round(w*(c+1)/6),round(h*(r+1)/3)))
  a=q.getchannel('A').point(lambda v:255 if v>=128 else 0)
  box=a.getbbox()
  assert box and box[2]-box[0]>30 and box[3]-box[1]>30,(r,c)
  q.putalpha(a);q=q.crop(box)
  q.thumbnail((19 if r<2 else 13,23),Image.Resampling.NEAREST)
  # Preserve pixel edges, centered inside the fixed cell.
  out.alpha_composite(q,(c*24+(24-q.width)//2,r*28+(28-q.height)//2))
out.save(Path(__file__).resolve().parents[1]/'assets/npcs/healer_gear.png')
