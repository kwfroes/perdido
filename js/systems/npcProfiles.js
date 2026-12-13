// Identidade Viva: catálogo somente leitura e alocação por mundo (não por sessão).
import {streamSeed} from '../world/seed.js';
import {regionById,regionalRoot} from '../world/regions.js';
export const NPC_CATALOG_VERSION='1.0.0';
const aliases={lider_comunitario:'lider',guarda:'guardiao',agricultor:'agricultor',pescador:'pescador',cacador:'cacador',artesao:'artesao',curandeiro:'curandeiro'};
const keyOK=k=>/^(C|N|NE|NO|L|O|S|SE|SO)\|[a-zA-Z0-9_:-]{1,100}$/.test(k);
const idOK=id=>typeof id==='string'&&/^npc_(00[0-9]{3}|01000)$/.test(id)&&id!=='npc_00000';
const record=x=>x&&typeof x==='object'&&!Array.isArray(x);
export function validNpcRegistry(raw){
 if(!record(raw)||typeof raw.version!=='string'||!/^\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(raw.version)||!record(raw.assignments))return false;
 const entries=Object.entries(raw.assignments);if(entries.length>4096)return false;
 const seen=new Set();
 for(const [k,id] of entries){if(!keyOK(k))return false;if(id==='legacy')continue;
 if(!(raw.version===NPC_CATALOG_VERSION?idOK(id):typeof id==='string'&&/^[a-zA-Z0-9_:-]{1,100}$/.test(id))||seen.has(id))return false;seen.add(id);}
 return true;
}
function freeze(x){if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;}
export function indexNpcCatalog(rows){
 if(!Array.isArray(rows)||rows.length!==1000)throw Error('Catálogo incompleto');
 const byId=new Map(), buckets=new Map();
 for(const p of rows){
  if(!idOK(p.id)||byId.has(p.id)||p.schema_version!==NPC_CATALOG_VERSION||!['masculino','feminino'].includes(p.identidade?.genero)||!Array.isArray(p.profissoes_compativeis))throw Error('Perfil inválido');
  byId.set(p.id,freeze(p));
  const sex=p.identidade.genero==='masculino'?'m':'f';
  const roles=p.profissoes_compativeis.length?p.profissoes_compativeis.map(r=>aliases[r]).filter(Boolean):['morador'];
  for(const role of new Set(roles)){const key=sex+':'+role; if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(p.id);}
 }
 for(const b of buckets.values())b.sort();
 return {byId,buckets};
}
let loaded=null,promise=null;
export function loadNpcProfiles(){
 if(promise)return promise;
 let timeout;
 const deadline=new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('tempo limite de catálogo')),8000);});
 return promise=Promise.race([import('../data/npcProfileCatalog.js'),deadline]).then(m=>{
  if(m.CATALOG_VERSION!==NPC_CATALOG_VERSION)throw Error('Versão incompatível');
  return loaded=indexNpcCatalog(m.PROFILES);
 }).catch(e=>{console.warn('Identidade Viva indisponível; modo legado.',e.message);return null;}).finally(()=>clearTimeout(timeout));
}
export class NpcProfileRegistry{
 constructor(world,save,catalog=loaded){
  this.root=save?.atlas?.rootCode||regionalRoot(world.code);
  this.region=regionById(save?.atlas?.active)?save.atlas.active:'C';
  const raw=save?.npcProfiles;
  this.data=world.W===400&&world.H===400&&this.root?(validNpcRegistry(raw)?{version:raw.version,assignments:{...raw.assignments}}:!save&&catalog?{version:NPC_CATALOG_VERSION,assignments:{}}:null):null;
  this.catalog=this.data?.version===NPC_CATALOG_VERSION?catalog:null;
  this.used=new Set(Object.values(this.data?.assignments||{}).filter(v=>v!=='legacy'));
 }
 assign(n){
  if(!this.data)return null;
  const key=this.region+'|'+n.id;
  if(!keyOK(key))return null;
  let id=Object.hasOwn(this.data.assignments,key)?this.data.assignments[key]:null;
  if(!id&&this.catalog&&Object.keys(this.data.assignments).length<4096){
   const list=this.catalog.buckets.get(n.sex+':'+n.role)||[];
   const start=list.length?streamSeed(this.root,'npc-profile:'+key)%list.length:0;
   for(let i=0;i<list.length;i++){const candidate=list[(start+i)%list.length];if(!this.used.has(candidate)){id=candidate;this.used.add(id);break;}}
   this.data.assignments[key]=id||'legacy';
  }
  n.profileId=id&&id!=='legacy'?id:null;
  n.profile=n.profileId?this.catalog?.byId.get(n.profileId)||null:null;
  return n.profile;
 }
 toJSON(){return this.data?{version:this.data.version,assignments:{...this.data.assignments}}:null;}
}
// Adaptadores neutros em 50. A segurança urgente, as regras físicas e a
// identidade narrativa original permanecem autoridades.
const normalized=v=>Number.isFinite(v)?(Math.max(0,Math.min(100,v))-50)/50:0;
export function profileFactor(n,attr,limit=.1){return 1+normalized(n.profile?.atributos?.[attr])*limit;}
export function profileTraits(n,base){
 const p=n.profile?.personalidade;if(!p)return {...base};
 const map={sociability:'sociabilidade',patience:'paciencia',caution:'desconfianca',curiosity:'curiosidade',diligence:'disciplina'};
 return Object.fromEntries(Object.entries(base).map(([k,v])=>[k,Math.max(0,Math.min(1,v+normalized(p[map[k]])*.10))]));
}
export function profileSenses(n,base){
 if(!n.profile)return base;
 return {...base,vision:base.vision*profileFactor(n,'visao',.15),hearing:base.hearing*profileFactor(n,'audicao',.15)};
}

// Nível catalogado de 0 a 5; ausência de habilidade não significa nível zero.
// Não altera profissão, fontes, requisitos ou habilidades do jogador.
export function profileSkill(n,keys){
 const skills=n?.profile?.habilidades;
 if(!skills)return null;
 for(const key of keys){
  const v=skills[key];
  if(Number.isInteger(v)&&v>=0&&v<=5)return v;
 }
 return null;
}
export function profileHabit(n,id){return Array.isArray(n?.profile?.habitos)&&n.profile.habitos.includes(id);}
