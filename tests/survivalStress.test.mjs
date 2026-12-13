import assert from 'node:assert/strict';
import {Vitals,gearFactors} from '../js/systems/vitals.js';
import {CHARACTERS} from '../js/data/characters.js';
import {ITEMS} from '../js/data/items.js';
import {clockInfo} from '../js/data/calendar.js';
import {weatherAt} from '../js/data/weather.js';
import {climateAt,thermalExposure} from '../js/systems/thermal.js';
import {ARRIVAL_GRACE} from '../js/game/arrival.js';
import {validateSave} from '../js/save/saveData.js';
// Roundtrip do bloqueio de corrida entre 15% e 25%.
let v=new Vitals({}, {energy:10});v.update(0,2.5,{});assert.equal(v.energy,20);assert(v.tired);
let r=new Vitals({},v.toJSON());assert(r.tired);r.update(0,1.5,{});assert(!r.tired);
assert(!new Vitals({}, {energy:20}).tired);assert(!new Vitals({}, {energy:30,tired:true}).tired);
const raw={version:1,code:'V5-E-TESTE',fingerprint:'abcd1234',clock:{minutes:390},player:{x:100,y:100},delta:{},vitals:v.toJSON()};
assert(validateSave(raw).ok);assert(!validateSave({...raw,vitals:{...raw.vitals,tired:'true'}}).ok);
// Cataplasma dura somente os minutos restantes, não o sono inteiro.
const poisoned={hp:100,poison:150,poultice:10,hunger:45};
const a=new Vitals({},poisoned),b=new Vitals({},poisoned);
a.rest(240);b.rest(10);b.rest(230);
assert(Math.abs(a.poison-b.poison)<1e-8);assert(Math.abs(a.hp-b.hp)<1e-8);assert.equal(a.poultice,0);assert(a.poison>90&&a.poison<93);
const c=new Vitals({},poisoned),d=new Vitals({},poisoned);c.update(20,0,{});d.update(10,0,{});d.update(10,0,{});assert(Math.abs(c.poison-d.poison)<1e-8);
// Simulação de vitais com políticas controladas; NÃO demonstra que o
// jogador real encontra comida nem constitui recomendação de balanceamento.
const profiles=[['mata',{W:1,H:1,zone:[0]}],['caatinga',{W:1,H:1,zone:[1]}],['frio',{W:1,H:1,zone:[3],cold:[4],coldAltitude:[255]}]];
let totals=[];
for(const [id,ch] of Object.entries(CHARACTERS))for(const [zone,world] of profiles)for(const seed of ['V5-E-QA-0001','V5-E-QA-0002','V5-E-QA-0003']){
 let x=new Vitals(ch.traits),mins=390,food=0,drink=0,lowestHp=x.hp,deathAt=null;
 // Simulação sem reposição; registra o instante e a causa, não impõe meta de sobrevivência.
 while(mins<390+7*1440&&!x.dead){
  const w=weatherAt(seed,mins,390+ARRIVAL_GRACE),ci=clockInfo(mins),cl=climateAt(world,16,24,ci,w);
  const env={night:ci.hour<6||ci.hour>=18,rain:w.rain>.05,storm:w.rain>.8,dry:zone==='caatinga',thermal:thermalExposure(cl,{rain:w.rain})};
  x.update(5,2.5,{},env);mins+=5;
 }if(x.dead)deathAt={hours:(mins-390)/60,cause:x.cause||'indefinida'};
 x=new Vitals(ch.traits);if(zone==='frio')x.gear=gearFactors({body:'casaco_couro',head:'gorro_couro',feet:'botas_couro'});
 let modelDeaths=0;
 for(let step=0;step<7*1440/5;step++){
  mins=390+step*5;const ci=clockInfo(mins),w=weatherAt(seed,mins,390+ARRIVAL_GRACE),cl=climateAt(world,16,24,ci,w);
  const night=ci.hour<6||ci.hour>=18;const sheltered=night||zone==='frio'||w.rain>.05;
  const act={moving:!sheltered,running:!sheltered&&step%12===0&&x.energy>35};
  const env={night,rain:!sheltered&&w.rain>.05,storm:!sheltered&&w.rain>.8,dry:zone==='caatinga',home:sheltered,thermal:thermalExposure(cl,{roof:sheltered?'interior':null,shade:zone==='caatinga',heat:zone==='frio'?.65:0,rain:sheltered?0:w.rain})};
  x.update(5,2.5,act,env);
  if(x.water<=65){x.drink('fresh');drink++}
  if(x.hunger<=65){x.eat(ITEMS.banana.food);food++}
  lowestHp=Math.min(lowestHp,x.hp);
  for(const [k,max] of Object.entries(x.max)){assert(Number.isFinite(x[k])&&x[k]>=0&&x[k]<=max,id+' '+zone+' '+k);}
  if(x.dead){modelDeaths++;break;}
 }
 totals.push({character:id,zone,seed,withoutSupplies:deathAt,controlled:{food,drink,lowestHp:Math.round(lowestHp),deaths:modelDeaths}});
}
console.log(JSON.stringify(totals));console.log('OK | '+totals.length+' cenários de 7 dias, 4 personagens, 3 climas, 3 sementes climáticas; vitais finitos, cansaço e cataplasma testados.');
