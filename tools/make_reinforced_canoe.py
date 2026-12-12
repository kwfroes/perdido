"""Atlas original de casco reforçado em pixel art; sem redimensionar os personagens.
112×100 por célula, quatro estágios de desgaste × oito rumos (N,NE,E,SE,S,SO,O,NO).
Requer Pillow; os PNGs finais já são distribuídos no patch.
"""
from pathlib import Path
import sys
from PIL import Image, ImageDraw
import math,random
ROOT=Path(__file__).resolve().parents[1]
if (ROOT/'assets/boat/reinforced_hull.png').exists() and '--prototype' not in sys.argv:
    raise SystemExit('Arte existente preservada. Use --prototype apenas em uma cópia para reconstruir os protótipos.')
CW,CH=112,100
def hull(direction,wear):
    im=Image.new('RGBA',(CW,CH));d=ImageDraw.Draw(im)
    a=direction*math.pi/4-math.pi/2
    def p(u,v,h=0):
        return (round(CW/2+math.cos(a)*u-math.sin(a)*v),round(CH/2+(math.sin(a)*u+math.cos(a)*v)*.87+h))
    def poly(points,c,h=0):d.polygon([p(u,v,h) for u,v in points],fill=c)
    def line(points,c,w=1,h=0):d.line([p(u,v,h) for u,v in points],fill=c,width=w)
    shape=[(-49,0),(-39,-10),(-24,-16),(0,-18),(24,-16),(39,-10),(49,0),(39,10),(24,16),(0,18),(-24,16),(-39,10)]
    poly(shape,'#2d211c',5);poly(shape,'#513522',2);poly(shape,'#a87845',0)
    inner=[(u*.89,v*.73) for u,v in shape]
    poly(inner,'#59412c',0)
    # Planks and structural ribs
    for u in range(-36,37,7):
        w=12*math.sqrt(max(0,1-(u/46)**2))
        line([(u,-w),(u,w)],'#3b2a22',1)
        line([(u+1,-w),(u+1,w)],'#89623d',1)
    for v in [-12,12]:
        line([(-31,v*.75),(-16,v),(16,v),(31,v*.75)],'#b88b54',2)
    # Stern seat, large bow deck, iron bands at the ends.
    for u in [-33,31]:
        poly([(u-5,-10),(u+5,-10),(u+5,10),(u-5,10)],'#775132')
        line([(u-4,-10),(u-4,10)],'#d5a56a')
    for u in [-40,-22,22,40]:
        width=16*math.sqrt(max(0,1-(u/49)**2))
        for v in [-width,width]:
            poly([(u-2,v-2),(u+3,v-2),(u+3,v+2),(u-2,v+2)],'#313b3a')
            line([(u-1,v-1),(u+2,v-1)],'#a7b2aa',1)
            d.point(p(u,v+1),fill='#c8c6a7')
    # Bright rim over near side and dark seam under it.
    line(shape+[shape[0]],'#523922',1)
    line([(-45,0),(-35,-10),(-23,-15),(0,-17),(23,-15),(35,-10),(45,0)],'#d1a16b',1)
    line([(-45,0),(-35,10),(-23,15),(0,17),(23,15),(35,10),(45,0)],'#765032',2)
    rng=random.Random(901+direction)
    for i in range(wear*10):
        u=rng.randint(-35,35);v=rng.choice([-1,1])*rng.randint(9,14)
        xx,yy=p(u,v)
        if im.getpixel((xx,yy))[3]:
            d.point((xx,yy),fill='#322b25')
            if wear>=2 and im.getpixel((xx+1,yy))[3]:d.point((xx+1,yy),fill='#4a3b2b')
    return im
atlas=Image.new('RGBA',(CW*4,CH*8))
for direction in range(8):
    for wear in range(4):atlas.alpha_composite(hull(direction,wear),(wear*CW,direction*CH))
atlas.save(ROOT/'assets/boat/reinforced_hull.png')
empty=hull(2,0).crop((5,32,107,72));empty.save(ROOT/'assets/environment/canoe_reinforced.png')
icon=Image.new('RGBA',(32,32));small=empty.resize((30,12),Image.Resampling.NEAREST);icon.alpha_composite(small,(1,10));icon.save(ROOT/'assets/items/item_kit_canoa_reforcada.png')
