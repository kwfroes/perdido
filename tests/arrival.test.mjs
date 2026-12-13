import assert from 'node:assert/strict';
import {findArrival,ARRIVAL_GRACE} from '../js/game/arrival.js';
import {Weather} from '../js/systems/weather.js';
import {weatherAt,wetnessAt,BLEND_MIN} from '../js/data/weather.js';
import {Onboarding} from '../js/game/onboarding.js';
import {validateSave} from '../js/save/saveData.js';
const W=20,H=20,terrain=new Uint8Array(W*H),waterKind=new Uint8Array(W*H);
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(x<4){terrain[i]=3;waterKind[i]=1;}else if(x<8)terrain[i]=2;}
const world={W,H,T:32,terrain,waterKind,start:{x:12*32+16,y:10*32+24}};
const s={world,tideRisk:(x)=>x<5*32,footFreeOnLand:(x,y)=>terrain[Math.floor((y-1)/32)*W+Math.floor(x/32)]!==3};
const before=terrain.slice(),point=findArrival(s);assert(point.beach);assert(point.x>=5*32);assert.deepEqual(terrain,before);
const resources={...s,index:{near(x0){return x0+224<=5*32+16?[{type:'tree_young'},{type:'rock_s'},{type:'plant_grass'}]:[];}}};
const preferred=findArrival(resources);assert(preferred.beach);assert.equal(preferred.x,5*32+16,'prioriza recursos iniciais reais, sem depender de tora gerada');
const noBeach={...s,world:{...world,terrain: new Uint8Array(W*H)}};assert.equal(findArrival(noBeach).beach,false);
const weather=new Weather({key:'test-arrival',W,H,terrain});weather.force=null;
let rainy=0;for(let m=390;m<390+ARRIVAL_GRACE;m+=10){if(weatherAt(weather.key,m).rain>.2){rainy=m;break;}}
assert(rainy);weather.graceUntil=390+ARRIVAL_GRACE;weather.update(rainy,0);assert.equal(weather.now.rain,0);assert.equal(weather.wet,0);
weather.update(weather.graceUntil,0);assert.equal(weather.now.rain,0);
weather.update(weather.graceUntil+BLEND_MIN,0);assert.deepEqual(weather.now,weatherAt(weather.key,weather.graceUntil+BLEND_MIN));
for(const key of ['TESTE','ABC','MUNDO-5','OUTRO'])for(let m=390;m<=3270;m+=15){const w=weatherAt(key,m,3270);assert.equal(w.rain,0);assert.equal(w.flash,0);assert.equal(wetnessAt(key,m,3270),0);}
weather.force='storm';weather.update(rainy,0);assert(weather.raining);
const old=new Onboarding({});assert.equal(old.graceUntil,0);
const o=new Onboarding();o.graceUntil=3270;
assert.equal(new Onboarding({onboarding:o.toJSON()}).graceUntil,3270);
const save={version:1,code:'V5-E-TESTE',fingerprint:'abcd1234',clock:{minutes:390},player:{x:100,y:200},delta:{},onboarding:o.toJSON()};
assert(validateSave(save).ok);assert(!validateSave({...save,onboarding:{graceUntil:-1}}).ok);
console.log('OK | costa alcançável, maré, fallback, clima e saves antigos.');
