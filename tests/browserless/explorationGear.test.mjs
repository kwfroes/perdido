import assert from 'node:assert/strict';
import {ITEMS,RECIPES} from '../../js/data/items.js';
import {Session} from '../../js/game/session.js';
import {makePortableExport,parsePortableImport} from '../../js/save/portableSave.js';
import {validateSave} from '../../js/save/saveData.js';
process.env.CODE='V5-E-1808-1997';process.env.W='800';process.env.H='480';
const {G,step}=await import('./harness.mjs');
for(const k of ['chapeu_palha','manto_fibra','couro_curtido','casaco_couro','gorro_couro','botas_couro','sandalias_trancadas','bussola','luneta']){
 const im=G.assets.itemIcons[k];assert.ok(ITEMS[k]&&im?.width===32&&im.height===32);
 const r=RECIPES.find(r=>r.item===k);Object.assign(G.items,r.needs);
 G.inventory.tab='craft';G.inventory.nearBench=true;G.inventory.sel=RECIPES.indexOf(r);
 assert.equal(G.inventory.craft(G.items),k);
}
assert.ok(G.useWearItem('gorro_couro'));assert.ok(G.useWearItem('casaco_couro'));assert.ok(G.useWearItem('botas_couro'));
assert.ok(G.vitals.gear.insulation>.8);
G.clock.setMinutes(Math.floor(G.clock.minutes/1440)*1440+12*60);G.weather.update(G.clock.minutes,0);
const a=G.regionAtlas,n=a.counts.C;assert.equal(G.surveyRadius(),5);
G.exploreStep();assert.ok(a.counts.C>n);assert.equal(Object.keys(a.charts).length,1);
G.player.facing='upRight';G.gps.on=false;assert.equal(G.compassHeading(),'NE');
G.render();G.gps.on=true;G.render();
G.inventory.open=true;G.inventory.tab='items';G.render();G.inventory.open=false;
const saved=JSON.parse(JSON.stringify(G.serialize()));assert.ok(validateSave(saved).ok,validateSave(saved).error);
const portable=await makePortableExport(saved);const parsed=await parsePortableImport(portable.bytes);assert.ok(parsed.ok,parsed.error);
const loaded=new Session({world:G.world,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save:parsed.data,deferBindings:true});
assert.deepEqual(loaded.equip,G.equip);assert.equal(loaded.vitals.gear.insulation,G.vitals.gear.insulation);
assert.equal(loaded.regionAtlas.counts.C,a.counts.C);
loaded.inventory.openChest({items:{},dur:{}});loaded.inventory.tab='items';
loaded.inventory.sel=loaded.inventory.listFor(loaded.items).findIndex(([k])=>k==='botas_couro');
assert.ok(loaded.chestMove(true));assert.equal(loaded.inventory.chest.items.botas_couro,1);assert.equal(loaded.equip.feet,null);
for(const game of [G,loaded]){game.terminal.dispose();game.cmd.dispose();}
console.log('OK | Canvas real: nove ícones, fabricação, vestir, atlas, HUD, inventário, save portátil e reload');
