import assert from 'node:assert/strict';
import {Session} from '../../js/game/session.js';
import {validateSave} from '../../js/save/saveData.js';
import {makePortableExport,parsePortableImport} from '../../js/save/portableSave.js';
import {capybaraWater} from '../../js/systems/capybaras.js';
import {renewWildlife} from '../../js/systems/ecology.js';
process.env.CODE='V9-E-1808-1997';process.env.W='800';process.env.H='480';
const {G,step,shot}=await import('./harness.mjs');
const f=G.fauna,p=G.player;
const reopen=save=>new Session({world:G.world,assets:G.assets,renderer:G.renderer,input:G.input,save,deferBindings:true});
const caps=f.animals.filter(a=>a.species==='capivara');assert(caps.length>=3);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
let a,spot;
outer:for(const q of caps)for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
 if(!capybaraWater(f,q.x+32*dx,q.y+32*dy))continue;
 const pos={x:q.x-65*dx,y:q.y-65*dy};
 if(!G.footFreeOnLand(pos.x,pos.y))continue;
 a=q;spot=pos;break outer;
}
assert(a,'margem com água adjacente e área seca para jogador');
Object.assign(p,spot,{swimming:false,wading:false,inWater:false});G.camera.snapTo(...G.camTarget(),G.renderer.width,G.renderer.height);step(2);
assert.equal(G.hurtAnimal(a,1,spot),false);assert.equal(a.hp,3);
let entered=false,peerAlarm=false;
for(let i=0;i<240;i++){
 const before={x:a.x,y:a.y};step(1,50);
 assert(dist(a,before)<20,'sem teletransporte');
 if(caps.some(q=>q!==a&&q.herd===a.herd&&q._capy?.alarm>0))peerAlarm=true;
 if(capybaraWater(f,a.x,a.y)){entered=true;break;}
}
assert(entered,'fugiu para água doce');assert(peerAlarm,'grupo reage ao alarme');assert.equal(a.anim,'swim');
if(process.env.CAPY_SHOT)await shot('V9-Capivaras',process.env.CAPY_SHOT);
const save=JSON.parse(JSON.stringify(G.serialize()));assert(validateSave(save).ok);
const file=await makePortableExport(save);assert.deepEqual((await parsePortableImport(file.bytes)).data,save);
// Exercita a rotina com navegação e colisão reais, removendo o estímulo de perigo.
f.sounds.clear();f._player={x:a.x+700,y:a.y+700};f.night=false;
const reset=()=>{a._capy={sense:1000,alarm:0,wait:0,wetTime:10,peers:[]};a._capyPlan=null;a._nav=null;a._avoid=null;a.fleeT=0;};
const tick=()=>{f.nav.beginFrame();f.updateAnimal(a,.05,f._player.x,f._player.y);f.nav.endFrame(128,3);};
reset();for(let i=0;i<400&&capybaraWater(f,a.x,a.y);i++)tick();assert(!capybaraWater(f,a.x,a.y),'retorno à margem');
reset();Object.assign(a.mind.needs,{hunger:10,thirst:85,fatigue:0});for(let i=0;i<600&&a.mind.needs.thirst>60;i++)tick();assert(a.mind.needs.thirst<=60,'bebe água');
reset();Object.assign(a.mind.needs,{hunger:85,thirst:10,fatigue:0});for(let i=0;i<600&&a.mind.needs.hunger>65;i++)tick();assert(a.mind.needs.hunger<=65,'pastejo');
reset();f.night=true;Object.assign(a.mind.needs,{hunger:10,thirst:10,fatigue:85});tick();assert.equal(a.state,'rest');
const R=reopen(save),ra=R.fauna.animals.find(q=>q.id===a.id);
assert.equal(ra.hp,3);assert.equal(ra.herd,a.herd);const savedA=save.agents.animals.find(q=>q.id===ra.id);assert(dist(ra,savedA)<.08);assert(capybaraWater(R.fauna,ra.x,ra.y));
const old=structuredClone(save);old.agents.animals=old.agents.animals.filter(q=>q.species!=='capivara');
const O=reopen(old);assert.equal(O.fauna.animals.filter(q=>q.species==='capivara').length,caps.length);
for(const q of old.agents.animals){const found=O.fauna.animals.find(x=>x.id===q.id);assert(found&&found.species===q.species);}
const meat=R.items.carne_capivara||0,hide=R.items.couro_cru||0;
assert(R.hurtAnimal(ra,3));assert.equal(R.items.carne_capivara,meat+3);assert.equal(R.items.couro_cru,hide+1);
const stove={lit:true,fuel:120,kind:'fogao',coal:0},action=R.fireOptions(stove).find(q=>q.op==='roast'&&q.item==='carne_capivara');assert(action);R.fireAct(stove,action);assert.equal(R.items.capivara_assada,1);
const dead=JSON.parse(JSON.stringify(R.serialize()));assert(validateSave(dead).ok);
const D=reopen(dead);assert(!D.fauna.animals.some(q=>q.id===a.id));assert(D.ecologyRenewals.has(a.id));
D.clock.setMinutes(D.ecologyRenewals.get(a.id)+1);assert(renewWildlife(D,{absent:true}));assert.equal(D.fauna.animals.find(q=>q.id===a.id).herd,a.herd);
for(const q of [G,O,R,D]){q.terminal.dispose();q.cmd.dispose();}
console.log('OK | fuga com colisões, alarme, nado, retorno, bebida, pastejo, repouso, save portátil, ferimento, caça, assado e renovação.');
