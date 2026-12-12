import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
process.env.CODE='V3-E-1808-1997';process.env.W='800';process.env.H='480';
const {G}=await import('./harness.mjs');
const specs=[
 ['reinforcedHull',448,800,'149e39715fc1f3d61ec5b71314d70578a28c2b68362b71ce25e1495b4037efbe'],
 ['sailHull',768,1536,'3d856af4de4887d42339147633a5f34a60764b86cf06999606c35562019d8c12'],
 ['sailTop',768,1536,'94078497cc0f9c70da142c371ff4f456c8f432dc0742896f83e914f54cb01235'],
 ['pierAtlas',640,160,'74990fc0e81ba7a9b0888643768f67a2a1f89a58d3a9335d409f5c1ac68c80b0'],
 ['canoe_reinforced',102,40,'ce7b7fd70c2bf65cbffd138d06893cca7968a8caa9a4afeae1d5884e67cd1ae8'],
 ['yardMarker',40,40],['walkwayAtlas',64,32]];
for(const [key,w,h,baseline] of specs){
 const a=G.assets[key];assert.ok(a,key);assert.equal(a.width,w);assert.equal(a.height,h);
 if(baseline){
  const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');ctx.drawImage(a,0,0);
  const rgba=ctx.getImageData(0,0,w,h).data,alpha=Buffer.alloc(w*h);
  for(let i=0;i<alpha.length;i++)alpha[i]=rgba[4*i+3];
  assert.equal(createHash('sha256').update(alpha).digest('hex'),baseline,key+' máscara original');
 }
}
for(let dir=0;dir<4;dir++){
 let args;
 G.drawWalkway({drawImage(...a){args=a;}},{kind:'walkway',dir,x:96,y:128});
 assert.equal(args[0],G.assets.walkwayAtlas);assert.deepEqual(args.slice(1),[(dir%2)*32,0,32,32,80,112,32,32]);
}
console.log('OK | atlas náuticos: dimensões, máscaras originais, passarela nas quatro direções e estaleiro');
