// QA: amostragem de chegada em mapas reais; distância de rota estimada
// em grade de 32px (não é um bot que completa a campanha).
import assert from 'node:assert/strict';
import {generateWorld} from '../../js/world/index.js';
import {parseCode} from '../../js/world/seed.js';
import {Session} from '../../js/game/session.js';
import {validateSave} from '../../js/save/saveData.js';
import {targetKind,HARVEST} from '../../js/data/items.js';
import {CHARACTER_ORDER} from '../../js/data/characters.js';
process.env.CODE='V5-E-1808-1997';process.env.W='800';process.env.H='450';process.env.WEATHER='auto';
const {G}=await import('./harness.mjs');
const codes=(process.env.STRESS_CODES||'V5-E-1808-1997,V5-E-QA-0001,V5-E-QA-0002,V5-E-QA-0003,V5-E-QA-0004,V5-E-QA-0005,V5-G-QA-0006,V2-G-TESTE-0001').split(',');
const DIRS=[[1,0,'right'],[-1,0,'left'],[0,1,'down'],[0,-1,'up']];
const open=(world,extra)=>new Session({world,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},deferBindings:true,...extra});
const close=s=>{s.terminal.dispose();s.cmd.dispose();};
const results=[];
for(let k=0;k<codes.length;k++){
 const world=codes[k]===G.world.code?G.world:await generateWorld(parseCode(codes[k]).code);
 const s=open(world,{character:CHARACTER_ORDER[k%4],newGameArrival:true,playPrologue:false});
 const p=s.player,{W,H}=world,arrival={x:p.x,y:p.y};
 assert(s.footFreeOnLand(p.x,p.y),'chegada insegura '+world.code);
 assert(!s.tideRisk(p.x,p.y-1),'chegada intermareal '+world.code);
 s.vitals.energy=20;s.vitals.tired=true;
 const raw=JSON.parse(JSON.stringify(s.serialize()));assert(validateSave(raw).ok,validateSave(raw).error);
 const r=open(world,{save:raw});assert.equal(r.player.x,p.x);assert.equal(r.player.y,p.y);assert.equal(r.player.characterId,p.characterId);assert(r.vitals.tired);assert.equal(r.vitals.energy,20);close(r);
 // Rota aproximada sobre terra: verificar pé livre e deslocamento sem
 // atravessar sólidos; observar água doce com a função real de interação.
 const start=Math.floor((p.y-1)/32)*W+Math.floor(p.x/32),q=[start],dist=new Int32Array(W*H).fill(-1);dist[start]=0;
 const found={water:null,woodTree:null,stone:null,grass:null,fruit:null};let visited=0;
 for(let h=0;h<q.length;h++){
  const i=q[h],x=i%W,y=(i/W)|0,d=dist[i];if(d>125)break;
  const px=x*32+16,py=y*32+24;if(!s.footFreeOnLand(px,py,true)&&i!==start)continue;
  if(s.tideRisk(px,py-1)&&i!==start)continue;visited++;
  Object.assign(p,{x:px,y:py});
  if(found.water===null)for(const [, ,face] of DIRS){p.facing=face;if(s.waterAhead()?.kind==='fresh'){found.water=d*32;break;}}
  if(Object.values(found).some(v=>v===null)){
   const local=s.index.near(px-40,py-40,px+40,py+40,[]);
   for(const o of local){
    if(Math.hypot(o.x-px,o.y-py)>34)continue;
    if(found.woodTree===null&&(targetKind(o.type)==='tree'||o.type.startsWith('log_')))found.woodTree=d*32;
    if(found.stone===null&&o.type==='rock_s')found.stone=d*32;
    if(found.grass===null&&o.type==='plant_grass')found.grass=d*32;
    if(found.fruit===null&&o.fruit==='ripe'&&o.fruitN>0&&HARVEST[o.species])found.fruit=d*32;
   }
  }
  if(Object.values(found).every(v=>v!==null))break;
  for(const [dx,dy] of DIRS){
   const nx=x+dx,ny=y+dy,j=ny*W+nx;if(nx<1||nx>=W-1||ny<1||ny>=H-1||dist[j]>=0)continue;
   const tx=nx*32+16,ty=ny*32+24;if(!s.footFreeOnLand(tx,ty,true)||s.tideRisk(tx,ty-1))continue;
   if([.25,.5,.75].some(f=>!s.footFreeOnLand(px+(tx-px)*f,py+(ty-py)*f,true)))continue;
   dist[j]=d+1;q.push(j);
  }
 }
 Object.assign(p,arrival);const row={code:world.code,character:p.characterId,beach:!!s.arrival?.beach,arrival,visited,routeEstimatePx:found};results.push(row);console.log(JSON.stringify(row));close(s);
}
console.log('OK | '+results.length+' chegadas, água/recursos estimados e roundtrip de personagem/posição; null = não localizado pela grade em 4000 px.');
