import assert from 'node:assert/strict';
import {generateWorld} from '../../js/world/index.js';
import {REGIONS,regionCode} from '../../js/world/regions.js';
import {parseCode} from '../../js/world/seed.js';
import {worldFingerprint} from '../../js/save/worldState.js';
import {teachingPreference,teachingQuote,learnFromLeader,LEARN_RULES} from '../../js/systems/npcLegends.js';
import {validateSave} from '../../js/save/saveData.js';
import {Session} from '../../js/game/session.js';
import {WATER_KIND as WK} from '../../js/world/constants.js';
process.env.CODE='V7-E-1808-1997';process.env.W='800';process.env.H='450';
const {G}=await import('./harness.mjs');
const open=(world,save)=>new Session({world,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save,deferBindings:true});
const close=g=>{g.terminal.dispose();g.cmd.dispose();};
const roots=(process.env.COMMUNITY_ROOTS||'V7-E-1808-1997').split(',');
let villages=0,stations=0,learnable=0,types=new Set(),waterTypes=new Set(),saveChecks=0;
const selected=process.env.COMMUNITY_REGIONS?REGIONS.filter(r=>process.env.COMMUNITY_REGIONS.split(',').includes(r.id)):REGIONS;
for(const root of roots)for(const r of selected){
 const code=regionCode(root,r.id),world=await generateWorld(parseCode(code).code),fp=worldFingerprint(world),g=open(world);
 const sig=s=>s.npcs.map(n=>[n.id,n.name,n.role,n.sex,n.home,n.sheet,n.profileId]);
 if(r.id==='C'){
  const old=open(Object.assign(Object.create(Object.getPrototypeOf(world)),world,{version:6}));
  assert.deepEqual(sig(old),sig(g));assert.deepEqual(old.villages.map(v=>v.houses),g.villages.map(v=>v.houses));
  // Emula um save a3 sem ecologia comunitária; a marca geográfica original V7
  // é a mesma da a4, pois nenhum arquivo de geração foi alterado.
  old.legends.learn('forca_mangue');old.items.madeira=17;old.villages[0].pantry={food:12,water:13};
  old.villages[0].workSites={water_source:{units:6,at:old.clock.minutes}};
  const prior=JSON.parse(JSON.stringify(old.serialize()));prior.fingerprint=fp;prior.agents.fingerprint=fp;
  const migrated=open(world,prior);assert.equal(migrated.items.madeira,17);assert(migrated.legends.knows('forca_mangue'));
  assert.equal(migrated.villages[0].pantry.water,13);assert.equal(migrated.villages[0].workSites.water_source.units,6);
  assert.deepEqual(sig(migrated),sig(old));close(migrated);close(old);
 }
 for(const v of g.villages){
  assert(v.ecology,code);types.add(v.ecology.biome);waterTypes.add(v.ecology.water);villages++;
  const leader=g.npcs.find(n=>n.village===v&&n.role==='lider');
  const home=v.places.houses[0].door;
  for(const [k,p] of Object.entries(v.places)){
   if(k==='houses'||k==='patrol')continue;
   for(const slot of p.slots){
    assert(g.npcWalkable(slot.x,slot.y,v.isle),code+' '+v.isle+' '+k+' slot impassável');
    assert(g.npcRoute(v,home,slot),code+' '+v.isle+' '+k+' sem acesso');stations++;
   }
  }
  if(v.ecology.water==='fresh'){
   const p=v.places.water_source,x=Math.floor(p.x/32),y=Math.floor(p.y/32);let ok=false;
   for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const i=(y+dy)*world.W+x+dx;ok||=[WK.LAKE,WK.RIVER,WK.FORD].includes(world.waterKind[i])&&!world.brackish[i];}assert(ok);
  }
  const old=leader.x;leader.x+=128;const preferred=Object.keys(LEARN_RULES).filter(k=>teachingPreference(g,leader,k));leader.x=old;
  assert.deepEqual(preferred,Object.keys(LEARN_RULES).filter(k=>teachingPreference(g,leader,k)));
  v.pantry={food:0,water:0};v.materials={};v.society.reputation=100;g.skills.level=()=>3;
  for(const k of Object.keys(LEARN_RULES)){Object.assign(g.items,{file_peixe:8,cabaca_cheia:5,madeira:8,corda:4,peixe_assado:10});g.legends.known.delete(k);assert(teachingQuote(g,leader,k).ok,code+' '+k);learnable++;}
  // Teste de contato real, com o líder materializado num ponto seguro. Não inventa
  // permissão remota nem transforma o líder em curandeiro permanente.
  const s=v.places.meeting_area.slots[0];Object.assign(leader,{x:s.x,y:s.y,hidden:false,_blockedSpawn:false,state:'IDLE'});g._npcActive.add(v.isle);Object.assign(g.player,{x:s.x,y:s.y});
  g.cave=null;
  assert(g.villageContact(leader),code+' contato líder');assert(g.legendTeachingMenu(leader));
  const labels=g.menu.opts.filter(x=>x.hint==='Tradição local'||x.hint==='Ensino alternativo');
  assert(labels.length===3);assert(labels.findIndex(x=>x.hint==='Ensino alternativo')===-1||!labels.slice(labels.findIndex(x=>x.hint==='Ensino alternativo')).some(x=>x.hint==='Tradição local'));
  g.menu.close();leader.state='FLEEING';assert(!g.legendTeachingMenu(leader));leader.state='IDLE';
  const healers=g.npcs.filter(n=>n.village===v&&n.role==='curandeiro');for(const n of healers)n.hidden=true;
  assert(g.healerAvailable(leader),'apoio quando especialista ausente');
  if(healers.length){healers[0].hidden=false;healers[0]._blockedSpawn=false;healers[0].state='IDLE';assert(!g.healerAvailable(leader),'especialista acessível tem prioridade');}
  g.player.x+=500;assert(!g.healerAvailable(leader),'sem atendimento remoto');
 }
 // Save real, identidade e casas mantidas. O mapa-base não foi modificado.
 const save=JSON.parse(JSON.stringify(g.serialize()));assert(validateSave(save).ok,code);
 const resumed=open(world,save);assert.equal(resumed.fingerprint,fp);assert.deepEqual(sig(resumed),sig(g));assert.deepEqual(resumed.villages.map(v=>v.houses),g.villages.map(v=>v.houses));saveChecks++;
 console.log(code,g.villages.map(v=>[v.isle,v.ecology.biome,v.ecology.water,v.residents]));close(resumed);close(g);
}
if(selected===REGIONS){assert.equal(types.size,4);assert(waterTypes.has('fresh'));if(roots.every(x=>x.startsWith('V7-')))assert(waterTypes.has('rain'));}
console.log('OK',{villages,stations,learnable,saveChecks,types:[...types],waterTypes:[...waterTypes]});
