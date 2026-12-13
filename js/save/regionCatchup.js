// Replay agregado SOMENTE na reentrada de uma região arquivada. Nenhum frame,
// caminho, dano ao jogador ou carregamento simultâneo de outra região.
import {GameClock} from '../core/clock.js';
import {weatherAt} from '../data/weather.js';
import {mulberry32} from '../world/noise.js';
import {streamSeed} from '../world/seed.js';
import {abstractAgents} from './agentState.js';
import {advanceSociety,applySocietyChange} from '../systems/villageSociety.js';
import {renewWildlife} from '../systems/ecology.js';
import {FISH} from '../data/items.js';
const DAY=1440,WINDOW=7*DAY;
export function absenceWindows(from,to){
 if(!Number.isFinite(from)||!Number.isFinite(to)||from<0||to<=from)return [];
 return to-from<=2*WINDOW?[[from,to]]:[[from,from+WINDOW],[to-WINDOW,to]];
}
export function replayRegionalAbsence(g,from,to){
 const windows=absenceWindows(from,to);
 if(!windows.length||g.clock.minutes!==to||g.cave)return null;
 const clock=g.clock,weather=g.weather.now,rng=g.rng,npcActive=g._npcActive;
 const elapsed=to-from,report={elapsed,simulated:0,steps:0,renewed:0};
 // Fornos são determinísticos e consomem somente a fila já paga.
 g.furnaces.update(elapsed);
 g.clock=new GameClock(from);g._npcActive=new Set();g.rng=mulberry32(streamSeed(g.world.code,'absence:'+from+':'+to));
 try{
   for(const [begin,end] of windows){
     g.clock.setMinutes(begin);
     // Num intervalo longo, os dias intermediários são aproximados pela
     // simulação final de estado. Não conceder produção inventada no salto.
     for(const n of g.npcs||[])n._abstractPending=0;
     g._abstractT=0;
     for(let t=begin;t<end;){
       const next=Math.min(end,t+60,(Math.floor(t/1440)+1)*1440),dt=next-t;
       if(!(dt>0))break;
       g.clock.setMinutes(next);g.fauna.hour=g.clock.hour;g.fauna.night=g.clock.isNight;g.fauna.season=g.clock.info.season;g.weather.now=weatherAt(g.world.key||g.world.code,(t+next)/2,g.weather.graceUntil);
       const burning=g.fires.list.filter(f=>f.lit&&f.saltLeft>0).map(f=>({f,fuel:f.fuel,covered:f.kind==='fogao'||!!f.scene||g.shelterAt(f.x,f.y-2)==='abrigo'}));
       g.fires.update(dt,g.weather.now,f=>g.shelterAt(f.x,f.y-2)==='abrigo');
       for(const {f,fuel,covered} of burning){
         const burned=fuel-f.fuel,mins=burned/(covered||g.weather.now.rain<=.05?1:2);
         if(mins>0){f.saltLeft=Math.max(0,f.saltLeft-mins);if(!f.saltLeft)f.salt=FISH.SALT_OUT;}
       }
       // Usa regras agrícolas vigentes, sem inventar cheias retrospectivas.
       g.farmStep(dt,{skipFlood:true});
       abstractAgents(g,dt,{forceNpc:true,regional:true});
       for(const v of g.villages||[]){advanceSociety(g,v,next);applySocietyChange(g,v,next,{absent:true});}
       report.steps++;report.simulated+=dt;t=next;
     }
   }
 }finally{
   g.clock=clock;g.weather.now=weather;g.rng=rng;g._npcActive=npcActive;
   g._abstractT=0;for(const n of g.npcs||[])n._abstractPending=0;
 }
 // Recarga natural de territórios (somente vagas da caça renovável).
 report.renewed=renewWildlife(g,{absent:true});
 for(const [id,until] of g.fauna.foodCooldown||[])if(until<=to)g.fauna.foodCooldown.delete(id);
 g.applyCalendar();g.weather.update(to,0);
 return report;
}
