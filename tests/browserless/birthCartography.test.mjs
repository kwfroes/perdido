import assert from 'node:assert/strict';
import {Session} from '../../js/game/session.js';
import {validateSave} from '../../js/save/saveData.js';
import {makePortableExport,parsePortableImport} from '../../js/save/portableSave.js';
import {cloudPixel} from '../../js/ui/worldAtlas.js';
import {stageRegionSave} from '../../js/save/regionState.js';
import {TERRAIN as TR} from '../../js/world/constants.js';
process.env.CODE='V9-E-1808-1997';process.env.W ||= '1000';process.env.H ||= '650';
const {G,tap,step,shot}=await import('./harness.mjs');
const a=G.regionAtlas,w=G.world,ov=G.overview,mask=a.birthMask;
assert(mask&&a.birthChart&&a.counts.C<120);
const color=(c,x,y)=>[...c.getContext('2d').getImageData(x,y,1,1).data];
const coord=i=>[i%w.W,Math.floor(i/w.W)];
let unknown=-1,other=-1,sea=-1,poi=null;
for(let i=0;i<mask.length;i++){
 const [x,y]=coord(i);if(a.discovered(x,y))continue;
 if(mask[i]===1&&w.terrain[i]!==TR.WATER)unknown=i;
 if(!mask[i]&&w.terrain[i]!==TR.WATER&&w.islet[i]!==0)other=i;
 if(mask[i]===2)sea=i;
}
for(const p of w.pois)if(mask[p.ty*w.W+p.tx]&&!a.discovered(p.tx,p.ty)){poi=p;break;}
assert(unknown>=0&&other>=0&&sea>=0&&poi);
ov.refreshChart();
const terrainAt=i=>[...ov.birthTerrain.data.slice(i*4,i*4+4)];
for(const i of [unknown,sea]){const [x,y]=coord(i);assert.deepEqual(color(ov.canvas,x,y),terrainAt(i));assert(!ov.known(x,y));}
const [ox,oy]=coord(other);assert.deepEqual(color(ov.canvas,ox,oy),[...cloudPixel(Math.floor(ox/4),Math.floor(oy/4)),255]);
const {tx,ty}=poi;assert.deepEqual(color(ov.canvas,tx,ty),terrainAt(ty*w.W+tx));assert.notDeepEqual(color(ov.canvas,tx,ty),color(ov.baseCanvas,tx,ty));assert(!ov.known(tx,ty));
const count=a.counts.C,skills=JSON.stringify(G.skills.toJSON());
tap('KeyM');step(2);assert(ov.open);assert.equal(a.counts.C,count);assert.equal(JSON.stringify(G.skills.toJSON()),skills);
assert(ov.layout.y0>=0&&ov.layout.y0+ov.layout.h<=G.renderer.uiHeight);
for(const line of ov.footerLines)assert(line.y<=G.renderer.uiHeight);
if(process.env.BIRTH_SHOT)await shot('V9-Carta-Ilha-Natal',process.env.BIRTH_SHOT);
tap('Tab');step(2);assert.equal(ov.mode,'world');
for(const id of ['NO','N','NE','O','L','SO','S','SE']){assert(!a.charts[id]);assert.deepEqual(color(ov.worldView.image(id),50,50),[...cloudPixel(50,50,id),255]);}
const cell=a.birthChart.findIndex((c,i)=>c&&!a.charts.C[i]);assert(cell>=0);assert.notDeepEqual(color(ov.worldView.image('C'),cell%100,Math.floor(cell/100)),[...cloudPixel(cell%100,Math.floor(cell/100),'C'),255]);
if(process.env.BIRTH_SHOT)await shot('V9-Carta-Mundial',process.env.BIRTH_SHOT);
tap('KeyM');step(1);
const save=JSON.parse(JSON.stringify(G.serialize()));assert(validateSave(save).ok);assert.equal(save.atlas.birthChart.length,10000);
const packed=await makePortableExport(save);assert.deepEqual((await parsePortableImport(packed.bytes)).data,save);
const old=structuredClone(save);delete old.atlas.birthChart;
const R=new Session({world:w,assets:G.assets,renderer:G.renderer,input:G.input,save:old,deferBindings:true});assert.equal(R.regionAtlas.toJSON(R.clock.minutes).birthChart,save.atlas.birthChart);assert.deepEqual(R.regionAtlas.charts.C,a.charts.C);
R.terminal.dispose();R.cmd.dispose();
console.log('OK | sessão V9: ilha/água visíveis, outras ilhas/8 regiões ocultas, POIs ocultos, XP intacto, mapa portátil e recarga anterior.');
