// Primeiros passos persistentes, sem impor ações ou recompensas artificiais.
import {DURABILITY,RECIPES} from '../data/items.js';
const LIMITS={madeira:2,pedra:5,graveto:3};
const TOOL_KEYS=Object.keys(DURABILITY);
export const MAX_ENCOUNTERS=4096;
const clamp=(v,max)=>Number.isInteger(v)?Math.max(0,Math.min(max,v)):0;
const count=(items,k)=>Math.max(0,items?.[k]||0);
export class Onboarding {
  constructor(save){
    const o=save?.onboarding||{};
    this.graceUntil=Number.isFinite(o.graceUntil)&&o.graceUntil>=0?o.graceUntil:0;
    this.enabled=typeof o.enabled==='boolean'?o.enabled:!save;
    this.counts=Object.fromEntries(Object.entries(LIMITS).map(([k,n])=>[k,clamp(o.counts?.[k],n)]));
    this.kit=!!o.kit;this.fire=!!o.fire;this.tool=!!o.tool;this.placed=!!o.placed;
    this.seen=new Set(Array.isArray(o.seen)?o.seen.slice(0,MAX_ENCOUNTERS):[]);
    this.focus=null;this.until=0;
  }
  scan(s){
    if(this.complete)return;
    const items=s.items;
    for(const [k,n] of Object.entries(LIMITS))this.counts[k]=Math.max(this.counts[k],Math.min(n,count(items,k)));
    if(count(items,'kit_fogueira')>0)this.kit=true;
    this.placed=!!s.fires?.list?.some(f=>f.kind==='fogueira'||!f.kind);
    if(s.skills?.journal?.includes('fogueira')||s.fires?.list?.some(f=>f.lit&&f.kind==='fogueira'))this.fire=true;
    if(this.fire)this.placed=true;
    if(this.placed)this.kit=true;
    if(this.kit)for(const [k,n] of Object.entries(LIMITS))this.counts[k]=n;
    if(TOOL_KEYS.some(k=>count(items,k)>0))this.tool=true;
    // Não volta a etapas já concluídas mesmo após gastar, perder ou guardar recursos.
  }
  get complete(){return this.fire&&this.tool;}
  objective(items,touch=false){
    if(!this.enabled||this.complete)return null;
    const use=touch?'AGIR':'E',bag=touch?'Mochila':'I',done=Object.keys(LIMITS).filter(k=>this.counts[k]>=LIMITS[k]).length+Number(this.kit)+Number(this.fire)+Number(this.tool),n=6;
    const goal=(title,hint)=>({title,hint,done,total:n});
    if(this.counts.madeira<2){
      if(!count(items,'pedra')&&!['machado_pedra','machado_ferro','machado_platina','picareta_pedra','picareta_ferro','picareta_platina'].some(k=>count(items,k)))return goal('Pegue uma pedra','Pedras pequenas · '+use+'; use-a para derrubar árvores comuns');
      return goal('Recolha madeira '+this.counts.madeira+'/2','Derrube uma árvore comum com a pedra ou recolha toras · '+use);
    }
    if(this.counts.pedra<5)return goal('Recolha pedras '+this.counts.pedra+'/5','Pedras pequenas · '+use);
    if(this.counts.graveto<3){
      const hint=count(items,'facao_ferro')||count(items,'facao_platina')?'Corte arbustos com facão · '+use:count(items,'machado_pedra')&&count(items,'madeira')?bag+' → Fabricar: 1 madeira em 5 gravetos':'Recolha galhos caídos de siriguela ou fabrique machado de pedra (pedra lascada, madeira e corda de capim)';
      return goal('Recolha gravetos '+this.counts.graveto+'/3',hint);
    }
    if(!this.fire&&(!this.kit||(!this.placed&&count(items,'kit_fogueira')===0))){
      const r=RECIPES.find(x=>x.item==='kit_fogueira'),missing=Object.entries(r.needs).filter(([k,v])=>count(items,k)<v).map(([k,v])=>(v-count(items,k))+' '+({pedra:'pedra(s)',graveto:'graveto(s)',madeira:'madeira'}[k]));
      return goal('Fabrique uma fogueira',missing.length?'Falta: '+missing.join(', '):bag+' → Fabricar → Fogueira');
    }
    if(!this.fire)return this.placed?goal('Acenda a fogueira','Aproxime-se · '+use+' (Acender)'):goal('Monte a fogueira',bag+' → Fogueira → Colocar');
    if(!this.tool){
      const r=RECIPES.find(x=>x.item==='machado_pedra');
      const missing=Object.entries(r.needs).filter(([k,v])=>count(items,k)<v);
      let hint=bag+' → Fabricar → Machado de pedra';
      if(missing.length){const [k,v]=missing[0];hint=k==='pedra_lascada'?'Fabrique '+(v-count(items,k))+' pedra(s) lascada(s) (2 pedras cada)':k==='corda'?'Colha capim → fibra → corda':'Recolha '+(v-count(items,k))+' madeira';}
      return goal('Fabrique uma ferramenta',hint);
    }
    return null;
  }
  observe(target,region,time){
    const id=encounterIdentity(target,region);
    if(!id){this.focus=null;return null;}
    if(id.key!==this.focus){this.focus=id.key;this.until=0;
      if(!this.seen.has(id.key)&&this.seen.size<MAX_ENCOUNTERS){this.seen.add(id.key);this.until=time+3;}
    }
    return this.until>time?id.name:null;
  }
  nameFor(target,region,time){
    const id=encounterIdentity(target,region);return id&&id.key===this.focus&&time<this.until?id.name:null;
  }
  toJSON(){return {enabled:this.enabled,...(this.graceUntil?{graceUntil:this.graceUntil}:{}),counts:{...this.counts},kit:this.kit,placed:this.placed,fire:this.fire,tool:this.tool,seen:[...this.seen]};}
}
export function encounterIdentity(t,region='C'){
  if(!t)return null;
  if(t.npc)return {key:'npc:'+region+':'+t.npc.id,name:t.label||t.npc.name};
  if(t.type){if(t.actionLabel==='Escuro demais'||!t.viewDef?.label)return null;return {key:'object:'+(t.viewType||t.type),name:t.viewDef.label};}
  if(t.species&&t.def?.label)return {key:'animal:'+t.species,name:t.companion?.name||(t.young&&t.def.young?.label)||t.def.label};
  if(t.kind&&t.def?.label)return {key:'sign:'+t.kind,name:t.def.label};
  return null;
}
// O alvo real não é alterado. Só a apresentação sobre o personagem muda.
export function actionPresentation(t,guide,region,time,touch=false,debug=0){
  if(!t)return null;
  if(t.veteranCat)return {label:t.label};
  const id=encounterIdentity(t,region);
  if(debug>0||!id)return {label:t.label};
  const name=guide?.nameFor(t,region,time);
  if(touch)return name?{name}:null;
  if(t.npc)return {label:'Conversar',name};
  const action=t.actionLabel||((t.kind&&!t.species&&!t.type&&t.label!==t.def?.label)?t.label:null);
  // Mantém indicação explícita de ação (inclusive para companheiros) e a
  // descrição via E quando não há ferramenta; não repete a espécie.
  return {label:action||'Observar',name};
}
