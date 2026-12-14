// Plano V7: duas regiões continentais têm o mesmo clima; as demais variam por semente.
import {geographyPlan} from './geography6.js';
import {streamSeed} from './seed.js';
export function biomePlan7(token){
 const {profiles}=geographyPlan(token),out={};
 const order=Object.keys(profiles).filter(id=>!['central','continental'].includes(profiles[id].kind)).sort((a,b)=>streamSeed(token,'biome:'+a)-streamSeed(token,'biome:'+b));
 const mangue=order.find(id=>profiles[id].kind==='archipelago'),rest=order.filter(id=>id!==mangue);
 for(const id of Object.keys(profiles))out[id]='mata';
 out[mangue]='manguezal';out[rest[0]]='caatinga';out[rest[1]]='gelo';
 return out;
}
