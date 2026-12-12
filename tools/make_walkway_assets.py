"""Ícones pixel art originais de passarela e conquista da palafita."""
from pathlib import Path
import sys
from PIL import Image, ImageDraw
ROOT=Path(__file__).resolve().parents[1]/'assets/items'
if (ROOT/'item_kit_walkway.png').exists() and '--prototype' not in sys.argv:
    raise SystemExit('Arte existente preservada. Use --prototype apenas em uma cópia para reconstruir os protótipos.')
def draw_deck(d,x,y,w,h):
    d.rectangle((x,y,x+w-1,y+h+2),fill='#473425')
    for j in range(0,h,5):
        d.rectangle((x+1,y+j,x+w-2,y+min(j+3,h-1)), fill=['#ac7545','#c08e53'][j//5%2])
        d.line((x+2,y+j,x+w-3,y+j),fill='#e6b77a')
        for xx in (x+3,x+w-4):d.point((xx,y+j+2),fill='#64462e')
    for xx in (x,x+w-3):
        for yy in (y,y+h-3):d.rectangle((xx,yy,xx+2,yy+4),fill='#795233',outline='#493323')
im=Image.new('RGBA',(32,32));d=ImageDraw.Draw(im);draw_deck(d,5,4,22,24);im.save(ROOT/'item_kit_walkway.png')
im=Image.new('RGBA',(32,32));d=ImageDraw.Draw(im)
d.ellipse((1,1,30,30),fill='#b6bac0',outline='#615b51',width=2);d.ellipse((4,4,27,27),fill='#514a3c',outline='#e8dce1')
d.rectangle((7,20,24,26),fill='#497e7c');d.line((8,24,23,24),fill='#90c5bd')
for x in (10,21):d.rectangle((x,16,x+2,24),fill='#c49a65')
d.rectangle((8,11,23,19),fill='#ac784a',outline='#392f23');d.rectangle((14,14,18,19),fill='#49352a')
d.polygon([(6,12),(15,5),(25,12)],fill='#d7b06b',outline='#6e5635')
im.save(ROOT/'diary_palafita.png')
