// Bancos de ostras são sinais determinísticos da fauna, não objetos removíveis.
// A coleta deixa parte do banco vivo. Só o prazo regional vai para delta.harvest.
import {allowsHand} from './activeHand.js';
import {lineOfSight} from '../engine/perception.js';
import {streamSeed} from '../world/seed.js';
import {FISH} from '../data/items.js';
import {TILE as T,TERRAIN as TR,WATER_KIND as WK} from '../world/constants.js';
export const oysterKey=e=>'ostras:'+Math.round(e.x)+':'+Math.round(e.y);
export const oysterReadyAt=(g,e)=>Number(g.delta.harvest.get(oysterKey(e)))||0;
export const oysterDepleted=(g,e)=>oysterReadyAt(g,e)>g.clock.minutes;
export function oysterAction(g,e){
 const info=why=>({kind:'catchInfo',label:'Banco de ostras',why});
 if(!g.fauna.props.includes(e)||e.kind!=='oyster_bed')return info('Banco indisponível.');
 if(g.harborWalkable?.(e.x,e.y-1))return info('Banco coberto pela plataforma.');
 if(oysterDepleted(g,e))return info('Ainda crescendo. Volte em '+Math.max(1,Math.ceil((oysterReadyAt(g,e)-g.clock.minutes)/1440))+' dia(s).');
 if(!g.tide?.active||g.tide.info.stage!==0||g.tideDepthAt(e.x,e.y))return info('Espere a maré baixa.');
 if(!g.items.adaga||!allowsHand(g,'adaga'))return info('Use uma adaga para soltar as ostras maiores.');
 const p=g.player;
 if(!g.huntingAllowed()||p.wading||p.inWater||Math.hypot(p.x-e.x,p.y-e.y)>30||!lineOfSight(g.collision,p.x,p.y-2,e.x,e.y-2))return info('Aproxime-se por terra firme.');
 return {kind:'oysterHarvest',label:'Colher ostras maduras'};
}
export function harvestOysters(g,e){
 const a=oysterAction(g,e);if(a.kind!=='oysterHarvest'){g.toast(a.why,2.5);return true;}
 const days=3+streamSeed(g.world.code,oysterKey(e)+':'+Math.floor(g.clock.minutes/1440))%3;
 g.delta.harvest.set(oysterKey(e),String(g.clock.minutes+days*1440));
 g.give('ostra_crua',2);g.gain('coleta',8);g.toast('Colheu 2 ostras maduras. As pequenas ficaram no banco.',3);g.mark('ostras');return true;
}
// A água salobra é uma camada sobre os tipos de água anteriores.
// Não cria um novo WATER_KIND nem altera potabilidade, hidrologia ou saves.
export function fishAt(g,spot){
 const w=g.world,tx=Math.floor(spot.x/T),ty=Math.floor(spot.y/T),i=ty*w.W+tx;
 if(tx>=0&&ty>=0&&tx<w.W&&ty<w.H&&w.terrain[i]===TR.WATER&&w.brackish?.[i])
   return g.tide?.info.stage===2||g.tide?.info.stage===1&&g.tide.info.rising?FISH.robalo:FISH.tainha;
 if(w.coldInfo?.land&&tx>=0&&ty>=0&&tx<w.W&&ty<w.H&&w.terrain[i]===TR.WATER&&[WK.RIVER,WK.FORD,WK.LAKE].includes(w.waterKind?.[i])&&!w.brackish?.[i])return FISH.truta;
 return FISH[spot.kind]||FISH[WK.SEA];
}
