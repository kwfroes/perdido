// Relação independente da reputação de vila. O catálogo não executa efeitos.
import {ITEMS} from '../data/items.js';
import {VETERAN_DIALOGUE_BY_ID} from '../data/veteranDialogues.js';
import {streamSeed} from '../world/seed.js';
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const num=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
export const VETERAN_STANCE=Object.freeze({warm:8,respectful:4,practical:2,curious:3,independent:0,distant:0,decline:0,accept:5,request:0,grateful:8,generous:10,demanding:-12,hostile:-16});
export const newVeteranRelationship=()=>({affinity:0,giftCount:0,lastGift:null,lastUncommonDay:null,lastContact:null});
export const veteranRelation=a=>a<=-50?'desconfiança':a<-14?'reservado':a<25?'neutro':a<60?'cordial':'confiança';
// "Pista" das probabilidades da proposta está reservada à 0.4.8d; nesta versão conta como sem presente.
export const GIFT_CHANCE=Object.freeze({'desconfiança':[0,0],reservado:[.20,0],neutro:[.45,.10],cordial:[.40,.20],'confiança':[.30,.25]});
const spec=(item,kind,qty,max,tier='common')=>({item,kind,qty,max,tier});
export const VETERAN_GIFTS=Object.freeze([
 spec('cabaca_cheia','water',1,3),spec('pitanga','food',3,12),spec('banana_assada','food',1,5),spec('peixe_assado','food',1,6),
 spec('fibra','material',3,18),spec('corda','material',1,8),spec('madeira','material',2,15),spec('tocha','light',1,4),
 spec('cataplasma','medicine',1,2,'uncommon'),spec('unguento','medicine',1,2,'uncommon'),spec('mel','food',1,3,'uncommon'),
 spec('machado_pedra','tool',1,1,'uncommon'),spec('picareta_pedra','tool',1,1,'uncommon')
]);
export const GIFT_BY_ITEM=Object.freeze(Object.fromEntries(VETERAN_GIFTS.map(x=>[x.item,x])));
const hash=(key,encounter,choice,label)=>streamSeed(key,'veteran:gift:'+encounter+':'+choice+':'+label)/4294967296;
export function validVeteranRelationship(s){
 const r=s.relationship;if(r===undefined)return true;
 if(!r||typeof r!=='object'||Array.isArray(r)||!num(r.affinity,-100,100)||!num(r.giftCount,0,s.encounters))return false;
 const g=r.lastGift,c=r.lastContact,u=r.lastUncommonDay;
 if((r.giftCount===0)!==(g===null))return false;
 if(g!==null){
  const item=g&&Object.hasOwn(GIFT_BY_ITEM,g.item)?GIFT_BY_ITEM[g.item]:null;
  if(!item||g.qty!==item.qty||g.tier!==item.tier||!num(g.encounter,1,s.encounters)||!num(g.day,1,10000000))return false;
 }
 if(u!==null&&(!num(u,1,10000000)||!g||u>g.day))return false;
 if(g?.tier==='uncommon'&&u!==g.day)return false;
 if(c!==null&&(!c||!num(c.encounter,1,s.encounters)||!num(c.day,1,10000000)||typeof c.region!=='string'||!c.region.length||c.region.length>100))return false;
 if(g&&(!c||g.encounter>c.encounter||g.day>c.day))return false;
 const last=s.dialogueHistory?.at(-1);
 if(c&&(!last||last.encounter!==c.encounter))return false;
 return true;
}
export function veteranGiftCandidates(context,inventory,day){
 const c=context||{},items=inventory||{};
 return VETERAN_GIFTS.filter(g=>{
  if(!Object.hasOwn(ITEMS,g.item)||(items[g.item]||0)+g.qty>g.max)return false;
  if(g.kind==='tool'){
   if(day<8||(c.constructionLevel||0)<2)return false;
   const prefix=g.item.split('_')[0]+'_';if(Object.keys(items).some(k=>k.startsWith(prefix)&&items[k]>0))return false;
  }
  if(g.item==='unguento'&&!c.hurt)return false;
  if(g.item==='cataplasma'&&!c.poisoned)return false;
  return true;
 });
}
export function veteranRelationshipContext(state,day,region,context={},items={}){
 const r=state.relationship||newVeteranRelationship(),last=state.dialogueHistory?.at(-1),lastChoice=last&&VETERAN_DIALOGUE_BY_ID[last.dialogue]?.choices.find(c=>c.id===last.choice);
 const candidates=veteranGiftCandidates(context,items,day),ready=r.affinity>=-14&&(!r.lastGift||day-r.lastGift.day>=5);
 const has=kind=>candidates.some(g=>g.kind===kind&&(g.tier==='common'||(!r.lastUncommonDay||day-r.lastUncommonDay>=10)));
 return { ...context, lastWarm:['warm','respectful','grateful','generous'].includes(lastChoice?.stance),lastHostile:['hostile','demanding'].includes(lastChoice?.stance),
  lastGift:!!(last&&r.lastGift?.encounter===last.encounter),cordial:r.affinity>=25,trusted:r.affinity>=60,reserved:r.affinity<-14,
  longBreak:!!(r.lastContact&&day-r.lastContact.day>=15),otherRegion:!!(r.lastContact&&r.lastContact.region!==region),
  giftReady:ready&&candidates.length>0,giftWater:ready&&context.thirst&&has('water'),giftFood:ready&&context.hunger&&has('food'),
  giftMaterial:ready&&has('material'),giftLight:ready&&has('light'),giftMedicine:ready&&(context.hurt||context.poisoned)&&has('medicine'),
  giftTool:ready&&has('tool'),giftTrusted:ready&&r.affinity>=60&&candidates.length>0 };
}
export function planVeteranGift(state,key,choice,affinity,day,context={},items={}){
 const r=state.relationship||newVeteranRelationship();
 const requested=choice.gift;
 // Recusa educada, independência e hostilidade nunca viram presente. Pedidos são opcionais.
 const spontaneous=['warm','practical','generous','grateful'].includes(choice.stance)&&!requested;
 if(!requested&&!spontaneous)return null;
 if(affinity<=-50||r.lastGift&&day-r.lastGift.day<5)return null;
 const [common,uncommon]=GIFT_CHANCE[veteranRelation(affinity)],mult=spontaneous?.4:1;
 const roll=hash(key,state.encounters,choice.id,'tier'),tier=roll<uncommon*mult?'uncommon':roll<(common+uncommon)*mult?'common':null;
 if(!tier||tier==='uncommon'&&r.lastUncommonDay!==null&&day-r.lastUncommonDay<10)return null;
 let pool=veteranGiftCandidates(context,items,day).filter(g=>g.tier===tier&&(!requested||requested==='any'||g.kind===requested));
 if(!pool.length)return null;
 // Presentes espontâneos ou sem categoria preferem suprir uma necessidade real.
 if(!requested||requested==='any'){
  const urgent=pool.filter(g=>g.kind==='water'&&context.thirst||g.kind==='food'&&context.hunger||g.kind==='medicine'&&(context.hurt||context.poisoned));
  if(urgent.length)pool=urgent;
 }
 const chosen=pool[Math.floor(hash(key,state.encounters,choice.id,'item')*pool.length)];
 return {item:chosen.item,qty:chosen.qty,tier,day,encounter:state.encounters};
}
export function planVeteranResolution(state,key,choice,day,region,context,items){
 const r=state.relationship||newVeteranRelationship(),affinity=clamp(r.affinity+(VETERAN_STANCE[choice.stance]||0),-100,100);
 const gift=choice.discovery||choice.noGift?null:planVeteranGift(state,key,choice,affinity,day,context,items);
 const relationship={...r,affinity,lastContact:{encounter:state.encounters,day,region},
  giftCount:r.giftCount+(gift?1:0),lastGift:gift||r.lastGift,lastUncommonDay:gift?.tier==='uncommon'?day:r.lastUncommonDay};
 const suffix=gift?'\n\nTenho isto sobrando. Leve com você: '+gift.qty+' × '+ITEMS[gift.item].label+'.':choice.gift?'\n\nDesta vez não consigo dividir o que tenho. Cuide-se.':'';
 // A interface atual quebra texto em espaços; evite caracteres de controle na reação.
 return {relationship,gift,reply:choice.reply+suffix.replace(/\n/g,' ').replace(/ {2,}/g,' ')};
}
