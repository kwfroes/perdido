"""Juvenil: deriva a paleta e as poses originais, com escala e pelagem próprias."""
raise SystemExit('Protótipo da 0.5.0d desativado: use tools/import_freshwater_art.py com a arte aprovada. Não sobrescreva os sprites finais.')
from PIL import Image
from pathlib import Path
root=Path(__file__).resolve().parents[1]
src=Image.open(root/'assets/animals/capivara.png').convert('RGBA')
w,h=34,24
out=Image.new('RGBA',(w*16,h))
for i in range(16):
    frame=src.crop((i*52,0,(i+1)*52,34)).resize((w,h),Image.Resampling.NEAREST)
    for y in range(h):
        for x in range(w):
            r,g,b,a=frame.getpixel((x,y))
            if a and r>g>b and r>90:
                frame.putpixel((x,y),(min(255,r+12),min(255,g+9),min(255,b+5),a))
    if i<12 and frame.getbbox()[3]<h:
        shifted=Image.new('RGBA',(w,h));shifted.alpha_composite(frame,(0,h-frame.getbbox()[3]));frame=shifted
    out.alpha_composite(frame,(i*w,0))
out.save(root/'assets/animals/capivara_f.png')
