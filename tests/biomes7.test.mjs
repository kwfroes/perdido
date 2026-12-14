import assert from 'node:assert/strict';
import {generateWorld} from '../js/world/index.js';
import {parseCode} from '../js/world/seed.js';
import {regionCode,REGIONS,adjacentRegion} from '../js/world/regions.js';
import {regionProfile} from '../js/world/regionProfiles.js';
import {geographyPlan,geographyToken} from '../js/world/geography6.js';
import {biomePlan7} from '../js/world/biomes7.js';
import {worldFingerprint} from '../js/save/worldState.js';
import {TERRAIN as TR,WATER_KIND as WK,ZONE} from '../js/world/constants.js';
const gen=c=>generateWorld(parseCode(c).code);
for(const root of (process.env.BIOME_ROOTS||'V7-E-1808-1997,V7-E-QKTB-3QQP,V7-E-CONTINENTE-03').split(',')){
 const token=geographyToken(root),plan=biomePlan7(token),worlds=new Map();let fullM=0,fullD=0;
 for(const r of REGIONS){
  const c=regionCode(root,r.id),w=await gen(c),info=w.biomePlan;worlds.set(r.id,w);
  assert.equal(w.code,c);assert.equal(info.dominant,plan[r.id]);assert.equal(info.dominant,regionProfile(root,r.id).dominant);assert.equal(w.geography.id,r.id);
  const totals=info.islands.reduce((a,i)=>({land:a.land+i.land,kind:a.kind+i[info.dominant]}),{land:0,kind:0});
  assert(totals.kind/totals.land>.50,c+' predominância '+totals.kind/totals.land);
  const main=info.islands.find(i=>i.id===0);assert(main[info.dominant]/main.land>.60);
  fullM+=info.islands.filter(i=>i.manguezal/i.land>.85).length;fullD+=info.islands.filter(i=>i.caatinga/i.land>.70).length;
  assert(w.terrain[w.start.ty*w.W+w.start.tx]!==TR.WATER);
  for(const v of w.vilaIsles){assert(w.terrain[v.site.ty*w.W+v.site.tx]!==TR.WATER);if(v.pond)assert.equal(w.waterKind[v.pond.ty*w.W+v.pond.tx],WK.LAKE);}
  for(let i=0;i<w.terrain.length;i++){
   if(w.brackish[i])assert([WK.SEA,WK.RIVER].includes(w.waterKind[i]));
   if(w.zone[i]===ZONE.MANGUE){assert(w.elev[i]<.60);assert(w.terrain[i]!==TR.WATER);}
   if(w.zone[i]===ZONE.CAATINGA)assert(w.terrain[i]!==TR.WATER);
  }
  if(info.dominant==='manguezal'){assert(w.mangroveInfo.trees>100);assert(w.mangroveInfo.water>100);}
  if(info.dominant==='caatinga')assert(w.zoneInfo.objects>100);
  if(info.dominant==='gelo')assert(w.coldInfo.snow>100);
  console.log(c,info.dominant,Math.round(totals.kind/totals.land*100)+'%',info.islands.length+' massas');
 }
 const {link}=geographyPlan(token);
 assert(fullM>0&&fullD>0,'ilhas quase integrais');
 for(const r of REGIONS)for(const [dx,dy] of [[1,0],[0,1]]){
  const to=adjacentRegion(r.id,dx,dy);if(!to)continue;
  const a=worlds.get(r.id),b=worlds.get(to.id);
  for(let j=0;j<400;j++){const i=dx?j*400+399:399*400+j,k=dx?j*400:j;assert.equal(a.terrain[i]===TR.WATER,b.terrain[k]===TR.WATER);if(a.terrain[i]!==TR.WATER)assert.equal(a.zone[i],b.zone[k]);}
 }
 const id=Object.keys(plan).find(id=>plan[id]==='manguezal'),a=worlds.get(id),b=await gen(a.code);
 assert.equal(worldFingerprint(a),worldFingerprint(b));assert.deepEqual(a.zone,b.zone);assert.deepEqual(a.brackish,b.brackish);
 console.log('OK',root,'ilhas >85% mangue:',fullM,'massas >70% caatinga:',fullD,'continente',link.a,link.b);
}
