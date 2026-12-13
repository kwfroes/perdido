import assert from 'node:assert/strict';
import { generateWorld } from '../js/world/index.js';
import { placeFauna } from '../js/world/fauna.js';
import { ANIMALS } from '../js/data/animals.js';
import { QUADRUPED_WALK } from '../js/data/quadrupedSprites.js';
import { readPng } from './lib/png.mjs';
import { fileURLToPath } from 'node:url';
import { Animal } from '../js/systems/fauna.js';
import { CHARACTERS } from '../js/data/characters.js';
import { FamiliarityMixin } from '../js/game/familiarity.js';
import { ActiveHandMixin } from '../js/game/activeHand.js';
import { canOffer,familiarizeStep,familiarityStatus,restoreFamiliarity,frightenFamiliar } from '../js/systems/familiarity.js';
import { drawVitals } from '../js/ui/hud.js';
const world=await generateWorld({version:2,size:'G',seed:'FAMILIAR-TEST'});
const dog=ANIMALS.cachorro_do_mato;delete ANIMALS.cachorro_do_mato;
const old=placeFauna(world);ANIMALS.cachorro_do_mato=dog;
const newer=placeFauna(world);assert.deepEqual(newer.animals.filter(a=>a.species!=='cachorro_do_mato'),old.animals);
assert.deepEqual(newer.props,old.props);assert(newer.animals.some(a=>a.species==='cachorro_do_mato'));
assert.deepEqual(newer.animals,placeFauna(world).animals);
console.log('OK | cães novos no final da geração; posições, IDs e sinais antigos intactos');
for(const spec of Object.values(QUADRUPED_WALK)){
 const im=readPng(fileURLToPath(new URL('../'+spec.file,import.meta.url)));
 assert.deepEqual([im.width,im.height],spec.size);
 for(let r=0;r<5;r++)for(let c=0;c<5;c++){let n=0;for(let y=r*48;y<(r+1)*48;y++)for(let x=c*52;x<(c+1)*52;x++)if(im.at(x,y)[3])n++;assert(n>30);}
}
const a=new Animal({id:999,species:'cachorro_do_mato',x:100,y:100},world,newer.fields,5);
const cat=new Animal({id:998,species:'gato',x:100,y:100},world,newer.fields,6);
const player={x:125,y:100,posture:'crouch',moving:false},fa={animals:[a,cat],minutes:1000,night:true,present:()=>true,isActive:()=>true,collision:{query:()=>[]},startIdle(t){t.state='idle';t.anim='idle';},
 step(t,x,y){const d=Math.hypot(x-t.x,y-t.y);t.x=x;t.y=y;return d;}};
const g=Object.assign(new FamiliarityMixin(),{fauna:fa,clock:{minutes:1000},player,items:{carne_ave:5,file_peixe:2},activeHand:'carne_ave',boat:{},inventory:{},overview:{},dialog:{},terminal:{},cmd:{},menu:{},fires:{litNear:()=>false},lanternOn:()=>false,toast:()=>{},handSync:ActiveHandMixin.prototype.handSync});
const sync=()=>{fa.minutes=g.clock.minutes;g.syncFamiliarity();};a.mind.needs.hunger=80;cat.mind.needs.hunger=80;
sync();assert(canOffer(fa,a,fa.familiarContext,fa.minutes));assert(!canOffer(fa,cat,fa.familiarContext,fa.minutes));
assert.equal(g.familiarAction(a).kind,'familiarOffer');
g.offerFamiliar(a);g.offerFamiliar(a);assert.equal(g.items.carne_ave,5);
familiarizeStep(fa,a,.5,true);assert.equal(g.items.carne_ave,5);
g.activeHand='file_peixe';sync();assert(!fa.offer);assert.equal(g.items.carne_ave,5);assert.equal(a.familiarity.trust,0);
g.activeHand='carne_ave';sync();
g.offerFamiliar(a);familiarizeStep(fa,a,.8,true);familiarizeStep(fa,a,.8,true);
assert.equal(g.items.carne_ave,4);assert.equal(a.familiarity.trust,22);assert.equal(familiarityStatus(a),'curioso');assert(!fa.offer);
assert(!canOffer(fa,a,fa.familiarContext,fa.minutes));assert(a.mind.needs.hunger<80);
g.clock.minutes+=200;a.mind.needs.hunger=80;sync();g.offerFamiliar(a);familiarizeStep(fa,a,1.5,true);assert.equal(g.items.carne_ave,3);
g.clock.minutes+=200;a.mind.needs.hunger=80;sync();assert(!canOffer(fa,a,fa.familiarContext,fa.minutes)); // daily cap
g.clock.minutes=1600;sync();g.offerFamiliar(a);familiarizeStep(fa,a,1.5,true);assert.equal(familiarityStatus(a),'tolerante');
const restored=restoreFamiliarity(a.familiarity,g.clock.minutes);assert.deepEqual(restored,a.familiarity);frightenFamiliar(a,g.clock.minutes);assert.equal(a.familiarity.trust,54);
g.activeHand='file_peixe';sync();assert(canOffer(fa,cat,fa.familiarContext,fa.minutes));g.offerFamiliar(cat);familiarizeStep(fa,cat,.9,true);familiarizeStep(fa,cat,.8,true,true);assert(!fa.offer);assert.equal(g.items.file_peixe,2);
fa.collision={query:()=>[{x:110,y:90,w:4,h:20}]};sync();assert(!canOffer(fa,cat,fa.familiarContext,fa.minutes));
fa.collision={query:()=>[]};player.running=true;sync();assert(!canOffer(fa,cat,fa.familiarContext,fa.minutes));player.running=false;
player.x=160;cat.x=100;cat._senseFace=[1,0];sync();assert(familiarizeStep(fa,cat,.3,true));assert(cat.x>100&&cat.x<player.x);assert.equal(g.items.file_peixe,2);
console.log('OK | atração local, alimento correto, LOS, ameaça, cancelamento, consumo único, saciedade, limites e confiança');
// Helena: +15% por oferta aceita, sem ignorar as regras de alimentação.
player.def=CHARACTERS.explorer_f;player.x=125;cat.x=100;
cat.mind.needs.hunger=80;cat.fleeT=0;g.clock.minutes=3000;sync();
assert.equal(fa.familiarContext.trustMult,1.15);
assert(canOffer(fa,cat,fa.familiarContext,fa.minutes));
const initialTrust=cat.familiarity.trust, initialFood=g.items.file_peixe;
g.offerFamiliar(cat);familiarizeStep(fa,cat,1.5,true);
assert.equal(g.items.file_peixe,initialFood-1);
assert.ok(Math.abs(cat.familiarity.trust-Math.min(100,initialTrust+cat.def.familiar.gain*1.15))<1e-9);
assert(!canOffer(fa,cat,fa.familiarContext,fa.minutes));
console.log('OK | Helena: confiança +15%, consumo único, intervalo preservado');

const events=[];const ctx={fillRect(...args){events.push(['rect',this.fillStyle,...args]);},strokeRect(){},fillText(...args){events.push(['text',...args]);},measureText(t){return{width:t.length*5}}};
const keys=drawVitals(ctx,{hp:100,maxHp:100,hunger:100,energy:100,res:50,water:50,warm:true,sheltered:true},0,0,0,null,null,130);
assert(keys.tagLine&&keys.tagLines===2);assert(events.some(e=>e[0]==='text'&&e[1]==='abrigado da chuva'));assert(events.some(e=>e[0]==='rect'&&e[1]==='rgba(24,18,12,.88)'));
console.log('OK | HUD: aquecido e abrigado simultâneos, fundo contrastante e quebra de linha');

// Aprendizado: somente oferta aceita do gato-do-mato ainda sem vínculo.
g.veteran={lessons:{catFamiliarity:{encounter:2,day:3}}};cat.familiarity.trust=0;cat.fleeT=0;cat.mind.needs.hunger=80;g.clock.minutes=5000;g.items.file_peixe=4;g.activeHand='file_peixe';player.x=125;cat.x=100;player.def=CHARACTERS.explorer_f;sync();
assert(canOffer(fa,cat,fa.familiarContext,fa.minutes));g.offerFamiliar(cat);familiarizeStep(fa,cat,1.5,true,true);assert.equal(cat.familiarity.trust,0);assert.equal(g.items.file_peixe,4);
g.offerFamiliar(cat);familiarizeStep(fa,cat,1.5,true);assert.equal(g.items.file_peixe,3);assert(Math.abs(cat.familiarity.trust-18*2*1.15)<1e-9);
assert(!canOffer(fa,cat,fa.familiarContext,fa.minutes));
cat.familiarity.trust=0;cat.mind.needs.hunger=80;cat.fleeT=0;g.clock.minutes=6600;player.def=CHARACTERS.female;sync();g.offerFamiliar(cat);familiarizeStep(fa,cat,1.5,true);assert.equal(cat.familiarity.trust,36);assert.equal(g.items.file_peixe,2);
a.familiarity.trust=0;a.mind.needs.hunger=80;a.fleeT=0;a.x=100;a.y=100;g.clock.minutes=8100;g.items.carne_ave=2;g.activeHand='carne_ave';sync();g.offerFamiliar(a);familiarizeStep(fa,a,1.5,true);assert.equal(a.familiarity.trust,22);assert.equal(g.items.carne_ave,1);
console.log('OK | Paciência felina: 41,4 com Helena, 36 normal, cachorro 22 inalterado, recusa e consumo únicos.');
