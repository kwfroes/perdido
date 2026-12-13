// Narrativa do catálogo: confidências pessoais e descobertas com alvo validado.
// Tesouros usam o resolvedor de cavernas; outros segredos de gameplay aguardam seus próprios resolvedores.
import {revealTreasure} from '../game/discoveries.js';
import {profileTrust} from './npcPersonality.js';
const profileIdOK=id=>typeof id==='string'&&/^npc_(00[0-9]{3}|01000)$/.test(id)&&id!=='npc_00000';
const secretIdOK=(id,profile)=>typeof id==='string'&&id.startsWith(profile+'_s')&&/^npc_\d{5}_s0[1-3]$/.test(id);
export const CATALOG_SECRET_LIMIT=3;
export function validCatalogStory(raw,maxDay=Infinity){
 return !!raw&&typeof raw==='object'&&!Array.isArray(raw)&&profileIdOK(raw.profile)&&raw.history===true&&
 Number.isInteger(raw.day)&&raw.day>=1&&raw.day<=maxDay&&Array.isArray(raw.secrets)&&raw.secrets.length<=CATALOG_SECRET_LIMIT&&
 new Set(raw.secrets).size===raw.secrets.length&&raw.secrets.every(id=>secretIdOK(id,raw.profile));
}
export function restoreCatalogStory(raw,now){
 if(!validCatalogStory(raw,Math.floor(now/1440)+1))return null;
 return {profile:raw.profile,history:true,day:raw.day,secrets:[...raw.secrets]};
}
const sentence=s=>typeof s==='string'&&s.length>0&&s.length<=300&&!/[{}<>\r\n]/.test(s)?s.trim().replace(/[.!?]+$/,''):null;
export function catalogHistory(n){
 const p=n.profile;if(!p||p.id!==n.profileId)return null;
 const a=sentence(p.historia?.marco),b=sentence(p.historia?.vinculo);
 return a&&b?'Uma lembrança que me acompanha é de quando '+a+'. Também guardo na memória '+b+'.':null;
}
const types=Object.freeze({promessa:'dialogo_pessoal',passado_pessoal:'dialogo_pessoal',conflito_antigo:'relatar_conflito',identidade_oculta:'dialogo_pessoal'});
// Conversão explícita de construções conhecidas da fonte, sem transformar
// um boato em instrução ou atribuir a outra pessoa um acontecimento real.
const conversions=[
 ['Prometeu devolver a ajuda quando encontrar quem o acolheu','Prometi retribuir a ajuda quando encontrar quem me acolheu'],
 ['Foi responsável por um favor importante que todos atribuem a outra pessoa','Fui responsável por um favor importante que todos atribuem a outra pessoa'],
 ['Ainda guarda a lembrança de uma refeição que salvou sua família','Ainda guardo a lembrança de uma refeição que salvou minha família'],
 ['Deseja admitir um erro antigo, mas não sabe como iniciar','Desejo admitir um erro antigo, mas não sei como iniciar'],
 ['Conhece a verdadeira causa de uma briga antiga, mas teme','Conheço a verdadeira causa de uma briga antiga, mas temo'],
 ['Usou um apelido diferente em outro povoado e prefere','Usei um apelido diferente em outro povoado e prefiro'],
 ['Nunca contou que','Nunca contei que'],['Não revelou quem','Não revelei quem'],['Prometeu ensinar','Prometi ensinar']
];
export function catalogSecretText(n,s){
 if(!n.profile||n.profile.id!==n.profileId||!s||!Object.hasOwn(types,s.tipo)||types[s.tipo]!==s.evento_template||s.alvo!==null||
 !secretIdOK(s.id,n.profileId)||!Number.isFinite(s.confianca_minima)||s.confianca_minima<0||s.confianca_minima>100)return null;
 const first=sentence(typeof s.descricao==='string'?s.descricao.split('. A lembrança')[0]:null);if(!first)return null;
 const rule=conversions.find(([from])=>first.startsWith(from));
 return rule?'Há algo que quase nunca conto. '+rule[1]+first.slice(rule[0].length)+'.':null;
}
export function selectCatalogStory(n,now,{fresh=false,accepted=false,trusted=false,game=null}={}){
 if(!Number.isFinite(now)||now<0||!fresh||!accepted||!n.profile||n.profile.id!==n.profileId||!n.narrative)return null;
 const mem=n.narrative,day=Math.floor(now/1440)+1,progress=mem.catalogStory;
 if(mem.storyDay===day||progress?.day===day||progress&&progress.profile!==n.profileId)return null;
 const trust=profileTrust(n);
 if(!progress){
  if(trust<45)return null;
  const text=catalogHistory(n);if(!text)return null;
  mem.catalogStory={profile:n.profileId,history:true,day,secrets:[]};return {id:n.profileId+'_history',text};
 }
 if(!trusted||progress.secrets.length>=CATALOG_SECRET_LIMIT)return null;
 for(const s of n.profile.segredos||[]){
  if(progress.secrets.includes(s.id)||trust<s.confianca_minima)continue;
  const text=catalogSecretText(n,s);const disclosure=text?{id:s.id,text}:game?revealTreasure(game,n,s):null;if(!disclosure)continue;
  progress.secrets.push(s.id);progress.day=day;return disclosure;
 }
 return null;
}
