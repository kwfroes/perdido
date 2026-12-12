"""Normaliza as duas folhas geradas em 5×5; a melânica é uma troca de paleta."""
import argparse
from pathlib import Path
import numpy as np
from PIL import Image
def normalize(src,out,cols=5,scale=.23):
    # Remove pixels de alpha residual e pequenas ilhas isoladas de fundo.
    im=Image.open(src).convert('RGBA')
    a=np.array(im); a[a[:,:,3]<128]=0
    # As células são regulares; recorta cada uma na sua própria caixa,
    # evitando que ruídos soltos nas margens sejam tratados como sprites.
    dst=Image.new('RGBA',(72*cols,280))
    for row in range(5):
        for col in range(cols):
            cell=Image.fromarray(a[round(row*im.height/5):round((row+1)*im.height/5),round(col*im.width/cols):round((col+1)*im.width/cols)])
            mask=np.array(cell)[:,:,3]>0
            # Maior componente conexo.
            from collections import deque
            seen=np.zeros(mask.shape,bool); best=[]
            for y,x in zip(*np.nonzero(mask)):
                if seen[y,x]:continue
                seen[y,x]=True; q=deque([(y,x)]); comp=[]
                while q:
                    yy,xx=q.popleft();comp.append((yy,xx))
                    for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
                        ny,nx=yy+dy,xx+dx
                        if 0<=ny<mask.shape[0] and 0<=nx<mask.shape[1] and mask[ny,nx] and not seen[ny,nx]:
                            seen[ny,nx]=True;q.append((ny,nx))
                if len(comp)>len(best):best=comp
            assert len(best)>1000
            yy,xx=zip(*best); pixels=np.array(cell); keep=np.zeros(mask.shape,bool);keep[yy,xx]=True;pixels[~keep]=0
            cell=Image.fromarray(pixels).crop((min(xx),min(yy),max(xx)+1,max(yy)+1))
            # 240px source side = 56px in world.
            w,h=round(cell.width*scale),round(cell.height*scale)
            assert w<=66 and h<=48
            res=np.array(cell.resize((w,h),Image.Resampling.BOX));solid=res[:,:,3]>=128
            res[~solid]=0;res[solid,3]=255
            # Reduz tons sem borrar os contornos.
            rgb=Image.fromarray(res[:,:,:3]).quantize(colors=36).convert('RGB')
            res[solid,:3]=np.array(rgb)[solid]
            dst.paste(Image.fromarray(res),(col*72+36-w//2,row*56+50+(2 if row in (1,3) else 0)-h))
    dst.save(out,optimize=True)
    return dst
def melanistic(im,out):
    a=np.array(im); rgb=a[:,:,:3].astype(float); lum=rgb[:,:,0]*.30+rgb[:,:,1]*.59+rgb[:,:,2]*.11
    solid=a[:,:,3]>0
    # Black-brown coat and charcoal rosettes; retain highlights, not pure black.
    value=13+lum*.32
    for i,offset in enumerate((5,2,0)):a[:,:,i]=np.where(solid,np.clip(value+offset,0,255),0).astype('uint8')
    Image.fromarray(a).save(out,optimize=True)
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('jaguar');p.add_argument('puma');p.add_argument('--poses',nargs=2);args=p.parse_args()
    out=Path('assets/animals/directional')
    jag=normalize(args.jaguar,out/'onca_walk.png')
    melanistic(jag,out/'onca_preta_walk.png')
    normalize(args.puma,out/'sucuarana_walk.png')
    if args.poses:
        jag=normalize(args.poses[0],out/'onca_poses.png',3,.18)
        melanistic(jag,out/'onca_preta_poses.png')
        normalize(args.poses[1],out/'sucuarana_poses.png',3,.18)
