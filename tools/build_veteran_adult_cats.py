"""Converte as seis folhas aprovadas 1.2.1 em atlas nativo 4 × 9."""
from PIL import Image
from pathlib import Path
import sys
src=Path(sys.argv[1]); out=Path(__file__).resolve().parents[1]/'assets/animals/companions'
rows={
'Dolly':([0,300,575,890,1263],[0,300,560,825,1080,1402]),
'Marvel':([0,300,550,860,1247],[0,265,495,735,955,1243]),
'Marvin':([0,280,530,865,1330],[0,260,465,710,925,1243])}
for name,cuts in rows.items():
    atlas=Image.new('RGBA',(176,396)); offset=0
    for f,ys in zip(('cardinais','diagonais-e-descanso'),cuts):
        sheet=Image.open(src/name/(f+'.png')).convert('RGBA')
        for r,(top,bottom) in enumerate(zip(ys,ys[1:])):
            row=sheet.crop((0,top,sheet.width,bottom))
            mask=row.getchannel('A').point(lambda x:255 if x>=100 else 0)
            # Pick a low-alpha seam near each nominal column boundary.
            counts=[sum(1 for v in mask.crop((i,0,i+1,mask.height)).getdata() if v) for i in range(mask.width)]
            xs=[0]+[min(range(round(sheet.width*j/4)-38,round(sheet.width*j/4)+39),key=lambda x:(counts[x],abs(x-sheet.width*j/4))) for j in range(1,4)]+[sheet.width]
            for c,(left,right) in enumerate(zip(xs,xs[1:])):
                p=row.crop((left,0,right,row.height)); box=p.getchannel('A').point(lambda x:255 if x>=100 else 0).getbbox()
                assert box,(name,f,r,c)
                p=p.crop(box); scale=.12 if name!='Marvin' else .119
                p=p.resize((round(p.width*scale),round(p.height*scale)),Image.Resampling.LANCZOS)
                alpha=p.getchannel('A').point(lambda x:255 if x>=128 else 0)
                p=p.convert('RGB').quantize(colors=48,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).convert('RGBA'); p.putalpha(alpha)
                fur=4 if offset+r==3 else 1 if offset+r in (6,7) else 0
                assert p.width<=44 and p.height<=38+fur,(name,r,c,p.size)
                atlas.alpha_composite(p,(c*44+22-p.width//2,(offset+r)*44+38-p.height+fur))
        offset+=len(ys)-1
    atlas.save(out/(name.lower()+'.png'),optimize=True)
