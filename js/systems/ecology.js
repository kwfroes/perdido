import {Animal} from './fauna.js';
import {streamSeed} from '../world/seed.js';
const DAY=1440;
export const RENEWAL_DAYS={teiu:[8,14],veado_campeiro:[12,20],uca:[4,7],guaiamum:[6,10],aratu:[3,6]};
// IDs são vagas territoriais; a nova geração não herda ferimentos, memória ou vínculo.
export function scheduleRenewal(g,a){
 const days=RENEWAL_DAYS[a.species];
 if(g.world?.W!==400||!days||a.companion||!g.fauna.spawnById?.has(a.id))return false;
 const span=days[1]-days[0]+1,delay=days[0]+streamSeed(g.world.code,'renew:'+a.id+':'+Math.floor(g.clock.minutes/DAY))%span;
 (g.ecologyRenewals ||= new Map()).set(a.id,g.clock.minutes+DAY*delay);
 return true;
}
export function restoreRenewals(g,raw){
 g.ecologyRenewals=new Map();
 if(g.world.W!==400||raw?.fingerprint!==g.fingerprint||!Array.isArray(raw.pending))return;
 for(const q of raw.pending){
   if(!Array.isArray(q)||q.length!==2||!Number.isFinite(q[1])||q[1]<0||!g.caught.has(q[0])||!RENEWAL_DAYS[g.fauna.spawnById.get(q[0])?.species])continue;
   g.ecologyRenewals.set(q[0],q[1]);
 }
}
export function renewalSnapshot(g){return {fingerprint:g.fingerprint,pending:[...(g.ecologyRenewals||[])]};}
export function renewWildlife(g,{absent=false}={}){
 let count=0;
 for(const [id,at] of g.ecologyRenewals||[]){
   if(at>g.clock.minutes)continue;
   const s=g.fauna.spawnById.get(id);
   if(!s||!g.caught.has(id)){g.ecologyRenewals.delete(id);continue;}
   // Nenhum animal nasce diante dos olhos do jogador. Se o território
   // estiver visível, aguarda uma visita posterior, sem gastar o cronômetro.
   if(!absent&&(!g.cave&&g.camera&&g.fauna.inRange({x:s.x,y:s.y},g.camera.x,g.camera.y,g.camera.x+g.renderer.width,g.camera.y+g.renderer.height)))continue;
   const a=new Animal(s,g.world,g.fauna.fields,streamSeed(g.world.code,'generation:'+id+':'+at));
   if(g.fauna.animals.some(q=>q.id===id)){g.ecologyRenewals.delete(id);g.caught.delete(id);continue;}
   if(!g.fauna.traversable(a,a.x,a.y))continue;
   g.fauna.animals.push(a);g.caught.delete(id);g.ecologyRenewals.delete(id);count++;
 }
 return count;
}
