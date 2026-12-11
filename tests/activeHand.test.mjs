import assert from 'node:assert/strict';
import { ActiveHandMixin, heldItem, handAvailable, handToolItems, allowsHand } from '../js/game/activeHand.js';
import { bestTool } from '../js/data/items.js';
import { ActionMenu } from '../js/ui/actionMenu.js';
import { QUADRUPED_WALK,QUADRUPED_DIRS,quadrupedDirection,quadrupedWalkFrame } from '../js/data/quadrupedSprites.js';
import fs from 'node:fs';
const g=Object.assign(new ActiveHandMixin(),{
  items:{machado_pedra:1,machado_ferro:1,file_peixe:3,carne_ave:2,lanterna:1,tocha:2,arco:1,vara:1},
  torch:null,stub:null,lanternOff:false,toast:()=>{},menu:new ActionMenu(),renderer:{height:170},touchMode:true,
  inventory:{},overview:{},dialog:{},cmd:{},terminal:{},boat:{},player:{},lanternOn(){return this.items.lanterna&&!this.lanternOff;}
});
assert.equal(bestTool('tree',handToolItems(g)).tool,'iron_axe');
assert(g.selectHand('machado_pedra'));assert.equal(bestTool('tree',handToolItems(g)).tool,'axe');
assert(!allowsHand(g,'arco'));assert.equal(g.items.machado_pedra,1);
assert(g.selectHand('file_peixe'));assert.equal(g.items.file_peixe,3);assert(!bestTool('tree',handToolItems(g)));
assert.equal(g.handFreeAction(),false);assert.equal(g.items.file_peixe,3);
assert(!g.selectHand('not_an_item'));assert.equal(heldItem(g),'file_peixe');
g.torch={left:119};g.lanternOff=false;g.selectHand('carne_ave');assert.equal(g.torch,null);assert.equal(g.stub.left,119);assert(g.lanternOff);
delete g.items.tocha;assert(handAvailable(g,'tocha'));g.selectHand('tocha');assert.equal(g.handInfo().count,1);
assert.equal(g.stub.left,119);assert.equal(g.torch,null);
g.selectHand('carne_ave');delete g.items.carne_ave;g.handSync();assert.equal(g.activeHand,null);
g.selectHand('arco');assert(g.toggleHandMenu());assert.equal(g.menu.kind,'hand');assert(g.menu.opts.some(o=>o.label==='Mais itens →'));assert(g.menu.opts.length<=6);
g.menu.choose(g.menu.opts.length-1);assert(g.menu.open&&g.menu.kind==='hand');
g.toggleHandMenu();assert(!g.menu.open);g.player.swimming=true;assert(!g.toggleHandMenu());g.player.swimming=false;
g.restoreHand({activeHand:'file_peixe'});assert.equal(heldItem(g),'file_peixe');g.restoreHand({activeHand:'inválido'});assert.equal(heldItem(g),null);
console.log('OK | referência, seleção, ferramentas, combustível guardado, paginação, bloqueios e save');
const spec=QUADRUPED_WALK.cachorro_do_mato,bytes=fs.readFileSync(new URL('../'+spec.file,import.meta.url));
assert.equal(bytes.readUInt32BE(16),260);assert.equal(bytes.readUInt32BE(20),240);
for(let i=0;i<8;i++){
  const a=i*Math.PI/4,d=QUADRUPED_DIRS[i],actual=quadrupedDirection(Math.cos(a),Math.sin(a),'down');
  assert.equal(actual,d);const f=quadrupedWalkFrame(spec,d,13,true),idle=quadrupedWalkFrame(spec,d,13,false);
  assert.equal(f.col,2);assert.equal(idle.col,4);assert.equal(f.flip,d.includes('Left')||d==='left');assert(f.row>=0&&f.row<5);
}
assert.equal(quadrupedDirection(0,0,'upLeft'),'upLeft');assert.equal(quadrupedDirection(Math.cos(.41),Math.sin(.41),'right'),'right');
assert.equal(quadrupedWalkFrame(spec,'right',26,true).col,0);
console.log('OK | atlas canídeo, 8 orientações, passo por distância, histerese e repouso');

// A mesma âncora da mão para frente e costas, sem ler quadro anterior.
// Contexto registrador testa ordem, espelhamento e ponto de pegada sem DOM.
const {Player}=await import('../js/entities/player.js');
const {CHARACTER_ORDER}=await import('../js/data/characters.js');
const {HAND_POINTS}=await import('../js/data/handPoints.js');
const {CONFIG}=await import('../js/core/config.js');
const sprite={diag:{}},icon={width:22,height:24},events=[];
const ctx={
  beginPath(){},ellipse(){},fill(){},save(){events.push(['save']);},restore(){events.push(['restore']);},
  translate(...a){events.push(['translate',...a]);},scale(...a){events.push(['scale',...a]);},
  rotate(...a){events.push(['rotate',...a]);},drawImage(im,...a){events.push([im===icon?'held':'body',...a]);}
};
const dirs=['down','up','right','left','upRight','upLeft','downRight','downLeft'];
g.items.machado_pedra=1;g.selectHand('machado_pedra');g.assets={itemIcons:{machado_pedra:icon}};
for(const id of CHARACTER_ORDER)for(const facing of dirs)for(const moving of [false,true])for(let f=0;f<(moving?4:1);f++){
  const p=g.player=new Player(100+f,200,id);
  p.facing=facing;p.moving=moving;p.animTime=(f+.1)/CONFIG.PLAYER.ANIM_FPS;
  // Simula troca abrupta de posição/direção/pose.
  p.lastFrame={row:3,col:0,px:-500,py:-500};
  events.length=0;
  p.draw(ctx,sprite,false,()=>g.drawHeldItem(ctx,false));g.drawHeldItem(ctx,true);
  const lf=p.lastFrame,hp=HAND_POINTS[id];
  const [hx,hy]=(lf.diag?hp.diag:lf.flip?hp.other:hp.main)[lf.row][lf.col];
  const x=lf.px+(lf.flip?p.def.cell[0]-1-hx:hx),y=lf.py+hy;
  const held=events.findIndex(e=>e[0]==='held'),body=events.findIndex(e=>e[0]==='body');
  assert(held>=0&&body>=0);
  assert.equal(events.filter(e=>e[0]==='held').length,1);
  assert.equal(held<body,facing.startsWith('up'));
  assert.deepEqual(events[held-3],['translate',x,y]);
  if(facing==='left'||moving&&facing.endsWith('Left'))assert.deepEqual(events[held-2],['scale',-1,1]);
  if(facing==='right'||moving&&facing.endsWith('Right'))assert.deepEqual(events[held-2],['scale',1,1]);
  assert.equal(events[held-1][0],'rotate');
  assert.deepEqual(events[held].slice(1),[-5,-13,17,19]); // cabo, não centro
  assert.equal(events.filter(e=>e[0]==='save').length,events.filter(e=>e[0]==='restore').length);
}
g.player.swing={};events.length=0;g.drawHeldItem(ctx,true);g.drawHeldItem(ctx,false);assert.equal(events.length,0);
console.log('OK | mão visual: 4 personagens, 8 direções, 4 passos, repouso, pegada e ordem de desenho');
