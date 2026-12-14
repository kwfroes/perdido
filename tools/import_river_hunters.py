"""Import original art for 0.5.0g (strip files, no painted terrain).
Usage: python tools/import_river_hunters.py <key> <source.png>
Otter: 4x5; birds: 4x6, adult first three rows, juvenile next three.
"""
from PIL import Image
from pathlib import Path
import sys
key, src = sys.argv[1:3]
spec={'lontra':(5,[('lontra',56,40)]),'lontra_f':(5,[('lontra_f',36,27)]),'martim_pescador':(6,[('martim_pescador',36,29),('martim_pescador_f',26,20)]),'biguatinga':(6,[('biguatinga',66,47),('biguatinga_f',42,32)])}
n,outputs=spec[key]
im=Image.open(src).convert('RGBA')
# Detect the transparent intervals between rows instead of assuming exact grid boundaries.
alpha=im.getchannel('A').point(lambda x:255 if x>=128 else 0)
rows=[];start=None
for y in range(im.height):
    has=alpha.crop((0,y,im.width,y+1)).getbbox() is not None
    if has and start is None:start=y
    if not has and start is not None:rows.append((start,y));start=None
if start is not None:rows.append((start,im.height))
# A very small disconnected island on the source may be part of one pose (e.g. fish).
merged=[]
for r in rows:
    if merged and r[0]-merged[-1][1]<12:merged[-1]=(merged[-1][0],r[1])
    else:merged.append(r)
if len(merged)!=n:raise ValueError(f'Expected {n} rows, found {merged}')
frames=[]
for y0,y1 in merged:
    row=[];columns=[];start=None
    for x in range(im.width):
        has=alpha.crop((x,y0,x+1,y1)).getbbox() is not None
        if has and start is None:start=x
        if not has and start is not None:columns.append((start,x));start=None
    if start is not None:columns.append((start,im.width))
    groups=[]
    for c in columns:
        if groups and c[0]-groups[-1][1]<12:groups[-1]=(groups[-1][0],c[1])
        else:groups.append(c)
    if len(groups)!=4:raise ValueError(f'Expected four columns, got {groups}')
    for x0,x1 in groups:
        f=im.crop((x0,y0,x1,y1));mask=f.getchannel('A').point(lambda x:255 if x>=128 else 0)
        box=mask.getbbox()
        if not box:raise ValueError(f'Empty {key} row {y0}, col {x0}')
        row.append(f.crop(box))
    frames.extend(row)
root=Path(__file__).resolve().parents[1]
for j,(name,w,h) in enumerate(outputs):
    fs=frames if len(outputs)==1 else frames[j*12:(j+1)*12]
    scale=min((w-2)/max(f.width for f in fs),(h-1)/max(f.height for f in fs))
    out=Image.new('RGBA',(w*len(fs),h))
    for i,f in enumerate(fs):
        # Alpha is normalized to solid pixels; background low-alpha noise never enters the atlas.
        f=f.resize((max(1,round(f.width*scale)),max(1,round(f.height*scale))),Image.Resampling.LANCZOS)
        f.putalpha(f.getchannel('A').point(lambda x:255 if x>=128 else 0))
        f=f.crop(f.getchannel('A').getbbox())
        # Match the muted highlight palette of Perdido, excluding near-white matte pixels.
        f.putdata([(min(r,215),min(g,215),min(b,215),a) if min(r,g,b)>215 else (r,g,b,a) for r,g,b,a in f.getdata()])
        # While in flight the center is aligned across wing phases; land uses the bottom.
        p=(h-f.height)//2 if (name.startswith(('martim','biguatinga')) and 4<=i<8) else h-f.height
        out.alpha_composite(f,(i*w+(w-f.width)//2,p))
    dest=root/'assets/animals'/f'{name}.png';out.save(dest,optimize=True);print(dest,out.size)
