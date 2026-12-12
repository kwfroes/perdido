import assert from 'node:assert/strict';
process.env.CODE='V5-E-1808-1997';process.env.W='800';process.env.H='480';
const {G}=await import('./harness.mjs');
const pixels=(a,x=0,y=0,w=a.width,h=a.height)=>{
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const ctx=c.getContext('2d');ctx.drawImage(a,x,y,w,h,0,0,w,h);
 return ctx.getImageData(0,0,w,h).data;
};
for(const [name,rows] of [['mangrove_ground',1],['cold_ground',4]]){
 const a=G.assets[name];assert.equal(a.width,96);assert.equal(a.height,32*rows);
 for(let row=0;row<rows;row++){
  const tiles=Array.from({length:3},(_,i)=>pixels(a,32*i,32*row,32,32));
  for(const t of tiles){
   for(let i=3;i<t.length;i+=4)assert.equal(t[i],255);
  }
  assert.notDeepEqual(tiles[0],tiles[1]);assert.notDeepEqual(tiles[1],tiles[2]);
  for(const t of tiles)for(let p=0;p<32;p++)for(let ch=0;ch<4;ch++){
   assert.equal(t[(p*32)*4+ch],tiles[0][(p*32+31)*4+ch]);
   assert.equal(t[(p*32+31)*4+ch],tiles[0][(p*32)*4+ch]);
   assert.equal(t[p*4+ch],tiles[0][(31*32+p)*4+ch]);
   assert.equal(t[(31*32+p)*4+ch],tiles[0][p*4+ch]);
  }
 }
}
const o=G.assets.animal_ostra;assert.equal(o.width,48);assert.equal(o.height,12);
const a=pixels(o,0,0,24,12),b=pixels(o,24,0,24,12);
assert.notDeepEqual(a,b);
for(const im of [a,b]){assert.ok(im.some((v,i)=>i%4===3&&v===255));assert.ok(im.some((v,i)=>i%4===3&&v===0));}
assert.ok(G.assets.grass_mangrove && G.assets.cold_blobs[2] && G.assets.cold_blobs[3]);
console.log('OK | 15 tiles opacos, variantes, bordas contínuas, transições e dois estados de ostras');
