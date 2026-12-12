// Capturas reais do motor do Perdido (sem montagem), para a apresentação pública.
// Requer skia-canvas usado nos testes browserless. Saída PNG em SHOTS ou /tmp.
import fs from 'node:fs';
process.env.W='1280';process.env.H='720';process.env.CODE='V5-E-1808-1997';
const {G,shot}=await import('../tests/browserless/harness.mjs');
const {Session}=await import('../js/game/session.js');
const {generateWorld}=await import('../js/world/index.js');
const {parseCode}=await import('../js/world/seed.js');
const {regionCode}=await import('../js/world/regions.js');
const {TERRAIN:TR,ZONE,COLD}=await import('../js/world/constants.js');
const cold=await generateWorld(parseCode(regionCode(G.world.code,'O')).code);
const S=new Session({world:cold,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},deferBindings:true});
const tile=(w,x,y)=>Math.floor((y-1)/32)*w.W+Math.floor(x/32);
function select(s,predicate,score){
 const w=s.world;let best=null,bs=-Infinity;
 for(let y=10;y<w.H-10;y+=2)for(let x=10;x<w.W-10;x+=2){
  const i=y*w.W+x;if(!predicate(w,i))continue;
  const p={x:x*32+16,y:y*32+22};
  if(!s.footFreeOnLand(p.x,p.y))continue;
  let water=0,land=0;for(let dy=-4;dy<=4;dy++)for(let dx=-7;dx<=7;dx++){
   if(w.terrain[i+dy*w.W+dx]===TR.WATER)water++;else land++;
  }
  const obs=s.index.near(p.x-205,p.y-110,p.x+205,p.y+130,[]);
  const fauna=s.fauna.animals.filter(a=>Math.abs(a.x-p.x)<215&&Math.abs(a.y-p.y)<125&&s.fauna.present(a));
  const v=score({w,i,p,water,land,obs,fauna});
  if(v>bs){best=p;bs=v;}
 }
 if(!best)throw Error('nenhum cenário');
 return best;
}
async function capture(s,name,pos,day=12,hour=12){
 s.clock.setMinutes(day*1440+hour*60);s.applyCalendar();s.weather.force='clear';s.weather.update(s.clock.minutes,0);
 Object.assign(s.player,{...pos,swimming:false,wading:false,inWater:false,facing:'down'});
 s.vitals.heal();s.state.toast=null;s.state.hintTime=0;s.camera.snapTo(...s.camTarget(),s.renderer.width,s.renderer.height);
 s.render();await shot('landing-'+name);
}
G.clock.setMinutes(12*1440+12*60);G.applyCalendar();
const trees=o=>/^tree_|^bush_/.test(o.type);
const tropical=select(G,(w,i)=>w.terrain[i]!==TR.WATER&&w.zone[i]===0,({water,obs,fauna})=>-Math.abs(water-45)*.55+Math.min(14,obs.filter(trees).length)*1.1+fauna.length*6);
await capture(G,'mata',tropical);
const dry=select(G,(w,i)=>w.zone[i]===ZONE.CAATINGA&&w.terrain[i]!==TR.WATER,({water,obs,fauna})=>-water*.5+Math.min(14,obs.filter(o=>/catingueira|juazeiro|umbu|mandacaru|palmat/.test(o.type)).length)*3+fauna.length*5);
await capture(G,'caatinga',dry,65);
const mangue=select(G,(w,i)=>w.zone[i]===ZONE.MANGUE&&w.terrain[i]!==TR.WATER,({water,obs,fauna})=>-Math.abs(water-55)*.5+obs.filter(o=>/^tree_mangue/.test(o.type)).length*3+fauna.filter(a=>['uca','aratu','guaiamum'].includes(a.species)).length*5);
await capture(G,'mangue',mangue);
S.clock.setMinutes(60*1440+12*60);S.applyCalendar();
const serra=select(S,(w,i)=>w.cold[i]>=COLD.FROST,({w,i,obs,fauna,water})=>-water*.4+obs.filter(o=>/tree_araucaria/.test(o.type)).length*3+fauna.filter(a=>['veado_campeiro','gralha_azul','graxaim_do_campo'].includes(a.species)).length*7+(w.cold[i]===COLD.SNOW?5:0));
await capture(S,'serra',serra,60);
const coast=select(S,(w,i)=>w.cold[i]===COLD.COAST,({water,fauna})=>-Math.abs(water-60)*.5+fauna.filter(a=>a.species==='pinguim_magalhaes').length*12);
await capture(S,'pinguins',coast,60);
for(const q of [G,S]){q.terminal.dispose();q.cmd.dispose();}
console.log('capturas',tropical,dry,mangue,serra,coast);
