import assert from 'node:assert/strict';
import {wetTile,brackishCorners,shadeAt} from '../js/world/shoreVisual.js';
import {TERRAIN as TR} from '../js/world/constants.js';
const w={W:3,H:3,terrain:Uint8Array.from([TR.WATER,TR.WATER,TR.WATER,TR.WATER,TR.SAND,TR.WATER,TR.WATER,TR.WATER,TR.WATER]),brackishShade:Uint8Array.from([4,2,0,4,0,0,4,2,0])};
const tide={active:true,flooded:i=>i===4};
assert(!wetTile(w,null,4));assert(wetTile(w,tide,4));assert(!wetTile(w,{...tide,active:false},4));
assert.deepEqual(brackishCorners(w,null,0,0),[16,12,16,13]);
assert.deepEqual(brackishCorners(w,tide,0,0),[16,12,16,14]);
for(const f of [null,tide])for(let y=0;y<3;y++)for(let x=0;x<3;x++){
 const a=brackishCorners(w,f,x,y);
 if(x<2){const b=brackishCorners(w,f,x+1,y);for(const v of [0,.25,.5,.75,1])assert.equal(shadeAt(a,1,v),shadeAt(b,0,v));}
 if(y<2){const b=brackishCorners(w,f,x,y+1);for(const u of [0,.25,.5,.75,1])assert.equal(shadeAt(a,u,1),shadeAt(b,u,0));}
}
assert.equal(w.terrain[4],TR.SAND);
console.log('OK: máscara visual de maré; interpolação contínua nas bordas e terreno preservado.');
