import assert from 'node:assert/strict';
import {Session} from '../../js/game/session.js';
import {validateSave} from '../../js/save/saveData.js';
import {societyOf} from '../../js/systems/villageSociety.js';
import {LEARNED_LEGENDS} from '../../js/systems/legends.js';
import {makePortableExport,parsePortableImport} from '../../js/save/portableSave.js';
process.env.CODE='V5-E-1808-1997';process.env.W='960';process.env.H='540';
const {G}=await import('./harness.mjs');
const healer=G.npcs.find(n=>n.role==='curandeiro');
const v=healer?.village||G.villages[0], leader=G.npcs.find(n=>n.village===v&&n.role==='lider');
assert(leader);
function approach(n){const to=v.places.meeting_area;G._npcActive.add(v.isle);Object.assign(n,{x:to.x,y:to.y,seen:true,hidden:false,_blockedSpawn:false,talking:5,state:'IDLE',mind:null});
 for(const [dx,dy] of [[0,24],[24,0],[-24,0],[0,-24]]){G.player.x=n.x+dx;G.player.y=n.y+dy;if(G.villageContact(n))return;}assert.fail('contato');}
approach(leader);societyOf(v,G.clock.minutes).reputation=100;v.pantry.food=20;G.items.file_peixe=9;
assert(G.villageMenu(leader));assert(G.menu.choose(4));assert(G.menu.choose(0));assert(G.menu.choose(1));assert(G.legends.knows('peixe_fundo'));assert.equal(G.items.file_peixe,1);assert.equal(v.pantry.food,28);
G.menu.close();
Object.assign(G.items,{folha_larga:1,resina:1});assert(!G.legendCan('peixe_fundo','simples').ok);
const helper=healer||leader;approach(helper);assert(G.healerAvailable(helper));assert(G.healerMenu(helper));assert(G.menu.choose(1));
for(let i=0;i<3&&!G.menu.opts.some(o=>o.label==='Peixe do fundo');i++){const j=G.menu.opts.findIndex(o=>o.label==='Mais →');assert(j>=0);G.menu.choose(j);}
assert(G.menu.choose(G.menu.opts.findIndex(o=>o.label==='Peixe do fundo')));G.touchMode=true;G.render();const row=G.menu.hits.rows[0];assert(G.tapAt(row.x+4,row.y+4));
assert.equal(G.items.file_peixe,undefined);assert(G.legends.practiced.has('peixe_fundo'));assert.equal(G.vitals.legend.lung,1.5);
const raw=JSON.parse(JSON.stringify(G.serialize()));assert.ok(validateSave(raw).ok,validateSave(raw).error);
const file=await makePortableExport(raw);assert.ok((await parsePortableImport(file.bytes)).ok);
const S=new Session({world:G.world,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save:raw});
assert(S.legends.knows('peixe_fundo'));assert(S.legends.practiced.has('peixe_fundo'));assert.equal(S.vitals.legend.lung,1.5);if(healer)assert.equal(S.npcs.find(n=>n.id===healer.id).role,'curandeiro');
console.log('OK: líder, curandeiro/apoio, menus, toque, preparo e save portátil; especialista real:',!!healer);
