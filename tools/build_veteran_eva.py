"""Normaliza as folhas aprovadas de Eva (RGBA) para atlas nativo, sem publicar os originais.
Uso: python tools/build_veteran_eva.py <diretório sprites/Eva>.
"""
from PIL import Image
from pathlib import Path
import sys
src=Path(sys.argv[1]); out=Path(__file__).resolve().parents[1]/'assets/animals/companions/eva.png'
image=Image.new('RGBA',(144,324)); offset=0
for name, cuts in [('cardinais',[0,303,577,890,1244]),('diagonais-e-descanso',[0,285,522,752,967,1243])]:
    sheet=Image.open(src/(name+'.png')).convert('RGBA')
    for r,(top,bottom) in enumerate(zip(cuts,cuts[1:])):
        for c in range(4):
            p=sheet.crop((round(c*sheet.width/4),top,round((c+1)*sheet.width/4),bottom))
            mask=p.getchannel('A').point(lambda x:255 if x>=100 else 0)
            box=mask.getbbox(); assert box and box[1]>0 and box[3]<p.height, (name,r,c,box)
            p=p.crop(box); p=p.resize((round(p.width*.104),round(p.height*.104)),Image.Resampling.LANCZOS)
            alpha=p.getchannel('A').point(lambda x:255 if x>=128 else 0)
            p=p.convert('RGB').quantize(colors=40,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).convert('RGBA'); p.putalpha(alpha)
            # Tail in rear-facing rows can extend below the contact plane.
            fur=4 if offset+r==3 else 1 if offset+r in (6,7) else 0
            image.alpha_composite(p,(c*36+18-p.width//2,(offset+r)*36+32-p.height+fur))
    offset+=len(cuts)-1
image.save(out,optimize=True)
print(out,image.size)
