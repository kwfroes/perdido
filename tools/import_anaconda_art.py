"""Import original 4x4 anaconda art, with native north/south poses.
Usage: python tools/import_anaconda_art.py sucuri[_f] source.png
Rows: right, north, south, idle/alert/constrict/digest.
"""
from pathlib import Path
from PIL import Image
import sys
key, src = sys.argv[1:3]
w,h = {'sucuri':(82,64),'sucuri_f':(48,40)}[key]
im = Image.open(src).convert('RGBA')
frames = []
for r in range(4):
    for c in range(4):
        f=im.crop((c*im.width//4,r*im.height//4,(c+1)*im.width//4,(r+1)*im.height//4))
        box=f.getchannel('A').point(lambda x:255 if x>=128 else 0).getbbox()
        if not box or box[0]<=1 or box[1]<=1 or box[2]>=f.width-1 or box[3]>=f.height-1:
            raise ValueError(f'Empty or cut frame {r},{c}: {box}')
        frames.append(f.crop(box))
scale=min((w-4)/max(f.width for f in frames),(h-4)/max(f.height for f in frames))
out=Image.new('RGBA',(16*w,h))
for i,f in enumerate(frames):
    f=f.resize((max(1,round(f.width*scale)),max(1,round(f.height*scale))),Image.Resampling.LANCZOS)
    f.putalpha(f.getchannel('A').point(lambda x:255 if x>=128 else 0))
    f=f.crop(f.getchannel('A').getbbox())
    out.alpha_composite(f,(i*w+(w-f.width)//2,(h-f.height)//2))
dest=Path(__file__).resolve().parents[1]/'assets/animals'/f'{key}.png'
out.save(dest)
print(dest,out.size)
