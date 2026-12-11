import assert from 'node:assert/strict';
import { cloudTexture, cloudPixel } from '../js/ui/atlasClouds.js';
import { REGIONS } from '../js/world/regions.js';
import { CHART_SIZE } from '../js/save/regionState.js';
const n=CHART_SIZE, central=cloudTexture('C');
assert.equal(central.length,n*n*3);
assert.equal(cloudTexture('C'),central,'texture cached');
const colors=new Set();
for(let i=0;i<n*n;i++)colors.add(central.slice(i*3,i*3+3).join(','));
assert.ok(colors.size>=9&&colors.size<=13,'discrete pixel art volume palette');
assert.ok([...colors].some(s=>Number(s.split(',')[0])>225),'illuminated tops');
assert.ok([...colors].some(s=>Number(s.split(',')[0])<120),'cloud shadow');
for(const r of REGIONS){
 const m=cloudTexture(r.id);assert.equal(m.length,central.length);
 assert.deepEqual(cloudPixel(5,10,r.id),Array.from(m.slice((10*n+5)*3,(10*n+5)*3+3)));
 if(r.id!=='C')assert.notDeepEqual(m,central,'distinct regional clouds');
}
console.log('OK | nuvens pixel art em camadas, paleta discreta, textura estável e cache de nove regiões');
