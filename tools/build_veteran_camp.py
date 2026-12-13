"""Convert the approved open and zipped sprites into identical game anchors.
Usage: python tools/build_veteran_camp.py open.webp closed.png
"""
import sys
from PIL import Image
from pathlib import Path
root=Path(__file__).resolve().parents[1]/'assets/npcs'
def sprite(path):
 im=Image.open(path).convert('RGBA')
 # suppress faint transparent edge noise; both art files share framing
 im.putalpha(im.getchannel('A').point(lambda a: 0 if a<32 else a))
 im=im.crop((126,106,1146,1118)).resize((96,95),Image.Resampling.NEAREST)
 out=Image.new('RGBA',(96,104));out.paste(im,(0,5));return out
open_,closed=map(sprite,sys.argv[1:3])
# Same physical shell/front supports in both versions. Only the door region changes.
# The generated variant has nearly identical framing; clip to the entrance.
door=closed.crop((20,40,76,76))
closed_=open_.copy();closed_.paste(door,(20,40))
# Split at the platform, retaining front legs and supports in the lower layer.
for name,im in [('open',open_),('closed',closed_)]:
 base=Image.new('RGBA',im.size);base.paste(im.crop((0,76,96,104)),(0,76))
 roof=Image.new('RGBA',im.size);roof.paste(im.crop((0,0,96,76)),(0,0))
 base.save(root/f'veteran_camp_{name}_base.png')
 roof.save(root/f'veteran_camp_{name}_roof.png')
