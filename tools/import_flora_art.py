"""Importa arte revisada para os sprites de flora existentes.
Uso: python tools/import_flora_art.py mangues.png araucarias.png rasteiras.png
Folhas: 3x1, 3x1, 3x3 (última célula vazia); fundo transparente.
Dimensões e ponto de contato preservados.
"""
from pathlib import Path
from PIL import Image
import sys

ROOT=Path(__file__).resolve().parents[1]/'assets'
MANGUE=[
 ('mangrove/tree_mangue_vermelho',(84,88)),
 ('mangrove/tree_mangue_preto',(72,79)),
 ('mangrove/tree_mangue_branco',(66,73))]
ARAUC=[
 ('cold/tree_araucaria',(96,144)),
 ('cold/tree_araucaria_snow',(96,144)),
 ('cold/tree_araucaria_young',(52,82))]
LOW=[
 ('cold/bush_frio',(42,32)),('cold/bush_frio_snow',(42,32)),('cold/plant_campo_frio',(32,26)),
 ('cold/plant_geada',(32,26)),('cold/plant_frio_fern',(34,21)),('mangrove/mangue_raizes',(34,15)),
 ('mangrove/mangue_folhas',(24,14)),('cold/pinhao_ground',(17,8))]

def frames(path, specs, cols, rows):
    sheet=Image.open(path).convert('RGBA')
    xedges=[i*sheet.width//cols for i in range(cols+1)]
    if rows==1:
        alpha=sheet.getchannel('A').point(lambda a:255 if a>=128 else 0)
        spans=[];start=None
        for x in range(sheet.width+1):
            active=x<sheet.width and alpha.crop((x,0,x+1,sheet.height)).histogram()[255]>2
            if active and start is None:start=x
            if not active and start is not None:
                if x-start>sheet.width//20:spans.append((start,x))
                start=None
        if len(spans)!=cols:raise ValueError('Não foi possível separar as árvores sem cortar os sprites')
        xedges=[0]+[(spans[i][1]+spans[i+1][0])//2 for i in range(cols-1)]+[sheet.width]
    for i,(name,(w,h)) in enumerate(specs):
        col,row=i%cols,i//cols
        cell=sheet.crop((xedges[col],row*sheet.height//rows,xedges[col+1],(row+1)*sheet.height//rows))
        cell.putalpha(cell.getchannel('A').point(lambda a:255 if a>=128 else 0))
        box=cell.getbbox()
        if box is None:
            raise ValueError('Célula vazia: '+name)
        cell=cell.crop(box)
        # Aumenta a arte somente nos limites da célula; não deforma a silhueta.
        scale=min((w-1)/cell.width,h/cell.height)
        cell=cell.resize((max(1,round(cell.width*scale)),max(1,round(cell.height*scale))),Image.Resampling.LANCZOS)
        cell.putalpha(cell.getchannel('A').point(lambda a:255 if a>=128 else 0))
        cell=cell.crop(cell.getbbox())
        sprite=Image.new('RGBA',(w,h))
        sprite.alpha_composite(cell,((w-cell.width)//2,h-cell.height))
        sprite.save(ROOT/(name+'.png'),optimize=True)

if __name__=='__main__':
    frames(sys.argv[1],MANGUE,3,1)
    frames(sys.argv[2],ARAUC,3,1)
    frames(sys.argv[3],LOW,3,3)
