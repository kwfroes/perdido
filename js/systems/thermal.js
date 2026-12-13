// Equilíbrio térmico de jogo (0–100), não temperatura corporal em graus.
// 50 é neutro; clima e exposições formam um alvo, o corpo se aproxima gradualmente.
import {TILE,ZONE,COLD} from '../world/constants.js';
export const THERMAL_STATES=[
 {key:'hypothermia',label:'hipotermia',color:'#28549a',critical:true},
 {key:'cold',label:'com frio',color:'#68afd9'},
 {key:'comfort',label:'confortável',color:'#55a666'},
 {key:'hot',label:'com calor',color:'#e8b34e'},
 {key:'hyperthermia',label:'hipertermia',color:'#c54538',critical:true}
];
export const clampThermal=n=>Math.max(0,Math.min(100,n));
export const thermalState=n=>THERMAL_STATES[Math.min(4,Math.floor(clampThermal(n)/20))];
const clamp01=n=>Math.max(0,Math.min(1,n));
export function climateAt(world,x,y,clock,weather={}){
 const tx=Math.floor(x/TILE),ty=Math.floor((y-1)/TILE),i=tx>=0&&ty>=0&&tx<world.W&&ty<world.H?ty*world.W+tx:-1;
 const zone=world.zone?.[i]||0,cold=world.cold?.[i]||(world.cold?COLD.COAST:0),alt=(world.coldAltitude?.[i]||0)/255;
 // Máximo às 14h e mínimo às 2h. Cada zona recebe amplitude e sazonalidade próprias.
 const sun=(1+Math.cos((clock.hour-14)*Math.PI/12))/2,cloud=weather.cloud||0;
 const season=clock.season||0;
 let air,solar;
 if(cold){air=[0,10,7,2,-4][cold]+8*sun+[-1,-3,-5,1][season]-alt*3-2*cloud;solar=2*sun*(1-cloud);}
 else if(zone===ZONE.CAATINGA){air=23+11*sun+[0,1,3,1][season]-3*cloud;solar=5*sun*(1-cloud);}
 else {air=(zone===ZONE.MANGUE?24:23)+5*sun+[0,0,1,0][season]-2*cloud;solar=2*sun*(1-cloud);}
 return {air,solar,cold,zone,snow:!!cold&&air<=2&&(weather.rain||0)>.05,wind:weather.windStrength||0};
}
export function thermalExposure(climate,{roof=null,shade=false,rain=0,heat=0,water=0}={}){
 // Abrigo reduz vento, sol e extremos; casa/caverna/cabine têm inércia térmica.
 const buffer=roof==='interior'? .78:roof==='cave'?.80:roof==='cabine'?.68:roof==='house'?.52:roof==='abrigo'?.45:0;
 const air=climate.air+(23-climate.air)*buffer-(shade&&!roof?Math.max(0,climate.air-27)*.36:0);
 const solar=climate.solar*(shade||roof ? 0.12:1);
 return {air,solar,wind:climate.wind*(roof ? .18:shade ? .65:1),rain:clamp01(rain),heat:clamp01(heat),water:clamp01(water),cold:climate.cold,roof,snow:climate.snow};
}
export function evolveThermal(value,wet,minutes,env,act={},gear={},hardiness=50,coldLoss=1){
 if(!env||!(minutes>0))return {value,wet,target:value};
 // Molhar e secar são graduais; capote reduz chuva, nunca a imersão.
 const water=Math.max(env.water||0,act.swimming?1:act.wading ? .5:0);
 const wetTarget=Math.max(water,(env.rain||0)*(gear.rain??1));
 const dryRate=(env.heat||0)>.2 ? .040:env.roof?.015:.009;
 const newWet=clamp01(wet+(wetTarget-wet)*(-Math.expm1(-minutes*(wetTarget>wet ? .06:dryRate))));
 const wind=(env.wind||0),effort=(act.running?4:act.rowing?3:act.swimming?2:act.moving?1:0);
 let effective=env.air+(env.solar||0)*(gear.heat??1)+effort;
 effective-=wind*Math.max(0,23-env.air)*.30;
 effective-=((wet+newWet)/2)*(env.air<24?7:3);
 effective-=water*(env.air<20?9:4);
 // No frio, a fonte de calor alivia a exposição sem levar um jogador
 // imóvel diante da fogueira diretamente à hipertermia. Fora do frio,
 // o calor adicional continua sendo um risco.
 const fire=(env.heat||0)*(env.roof==='interior'?12:35);
 effective+=env.cold?Math.min(fire,Math.max(0,28-effective)):fire;
 // Roupas molhadas perdem isolamento; nenhuma vestimenta evita a imersão.
 if(effective<24)effective+=(24-effective)*(gear.insulation||0)*(1-.55*(wet+newWet)/2)*(1-.35*water);
 else effective+=(gear.heatRetention||0)*clamp01((effective-24)/7);
 const target=clampThermal(50+(effective-24)*2.3);
 const baseRate=env.cold&&target<value&&water<.01&&newWet<.2?.013:.017;
 const rate=baseRate*Math.max(.65,Math.min(1.35,1-(hardiness-50)*.005))*(1+water*.55)*(target<value&&target<50&&value<=60?Math.max(.1,Math.min(1,coldLoss)):1);
 const next=clampThermal(value+(target-value)*(-Math.expm1(-minutes*rate)));
 return {value:next,wet:newWet,target};
}
