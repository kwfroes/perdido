// Marés sem alterar a semente, o terreno-base ou o fingerprint.
// Dois ciclos por dia de jogo, sincronizados pelo código raiz e relógio global.
import {TERRAIN as TR,TILE as T} from './constants.js';
import {streamSeed} from './seed.js';
export const TIDE_PERIOD=720;
const CARD=[[1,0],[-1,0],[0,1],[0,-1]];
export function tideAt(minutes,root){
 const offset=streamSeed(root,'mare-v1')%TIDE_PERIOD;
 const phase=((minutes+offset)%TIDE_PERIOD+TIDE_PERIOD)%TIDE_PERIOD/TIDE_PERIOD;
 const level=(1-Math.cos(phase*2*Math.PI))/2,stage=level<.27?0:level<.72?1:2;
 return {phase,level,stage,rising:phase<.5,label:stage===0?'Baixa':stage===2?'Alta':phase<.5?'Enchente':'Vazante'};
}
// Previsão baseada nas mesmas fronteiras usadas por tideAt; minutos do jogo.
const LOW_EDGE=Math.acos(1-2*.27)/(2*Math.PI),HIGH_EDGE=Math.acos(1-2*.72)/(2*Math.PI);
export function tideForecast(info){
 const edges=[[LOW_EDGE,'Enchente'],[HIGH_EDGE,'Alta'],[1-HIGH_EDGE,'Vazante'],[1-LOW_EDGE,'Baixa']];
 const next=edges.find(([phase])=>phase>info.phase+1e-10);
 const [phase,label]=next||edges[0];
 return {label,minutes:Math.max(1,Math.ceil((phase-info.phase+(next?0:1))*TIDE_PERIOD))};
}
export class TideField {
 constructor(world,root=world.code,minutes=0){
  this.world=world;this.root=root;this.W=world.W;this.H=world.H;
  this.active=!!world.mangroveInfo?.land;this.info=tideAt(minutes,root);this.revision=0;
  if(!this.active)return;
  const N=this.W*this.H,w=world;this.tier=new Uint8Array(N);this.distance=[null,null,null];this.counts=[0,0,0];
  // Apenas margem em contato cardinal com água salobra. Uma segunda
  // faixa baixa pode alagar na preamar; nunca ilhas inteiras ou trilhas reservadas.
  const near=(i,f)=>this.neighbors(i).some(f);
  for(let i=0;i<N;i++)if(w.mangrove[i]===1&&!w.reserved?.[i]&&near(i,j=>!!w.brackish[j]))this.tier[i]=w.elev[i]<=.525?1:2;
  for(let i=0;i<N;i++)if(w.mangrove[i]===2&&!w.reserved?.[i]&&w.elev[i]<.535&&near(i,j=>this.tier[j]===1))this.tier[i]=2;
  // Distância pela faixa inundada à terra seca alcançável. Sem saída
  // geométrica, a pequena mancha fica fora da zona intermareal.
  for(let stage=1;stage<=2;stage++){
   const d=new Uint8Array(N).fill(255),q=new Int32Array(N);let head=0,tail=0;
   const wet=i=>this.tier[i]>0&&this.tier[i]<=stage;
   for(let i=0;i<N;i++)if(wet(i)&&near(i,j=>w.terrain[j]!==TR.WATER&&!wet(j))){d[i]=1;q[tail++]=i;}
   while(head<tail){const i=q[head++];for(const j of this.neighbors(i))if(wet(j)&&d[j]===255&&d[i]<254){d[j]=d[i]+1;q[tail++]=j;}}
   this.distance[stage]=d;
  }
  for(let i=0;i<N;i++)if(this.tier[i]&&this.distance[2][i]===255)this.tier[i]=0;
  for(let i=0;i<N;i++)for(let s=1;s<=2;s++)if(this.tier[i]&&this.tier[i]<=s&&this.distance[s][i]!==255)this.counts[s]++;
 }
 neighbors(i){const x=i%this.W,y=Math.floor(i/this.W),out=[];for(const [dx,dy] of CARD){const nx=x+dx,ny=y+dy;if(nx>=0&&ny>=0&&nx<this.W&&ny<this.H)out.push(ny*this.W+nx);}return out;}
 index(x,y){const tx=Math.floor(x/T),ty=Math.floor(y/T);return tx>=0&&ty>=0&&tx<this.W&&ty<this.H?ty*this.W+tx:-1;}
 update(minutes){if(!this.active)return false;const old=this.info.stage;this.info=tideAt(minutes,this.root);if(this.info.stage!==old){this.revision++;return true;}return false;}
 flooded(i){const s=this.info.stage;return !!(this.active&&s&&i>=0&&this.tier[i]&&this.tier[i]<=s&&this.distance[s][i]!==255);}
 potential(i){return !!this.tier?.[i];}
 depth(i){return this.flooded(i)?(this.info.stage===2&&this.tier[i]===1?2:1):0;}
 mud(i){return this.active&&this.world.mangrove[i]===1?.62:this.active&&this.world.mangrove[i]===2?.78:1;}
 // Quem já está na lâmina d'água pode sair por uma rota progressivamente
 // mais curta, mas quem está seco jamais entra por essa exceção.
 allows(from,to){if(!this.flooded(to))return true;if(!this.flooded(from))return false;return this.distance[this.info.stage][to]<=this.distance[this.info.stage][from];}
 exits(i){if(!this.flooded(i))return [];const d=this.distance[this.info.stage];return this.neighbors(i).filter(j=>this.world.terrain[j]!==TR.WATER&&(!this.flooded(j)||d[j]<d[i])).sort((a,b)=>(this.flooded(a)?d[a]:0)-(this.flooded(b)?d[b]:0));}
}
