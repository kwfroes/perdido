import assert from 'node:assert/strict';
process.env.CODE ||= 'V5-E-QKTB-3QQP';
const {G:s,shot}=await import('./harness.mjs');
import {tideAt} from '../../js/world/tides.js';
import {worldFingerprint} from '../../js/save/worldState.js';
import {wetTile,brackishCorners} from '../../js/world/shoreVisual.js';
import {blobIndex} from '../../js/engine/autotile.js';
import {validateSave} from '../../js/save/saveData.js';
const w=s.world,f=s.tide;assert(f.active);
const original=Object.fromEntries(['terrain','zone','brackish','brackishShade','elev'].map(k=>[k,w[k].slice()]));
const save=JSON.parse(JSON.stringify(s.serialize()));assert(validateSave(save).ok);
let t=0;while(tideAt(t,f.root).stage!==2)t+=5;
s.clock.setMinutes(t);s.tideStep();
const candidates=[];for(let i=0;i<w.terrain.length;i++){if(!f.flooded(i))continue;const x=i%w.W,y=Math.floor(i/w.W);if(x<8||y<8||x>w.W-9||y>w.H-9)continue;
 let wet=0,br=0,sea=0,land=0;for(let dy=-5;dy<=5;dy++)for(let dx=-6;dx<=6;dx++){const j=(y+dy)*w.W+x+dx;wet+=f.flooded(j);br+=!!w.brackish[j];sea+=w.terrain[j]===3&&!w.brackish[j];land+=w.terrain[j]!==3&&!f.flooded(j);}
 if(wet>=2&&br>=5&&sea>=5&&land>=10)candidates.push({x,y,n:Math.min(wet,10)*3+Math.min(br,sea,30)+Math.min(land,20)});
}
candidates.sort((a,b)=>b.n-a.n||a.y-b.y||a.x-b.x);assert(candidates.length);const q=candidates[0];
const fp=worldFingerprint(w);console.log('SEED',w.code,'candidate',q,'fingerprint',fp,'stage',f.info.stage);
s.player.x=q.x*32+16;s.player.y=q.y*32+16;s.camera.snapTo(...s.camTarget(),s.renderer.width,s.renderer.height);s.state.toast=null;
for(const stage of [2,0,1,2]){
 let m=t;while(tideAt(m,f.root).stage!==stage)m+=5;
 s.clock.setMinutes(m);s.tideStep();s.render();
 assert.equal(s.ground.tideStage,stage);assert.equal(s.water.tideStage,stage);
 const wet=(x,y)=>wetTile(w,f,Math.min(w.H-1,Math.max(0,y))*w.W+Math.min(w.W-1,Math.max(0,x)));
 let flooded=0,full=0;
 for(let y=q.y-6;y<=q.y+6;y++)for(let x=q.x-6;x<=q.x+6;x++){
  if(!wet(x,y))continue;
  const i=y*w.W+x,idx=blobIndex(wet,x,y);
  assert.equal(s.water.tileIndex(x,y),idx);
  if(f.flooded(i)){flooded++;assert.equal(s.water.styleOf(i),'L');}
  if(idx===46)full++;
  const c=brackishCorners(w,f,x,y);
  if(wet(x+1,y)){const r=brackishCorners(w,f,x+1,y);assert.equal(c[1],r[0]);assert.equal(c[3],r[2]);}
  if(wet(x,y+1)){const b=brackishCorners(w,f,x,y+1);assert.equal(c[2],b[0]);assert.equal(c[3],b[1]);}
 }
 assert(full>0);if(stage===2)assert(flooded>0);if(!stage)assert.equal(flooded,0);
 if(process.env.SHOTS)await shot((process.env.TAG||'shore')+'-stage'+stage);
 assert.equal(worldFingerprint(w),fp);
 console.log('stage',stage,'flooded',flooded,'full water',full,'shared corners OK');
}
s.water.setEnabled(false);s.render();assert.equal(s.ground.tideStage,2);s.water.setEnabled(true);
if(s.floodReady()){s.ensureFloodView();assert.equal(s.floodGround.tideStage,2);assert.equal(s.waterF.tideStage,2);s._fa=1;s.render();s._fa=0;}
for(const [k,v] of Object.entries(original))assert.deepEqual(w[k],v,k);
assert.equal(save.fingerprint,fp);
console.log('OK: maré, contornos, animação desligada, cheia quando disponível, terreno e save intactos.');
