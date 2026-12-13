import assert from 'node:assert/strict';
import {Session} from '../../js/game/session.js';
import {validateSave} from '../../js/save/saveData.js';
import {stageRegionSave} from '../../js/save/regionState.js';
import {makePortableExport,parsePortableImport} from '../../js/save/portableSave.js';
import {discoveryNotes,reachableTreasureSpots,claimDiscovery,revealTreasure} from '../../js/game/discoveries.js';
import {npcMind} from '../../js/systems/npcIdentity.js';
process.env.CODE='V5-E-1808-1997';process.env.W='960';process.env.H='540';
const {G,step}=await import('./harness.mjs');
let n=G.npcs.find(n=>n.profile?.segredos.some(s=>s.tipo==='tesouro_enterrado'));
if(!n){ // fixture de teste: atribui um perfil real, compatível e ainda não usado.
 const reg=G.npcProfiles;
 for(const q of G.npcs){
  const id=(reg.catalog.buckets.get(q.sex+':'+q.role)||[]).find(id=>!reg.used.has(id)&&reg.catalog.byId.get(id).segredos.some(s=>s.tipo==='tesouro_enterrado'));
  if(id){reg.data.assignments[reg.region+'|'+q.id]=id;G.assignNpcProfile(q);n=q;break;}
 }
}
assert(n,'seed precisa de morador compatível com tesouro');
const secret=n.profile.segredos.find(s=>s.tipo==='tesouro_enterrado');
G.clock.setMinutes(30*1440+720);G.applyCalendar();G.weather.force='clear';G.weather.update(G.clock.minutes,0);
n.mind=npcMind(n);for(const k of ['hunger','thirst','fatigue'])n.mind.needs[k]=0;
n._help=null;n._invite=null;n._knownStock=null;n.state='IDLE';n.work=null;
n.social={relations:{},player:{count:99,last:720}};
n.narrative={firstMetAt:720,daysMet:Array.from({length:12},(_,i)=>i+18),events:[],recent:[],storyStage:5,storyDay:29,catalogStory:{profile:n.profileId,history:true,day:29,secrets:n.profile.segredos.filter(s=>s.id!==secret.id).map(s=>s.id)}};
G.villageSaved.met.add(n.id);
assert.equal(discoveryNotes(G).length,0);assert.equal(revealTreasure({caveList:[]},n,secret),null);
G.enterCave(G.caveList[0].id);assert(!G.objects.some(o=>o.discoveryId));G.leaveCave(true);
G.talkTo(n);assert(G.dialog.text.includes('A pista fica no seu diário'),G.dialog.text);G.dialog.close();
const entry=G.caveSaved.discoveries[0];assert(entry&&entry.id===secret.id);assert(!entry.claimed);
assert(reachableTreasureSpots(G.buildCave(entry.cave)).some(p=>p.x===entry.x&&p.y===entry.y));
assert(!G.objects.some(o=>o.discoveryId));assert.equal(revealTreasure(G,n,secret),null);
assert.equal(discoveryNotes(G).length,1);
G.inventory.open=true;G.inventory.tab='skills';G.inventory.setCat(3);step(1);assert.equal(G.inventory.listLen(G.items),1);G.inventory.open=false;
const raw=JSON.parse(JSON.stringify(G.serialize()));assert(validateSave(raw).ok,validateSave(raw).error);
const noStory=structuredClone(raw);noStory.agents.npcs.find(q=>q.id===n.id).identity.catalogStory.secrets=[];assert(!validateSave(noStory).ok);
const bad=structuredClone(raw);bad.caves.discoveries.push({...entry});assert(!validateSave(bad).ok);
const port=await makePortableExport(raw),imported=await parsePortableImport(port.bytes);assert(imported.ok);
const S=new Session({world:G.world,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save:imported.data});
assert.deepEqual(discoveryNotes(S),discoveryNotes(G));
assert(S.enterCave(entry.cave));let obj=S.objects.find(o=>o.discoveryId===entry.id);assert(obj);
assert.equal(S.objects.filter(o=>o.discoveryId===entry.id).length,1);
assert.equal(claimDiscovery(S,obj),false);
S.player.x=obj.x;S.player.y=obj.y;S.torch=null;S.items.lanterna=0;assert.equal(S.actionFor(obj).kind,'dark');assert.equal(claimDiscovery(S,obj),false);
S.torch={left:90};assert.equal(S.actionFor(obj).kind,'discovery');
const inside=JSON.parse(JSON.stringify(S.serialize()));assert(validateSave(inside).ok,validateSave(inside).error);
const R=new Session({world:G.world,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save:inside});
assert.equal(R.cave.id,entry.cave);assert.equal(R.objects.filter(o=>o.discoveryId===entry.id).length,1);R.terminal.dispose();
const items={...S.items};assert(S.fieldActionWith(obj,S.actionFor(obj)));assert.notDeepEqual(S.items,items);assert(!claimDiscovery(S,obj));assert(discoveryNotes(S)[0].claimed);
S.leaveCave(true);S.enterCave(entry.cave);assert(!S.objects.some(o=>o.discoveryId));S.leaveCave(true);
const saved=JSON.parse(JSON.stringify(S.serialize()));assert(validateSave(saved).ok,validateSave(saved).error);
const next=stageRegionSave({...saved,scene:null,boat:{...saved.boat,state:'sailing'}},'N','test',{x:100,y:100});assert(next);assert(next.save.atlas.archives.C.state.caves.discoveries[0].claimed);assert(validateSave(next.save).ok,validateSave(next.save).error);
assert(discoveryNotes({regionAtlas:next.save.atlas})[0].claimed);
S.terminal.dispose();
console.log('OK | antes/depois da pista, caverna alcançável, diário, exportação, escuro, coleta única, arquivo regional.');
