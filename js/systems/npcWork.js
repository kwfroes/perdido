// Economia de trabalho local. Recursos pertencem à vila, nunca ao jogador.
// Cada lote passa pelo inventário do trabalhador antes de entrar na despensa.
import {habitatFactor,rainRecharge} from './communityHabitat.js';
import {profileSkill,profileHabit} from './npcProfiles.js';
import {streamSeed} from '../world/seed.js';
export const WORK_LIMIT=3;
export const GOODS={argila:{label:"argila",bucket:"argila",icon:"argila"},erva:{label:'erva',bucket:'erva',icon:'erva'},cataplasma:{label:'cataplasma',bucket:'cataplasma',icon:'cataplasma'},mandioca:{label:'mandioca',bucket:'food',icon:'mandioca'},peixe:{label:'peixe',bucket:'food',icon:'file_peixe'},carne:{label:'carne',bucket:'food',icon:'carne_teiu'},agua:{label:'água',bucket:'water',icon:'cabaca_cheia'},fibra:{label:'fibra',bucket:'fibra',icon:'fibra'},corda:{label:'corda',bucket:'corda',icon:'corda'}};
const JOBS={clay_bank:{good:"argila",tool:null,seconds:14,capacity:4,renewMinutes:180},herb_grove:{good:'erva',tool:null,seconds:12,capacity:8,renewMinutes:90},healer_station:{good:'cataplasma',tool:null,seconds:15,capacity:0},farm:{good:'mandioca',tool:'enxada_pedra',seconds:12,capacity:8},fishing_spot:{good:'peixe',tool:'vara',seconds:12,capacity:8},hunting_area:{good:'carne',tool:'lanca_pedra',seconds:17,capacity:5},water_source:{good:'agua',tool:'cabaca',seconds:8,capacity:14,renewMinutes:30},fiber:{good:'fibra',tool:'facao_ferro',seconds:10,capacity:8},workbench:{good:'corda',tool:null,seconds:10,capacity:0}};
// A prática reduz o tempo e desgaste, sem alterar o custo dos insumos.
// A ausência de habilidade preserva exatamente o comportamento anterior.
const JOB_SKILLS={
 farm:['agricultura'], fishing_spot:['pesca'], hunting_area:['caca','rastreamento'],
 fiber:['coleta'], water_source:['coleta'], clay_bank:['coleta'],
 herb_grove:['herbologia','coleta'], healer_station:['preparo_remedios','cura'],
 workbench:['artesanato']
};
export function workSkillFactor(n,job){
 const level=profileSkill(n,JOB_SKILLS[job]||[]);
 return level===null?1:1+(2.5-level)*.06;
}
export function workWear(n,job){return Math.max(1,Math.round((n.village?.ecology&&job==='water_source'?6:12)*workSkillFactor(n,job)));}
// A capacidade pertence à infraestrutura, não ao número de moradores do instante.
// Assim, uma migração ou restauração do roster não apaga a reserva da cisterna.
const homes=v=>Math.max(1,Math.min(12,v.houses?.length||v.places?.houses?.length||Math.ceil((v.residents||1)/2)));
const scale=v=>v.ecology?Math.max(1,homes(v)/2):1;
export function siteCapacity(v,job){
 const j=JOBS[job];if(!j?.capacity)return 0;
 if(!v.ecology)return j.capacity;
 if(job==='water_source'&&v.ecology.water==='rain')return Math.max(70,homes(v)*140);
 if(job==='water_source'&&v.ecology.water==='melt')return Math.max(j.capacity,homes(v)*12);
 return Math.ceil(j.capacity*scale(v));
}
const num=(v,max)=>Number.isFinite(v)?Math.max(0,Math.min(max,v)):0;
export function restoreWork(raw){
  const out={cargo:{},tools:{},produced:num(raw?.produced,1e9),delivered:num(raw?.delivered,1e9)};
  if(JOBS[raw?.repairJob]?.tool)out.repairJob=raw.repairJob;
  let left=WORK_LIMIT;
  for(const k of Object.keys(GOODS)){const count=Math.min(left,Math.floor(num(raw?.cargo?.[k],WORK_LIMIT)));if(count){out.cargo[k]=count;left-=count;}}
  for(const tool of new Set(Object.values(JOBS).map(j=>j.tool).filter(Boolean)))if(Number.isFinite(raw?.tools?.[tool]))out.tools[tool]=num(raw.tools[tool],100);
  return out;
}
export function workOf(n){return n.work ||= restoreWork(null);}
export function cargoCount(n){return Object.values(workOf(n).cargo).reduce((s,v)=>s+v,0);}
export function workJob(n,place){return place==='hunting_area'&&n.role==='artesao'?'fiber':place==='workbench'&&n.role!=='artesao'?null:JOBS[place]?place:null;}
export function workTool(n,place){return JOBS[workJob(n,place)]?.tool||null;}
export function condition(n,job){const t=JOBS[job]?.tool;return t?(workOf(n).tools[t]??100):100;}
export function toolForJob(n,job){const t=JOBS[job]?.tool;if(t)workOf(n).tools[t]??=100;return t;}
export function repairWork(n,seconds){const w=workOf(n);for(const t of Object.keys(w.tools))w.tools[t]=Math.min(100,w.tools[t]+seconds*5);}
export function materialStock(v){return v.materials ||= {fibra:0,corda:0};}
export function restoreVillageWork(v,raw,now){
  v.materials={fibra:Math.floor(num(raw?.materials?.fibra,100)),corda:Math.floor(num(raw?.materials?.corda,100))};for(const k of ['erva','argila','cataplasma','madeira'])if(raw?.materials?.[k]!=null)v.materials[k]=Math.floor(num(raw.materials[k],100));v.workSites={};
  for(const [k,j] of Object.entries(JOBS)){const s=raw?.sites?.[k];if(j.capacity&&s&&Number.isFinite(s.units)&&Number.isFinite(s.at))v.workSites[k]={units:num(s.units,siteCapacity(v,k)),at:Math.max(0,Math.min(now,s.at))};}
}
function site(v,job,now){const j=JOBS[job];v.workSites ||= {};const cap=siteCapacity(v,job);const s=v.workSites[job] ||= {units:job==='water_source'&&v.ecology?.water==='rain'?j.capacity:cap,at:now};const delta=Math.max(0,now-s.at),mode=job==='water_source'?v.ecology?.water:null;
  const gain=mode==='rain'?rainRecharge(v.ecology.key,s.at,now)*homes(v)*3:delta*scale(v)/((mode==='melt'?60:j.renewMinutes||90)*habitatFactor(v,job));s.units=Math.min(cap,s.units+gain);s.at=Math.max(now,s.at);return s;}
export function canProduce(n,job,now){const j=JOBS[job];if(!j||cargoCount(n)>=WORK_LIMIT||condition(n,job)<12)return false;if(job==='healer_station'){const s=materialStock(n.village);return (s.erva||0)>=2&&(s.argila||0)>=1;}return job==='workbench'?materialStock(n.village).fibra>=1:site(n.village,job,now).units>=1;}
// Atomic: one source unit -> one carried item; crafting consumes delivered fibre.
// Coleta para a necessidade pessoal usa a mesma fonte finita (porções simples, à mão).
export function collectForNeed(n,job,now){if(!JOBS[job]?.capacity)return false;const s=site(n.village,job,now);if(s.units<1)return false;s.units--;return true;}
export function produce(n,job,now){if(!canProduce(n,job,now))return false;const j=JOBS[job],w=workOf(n),t=toolForJob(n,job);
  if(job==='healer_station'){const s=materialStock(n.village);s.erva-=2;s.argila--;}else if(job==='workbench')materialStock(n.village).fibra--;else site(n.village,job,now).units--;
  if(t)w.tools[t]=Math.max(0,w.tools[t]-workWear(n,job));w.cargo[j.good]=(w.cargo[j.good]||0)+1;w.produced++;return true;
}
function bucket(v,k){const b=GOODS[k].bucket;const s=b==='food'||b==='water'?v.pantry:materialStock(v);s[b]??=0;return [s,b];}
export function canDeliver(n){return Object.keys(workOf(n).cargo).some(k=>{const [s,b]=bucket(n.village,k);return s[b]<=99;});}
export function deliver(n){const w=workOf(n);let count=0;for(const [k,qty] of Object.entries(w.cargo)){const [s,b]=bucket(n.village,k),q=Math.min(qty,Math.max(0,Math.floor(100-s[b])));s[b]+=q;count+=q;if(q===qty)delete w.cargo[k];else w.cargo[k]-=q;}w.delivered+=count;return count;}
// Estoque-alvo para atravessar intervalos sem produção: metas de trabalho,
 // não reservas intocáveis nem unidades gratuitas. Limites reais continuam 100.
export function supplyTargets(v){return {water:Math.min(100,Math.max(3,v.residents*(v.ecology?5:3))),food:Math.min(100,Math.max(3,v.residents*(v.ecology?3:2)))};}
export function canEmergencyCollect(need,storm,raining=true){return need>=(raining?90:75)&&!storm;}
// Sob chuva moderada, apenas trabalho essencial já agendado, com fonte
// finita e despensa crítica. Trovoadas/chuva forte suspendem a produção.
export function rainSubsistence(n,task,storm=false){
  if(storm||task.type!=='work')return false;
  const job=workJob(n,task.place),p=n.village.pantry,N=n.village.residents;
  return job==='water_source'?p.water<Math.max(3,N*(n.village.ecology?2:1)):
    ['farm','fishing_spot','hunting_area'].includes(job)&&p.food<Math.max(3,N*(n.village.ecology?1:.65));
}
// Preferência por abastecer uma vila carente, sem abolir a jornada e as folgas.
export function workTask(n,routine,now){if(routine.type!=='work')return routine;const v=n.village;
  let place=routine.place;if(n.role==='curandeiro'&&place==='healer_station'){const s=materialStock(v);if((s.erva||0)<2)place='herb_grove';else if((s.argila||0)<1&&v.places?.clay_bank)place='clay_bank';}if(n.role==='artesao'&&place==='workbench'&&materialStock(v).fibra<1)place='hunting_area';
  if(n.role==='morador'||n.role==='agricultor'){
    const target=supplyTargets(v),waterLow=v.pantry.water<target.water,foodLow=v.pantry.food<target.food;
    if(waterLow&&foodLow)place=n.role==='agricultor'?'farm':'water_source';
    else if(waterLow)place='water_source';else if(foodLow)place='farm';
  }
  // Pescadores aproveitam o turno no cais (sem produção própria) para
  // abastecer a vila, sem abandonar pesca nem folga.
  if(n.role==='pescador'&&place==='dock'&&v.pantry.water<supplyTargets(v).water)place='water_source';
  if(n.role==='cacador'&&place==='workbench'&&v.pantry.food<Math.max(3,v.residents))place='hunting_area';
  else if(n.role==='cacador'&&place==='workbench'&&v.pantry.water<Math.max(3,v.residents))place='water_source';
  if(n.role==='artesao'&&routine.place==='hunting_area'&&v.pantry.water<Math.max(3,v.residents)&&v.pantry.food>=Math.max(3,v.residents))place='water_source';
  // Na V7, trabalhadores não essenciais alternam tarefas quando a sede ameaça
  // a vila; pescadores e agricultores preservam a comida se ambas faltarem.
  if(v.ecology&&['morador','agricultor','pescador','cacador','artesao'].includes(n.role)){
    const criticalWater=v.pantry.water<Math.max(3,v.residents*2),criticalFood=v.pantry.food<Math.max(3,v.residents*1.5);
    const foodJob=['farm','fishing_spot','hunting_area'].includes(workJob(n,place))&&n.role!=='artesao';
    if(criticalWater&&(!criticalFood||!foodJob))place='water_source';
    else if(criticalFood&&!criticalWater&&!foodJob)place=n.role==='pescador'?'fishing_spot':n.role==='cacador'?'hunting_area':'farm';
  }
  // Aldeias minúsculas têm só um ou dois produtores. O líder pode ajudar
  // na hora já reservada à bancada, nunca em atendimento, visita ou descanso.
  if(v.ecology&&v.residents<=5&&n.role==='lider'&&routine.place==='workbench'){
    const {water,food}=v.pantry,N=v.residents;
    if(water<N||food<N)place=water/2<=food/1.5?'water_source':'farm';
  }
  const job=workJob(n,place);const w=workOf(n);
  const shortage=v.pantry.water<Math.max(3,v.residents*2)||v.pantry.food<Math.max(3,v.residents);
  const preventive=!shortage&&profileHabit(n,'organizar_ferramentas');
  if(job&&JOBS[job]?.tool&&condition(n,job)<(preventive?24:12))w.repairJob=job;
  if(w.repairJob&&condition(n,w.repairJob)<85)return {place:'workbench',type:'repair'};
  delete w.repairJob;
  return place===routine.place?routine:{place,type:'work'};
}
export function workSeconds(job,n){return (JOBS[job]?.seconds??Infinity)*workSkillFactor(n,job)*habitatFactor(n.village||{},job)*(n.village?.ecology&&job==='water_source'?.7:1);}
// LOD: lotes inteiros, sem inventar trajeto detalhado nem duplicar carga já coletada.
export function abstractWork(n,task,now,elapsed,raining,storm=false){
  if(cargoCount(n))deliver(n);
  const rainWork=raining&&rainSubsistence(n,task,storm);
  if(raining&&!rainWork||task.type==='repair'||task.type==='work'&&task.place==='workbench'&&n.role!=='artesao'){repairWork(n,elapsed*0.5);return;}
  if(task.type!=='work')return;
  const job=workJob(n,task.place);if(!job)return;
  // Durante a recuperação de reservas, até dois lotes por hora de trabalho
  // em tempo seco; na V7 até três (dois sob chuva moderada essencial). Cada lote consome fonte, desgaste e vaga.
  const urgentWater=job==='water_source'&&n.village.pantry.water<Math.max(3,n.village.residents);
  const reserve=supplyTargets(n.village),bucket=GOODS[JOBS[job].good].bucket;
  const replenish=(bucket==='water'||bucket==='food')&&n.village.pantry[bucket]<reserve[bucket];
  const base=Math.min(WORK_LIMIT,Math.floor(elapsed/(replenish?(rainWork?(n.village.ecology?30:60):(n.village.ecology?20:30)):60)));
  // Arredondamento determinístico por trabalhador/hora: preserva a média da
  // abstração, sem acumular créditos invisíveis ou aumentar o limite de carga.
  // A falta crítica de água mantém a frequência mínima original.
  const expected=Math.min(WORK_LIMIT,base/(urgentWater?1:workSkillFactor(n,job)*habitatFactor(n.village,job)));
  const whole=Math.floor(expected), fraction=expected-whole;
  const rng=fraction>0?streamSeed(String(n.seed??n.id??0),'work-lod:'+job+':'+Math.floor(now/60))/4294967296:1;
  const batches=whole+(rng<fraction?1:0);
  for(let i=0;i<batches;i++){if(!produce(n,job,now))break;deliver(n);}
}
export function cargoLabel(n){return Object.entries(workOf(n).cargo).map(([k,q])=>`${q} ${GOODS[k].label}`).join(', ');}
