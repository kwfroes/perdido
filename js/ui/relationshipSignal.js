// Pequeno desenho em pixels, sem fonte emoji dependente da plataforma.
import {veteranRelation} from '../systems/veteranRelationship.js';
export const RELATION_FACES=Object.freeze({
 'desconfiança':{color:'#e7826b',eyes:['##..','..##'],mouth:['.####.','#....#']},
 reservado:{color:'#d6a172',eyes:['####','.##.'],mouth:['...###','###...']},
 neutro:{color:'#d2c4a1',eyes:['.##.','.##.'],mouth:['######']},
 cordial:{color:'#b7cf83',eyes:['.##.','.##.'],mouth:['#....#','.####.']},
 'confiança':{color:'#8bd599',eyes:['.##.','#..#'],mouth:['######','#....#','.####.']}
});
export const RELATION_SIGNAL_SECONDS=1.5;
export function makeRelationshipSignal(affinity){return {tier:veteranRelation(affinity),elapsed:0};}
export function stepRelationshipSignal(actor,dt){
 const s=actor._relationshipSignal;if(!s)return;
 s.elapsed+=dt;if(s.elapsed>=RELATION_SIGNAL_SECONDS)delete actor._relationshipSignal;
}
export function drawRelationshipSignal(ctx,s,x,y){
 const face=RELATION_FACES[s?.tier];if(!face||s.elapsed>=RELATION_SIGNAL_SECONDS)return;
 const t=s.elapsed/RELATION_SIGNAL_SECONDS;
 ctx.save();ctx.globalAlpha=Math.min(1,(1-t)*3);x=Math.round(x-8);y=Math.round(y-17-t*7);
 const widths=[0,8,12,14,14,16,16,16,16,16,16,14,14,12,8,0];
 ctx.fillStyle='#362d27';for(let i=0;i<16;i++)if(widths[i])ctx.fillRect(x+(16-widths[i])/2,y+i,widths[i],1);
 ctx.fillStyle=face.color;for(let i=2;i<14;i++)if(widths[i]>2)ctx.fillRect(x+(16-widths[i])/2+1,y+i,widths[i]-2,1);
 ctx.fillStyle='#fff1ca';ctx.fillRect(x+5,y+3,5,1);
 const plot=(rows,ox,oy,flip=false)=>{for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++)if(rows[j][i]==='#'){ctx.fillRect(x+ox+(flip?rows[j].length-1-i:i),y+oy+j,1,1);}};
 ctx.fillStyle='#362d27';plot(face.eyes,3,5);plot(face.eyes,9,5,true);plot(face.mouth,5,10);ctx.restore();
}
