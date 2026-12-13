// Ritmo em px de mundo/s. Tanto a agenda distante quanto o agente ativo usam
// a mesma base determinística; cansaço, carga e urgências são condições locais.
import {profileFactor} from "./npcProfiles.js";
export const NPC_PACE=Object.freeze({stroll:20,carry:26,normal:32,work:38,urgent:60,flee:95});
export const NPC_BODY=Object.freeze({width:40,height:64,anchorX:20,anchorY:63,shadowX:8.5});
export function npcPace(n,task={},options={}){
  const urgency=task.type==='avoid'||options.danger;
  const emergency=task.type==='help'||options.urgent;
  const carry=task.type==='carry'||options.cargo>0;
  const base=urgency?NPC_PACE.flee:emergency?NPC_PACE.urgent:carry?NPC_PACE.carry:task.stroll?NPC_PACE.stroll:task.type==='work'?NPC_PACE.work:task.type==='social'||task.type==='family'?NPC_PACE.stroll:NPC_PACE.normal;
  const seed=(n.seed??0)>>>0, personality=n.identity?.traits;
  const personal=.92+((seed%101)/100)*.16;
  const trait=personality?.diligence??.65;
  const style=1+(trait-.65)*.12;
  const fatigue=Math.max(0,Math.min(100,options.fatigue??0));
  const tired=urgency?1:1-fatigue*.0025;
  return Math.max(15,Math.round(base*personal*style*tired*(urgency?1:profileFactor(n,"velocidade"))));
}
export function easedNpcPace(previous,target,distance,dt){
  const desired=Math.min(target,Math.max(12,distance*3));
  const start=Math.min(desired,previous||Math.min(12,desired));
  return Math.min(desired,start+72*Math.max(0,dt));
}
