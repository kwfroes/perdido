// Economia de trabalho local. Recursos pertencem à vila, nunca ao jogador.
// Cada lote passa pelo inventário do trabalhador antes de entrar na despensa.
export const WORK_LIMIT=3;
export const GOODS={mandioca:{label:'mandioca',bucket:'food',icon:'mandioca'},peixe:{label:'peixe',bucket:'food',icon:'file_peixe'},carne:{label:'carne',bucket:'food',icon:'carne_teiu'},agua:{label:'água',bucket:'water',icon:'cabaca_cheia'},fibra:{label:'fibra',bucket:'fibra',icon:'fibra'},corda:{label:'corda',bucket:'corda',icon:'corda'}};
const JOBS={farm:{good:'mandioca',tool:'enxada_pedra',seconds:12,capacity:8},fishing_spot:{good:'peixe',tool:'vara',seconds:12,capacity:8},hunting_area:{good:'carne',tool:'lanca_pedra',seconds:17,capacity:5},water_source:{good:'agua',tool:'cabaca',seconds:8,capacity:14,renewMinutes:30},fiber:{good:'fibra',tool:'facao_ferro',seconds:10,capacity:8},workbench:{good:'corda',tool:null,seconds:10,capacity:0}};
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
  v.materials={fibra:Math.floor(num(raw?.materials?.fibra,100)),corda:Math.floor(num(raw?.materials?.corda,100))};v.workSites={};
  for(const [k,j] of Object.entries(JOBS)){const s=raw?.sites?.[k];if(j.capacity&&s&&Number.isFinite(s.units)&&Number.isFinite(s.at))v.workSites[k]={units:num(s.units,j.capacity),at:Math.max(0,Math.min(now,s.at))};}
}
function site(v,job,now){const j=JOBS[job];v.workSites ||= {};const s=v.workSites[job] ||= {units:j.capacity,at:now};s.units=Math.min(j.capacity,s.units+Math.max(0,now-s.at)/(j.renewMinutes||90));s.at=Math.max(now,s.at);return s;}
export function canProduce(n,job,now){const j=JOBS[job];if(!j||cargoCount(n)>=WORK_LIMIT||condition(n,job)<12)return false;return job==='workbench'?materialStock(n.village).fibra>=1:site(n.village,job,now).units>=1;}
// Atomic: one source unit -> one carried item; crafting consumes delivered fibre.
// Coleta para a necessidade pessoal usa a mesma fonte finita (porções simples, à mão).
export function collectForNeed(n,job,now){if(!JOBS[job]?.capacity)return false;const s=site(n.village,job,now);if(s.units<1)return false;s.units--;return true;}
export function produce(n,job,now){if(!canProduce(n,job,now))return false;const j=JOBS[job],w=workOf(n),t=toolForJob(n,job);
  if(job==='workbench')materialStock(n.village).fibra--;else site(n.village,job,now).units--;
  if(t)w.tools[t]=Math.max(0,w.tools[t]-12);w.cargo[j.good]=(w.cargo[j.good]||0)+1;w.produced++;return true;
}
function bucket(v,k){const b=GOODS[k].bucket;return [b==='food'||b==='water'?v.pantry:materialStock(v),b];}
export function canDeliver(n){return Object.keys(workOf(n).cargo).some(k=>{const [s,b]=bucket(n.village,k);return s[b]<=99;});}
export function deliver(n){const w=workOf(n);let count=0;for(const [k,qty] of Object.entries(w.cargo)){const [s,b]=bucket(n.village,k),q=Math.min(qty,Math.max(0,Math.floor(100-s[b])));s[b]+=q;count+=q;if(q===qty)delete w.cargo[k];else w.cargo[k]-=q;}w.delivered+=count;return count;}
// Preferência por abastecer uma vila carente, sem abolir a jornada e as folgas.
export function workTask(n,routine,now){if(routine.type!=='work')return routine;const v=n.village;
  let place=routine.place;if(n.role==='artesao'&&place==='workbench'&&materialStock(v).fibra<1)place='hunting_area';
  if(n.role==='morador'||n.role==='agricultor'){
    const waterLow=v.pantry.water<Math.max(3,v.residents*2),foodLow=v.pantry.food<Math.max(3,v.residents);
    if(waterLow&&foodLow)place=n.role==='agricultor'?'farm':'water_source';
    else if(waterLow)place='water_source';else if(foodLow)place='farm';
  }
  // Pescadores aproveitam o turno no cais (sem produção própria) para
  // abastecer a vila, sem abandonar pesca nem folga.
  if(n.role==='pescador'&&place==='dock'&&v.pantry.water<Math.max(3,v.residents*2))place='water_source';
  const job=workJob(n,place);const w=workOf(n);if(job&&condition(n,job)<12)w.repairJob=job;
  if(w.repairJob&&condition(n,w.repairJob)<85)return {place:'workbench',type:'repair'};
  delete w.repairJob;
  return place===routine.place?routine:{place,type:'work'};
}
export function workSeconds(job){return JOBS[job]?.seconds??Infinity;}
// LOD: lotes inteiros, sem inventar trajeto detalhado nem duplicar carga já coletada.
export function abstractWork(n,task,now,elapsed,raining){
  if(cargoCount(n))deliver(n);if(raining||task.type==='repair'||task.type==='work'&&task.place==='workbench'&&n.role!=='artesao'){repairWork(n,elapsed*0.5);return;}
  if(task.type!=='work')return;
  const job=workJob(n,task.place);if(!job)return;
  // Uma jornada horária pode carregar duas cabaças quando falta água;
  // cada uma ainda consome uma unidade da fonte, desgaste e vaga.
  const urgentWater=job==='water_source'&&n.village.pantry.water<Math.max(3,n.village.residents);
  const batches=Math.min(WORK_LIMIT,Math.floor(elapsed/(urgentWater?30:60)));for(let i=0;i<batches;i++){if(!produce(n,job,now))break;deliver(n);}
}
export function cargoLabel(n){return Object.entries(workOf(n).cargo).map(([k,q])=>`${q} ${GOODS[k].label}`).join(', ');}
