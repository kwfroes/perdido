import {VETERAN_DISCOVERY_ID,DISCOVERY_REWARDS,validReward} from '../systems/veteranDiscoveries.js';
import {TERRAIN,WATER_KIND} from '../world/constants.js';
// Descobertas ativadas por relato: registro local da região, não parte do gerador.
// O alvo só aparece após o relato, e é retirado definitivamente após a coleta.
import {CONFIG} from '../core/config.js';
import {ITEMS} from '../data/items.js';
import {streamSeed} from '../world/seed.js';
import {regionById} from '../world/regions.js';
import {lineOfSight} from '../engine/perception.js';

const LIMIT=44, SIZES=['P','P','M','M','G','G'], BOUNDS={P:[44,34],M:[64,48],G:[88,64]};
const labels={P:'pequena',M:'média',G:'grande'};
const ID=/^npc_\d{5}_s0[1-3]$/;
const safeText=(v,max)=>typeof v==='string'&&v.length>0&&v.length<=max&&!/[<>\r\n]/.test(v);
export function validDiscoveries(list){
 if(!Array.isArray(list)||list.length>LIMIT)return false;
 const seen=new Set(),points=new Set();
 for(const r of list){
  if(!r||typeof r!=='object'||typeof r.id!=='string'||!(ID.test(r.id)&&Number(r.id.slice(4,9))>=1&&Number(r.id.slice(4,9))<=1000||VETERAN_DISCOVERY_ID.test(r.id)&&validReward(r.reward))||seen.has(r.id)||!Number.isInteger(r.cave)||!SIZES[r.cave]||typeof r.claimed!=='boolean'||!safeText(r.source,80)||!safeText(r.hint,240))return false;
  const [w,h]=BOUNDS[SIZES[r.cave]];
  if(!Number.isInteger(r.x)||!Number.isInteger(r.y)||r.x%32!==16||r.y%32!==26||r.x<80||r.y<122||r.x>=(w-2)*32||r.y>=(h-2)*32)return false;
  const point=r.cave+':'+r.x+':'+r.y;if(points.has(point))return false;
  points.add(point);seen.add(r.id);
 }
 return true;
}
const dir=(dx,dy)=>Math.abs(dx)>Math.abs(dy)*1.8?(dx>0?'leste':'oeste'):Math.abs(dy)>Math.abs(dx)*1.8?(dy>0?'sul':'norte'):(dy>0?(dx<0?'sudoeste':'sudeste'):(dx<0?'noroeste':'nordeste'));
// BFS sobre os pés do jogador. Só aceita posição livre e percurso cardinal
// livre de paredes/colisores existentes, incluindo objetos de saves anteriores.
export function reachableTreasureSpots(sc){
 const {map:m,collision:c}=sc,{W,H,start}=m,{FOOT_W:w,FOOT_H:h}=CONFIG.PLAYER;
 const free=(x,y)=>![...c.query(x-w/2,y-h,x+w/2,y)].some(r=>x-w/2<r.x+r.w&&x+w/2>r.x&&y-h<r.y+r.h&&y>r.y);
 const clear=(x,y,nx,ny)=>{
  const steps=Math.max(1,Math.ceil(Math.hypot(nx-x,ny-y)/8)),dx=(nx-x)/steps,dy=(ny-y)/steps;
  for(let i=0;i<steps;i++){const a=x+i*dx,b=y+i*dy,u=x+(i+1)*dx,v=y+(i+1)*dy;const moved=c.moveFoot(a,b,w,h,dx,dy);if(Math.abs(moved.x-u)>.001||Math.abs(moved.y-v)>.001||!free(u,v))return false;}
  return true;
 };
 const sx=Math.floor(start.x/32),sy=Math.floor(start.y/32),q=[[sx,sy,0]],seen=new Set([sy*W+sx]),out=[];
 if(!clear(start.x,start.y,sx*32+16,sy*32+26))return out;
 for(let i=0;i<q.length;i++){
  const [tx,ty,d]=q[i],x=tx*32+16,y=ty*32+26;
  if(d>=8&&ty>=5&&tx>=2&&tx<W-2&&ty<H-2&&!sc.index.near(x-42,y-42,x+42,y+42,[]).some(o=>Math.hypot(o.x-x,o.y-y)<42))out.push({x,y,d});
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const a=tx+dx,b=ty+dy,k=b*W+a;
   if(a<2||b<3||a>=W-2||b>=H-2||seen.has(k)||m.wall[k]||!clear(x,y,a*32+16,b*32+26))continue;
   seen.add(k);q.push([a,b,d+1]);
  }
 }
 return out;
}
export function revealTreasure(g,n,s){
 if(s?.tipo!=='tesouro_enterrado'||s.evento_template!=='iniciar_busca'||s.alvo!==null||!ID.test(s.id)||!s.id.startsWith(n.profileId+'_')||g.cave||!g.caveSaved||!g.caveList?.length)return null;
 const entries=g.caveSaved.discoveries;
 if(!entries||entries.length>=LIMIT||entries.some(r=>r.id===s.id))return null;
 const origin=n.village||n;
 if(!Number.isFinite(origin.x)||!Number.isFinite(origin.y)||!safeText(n.name,80)||!safeText(origin.name,80))return null;
 const caves=[...g.caveList].sort((a,b)=>Math.hypot(a.x-origin.x,a.y-origin.y)-Math.hypot(b.x-origin.x,b.y-origin.y));
 for(const info of caves){
  const sc=g.buildCave(info.id);
  const spots=reachableTreasureSpots(sc).filter(p=>entries.every(r=>r.cave!==info.id||Math.hypot(r.x-p.x,r.y-p.y)>=64));
  if(!spots.length)continue;
  spots.sort((a,b)=>b.d-a.d||a.y-b.y||a.x-b.x);
  const p=spots[streamSeed(g.caveKey(info.id),s.id)%Math.max(1,Math.ceil(spots.length/3))];
  const dx=info.x-origin.x,dy=info.y-origin.y,dist=Math.max(5,Math.round(Math.hypot(dx,dy)/160)*5);
  const interior=p.x<sc.map.W*32/3?'lado oeste':p.x>sc.map.W*32*2/3?'lado leste':'parte central';
  const hint='Caverna '+labels[info.size]+', a cerca de '+dist+' passos para o '+dir(dx,dy)+' de '+origin.name+'. Procure longe da entrada, no '+interior.replace('parte central','centro')+'.';
  if(!safeText(hint,240))return null;
  const r={id:s.id,cave:info.id,x:p.x,y:p.y,source:n.name,hint,claimed:false};
  if(!validDiscoveries([...entries,r]))continue;
  entries.push(r);
  return {id:s.id,text:'Guardei alguns pertences e nunca voltei. Pode ficar com eles. '+hint+' A pista fica no seu diário.'};
 }
 return null;
}
// Componente terrestre da região, incluindo vaus permanentes. Não exige barco.
function connectedCaves(g,origin){
 const W=g.world,w=W.W,h=W.H,n=w*h;
 const pass=i=>W.terrain[i]!==TERRAIN.WATER||W.waterKind?.[i]===WATER_KIND.FORD;
 const sx=Math.floor(origin.x/32),sy=Math.floor((origin.y-1)/32);
 if(sx<0||sy<0||sx>=w||sy>=h||!pass(sy*w+sx))return [];
 const seen=new Uint8Array(n),q=new Int32Array(n);let tail=1;q[0]=sy*w+sx;seen[q[0]]=1;
 for(let head=0;head<tail;head++){
  const i=q[head],x=i%w,y=Math.floor(i/w);
  for(const k of [x>0?i-1:-1,x<w-1?i+1:-1,y>0?i-w:-1,y<h-1?i+w:-1])
   if(k>=0&&!seen[k]&&pass(k)){seen[k]=1;q[tail++]=k;}
 }
 return g.caveList.filter(c=>seen[Math.floor((c.y+25)/32)*w+Math.floor(c.x/32)]&&g.veteranFree(null,{x:c.x,y:c.y+26},true,false));
}
// Planeja sem criar objeto ou registro; a escolha confirmada é o único commit.
export function locateVeteranTreasure(g,a,plan){
 if(!plan||g.cave||!g.caveList?.length||!g.caveSaved?.discoveries||g.caveSaved.discoveries.length>=LIMIT)return null;
 const entries=g.caveSaved.discoveries;if(entries.some(r=>r.id===plan.id))return null;
 const caves=connectedCaves(g,a).sort((p,q)=>Math.hypot(p.x-a.x,p.y-a.y)-Math.hypot(q.x-a.x,q.y-a.y));
 for(const info of caves){
  const sc=g.buildCave(info.id);
  const spots=reachableTreasureSpots(sc).filter(p=>entries.every(r=>r.cave!==info.id||Math.hypot(r.x-p.x,r.y-p.y)>=64));
  if(!spots.length)continue;
  spots.sort((a,b)=>b.d-a.d||a.y-b.y||a.x-b.x);
  const p=spots[streamSeed(g.caveKey(info.id),plan.id)%Math.max(1,Math.ceil(spots.length/3))];
  const dx=info.x-a.x,dy=info.y-a.y,dist=Math.max(5,Math.round(Math.hypot(dx,dy)/160)*5);
  const interior=p.x<sc.map.W*32/3?'lado oeste':p.x>sc.map.W*32*2/3?'lado leste':'centro';
  const tx=Math.floor(a.x/32),ty=Math.floor(a.y/32);
  const quadrant=ty<g.world.H/2?(tx<g.world.W/2?'noroeste':'nordeste'):(tx<g.world.W/2?'sudoeste':'sudeste');
  const hint='A partir do nosso encontro (quadrante '+quadrant+'), siga cerca de '+dist+' passos para o '+dir(dx,dy)+'. Caverna '+labels[info.size]+': procure longe da entrada, no '+interior+'.';
  const r={id:plan.id,cave:info.id,x:p.x,y:p.y,source:'Viajante',hint,claimed:false,reward:plan.reward};
  if(validDiscoveries([...entries,r]))return r;
 }
 return null;
}
export function materializeDiscoveries(g){
 const sc=g.cave;if(!sc||sc.isHouse)return;
 for(const r of g.caveSaved.discoveries||[]){
  if(r.claimed||r.cave!==sc.id||g.objects.some(o=>o.discoveryId===r.id))continue;
  const o=g.addObject({type:'trouxa',x:r.x,y:r.y},'descoberta:'+r.id);
  o.discoveryId=r.id;o.textOverride=VETERAN_DISCOVERY_ID.test(r.id)?'Reserva escondida de que o viajante lhe falou.':'Pertences escondidos de que um morador lhe falou.';
 }
}
const loot=[{corda:2,barra_ferro:1},{quartzo:1,corda:2},{barra_prata:1,resina:2},{barra_ferro:2,corda:1},{ametista:1,corda:1}];
export function claimDiscovery(g,t){
 const r=g.caveSaved?.discoveries?.find(q=>q.id===t?.discoveryId);
 if(!r||r.claimed||!g.cave||g.cave.isHouse||g.cave.id!==r.cave||!g.objects.includes(t)||Math.hypot(g.player.x-t.x,g.player.y-t.y)>36||!g.litAt(t.x,t.y-6)||!lineOfSight(g.collision,g.player.x,g.player.y-2,t.x,t.y-6))return false;
 const reward=VETERAN_DISCOVERY_ID.test(r.id)?DISCOVERY_REWARDS[r.reward]:loot[streamSeed(g.caveKey(r.cave),r.id)%loot.length];
 if(!reward)return false;
 if(Object.keys(reward).some(k=>!ITEMS[k]))return false;
 r.claimed=true;
 for(const [k,v] of Object.entries(reward))g.give(k,v);
 g.removeObject(t);g.gain('exploracao',12);
 g.toast('Achou: '+Object.entries(reward).map(([k,v])=>v+' '+ITEMS[k].label.toLowerCase()).join(', ')+'.',3.5);
 return true;
}
// Diário inclui regiões arquivadas, mas nunca coordenadas ou segredos não revelados.
export function discoveryNotes(g){
 if(!g)return [];
 const from=(list,id)=>(list||[]).map(r=>({id:r.id,source:r.source,hint:r.hint,claimed:r.claimed,region:regionById(id)?.label||'Local'}));
 return [...from(g.caveSaved?.discoveries,g.regionAtlas?.active),...Object.entries(g.regionAtlas?.archives||{}).flatMap(([id,a])=>from(a.state?.caves?.discoveries,id))];
}
