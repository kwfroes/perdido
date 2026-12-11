import assert from 'node:assert/strict';
process.env.CODE='V3-E-1808-1997';process.env.W='800';process.env.H='480';
const {G,step}=await import('./harness.mjs');
const {WaterAnimator}=await import('../../js/world/waterAnim.js');
const {drawMarineTint,createMarineProfile,marineAt,NO_SEA}=await import('../../js/world/marine.js');
const {TERRAIN,WATER_KIND:WK}=await import('../../js/world/constants.js');
const {worldFingerprint}=await import('../../js/save/worldState.js');
const {Session}=await import('../../js/game/session.js');
const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const pixels=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data;
assert.ok(G.marine);assert.equal(G.ground.marine,G.marine);assert.equal(G.water.marine,G.marine);
const save=G.serialize();assert.equal(save.fingerprint,worldFingerprint(G.world));
const w={W:12,H:8,terrain:new Uint8Array(96).fill(TERRAIN.WATER),waterKind:new Uint8Array(96).fill(WK.SEA),flow:new Uint8Array(96)};
const profile={W:12,H:8,types:new Uint8Array(96),depth:new Uint8Array(96).fill(36),tints:new Uint8Array(96),ox:0,oy:0};
for(let i=0;i<96;i++){profile.types[i]=Math.floor((i%12)/3);profile.tints[i]=[3,6,9,12][profile.types[i]];}
const a=new WaterAnimator(w,G.assets,{reuseLayers:false});a.setMarine(profile);
for(let n=0;n<4;n++)assert.equal(a.styleOf(n*3),'S'+n);
const canvas=make(384,256),ctx=canvas.getContext('2d');
function frame(t,enabled=true){
 ctx.clearRect(0,0,384,256);ctx.fillStyle='#2c9eae';ctx.fillRect(0,0,384,256);
 drawMarineTint(ctx,profile,0,0,12,8);a.setEnabled(enabled);a.draw(ctx,0,0,384,256,t);return Uint8Array.from(pixels(canvas));
}
const static0=frame(0,false),static1=frame(2,false);assert.deepEqual(static0,static1);
let last=Infinity;for(let k=0;k<4;k++){const i=(32*384+k*96+32)*4,v=static0[i]+static0[i+1]+static0[i+2];assert.ok(v<last);last=v;}
const anim0=frame(0),anim1=frame(2);assert.notDeepEqual(anim0,anim1);
const changed=[0,0,0,0];for(let p=0;p<static0.length;p+=4){if(anim0[p]!==static0[p]||anim0[p+1]!==static0[p+1]||anim0[p+2]!==static0[p+2])changed[Math.floor((p/4%384)/96)]++;}
assert.ok(changed.every(n=>n>0));assert.ok(changed[3]>changed[1],changed.join(','));
// Fallback / rios / lagos: sem aplicar mar a outras águas.
w.waterKind[0]=WK.LAKE;w.waterKind[1]=WK.RIVER;w.flow[1]=3;w.waterKind[2]=WK.FORD;w.flow[2]=1;
assert.equal(a.styleOf(0),'L');assert.equal(a.styleOf(1),'R3');assert.equal(a.styleOf(2),'F1');
const again=new Session({world:G.world,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save,deferBindings:true});
assert.deepEqual(again.marine.types,G.marine.types);assert.deepEqual(again.marine.depth,G.marine.depth);again.terminal.dispose();again.cmd.dispose();
if(G.floodReady()){G.ensureFloodView();assert.equal(G.floodGround.marine,G.marine);assert.equal(G.waterF.marine,G.marine);assert.equal(G.waterF.tex.marine,G.water.tex.marine);}
G.setWater(false);assert.equal(G.water.enabled,false);assert.ok(G.ground.marine);
G.setWater(true);step(2);
console.log('OK | quatro águas renderizadas, tonalidades progressivas, espuma, ondas animadas, animação desligada, rios e recarga');
