"""Import original six-by-four directional atlas. No drawing or invented poses.
Usage: python tools/import_freshwater_directions.py species source.png
Rows south poses, north poses, south walk, north walk, south swim, north swim.
"""
from PIL import Image
from pathlib import Path
import sys
key,src=sys.argv[1:3]
w,h={'capivara':(34,40),'capivara_f':(24,29),'jacare':(40,54),'jacare_f':(28,35)}[key]
im=Image.open(src).convert('RGBA')
rows=[]
# Fonte juvenil: a última linha está deslocada para cima; corte no espaço transparente.
edges=[r*im.height//6 for r in range(7)]
if key=='capivara_f':edges[5]=round(im.height*1225/1536)
for r in range(6):
    row=[]
    for c in range(4):
        f=im.crop((c*im.width//4,edges[r],(c+1)*im.width//4,edges[r+1]))
        box=f.getchannel('A').point(lambda x:255 if x>=128 else 0).getbbox()
        if not box or box[0]<=1 or box[1]<=1 or box[2]>=f.width-1 or box[3]>=f.height-1:
            raise ValueError(f'{key} cell {r},{c} empty/cut: {box}, {f.size}')
        row.append(f.crop(box))
    rows.append(row)
root=Path(__file__).resolve().parents[1]
# Shared scale across directions and phases, preserve aspect ratio. Swim anchored to surface.
land=sum(rows[:4],[]);swim=sum(rows[4:],[])
surface=round(h*.76)
scale=min((w-2)/max(f.width for f in land+swim),(h-2)/max(f.height for f in land),(surface-1)/max(f.height for f in swim))
for suffix,indices in [('s',[0,2,4]),('n',[1,3,5])]:
    out=Image.new('RGBA',(w*12,h))
    for i,f in enumerate(sum([rows[r] for r in indices],[])):
        f=f.resize((max(1,round(f.width*scale)),max(1,round(f.height*scale))),Image.Resampling.LANCZOS)
        f.putalpha(f.getchannel('A').point(lambda x:255 if x>=128 else 0))
        f=f.crop(f.getchannel('A').getbbox())
        base=h if i<8 else surface
        out.alpha_composite(f,(i*w+(w-f.width)//2,base-f.height))
    dest=root/'assets/animals'/f'{key}_{suffix}.png'
    out.save(dest);print(dest,out.size)
