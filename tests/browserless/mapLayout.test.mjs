import assert from 'node:assert/strict';
process.env.W='1380';process.env.H='1030';process.env.CODE='V5-E-1808-1997'; 
const {G,shot}=await import('./harness.mjs');
const ov=G.overview,ctx=G.renderer.uiCtx;
ov.open=true;
ov.bundles=[{x:32,y:32}]; // força legenda mais longa
for(const [w,h,touch] of [[460,344,false],[683,325,false],[400,240,true],[320,180,true],[240,360,true],[640,480,false]]){
 ov.touch=touch;ov.gpsOn=false;ov.draw(ctx,w,h,G.player,G.camera);
 const L=ov.layout;assert.ok(L.x0>=0&&L.y0>=0&&L.x0+L.w<=w&&L.y0+L.h<=h);
 assert.ok(Math.abs(L.x0+L.w/2-w/2)<=1,'mapa no centro');
 assert.equal(L.w,L.h);
 const r=ov.hits.world;assert.ok(r&&r.x+r.w<=L.panelX+L.panelW&&r.y+r.h<L.y0);
 for(const name of ['gps','clear','close']){
  const b=ov.hits[name];assert.ok(b.x>=0&&b.x+b.w<=w&&b.y>L.y0+L.h&&b.y+b.h<h);
 }
 assert.ok(ov.hits.gps.x+ov.hits.gps.w<ov.hits.clear.x&&ov.hits.clear.x+ov.hits.clear.w<ov.hits.close.x);
 assert.ok(ov.footerLines.length>=2&&ov.footerLines.at(-1).y<h);
 assert.ok(ov.footerLines.every(line=>line.width<=L.panelW));
 for(const [tx,ty] of [[0,0],[199,200],[399,399]])assert.deepEqual(ov.tileAt(L.x0+(tx+.5)*L.sx,L.y0+(ty+.5)*L.sy),{tx,ty});
 assert.equal(ov.tileAt(L.x0+L.w,L.y0+L.h),null);
 const {x,y,w:bw,h:bh}=r;G.mapTap(x+bw/2,y+bh/2);assert.equal(ov.mode,'world');
 ov.draw(ctx,w,h,G.player,G.camera);const back=ov.hits.local;G.mapTap(back.x+back.w/2,back.y+back.h/2);assert.equal(ov.mode,'local');
}
ov.touch=false;G.render();await shot('perdido-mapa-alinhado');
console.log('OK | mapa local centralizado, rodapé completo, botões, bordas, coordenadas e alternância local/mundo em seis resoluções');
