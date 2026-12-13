// Recompensas fechadas: o save conserva a chave do conteúdo, nunca uma lista livre de itens.
import {veteranRelation} from './veteranRelationship.js';
import {streamSeed} from '../world/seed.js';
import {regionById} from '../world/regions.js';
import {VETERAN_DIALOGUE_BY_ID} from '../data/veteranDialogues.js';
export const VETERAN_DISCOVERY_ID=/^veteran_([1-9]\d{0,7})$/;
export const DISCOVERY_CHANCE=Object.freeze({'desconfiança':0,reservado:.05,neutro:.05,cordial:.15,'confiança':.30});
export const DISCOVERY_REWARDS=Object.freeze({
 supplies:Object.freeze({corda:3,resina:2}), iron:Object.freeze({barra_ferro:2,corda:1}),
 mineral:Object.freeze({quartzo:2,barra_prata:1}), canvas:Object.freeze({lona:1,corda:2}),
 house:Object.freeze({kit_casa:1}), canoe:Object.freeze({kit_canoa:1})
});
export const exceptionalReward=k=>k==='house'||k==='canoe';
export const validReward=k=>typeof k==='string'&&Object.hasOwn(DISCOVERY_REWARDS,k);
export function discoveryReady(state,day,affinity){
 const h=state.discoveries||[],last=h.at(-1);
 return h.length<128&&affinity>-50&&(!last||day-last.day>=8)&&!h.some(e=>e.id==='veteran_'+state.encounters);
}
const roll=(key,state,choice,label)=>streamSeed(key,'veteran:discovery:'+state.encounters+':'+choice.id+':'+label)/4294967296;
export function planVeteranDiscovery(state,key,choice,day,region,affinity,context={},items={}){
 if(!choice.discovery||!regionById(region)||!discoveryReady(state,day,affinity)||roll(key,state,choice,'chance')>=DISCOVERY_CHANCE[veteranRelation(affinity)])return null;
 const lastRare=(state.discoveries||[]).findLast(e=>exceptionalReward(e.reward));
 let pool=['supplies','iron','mineral','canvas'];
 if(affinity>=60&&(!lastRare||day-lastRare.day>=25)&&roll(key,state,choice,'rare')<.10){
  const rare=[];
  if(context.constructionLevel>=3&&!items.kit_casa)rare.push('house');
  // A canoa só substitui materiais quando a capacidade de fabricá-la já existe.
  if(context.constructionLevel>=3&&context.boatBench&&items.machado_ferro&&!items.kit_canoa&&!context.builtBoat)rare.push('canoe');
  if(rare.length)pool=rare;
 }
 return {id:'veteran_'+state.encounters,day,region,reward:pool[Math.floor(roll(key,state,choice,'reward')*pool.length)]};
}
export function validVeteranDiscoveryState(s){
 const h=s.discoveries;if(h===undefined)return true;
 if(!Array.isArray(h)||h.length>128)return false;
 let encounter=0,day=-8,rare=-25;
 for(const e of h){
  const n=Number(VETERAN_DISCOVERY_ID.exec(e?.id||'')?.[1]);
  if(!Number.isSafeInteger(n)||n<=encounter||n>s.encounters||!Number.isSafeInteger(e.day)||e.day<1||e.day>10000000||e.day-day<8||!regionById(e.region)||!validReward(e.reward))return false;
  const history=s.dialogueHistory?.find(r=>r.encounter===n);
  if(history&&!VETERAN_DIALOGUE_BY_ID[history.dialogue]?.choices.find(c=>c.id===history.choice)?.discovery)return false;
  if(!history&&(s.dialogueHistory?.length!==64||n>=s.dialogueHistory[0].encounter))return false;
  if(exceptionalReward(e.reward)){if(e.day-rare<25)return false;rare=e.day;}
  encounter=n;day=e.day;
 }
 return true;
}
