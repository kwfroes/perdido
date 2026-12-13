import assert from 'node:assert/strict';
import {Session} from '../../js/game/session.js';
import {oysterAction,harvestOysters,oysterDepleted,oysterReadyAt} from '../../js/game/estuary.js';
import {validateSave} from '../../js/save/saveData.js';
process.env.CODE='V4-E-1808-1997';process.env.W='960';process.env.H='540';
const {G}=await import('./harness.mjs');
assert(G.tide.active);
for(let n=0;n<1500&&G.tide.info.stage!==0;n+=5){G.clock.setMinutes(G.clock.minutes+5);G.tideStep();}
assert.equal(G.tide.info.stage,0);
G.items.adaga=1;G.activeHand='adaga';G.player.wading=false;G.player.inWater=false;G.player.swimming=false;
let e,spot;
for(const q of G.fauna.props.filter(q=>q.kind==='oyster_bed')){
 for(const [dx,dy] of [[0,16],[0,-16],[16,0],[-16,0],[0,24],[0,-24],[24,0],[-24,0]]){
  const x=q.x+dx,y=q.y+dy;if(!G.footFreeOnLand(x,y))continue;Object.assign(G.player,{x,y});
  if(oysterAction(G,q).kind==='oysterHarvest'){e=q;spot={x,y};break;}
 }if(e)break;
}
assert(e,'banco acessível em maré baixa e terreno seco');
harvestOysters(G,e);assert.equal(G.items.ostra_crua,2);assert(oysterDepleted(G,e));harvestOysters(G,e);assert.equal(G.items.ostra_crua,2);
const save=JSON.parse(JSON.stringify(G.serialize()));assert(validateSave(save).ok,validateSave(save).error);
const r=new Session({world:G.world,assets:G.assets,renderer:G.renderer,input:G.input,save,deferBindings:true});
const q=r.fauna.props.find(p=>p.kind==='oyster_bed'&&p.x===e.x&&p.y===e.y);
assert(q);assert(oysterDepleted(r,q));assert.equal(oysterReadyAt(r,q),oysterReadyAt(G,e));
r.clock.setMinutes(oysterReadyAt(r,q));r.tideStep();assert(!oysterDepleted(r,q));
r.terminal.dispose();r.cmd.dispose();
console.log('OK | estuário real: banco acessível, coleta, antirrepetição, save e renovação.');
