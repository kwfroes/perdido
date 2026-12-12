"""Original 32 px/tile pixel-art dock prototype, ready for 0.4.2c.
4 cardinal views, 160x160 cells: N, E, S, W. Alpha background.
Deck 64x128 (2x4 tiles), no rails to prevent obstructing disembarkation.
No shoreline pixels in asset; terrain/collision is implemented separately.
"""
from pathlib import Path
import sys
from PIL import Image, ImageDraw
import math, random
ROOT=Path(__file__).resolve().parents[1]
if (ROOT/'assets/harbor/pier_atlas.png').exists() and '--prototype' not in sys.argv:
    raise SystemExit('Arte existente preservada. Use --prototype apenas em uma cópia para reconstruir os protótipos.')
CELL=160
def sprite(direction):
    im=Image.new('RGBA',(CELL,CELL));d=ImageDraw.Draw(im);rng=random.Random(421)
    a=direction*math.pi/2+math.pi
    def xy(u,v,z=0): # south default at direction 2
        return round(80+u*math.cos(a)-v*math.sin(a)),round(80+u*math.sin(a)+v*math.cos(a)+z)
    def rect(u0,v0,u1,v1,c,z=0):
        d.polygon([xy(u0,v0,z),xy(u1,v0,z),xy(u1,v1,z),xy(u0,v1,z)],fill=c)
    def line(u0,v0,u1,v1,c,w=1,z=0):d.line([xy(u0,v0,z),xy(u1,v1,z)],fill=c,width=w)
    # dark underdeck, beams and submerged posts; perspective height stays vertical.
    rect(-31,-63,31,63,'#382a20',7);rect(-32,-64,32,64,'#573526',4)
    posts=[(u,v) for v in [-37,0,39,59] for u in [-32,32]]
    for u,v in posts:
        x,y=xy(u,v);d.rectangle((x-4,y-2,x+4,y+13),fill='#493824',outline='#302820');d.line((x-2,y,x-2,y+12),fill='#86603e')
        d.line((x-3,y+12,x+3,y+12),fill='#3e695d')
    rect(-32,-64,32,64,'#3f2d20')
    woods=['#b9874e','#a97543','#b38049','#c09259','#b58350','#ab7543']
    for v in range(-63,63,8):
        color=woods[rng.randrange(len(woods))]
        rect(-30,v,30,min(63,v+6),color)
        line(-29,v,29,v,'#d7a86a');line(-29,min(63,v+6),29,min(63,v+6),'#785035')
        # irregular grain, short cracks, hand-hewn wood
        for _ in range(5):
            u=rng.randint(-27,22);vv=min(62,v+rng.randint(1,5));le=rng.randint(2,7)
            line(u,vv,min(28,u+le),vv,rng.choice(['#94653d','#b17e48','#c99a60']))
        for u in (-26,26):
            x,y=xy(u,v+3);d.point((x,y),fill='#493930')
    for u in (-31,31):
        line(u,-63,u,63,'#66462c',2);line(u+(1 if u<0 else -1),-62,u+(1 if u<0 else -1),62,'#d4a66a')
    for u,v in posts:
        x,y=xy(u,v);d.rectangle((x-4,y-6,x+4,y+3),fill='#875c37',outline='#48311f')
        d.rectangle((x-3,y-6,x+3,y-3),fill='#c69761');d.line((x-2,y-2,x-2,y+2),fill='#a57348')
        d.line((x-4,y,x+4,y),fill='#534c42');d.line((x-4,y-1,x+4,y-1),fill='#a89a76')
    # two mooring cleats at outer end; no railing
    for u in [-23,23]:
        x,y=xy(u,52);d.rectangle((x-4,y-1,x+4,y+2),fill='#6b6555',outline='#47382a')
        d.line((x-3,y-1,x+3,y-1),fill='#b5aa88')
    return im
atlas=Image.new('RGBA',(CELL*4,CELL))
for i in range(4):atlas.alpha_composite(sprite(i),(i*CELL,0))
atlas.save(ROOT/'assets/harbor/pier_atlas.png')
