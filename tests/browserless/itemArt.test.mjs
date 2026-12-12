import assert from 'node:assert/strict';
import {ITEMS,ROAST} from '../../js/data/items.js';
import {MILESTONES,Skills} from '../../js/systems/skills.js';
process.env.CODE='V5-E-1808-1997';process.env.W='800';process.env.H='480';
const {G}=await import('./harness.mjs');
const keys=['carne_aratu','aratu_assado','carne_guaiamum','guaiamum_assado','carne_uca','uca_assado','carne_veado','veado_assado','couro_cru','ostra_crua','ostra_assada','pinhao','pinhao_assado','lona'];
const medals=['uca','ostras','pinhao','palafita','frio'];
const pixels=(im)=>{
 assert.equal(im.width,32);assert.equal(im.height,32);
 const c=document.createElement('canvas');c.width=32;c.height=32;
 const ctx=c.getContext('2d');ctx.drawImage(im,0,0);
 const p=ctx.getImageData(0,0,32,32).data;
 assert.ok(p.some((v,i)=>i%4===3&&v===255));assert.ok(p.some((v,i)=>i%4===3&&v===0));return p;
};
for(const key of keys){assert.ok(ITEMS[key]);pixels(G.assets.itemIcons[key]);}
for(const key of keys.filter(k=>ROAST[k]&&keys.includes(ROAST[k])))assert.notDeepEqual(pixels(G.assets.itemIcons[key]),pixels(G.assets.itemIcons[ROAST[key]]),key);
const skills=new Skills();
for(const key of medals){
 assert.ok(MILESTONES[key]);
 const im=G.assets.itemIcons.diary[key];pixels(im);
 const c=document.createElement('canvas');c.width=96;c.height=48;const ctx=c.getContext('2d');
 G.inventory.drawMedal(ctx,im,0,0,44,false);
 G.inventory.drawMedal(ctx,im,48,0,44,true);
 const locked=ctx.getImageData(0,0,44,44).data,done=ctx.getImageData(48,0,44,44).data;
 assert.notDeepEqual(locked,done);
 assert.ok(skills.mark(key));assert.equal(skills.mark(key),null);
}
assert.ok(medals.every(k=>new Skills(skills.toJSON()).journal.includes(k)));
console.log('OK | 14 ícones de itens, 5 medalhas, bloqueio/desbloqueio e persistência das conquistas');
