// Catálogo incremental: outras espécies só entram após validação individual.
import {ANIMALS} from '../data/animals.js';
export const GAME_DAY=1440;
// h1: aproveita os atlas originais, com escala juvenil no renderizador.
// Força, área de colisão e velocidade são independentes da arte.
const terrestrial=(maturityDays,renewalDays,range,adultHP=1,extra={})=>Object.freeze({minBreeders:2,maturityDays,renewalDays,migrationRetryDays:6,donorMinimum:3,juvenileHP:Math.max(1,Math.floor(adultHP/2)),juvenileMeat:1,adultHP,range,scale:.68,mode:'land',...extra});
export const LIFE_PROFILES=Object.freeze({
 capivara:Object.freeze({minBreeders:2,maturityDays:12,renewalDays:[12,20],migrationRetryDays:4,donorMinimum:3,juvenileHP:2,juvenileMeat:1,adultHP:4}),
 jacare:Object.freeze({minBreeders:2,maturityDays:18,renewalDays:[18,28],migrationRetryDays:6,donorMinimum:3,juvenileHP:3,juvenileMeat:1,adultHP:6}),
 sucuri:Object.freeze({minBreeders:2,maturityDays:20,renewalDays:[20,32],migrationRetryDays:8,donorMinimum:3,juvenileHP:3,juvenileMeat:1,adultHP:6}),
 lontra:Object.freeze({minBreeders:2,maturityDays:16,renewalDays:[15,25],migrationRetryDays:6,donorMinimum:3,juvenileHP:2,juvenileMeat:1,adultHP:4}),
 martim_pescador:Object.freeze({eggDays:3,minBreeders:2,maturityDays:9,renewalDays:[8,14],migrationRetryDays:4,donorMinimum:3,juvenileHP:1,juvenileMeat:1,adultHP:2}),
 biguatinga:Object.freeze({eggDays:4,minBreeders:2,maturityDays:12,renewalDays:[12,20],migrationRetryDays:5,donorMinimum:3,juvenileHP:1,juvenileMeat:1,adultHP:2}),
 veado_campeiro:terrestrial(20,[12,20],1000,4,{mode:'herd'}),
 sarue:terrestrial(12,[8,12],1100),
 tatu_bola:terrestrial(16,[12,18],1000),
 gato:terrestrial(18,[18,28],2200,1,{dependent:true}),
 cachorro_do_mato:terrestrial(18,[18,26],2200,1,{dependent:true}),
 graxaim_do_campo:terrestrial(18,[18,26],1700,1,{dependent:true}),
 onca:terrestrial(30,[25,40],2800,1,{dependent:true}),
 sucuarana:terrestrial(28,[24,38],2800,1,{dependent:true}),
 morcego:terrestrial(10,[10,18],1200,1,{mode:'perch'}),
 // h2: duração condensada em dias do jogo; serpentes vivíparas não têm ninho de ovos.
 jabuti:terrestrial(24,[14,22],1800,1,{reptile:true,eggDays:6,nestKind:'jabuti_nest',nativeYoung:true,scale:1}),
 teiu:terrestrial(18,[8,14],1500,2,{reptile:true,eggDays:5}),
 calango:terrestrial(10,[4,7],1000,1,{reptile:true,eggDays:3,nestKind:'calango_ninho',wet:true}),
 cascavel:terrestrial(20,[18,28],1800,1,{reptile:true}),
 jiboia:terrestrial(24,[20,32],2800,1,{reptile:true}),
 cururu:terrestrial(10,[4,7],600,1,{reptile:true,eggDays:2,nestKind:'cururu_eggs',wet:true,larvaDays:4}),
 // h3: aves residentes e recrutamento de crustáceos em suas vagas naturais.
 sanhaco:terrestrial(8,[3,3],900,1,{bird:true,eggDays:3}),
 garca:terrestrial(12,[5,5],1800,2,{bird:true,eggDays:4}),
 gralha_azul:terrestrial(10,[4,4],1200,1,{bird:true,eggDays:3}),
 coruja:terrestrial(15,[12,18],2600,1,{bird:true,mode:'perch',eggDays:5,nestKind:'owl_egg'}),
 uca:terrestrial(9,[4,7],650,1,{crustacean:true,mode:'crab',eggDays:3}),
 guaiamum:terrestrial(12,[6,10],850,1,{crustacean:true,mode:'crab',eggDays:4}),
 aratu:terrestrial(8,[3,6],650,1,{crustacean:true,mode:'crab',eggDays:3}),
 escorpiao:terrestrial(12,[10,16],900,1,{arthropod:true})
});
export function populationEnabled(world){return world?.W===400&&world?.version>=8;}
export function lifeProfile(a){return LIFE_PROFILES[a?.species]||null;}
export function validLife(species,v){
 const p=LIFE_PROFILES[species];if(!p||!v||typeof v!=='object'||Array.isArray(v))return false;
 const time=x=>Number.isFinite(x)&&x>=0&&x<=1e10,id=x=>Number.isInteger(x)&&x>=0&&x<1000000;
 if(v.origin==='birth')return (['juvenile','adult'].includes(v.stage)||v.stage==='larva'&&p.larvaDays&&Number.isFinite(v.nurseryX)&&Number.isFinite(v.nurseryY)&&v.nurseryX>=0&&v.nurseryY>=0&&v.nurseryX<12800&&v.nurseryY<12800)&&time(v.bornAt)&&time(v.matureAt)&&Math.abs(v.matureAt-v.bornAt-p.maturityDays*GAME_DAY)<1e-5&&id(v.parentId);
 if(v.origin==='initial')return species==='jabuti'&&['juvenile','adult'].includes(v.stage)&&v.bornAt===0&&v.matureAt===p.maturityDays*GAME_DAY;
 if(v.origin==='migration')return v.stage==='adult'&&time(v.arrivedAt)&&id(v.sourceSlot);
 return false;
}
export function applyLife(a,life){
 if(!validLife(a.species,life))return false;
 const base=ANIMALS[a.species],young=life.stage==='juvenile',p=LIFE_PROFILES[a.species];
 const adultSheet=a.sex==='female'&&base.femaleSheet?base.femaleSheet:base.sheet;
 a.life={...life};a.young=young||life.stage==='larva';
 if(life.stage==='larva'){
   const d=ANIMALS.girino;
   a.def={...d,young:{label:'Girinos de sapo-cururu'},seasons:null};a.sheet=d.sheet;a.renderScale=1;a.speedMul=1;
   a.homeX=life.nurseryX;a.homeY=life.nurseryY;
   return true;
 }
 if(young){
   const y=p.nativeYoung?{...base.young,foot:[8,3],hp:p.juvenileHP}:p.scale?{sheet:adultSheet,label:'Filhote de '+base.label.toLowerCase(),foot:base.foot.map(n=>Math.max(2,Math.round(n*p.scale))),speed:base.speed*.72,runSpeed:base.runSpeed==null?undefined:base.runSpeed*.72,swimSpeed:base.swimSpeed==null?undefined:base.swimSpeed*.72,flySpeed:base.flySpeed==null?undefined:base.flySpeed*.75,hp:p.juvenileHP}:base.young;
   a.def={...base,young:y,foot:y.foot,speed:y.speed,...(y.runSpeed!=null?{runSpeed:y.runSpeed}:{}),...(y.swimSpeed!=null?{swimSpeed:y.swimSpeed}:{}),...(y.flySpeed!=null?{flySpeed:y.flySpeed}:{})};
   a.sheet=y.sheet;
 }else{a.def=base;a.sheet=adultSheet;}
 a.renderScale=young&&p.scale?p.scale:1;a.speedMul=1;
 return true;
}
export function matureLife(a,now){
 if(!a.life||a.life.stage!=='juvenile'||now<a.life.matureAt)return false;
 const hp=a.hp;
 applyLife(a,{...a.life,stage:'adult'});
 if(Number.isFinite(hp)&&hp>0)a.hp=Math.min(LIFE_PROFILES[a.species].adultHP,hp*2);
 a._boa=null;a._cat=null;a._juvenile=null;a._riverHunter=null;a._anaconda=null;a._caiman=null;a._capyPlan=null;a._capy=null;a._nav=null;a._avoid=null;
 return true;
}

export function validBrood(b){
 const p=LIFE_PROFILES[b?.species],time=x=>Number.isFinite(x)&&x>=0&&x<=1e10;
 return !!(p?.eggDays&&Number.isInteger(b.parentId)&&b.parentId>=0&&b.parentId<1000000&&time(b.laidAt)&&time(b.hatchAt)&&Math.abs(b.hatchAt-b.laidAt-p.eggDays*GAME_DAY)<1e-5&&[b.x,b.y].every(x=>Number.isFinite(x)&&x>=0&&x<12800)&&(b.nestId==null||p.nestKind&&Number.isInteger(b.nestId)&&b.nestId>=0&&b.nestId<1000000));
}
