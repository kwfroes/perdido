import fs from 'node:fs';
import assert from 'node:assert/strict';
import {generateWorld} from '../js/world/index.js';
import {parseCode} from '../js/world/seed.js';
import {regionCode} from '../js/world/regions.js';
import {OBJECT_DEFS} from '../js/data/objects.js';
import {PINHAO_TREES} from '../js/data/coldObjects.js';
import {pinhaoStateOn,pinhaoWindow,clockInfo} from '../js/data/calendar.js';
import {objectId,WorldDelta,worldFingerprint} from '../js/save/worldState.js';
import {Seasons} from '../js/systems/seasons.js';
import {ITEMS,ROAST,TREES} from '../js/data/items.js';
const code=regionCode('V5-E-1808-1997','O'),gen=c=>generateWorld(parseCode(c).code);
const a=await gen(code),b=await gen(code);assert.deepEqual(a.coldFlora,b.coldFlora);
assert.equal(worldFingerprint(a),worldFingerprint(b));assert.ok(a.coldFloraInfo.tree_araucaria>100);assert.ok(a.coldFloraInfo.tree_araucaria_snow>0);
for(const o of a.objects){
 const t=a.coldFlora[objectId(o)];if(!t)continue;const base=OBJECT_DEFS[o.type],next=OBJECT_DEFS[t];
 assert.ok(a.cold[Math.floor((o.y-1)/32)*a.W+Math.floor(o.x/32)]);
 for(const k of ['collider','hit'])if(next[k]){assert.ok(base[k]);assert.ok(next[k].w<=base[k].w&&next[k].h<=base[k].h);}
}
assert.equal((await gen('V5-E-1808-1997')).coldFlora,undefined);
assert.equal((await gen(code.replace('V5-','V4-'))).coldFlora,undefined);
for(let h=0;h<9;h++){assert.ok(pinhaoStateOn(42,h));assert.ok(!pinhaoStateOn(1,h));assert.ok(!pinhaoStateOn(70,h));assert.ok(pinhaoStateOn(154,h));}
assert.notEqual(pinhaoWindow(42),pinhaoWindow(154));
const tree={type:'tree_araucaria',id:'x',x:32,y:32},delta=new WorldDelta(),s=new Seasons([tree],{},delta);
const apply=day=>s.apply(clockInfo((day-1)*1440));apply(42);assert.ok(tree.pinhaoN>=2&&tree.pinhaoN<=5);
delta.markHarvest(tree.id,pinhaoWindow(42));apply(42);assert.equal(tree.pinhaoN,0);apply(154);assert.ok(tree.pinhaoN>=2);
s.remove(tree);assert.equal(s.pinhaos.length,0);assert.ok([...PINHAO_TREES].every(t=>TREES[t]==='log_l'));
assert.equal(ROAST.pinhao,'pinhao_assado');assert.ok(ITEMS.pinhao_assado.food.hunger>ITEMS.pinhao.food.hunger);
const spriteSpecs=Object.entries(OBJECT_DEFS).filter(([k,v])=>v.dir==='cold').map(([k,v])=>[v.img,v.sprite]);spriteSpecs.push(['pinhao_ground',[17,8]]);
for(const [name,[w,h]] of spriteSpecs){const png=fs.readFileSync(new URL('../assets/cold/'+name+'.png',import.meta.url));assert.equal(png.readUInt32BE(16),w,name);assert.equal(png.readUInt32BE(20),h,name);assert.equal(png[25],6,'PNG RGBA '+name);}
console.log('OK | flora determinística, colisão não ampliada, V4 intacto, safra anual e delta',a.coldFloraInfo);
