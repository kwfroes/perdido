// Mundo e UI independentes, usando a janela de 1366×650 (automático 2x).
import assert from 'node:assert/strict';
process.env.W='1366'; process.env.H='650'; process.env.CODE='V2-G-TESTE-0001';
const { G, tap, step, pointer, shot } = await import('./harness.mjs');
const r=G.renderer;
G.terminal.run('manha'); G.terminal.run('clima aberto'); G.state.hintTime=0;
step(2);
assert.equal(r.scale,2); assert.equal(r.uiScale,2); assert.notEqual(r.ctx,r.uiCtx);
const uiSize=()=>[r.uiWidth,r.uiHeight,r.uiScale,r.uiCanvas.style.width,r.uiCanvas.style.height];
const ui0=uiSize();
const hp0={...G.hudHits.hp},clock0={...G.hudHits.clock},hand0={...G.hudHits.hand};
const inventoryBox=()=>{ G.inventory.open=true; G.render(); const b={...G.inventory.hits.box}; G.inventory.open=false; G.render(); return b; };
const inv0=inventoryBox();
G.overview.open=true;G.render(); const map0={...G.overview.layout};G.overview.open=false;
const widths=[];
for(const zoom of [1,2,3]) {
 const delta=zoom-r.scale; for(let n=0;n<Math.abs(delta);n++) tap(delta>0?'Equal':'Minus');
 step(1);
 assert.equal(r.scale,zoom); assert.deepEqual(uiSize(),ui0);
 assert.deepEqual(G.hudHits.hp,hp0);assert.deepEqual(G.hudHits.clock,clock0);assert.deepEqual(G.hudHits.hand,hand0);
 assert.deepEqual(inventoryBox(),inv0);
 G.overview.open=true;G.render();assert.deepEqual(G.overview.layout,map0);
 // Clique DOM no centro de um tile: conversão usa o plano UI em vez do mundo.
 const {x0,y0,s}=G.overview.layout;
 pointer('pointerdown',(x0+100.5*s)*r.uiScale,(y0+100.5*s)*r.uiScale);
 assert.deepEqual(G.gps.wp,{tx:100,ty:100});
 G.overview.open=false;G.clearWaypoint();G.gps.on=false;
 G.render(); pointer('pointerdown',(hand0.x+2)*r.uiScale,(hand0.y+2)*r.uiScale);
 assert.equal(G.menu.kind,'hand'); assert(G.menu.open);G.menu.close();
 widths.push(r.width);
 G.touchMode=true;G.render();
 const hp={...G.hudHits.hp}, clock={...G.hudHits.clock};
 for(const sym of ['hp','clock','weather','hp']) {
  const h=G.hudHits[sym], [x,y]=r.uiPoint((h.x+h.w/2)*r.uiScale,(h.y+h.h/2)*r.uiScale);
  assert(G.tapAt(x,y));
 }
 assert(G.secretAct()&&G.secretAct()&&G.secretAct()&&G.cmd.open);
 G.cmd.close();G.touchMode=false;G.render();
 assert(hp.h>hp0.h&&clock.w>0);
 if(zoom!==2) await shot('perdido_zoom_ui_'+zoom);
}
assert(widths[0]>widths[1]&&widths[1]>widths[2]);
assert.equal(r.canZoomIn(),false);
console.log('OK | 1x/2x/3x: mundo varia; HUD, mão, relógio, mochila e mapa preservam medidas; cliques e código de comandos funcionam.');
