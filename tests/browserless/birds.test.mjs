import assert from 'node:assert/strict';
import {Animal} from '../../js/systems/fauna.js';
process.env.CODE='V3-E-FE1';
const {G,step,tap}=await import('./harness.mjs');
const p=G.player;
step(3);
G.terminal.run('manha');G.terminal.run('clima aberto');
G.items.adaga=1;G.ensureDur();
p.setPosture('crawl');p.facing='right';
// Ponto de captura no chão firme, sem objetos competindo pela interação.
let spot;
for(let dx=-96;dx<=96&&!spot;dx+=16)for(let dy=-96;dy<=96&&!spot;dy+=16){
 const x=p.x+dx,y=p.y+dy;
 if(G.footFreeOnLand(x,y)&&G.footFreeOnLand(x+13,y)&&!G.index.near(x-30,y-30,x+30,y+30,[]).some(o=>o.hit)&&!G.npcNear(x,y,40)&&!G.waterDepthAt(x,y))spot={x,y};
}
assert(spot,'área livre próxima ao início');
p.x=spot.x;p.y=spot.y;p.setPosture('crawl');
const bird=new Animal({id:999999,species:'sanhaco',x:p.x+13,y:p.y},G.world,G.fauna.fields,17);
bird.facing=1;bird.timer=10;
G.fauna.animals=[bird];
step(2);
assert.equal(p.posture,'crawl');assert.equal(G.interaction.target,bird);
assert.equal(G.actionFor(bird).kind,'birdCapture');
const raw=G.items.carne_ave||0,feathers=G.items.pena||0;
tap('KeyE');step(2);
assert(!G.fauna.present(bird));
assert.equal(G.items.carne_ave,raw+1);assert.equal(G.items.pena,feathers+1);
assert(G.assets.icon_carne_ave?.width&&G.assets.icon_ave_assada?.width&&G.assets.icon_pena?.width);
const f=G.fires.add(p.x+60,p.y,300);G.attachFire(f);f.lit=true;
const choices=G.fireOptions(f);
assert(choices.some(o=>JSON.stringify(o).includes('carne_ave')||JSON.stringify(o).includes('ave_assada')));
assert(G.serialize().agents.animals.some(a=>a.id===bird.id&&a.returnAt>G.clock.minutes));
console.log('OK | sessão real simulada: E captura ave, loot, ícones, opção de assar, save');
