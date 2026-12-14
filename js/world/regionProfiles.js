// Perfis climáticos de projeto. O V4 consulta este catálogo para selecionar regiões elegíveis ao mangue.
// A versão faz parte do atlas para impedir que novos conteúdos mudem a geografia já definida.
import {REGIONS,regionById,regionalRoot,CENTER} from './regions.js';
import {biomePlan7} from './biomes7.js';
import {geographyToken} from './geography6.js';
import {streamSeed} from './seed.js';
export const PROFILE_VERSION=1;
export const SUPPORTED_PROFILE_VERSIONS=Object.freeze([1]);
export const LEGACY_PROFILE_VERSION=1;
export const BIOME_CATALOG=Object.freeze({
 mata:{label:'Mata Atlântica',implemented:true,temperature:[18,32],humidity:[.5,1],land:'floresta'},
 caatinga:{label:'Caatinga',implemented:true,temperature:[22,39],humidity:[0,.48],land:'semiárida'},
 manguezal:{label:'Manguezal',implemented:true,temperature:[19,35],humidity:[.55,1],land:'costeira',requires:['estuário','água salobra','baixa altitude']},
 gelo:{label:'Campos frios e serras nevadas',implemented:true,temperature:[-20,12],humidity:[0,1],land:'fria',requires:['temperaturas baixas']},
 cerrado:{label:'Cerrado',implemented:false,temperature:[18,35],humidity:[.25,.7],land:'savana'},
 restinga:{label:'Restinga',implemented:false,temperature:[17,34],humidity:[.25,1],land:'costeira',requires:['solo arenoso','proximidade do mar']},
 pantanal:{label:'Pantanal',implemented:false,temperature:[16,36],humidity:[.6,1],land:'inundável',requires:['planície','alagamento sazonal']},
 rupestre:{label:'Campos rupestres',implemented:false,temperature:[9,29],humidity:[.2,.75],land:'altitude',requires:['altitude','afloramentos rochosos']}
});
const rnd=(root,label)=>streamSeed(root,'climate-v1:'+label)/4294967296;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const round=x=>Math.round(x*100)/100;
// Uma direção fria e uma direção seca variam conforme a semente. A projeção
// espacial é compartilhada: regiões vizinhas tendem a apresentar gradientes.
export function regionProfile(root,id,version=PROFILE_VERSION){
 const code=regionalRoot(root),r=regionById(id);if(!code||!r||version!==1)return null;
 if(/^V[789]-/.test(code)){
  const dominant=biomePlan7(geographyToken(code))[id], [temperature,humidity]=({mata:[26,.68],caatinga:[32,.29],manguezal:[28,.85],gelo:[5,.62]})[dominant];
  const candidates=dominant==='gelo'?['gelo','rupestre']:dominant==='caatinga'?['caatinga','mata','restinga','cerrado']:['mata','manguezal','caatinga','restinga','pantanal'];
  return {version,id,temperature,humidity,dominant,candidates,legacy:false};
 }
 const cold=Math.floor(rnd(code,'cold')*4),axes=[[0,-1],[1,0],[0,1],[-1,0]],c=axes[cold],d=axes[(cold+1+Math.floor(rnd(code,'dry')*2)*2)%4];
 const coldness=r.x*c[0]+r.y*c[1],dryness=r.x*d[0]+r.y*d[1];
 const temp=round(id===CENTER?26:clamp(26-21*coldness+4*(rnd(code,id+':temp')-.5),1,36));
 const humidity=round(id===CENTER?.65:clamp(.65-.32*dryness+.12*(rnd(code,id+':wet')-.5),.15,.95));
 const dominant=id===CENTER?'legacy':temp<12?'gelo':humidity<.42?'caatinga':'mata';
 const candidates=id===CENTER?(/^V[456]-/.test(code)?['mata','caatinga','manguezal']:['mata','caatinga']):dominant==='gelo'?['gelo','rupestre']:dominant==='caatinga'?['caatinga','cerrado','rupestre','restinga']:['mata','manguezal','restinga','pantanal','cerrado','rupestre'];
 return {version,id,temperature:temp,humidity,dominant,candidates,legacy:id===CENTER};
}
export function regionProfiles(root,version=PROFILE_VERSION){return REGIONS.map(r=>regionProfile(root,r.id,version)).filter(Boolean);}
// Elegibilidade climática e geográfica; não substitui as máscaras reais do gerador.
// A zona central existente nunca muda por consulta deste catálogo.
export function biomeCandidates(profile,{temperature=profile?.temperature,humidity=profile?.humidity,altitude=0,coast=false,estuary=false,salinity=0,sand=false,floodplain=false,rock=false}={}){
 if(!profile||!Number.isFinite(temperature)||!Number.isFinite(humidity))return [];
 return profile.candidates.filter(id=>{const b=BIOME_CATALOG[id];if(!b||temperature<b.temperature[0]||temperature>b.temperature[1]||humidity<b.humidity[0]||humidity>b.humidity[1])return false;
   if(id==='manguezal')return coast&&estuary&&salinity>.05&&salinity<.7&&altitude<.18;
   if(id==='restinga')return coast&&sand;
   if(id==='pantanal')return floodplain&&altitude<.25;
   if(id==='rupestre')return rock&&altitude>.6;
   return true;
 });
}
