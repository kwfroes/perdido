// Saciedade em horas de jogo; independente da data de recuperação da presa.
const MASS={calango:1,cururu:1,sanhaco:1,gralha_azul:2,jabuti:2,sarue:3,teiu:3,tatu_bola:4,veado_campeiro:5,capivara:6};
export const MEAL_HUNTERS=new Set(['onca','sucuarana','gato','cachorro_do_mato','graxaim_do_campo','jacare','sucuri']);
export const MAX_MEAL_MINUTES=72*60;
export function mealProfile(hunter,prey){
 const size=prey.young?Math.max(1,(MASS[prey.species]||1)-2):MASS[prey.species]||1;
 const hours=hunter.species==='sucuri'?[12,24,36,48,60,72]:hunter.species==='jacare'?[12,20,28,42,60,72]:hunter.species==='jiboia'?[8,16,26,36,48,48]:MEAL_HUNTERS.has(hunter.species)&&['onca','sucuarana'].includes(hunter.species)?[8,12,20,36,56,72]:[5,9,14,18,24,30];
 return {minutes:hours[size-1]*60,relief:Math.min(100,30+size*14)};
}
export const canHunt=(a,now)=>!(a.mealUntil>now);
export function sustainMeal(a,now){if(!canHunt(a,now))a.mind.needs.hunger=Math.min(35,a.mind.needs.hunger);}
export function consumePrey(f,hunter,prey,now,legacyRelief=100){
 const unified=!!f.onPredation?.(prey);
 if(!unified){prey._predated=true;prey._returnAt=now+4320;f.physics?.remove(prey);}
 const meal=unified?mealProfile(hunter,prey):{minutes:2160,relief:legacyRelief};
 hunter.mind.needs.hunger=Math.max(0,hunter.mind.needs.hunger-meal.relief);
 if(hunter.species==='jiboia')hunter.boaDigestUntil=now+meal.minutes;
 else if(unified&&MEAL_HUNTERS.has(hunter.species))hunter.mealUntil=now+meal.minutes;
 return meal;
}
