"""Normalize the generated five-direction boa sheet to native Perdido cells.
Usage: python tools/import_boa_directional.py /path/to/reference.png
Rows down, up, right, up-right, down-right; four slither phases per row.
"""
from pathlib import Path
from PIL import Image
import sys

src = Image.open(sys.argv[1]).convert('RGBA')
src.putalpha(src.getchannel('A').point(lambda a:255 if a>=170 else 0))
alpha=src.getchannel('A')
def runs(length, present):
    ranges=[]
    start=None
    for i in range(length+1):
        occupied=i<length and present(i)
        if occupied and start is None:start=i
        elif not occupied and start is not None:ranges.append((start,i));start=None
    return ranges
# Real transparent gaps, not guessed equal cell boundaries.
xs=runs(src.width,lambda x:alpha.crop((x,0,x+1,src.height)).getbbox() is not None)
ys=runs(src.height,lambda y:alpha.crop((0,y,src.width,y+1)).getbbox() is not None)
assert len(xs)==4 and len(ys)==5,(xs,ys)
out=Image.new('RGBA',(256,320))
for row,(y0,y1) in enumerate(ys):
    cells=[]
    for x0,x1 in xs:
        cell=src.crop((x0,y0,x1,y1));bounds=cell.getbbox()
        assert bounds is not None
        cells.append(cell.crop(bounds))
    # Perspective depth is shorter than horizontal length. A common row
    # scale preserves the natural variation between phases.
    target_w,target_h=[(21,43),(21,43),(55,14),(48,34),(48,34)][row]
    sx=target_w/max(p.width for p in cells)
    sy=target_h/max(p.height for p in cells)
    for col,p in enumerate(cells):
        p=p.resize((round(p.width*sx),round(p.height*sy)),Image.Resampling.NEAREST)
        out.alpha_composite(p,(col*64+(64-p.width)//2,row*64+(64-p.height)//2))
dest=Path('assets/animals/directional/jiboia_walk.png')
dest.parent.mkdir(parents=True,exist_ok=True)
out.save(dest)
print(dest,out.size)
