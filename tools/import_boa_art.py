"""Import nine generated poses, retaining relative scale and transparent pixels."""
from PIL import Image
from pathlib import Path
import sys
src=Image.open(sys.argv[1]).convert('RGBA')
w,h=src.size
poses=[]
for r in range(3):
    for c in range(3):
        p=src.crop((c*w//3,r*h//3,(c+1)*w//3,(r+1)*h//3))
        p.putalpha(p.getchannel('A').point(lambda a:255 if a>=170 else 0))
        poses.append(p.crop(p.getbbox()))
scale=55/max(p.width for p in poses)
out=Image.new('RGBA',(64*9,34))
for i,p in enumerate(poses):
    p=p.resize((max(1,round(p.width*scale)),max(1,round(p.height*scale))),Image.Resampling.NEAREST)
    out.alpha_composite(p,(i*64+(64-p.width)//2,34-p.height))
out.save('assets/animals/jiboia.png')
# Icon in the same footprint as existing diary assets, using the coiled pose.
base=Image.open('assets/items/diary_pinhao.png').convert('RGBA')
p=poses[4];p.thumbnail((base.width-4,base.height-4),Image.Resampling.NEAREST)
p=poses[4].resize((base.width-4,max(1,round(poses[4].height*(base.width-4)/poses[4].width))),Image.Resampling.NEAREST)
icon=Image.new('RGBA',base.size);icon.alpha_composite(p,((base.width-p.width)//2,(base.height-p.height)//2));icon.save('assets/items/diary_jiboia.png')
