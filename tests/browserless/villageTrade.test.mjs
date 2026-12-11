import assert from 'node:assert/strict';
process.env.W='800';process.env.H='480';process.env.CODE='V2-E-TESTE-0001';
const {G,step,tap}=await import('./harness.mjs');
const v=G.villages[0],n=G.npcs.find(q=>q.village===v&&q.role==='lider');
assert(n);G.terminal.run('hora 10');G.player.x=v.x;G.player.y=v.y+80;
step(2);G._npcActive.add(v.isle);
const to=v.places.meeting_area;
Object.assign(n,{x:to.x,y:to.y,seen:true,hidden:false,_blockedSpawn:false,talking:5});
let near=false;
for(const [dx,dy] of [[0,24],[24,0],[-24,0],[0,-24]]){
  G.player.x=n.x+dx;G.player.y=n.y+dy;if(G.villageContact(n)){near=true;break;}
}
assert(near,'líder acessível no terreiro');
v.pantry={food:10,water:30};v.materials={fibra:5,corda:5};G.items.fibra=5;G.items.banana_assada=2;
G.interaction.target={npc:n,label:G.npcLabel(n),x:n.x,y:n.y};tap('KeyE');assert.equal(G.menu.kind,'village');
const time=G.clock.minutes;step(2);assert.equal(G.clock.minutes,time);
assert(G.menu.choose(1));assert(G.dialog.isOpen&&G.dialog.text.includes('Moradores:'));G.dialog.close();
G.villageMenu(n);G.menu.choose(2);assert.equal(G.menu.opts[0].label,'Banana assada');
G.touchMode=true;G.render();const row=G.menu.hits.rows[0];assert(G.tapAt(row.x+4,row.y+4));
assert.equal(G.items.banana_assada,1);assert.equal(v.pantry.food,11);
G.menu.choose(G.menu.opts.length-1);G.menu.choose(3);
assert.equal(G.menu.opts[0].label,'Receber 1 corda');
G.menu.choose(0);assert.equal(G.items.fibra,2);assert.equal(G.items.corda,1);assert.equal(v.materials.corda,4);
tap('Escape');assert(!G.menu.open);
console.log('OK | sessão Canvas: líder, situação, pausa, toque, doação, troca e saída do menu');
