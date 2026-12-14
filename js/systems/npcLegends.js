// Ensino e trocas com estoque real. Consultas e transações usam as mesmas regras.
import {LEGENDS} from './legends.js';
import {societyOf,pantryOf} from './villageSociety.js';
import {materialStock,workOf} from './npcWork.js';
import {ITEMS,ROAST} from '../data/items.js';
export const LEARN_RULES={
 peixe_fundo:{rep:8,give:{file_peixe:8},preferred:'vila pesqueira'},
 caldo_sertao:{rep:25,give:{cabaca_cheia:5},preferred:'Caatinga'},
 forca_mangue:{rep:25,give:{madeira:8,corda:4},preferred:'Manguezal'},
 caldo_araucaria:{rep:25,roast:10,preferred:'região fria'},
 passos_garca:{rep:60,skill:3,preferred:'vila com caçadores'}
};
const no=why=>({ok:false,why});
function inc(items,k,q){items[k]=(items[k]||0)+q;if(items[k]<=0)delete items[k];}
// Em V7 a tradição pertence ao território da comunidade, não ao tile onde o líder está parado.
export function teachingPreference(g,n,k){
 const v=n.village;
 const residents=(g.npcs||[]).filter(x=>x.village===v&&!x.departed);
 if(v.ecology){
  if(k==='peixe_fundo')return v.ecology.biome==='manguezal'||residents.some(x=>x.role==='pescador');
  if(k==='passos_garca')return residents.some(x=>x.role==='cacador');
  return v.ecology.biome===({caldo_sertao:'caatinga',forca_mangue:'manguezal',caldo_araucaria:'gelo'}[k]);
 }
 const W=g.world,i=Math.floor(n.y/32)*W.W+Math.floor(n.x/32);
 return k==='peixe_fundo'?residents.some(x=>x.role==='pescador'):k==='passos_garca'?residents.some(x=>x.role==='cacador'):k==='caldo_sertao'?!!W.caatinga?.[i]||W.zone?.[i]===1:k==='forca_mangue'?!!W.mangrove?.[i]||W.zone?.[i]===2:!!W.cold?.[i]||W.zone?.[i]===3;
 }
export function teachingQuote(g,n,k){
 const r=LEARN_RULES[k];if(!r||n.role!=='lider')return no('Procure um líder.');
 if(g.legends.knows(k))return no('Você já conhece esta lenda.');
 const v=n.village, rep=societyOf(v,g.clock.minutes).reputation;
 const preferred=teachingPreference(g,n,k);
 const required=preferred?r.rep:Math.min(100,r.rep+10);
 if(rep<required)return no('Reputação '+required+' ('+rep+' atual). Preferência: '+r.preferred+'.');
 if(r.skill&&g.skills.level('caca')<r.skill)return no('Caça nível '+r.skill+'.');
 const give={...r.give}, credit={};
 if(r.roast){let left=r.roast;for(const it of new Set(Object.values(ROAST))){const q=Math.min(left,g.items[it]||0);if(q){give[it]=q;left-=q;}if(!left)break;}if(left)return no('Entregue '+r.roast+' porções assadas.');}
 for(const [it,q] of Object.entries(give)){
   if((g.items[it]||0)<q)return no('Entregue '+q+' '+ITEMS[it].label.toLowerCase()+'.');
   const bucket=it==='cabaca_cheia'?'water':it==='madeira'||it==='corda'?it:'food';
   credit[bucket]=(credit[bucket]||0)+q;
 }
 for(const [b,q] of Object.entries(credit)){const stock=b==='food'||b==='water'?pantryOf(v):materialStock(v);if((stock[b]||0)+q>100)return no('Estoque da vila cheio. Volte depois.');}
 return {ok:true,give,credit,required,preferred};
}
export function learnFromLeader(g,n,k){
 const q=teachingQuote(g,n,k);if(!q.ok)return q;
 if(!g.legends.learn(k))return no('Lenda já conhecida.');
 for(const [it,v] of Object.entries(q.give)){inc(g.items,it,-v);if(it==='cabaca_cheia')inc(g.items,'cabaca',v);}
 for(const [b,v] of Object.entries(q.credit)){const s=b==='water'||b==='food'?pantryOf(n.village):materialStock(n.village);s[b]=(s[b]||0)+v;}
 return q;
}
const OFFERS={
 pescador:[{item:'file_peixe',cargo:'peixe',pay:'fibra',qty:1}],
 agricultor:[{item:'mandioca',cargo:'mandioca',pay:'fibra',qty:1}],
 artesao:[{item:'corda',stock:'corda',pay:'fibra',qty:3,reserve:2},{item:'madeira',stock:'madeira',pay:'fibra',qty:2,reserve:2}],
 curandeiro:[{item:'erva',stock:'erva',pay:'argila',qty:1,reserve:2},{item:'cataplasma',stock:'cataplasma',pay:'corda',qty:1,reserve:1},{item:'erva',stock:'erva',pay:'fibra',qty:2,reserve:3},{item:'argila',stock:'argila',pay:'corda',qty:1,reserve:2}]
};
export const ingredientOffers=n=>OFFERS[n.role]||[];
export function ingredientQuote(n,items,o){
 if(!ingredientOffers(n).includes(o))return no('Troca indisponível.');
 const s=materialStock(n.village), w=workOf(n);
 if(o.cargo&&(!(w.cargo[o.cargo]>0)||pantryOf(n.village).food<Math.max(4,n.village.residents*1.5)))return no('Sem excedente de produção.');
 if(o.stock&&(s[o.stock]||0)<=o.reserve)return no('Sem excedente no estoque.');
 if((s[o.pay]||0)+o.qty>100)return no('Estoque cheio.');
 if((items[o.pay]||0)<o.qty)return no('Precisa de '+o.qty+' '+ITEMS[o.pay].label.toLowerCase()+'.');
 return {ok:true};
}
export function exchangeIngredient(n,items,o){
 const q=ingredientQuote(n,items,o);if(!q.ok)return q;
 const s=materialStock(n.village),w=workOf(n);inc(items,o.pay,-o.qty);inc(s,o.pay,o.qty);
 if(o.cargo)inc(w.cargo,o.cargo,-1);else inc(s,o.stock,-1);
 inc(items,o.item,1);return q;
}
