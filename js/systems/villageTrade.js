// Trocas em estoque real, com reserva de subsistência e revalidação atômica.
import {pantryOf,societyOf} from './villageSociety.js';
import {materialStock} from './npcWork.js';
const DONATIONS={mandioca_assada:'food',milho_assado:'food',peixe_assado:'food',banana_assada:'food',cabaca_cheia:'water',fibra:'fibra',corda:'corda'};
const stock=(v,b)=>b==='food'||b==='water'?pantryOf(v):materialStock(v);
const setItem=(items,k,q)=>{items[k]=(items[k]||0)+q;if(items[k]<=0)delete items[k];};
const dayOf=now=>Math.floor(now/1440)+1;
export function donationOptions(v,items){
  return Object.entries(DONATIONS).filter(([k])=>items[k]>=1).map(([item,bucket])=>({item,bucket,enabled:stock(v,bucket)[bucket]+1<=100}));
}
export function donate(v,items,item,now){
  const bucket=Object.hasOwn(DONATIONS,item)?DONATIONS[item]:null;if(!bucket||!(items[item]>=1))return {ok:false,why:'Item indisponível.'};
  const s=stock(v,bucket);if(s[bucket]>=100)return {ok:false,why:'Estoque cheio.'};
  const scarce=s[bucket]<Math.max(3,v.residents*.6);if(s[bucket]+1>100)return {ok:false,why:'Sem espaço.'};
  setItem(items,item,-1);s[bucket]++;if(item==='cabaca_cheia')setItem(items,'cabaca',1);
  const society=societyOf(v,now),day=dayOf(now);if(society.donationDay!==day){society.donationDay=day;society.donationRep=0;}
  const rep=Math.max(0,Math.min(scarce?3:1,8-society.donationRep,100-society.reputation));society.donationRep+=rep;society.reputation+=rep;
  return {ok:true,rep};
}
export function recipes(v,now){
  const favorable=societyOf(v,now).reputation>=25;
  return [
    {id:'rope',label:'Receber 1 corda',give:{fibra:favorable?2:3},take:{corda:1},from:'corda',amount:1,into:'fibra',quantity:favorable?2:3,reserve:2},
    {id:'fiber',label:'Receber 1 fibra',give:{corda:1},take:{fibra:1},from:'fibra',amount:1,into:'corda',quantity:1,reserve:3},
    {id:'water',label:'Encher cabaça',give:{cabaca:1,fibra:1},take:{cabaca_cheia:1},from:'water',amount:1,into:'fibra',quantity:1,reserve:Math.max(4,v.residents*2)}
  ];
}
export function tradeQuote(v,items,id,now){
  const r=recipes(v,now).find(q=>q.id===id);if(!r)return {ok:false,why:'Troca desconhecida.'};
  const from=stock(v,r.from),into=stock(v,r.into);
  if(from[r.from]-r.amount<r.reserve)return {ok:false,why:'Sem excedente.',r};
  if(into[r.into]+r.quantity>100)return {ok:false,why:'Estoque cheio.',r};
  if(!Object.entries(r.give).every(([k,q])=>items[k]>=q))return {ok:false,why:'Faltam itens.',r};
  return {ok:true,r};
}
export function trade(v,items,id,now){
  const q=tradeQuote(v,items,id,now);if(!q.ok)return q;const r=q.r;
  for(const [k,n] of Object.entries(r.give))setItem(items,k,-n);
  stock(v,r.from)[r.from]-=r.amount;stock(v,r.into)[r.into]+=r.quantity;
  for(const [k,n] of Object.entries(r.take))setItem(items,k,n);
  return {ok:true,r};
}
