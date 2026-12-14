import {MEAL_HUNTERS} from '../systems/predation.js';
import {validLife,validBrood} from '../systems/populationLife.js';
import {validNpcResponse} from '../data/npcResponses.js';
import {VETERAN_DISCOVERY_ID} from '../systems/veteranDiscoveries.js';
import {validVeteranState} from '../systems/veteran.js';
import {validDiscoveries} from '../game/discoveries.js';
import {validNpcRegistry} from '../systems/npcProfiles.js';
import {FAUNA_DIARY} from "../data/faunaDiary.js";
import {validCatalogStory} from '../systems/npcStories.js';
import {EVENT_TYPES,IDENTITY_VERSION,IDENTITY_LIMITS} from '../systems/npcIdentity.js';
import {ROLES} from '../data/npcRoutines.js';
// Validação de contrato, antes de aplicar ou gravar um save. Não reproduz o
// gerador nem altera dados: campos opcionais de versões antigas continuam opcionais.
import { ITEMS, DURABILITY, CROPS, SMELT } from '../data/items.js';
import { ANIMALS } from '../data/animals.js';
import { CHARACTERS } from '../data/characters.js';
import { OBJECT_DEFS } from '../data/objects.js';
import { LEGENDS, TIERS } from '../systems/legends.js';
import {transferredId} from './regionState.js';
import { parseCode, SIZES_BY_VERSION } from '../world/seed.js';

const own = (o,k) => Object.hasOwn(o,k);
const record = o => !!o && typeof o === 'object' && !Array.isArray(o) && (Object.getPrototypeOf(o) === Object.prototype || Object.getPrototypeOf(o) === null);
const MAX_COLLECTION = 160000, MAX_NODES = 2000000, MAX_TEXT = 1000000;
const MAX_QTY = 1000000, MAX_CLOCK = 1e10;
const fail = (path, why) => { throw new Error(`${path}: ${why}`); };
const obj = (x,p) => { if(!record(x)) fail(p,'objeto inválido'); };
const arr = (x,p,max=MAX_COLLECTION) => { if(!Array.isArray(x)||x.length>max) fail(p,'lista inválida ou excede o limite'); };
const text = (x,p,max=256) => { if(typeof x!=='string'||!x.length||x.length>max) fail(p,'texto inválido'); };
const number = (x,p,min=0,max=MAX_CLOCK,integer=false) => {
  if(!Number.isFinite(x)||x<min||x>max||(integer&&!Number.isInteger(x))) fail(p,'número fora dos limites');
};
const bool = (x,p) => { if(typeof x!=='boolean') fail(p,'valor lógico inválido'); };
const opt = (o,k,p,fn) => { if(o[k]!==undefined&&o[k]!==null) fn(o[k],p+'.'+k); };
const point = (x,p,max) => { obj(x,p); number(x.x,p+'.x',0,max); number(x.y,p+'.y',0,max); };
const item = (k,p) => { if(typeof k!=='string'||!own(ITEMS,k)) fail(p,'item desconhecido'); };
const type = (k,p) => { if(typeof k!=='string'||!own(OBJECT_DEFS,k)) fail(p,'tipo de objeto desconhecido'); };
const fingerprint = (x,p) => { text(x,p,128); };
const id = (x,p) => { if(typeof x==='number') number(x,p,0,Number.MAX_SAFE_INTEGER,true); else text(x,p,256); };
function unique(list,p,fn,allowMissing=false) {
  const seen=new Set();
  for(let i=0;i<list.length;i++){ const x=list[i],q=p+'['+i+']'; obj(x,q); if(!allowMissing||x.id!=null){id(x.id,q+'.id'); const k=String(x.id); if(seen.has(k)) fail(q,'identificador duplicado'); seen.add(k);} fn(x,q); }
}
function quantities(x,p) { obj(x,p); for(const [k,v] of Object.entries(x)){ item(k,p+'.'+k); number(v,p+'.'+k,0,MAX_QTY,true); } }
function durability(x,p) { obj(x,p); for(const [k,v] of Object.entries(x)){ if(!own(DURABILITY,k)) fail(p+'.'+k,'ferramenta desconhecida'); number(v,p+'.'+k,0,DURABILITY[k]); } }
function numericMap(x,p,min=0,max=MAX_CLOCK) { obj(x,p); for(const [k,v] of Object.entries(x)) number(v,p+'.'+k,min,max); }
function strings(x,p) { arr(x,p); for(const v of x) text(v,p); }
function delta(x,p,max) {
  obj(x,p);
  opt(x,'removed',p,strings);
  opt(x,'added',p,(a,q)=>{arr(a,q); for(const [i,o] of a.entries()){point(o,q+'['+i+']',max);type(o.type,q+'['+i+'].type');}});
  opt(x,'changed',p,(a,q)=>{obj(a,q);for(const [k,v] of Object.entries(a)) type(v,q+'.'+k);});
  opt(x,'harvest',p,(a,q)=>{obj(a,q);for(const [k,v] of Object.entries(a)) { if(typeof v!=='string'&&!Number.isFinite(v)) fail(q+'.'+k,'safra inválida'); }});
  opt(x,'hits',p,numericMap);
}
function mind(x,p,max) {
  obj(x,p);opt(x,'needs',p,(a,q)=>numericMap(a,q,0,100));opt(x,'traits',p,(a,q)=>numericMap(a,q,0,1));
  opt(x,'memory',p,(a,q)=>{obj(a,q); for(const [k,v] of Object.entries(a)){if(v==null)continue;point(v,q+'.'+k,max);opt(v,'at',q+'.'+k,(n,r)=>number(n,r,-MAX_CLOCK,MAX_CLOCK));opt(v,'expires',q+'.'+k,(n,r)=>number(n,r,-MAX_CLOCK,MAX_CLOCK));opt(v,'confidence',q+'.'+k,(n,r)=>number(n,r,0,1));}});
  opt(x,'goal',p,text);opt(x,'hold',p,(n,q)=>number(n,q,0,MAX_CLOCK));opt(x,'carry',p,(a,q)=>numericMap(a,q,0,1));
  opt(x,'plan',p,(a,q)=>{obj(a,q);if(a.steps!==undefined){arr(a.steps,q+'.steps',32);for(const s of a.steps)text(s,q+'.steps');}opt(a,'index',q,(n,r)=>number(n,r,0,32,true));});
}
function agents(x,p,max,fp) {
  obj(x,p);opt(x,'fingerprint',p,(v,q)=>{fingerprint(v,q);if(v!==fp)fail(q,'não corresponde ao mundo salvo');});
  opt(x,'npcs',p,(a,q)=>{arr(a,q,4096); unique(a,q,(n,r)=>{point(n,r,max);opt(n,'mind',r,(v,t)=>mind(v,t,max));opt(n,'seen',r,bool);opt(n,'social',r,obj);opt(n,'work',r,obj);opt(n,'identity',r,(v,t)=>{
    obj(v,t);number(v.version,t+'.version',IDENTITY_VERSION,IDENTITY_VERSION,true);
    if(!own(ROLES,v.originRole))fail(t+'.originRole','profissão de origem inválida');
    opt(v,'firstMetAt',t,(a,q)=>number(a,q,0,MAX_CLOCK));
    opt(v,'daysMet',t,(a,q)=>{arr(a,q,IDENTITY_LIMITS.days);for(const d of a)number(d,q,1,Math.floor(MAX_CLOCK/1440)+1,true);});
    opt(v,'events',t,(a,q)=>{arr(a,q,IDENTITY_LIMITS.events);for(const e of a){obj(e,q);if(!EVENT_TYPES.includes(e.kind))fail(q,'evento desconhecido');number(e.at,q+'.at',0,MAX_CLOCK);opt(e,'other',q,(z,r)=>text(z,r,100));}});
    opt(v,'playerResponse',t,(a,q)=>{if(!validNpcResponse(a,MAX_CLOCK))fail(q,'resposta de morador inválida');});
    opt(v,'storyStage',t,(a,q)=>number(a,q,1,5,true));
    opt(v,'storyDay',t,(a,q)=>number(a,q,1,Math.floor(MAX_CLOCK/1440)+1,true));
    if((v.storyStage!=null)!==(v.storyDay!=null))fail(t,'progresso biográfico incompleto');
    opt(v,'catalogStory',t,(a,q)=>{if(!validCatalogStory(a,Math.floor(MAX_CLOCK/1440)+1))fail(q,'progresso de história catalogada inválido');});
    opt(v,'recent',t,(a,q)=>{arr(a,q,IDENTITY_LIMITS.recent);for(const id of a){text(id,q,100);if(!/^[a-z0-9_:-]+$/i.test(id))fail(q,'ID de fala inválido');}});
  });});});
  let bonded=0;const species=new Set();
  opt(x,'animals',p,(a,q)=>{arr(a,q,8192);unique(a,q,(n,r)=>{
    point(n,r,max);if(typeof n.species!=='string'||!own(ANIMALS,n.species))fail(r+'.species','espécie desconhecida');
    for(const k of ['homeX','homeY'])opt(n,k,r,(v,t)=>number(v,t,0,max));
    opt(n,'hp',r,(v,t)=>number(v,t,0,10000));opt(n,'mind',r,(v,t)=>mind(v,t,max));
    opt(n,'life',r,(v,t)=>{if(!validLife(n.species,v))fail(t,'ciclo de vida inválido');});
    opt(n,'variant',r,(v,t)=>{if(n.species!=='onca'||!['painted','melanistic'].includes(v))fail(t,'pelagem incompatível');});
    opt(n,'mealUntil',r,(v,t)=>{if(!MEAL_HUNTERS.has(n.species))fail(t,'saciedade incompatível');number(v,t,0,Number.MAX_SAFE_INTEGER);});
    opt(n,'boaDigestUntil',r,(v,t)=>{if(n.species!=='jiboia')fail(t,'digestão incompatível');number(v,t,0,Number.MAX_SAFE_INTEGER);});
    opt(n,'crabClimb',r,(v,t)=>{obj(v,t);if(n.species!=='aratu'||!['climb','descend'].includes(v.phase)||n.den)fail(t,'escalada inválida');number(v.lift,t+'.lift',0,17);});
    opt(n,'familiarity',r,(v,t)=>{obj(v,t);number(v.trust,t+'.trust',0,100);opt(v,'feeds',t,(z,u)=>number(z,u,0,100,true));});
    opt(n,'companion',r,(v,t)=>{obj(v,t); if(v.bonded!==true||n.life?.stage==='juvenile'||!ANIMALS[n.species].familiar||(n.familiarity?.trust??0)<80)fail(t,'vínculo incompatível');
      if(++bonded>2||species.has(n.species))fail(t,'companheiros acima do limite ou duplicados'); species.add(n.species);
      if(!['follow','wait'].includes(v.mode))fail(t+'.mode','modo inválido');
      text(v.name,t+'.name',20);if(!/^[\p{L}\p{N} '-]+$/u.test(v.name))fail(t+'.name','nome inválido');
      point(v.anchor,t+'.anchor',max);point(v.last,t+'.last',max);
      opt(v,'aboard',t,bool);opt(v,'cabin',t,bool);if(v.cabin&&!v.aboard)fail(t,'pet na cabine sem embarque');opt(v,'shelter',t,(z,u)=>{obj(z,u);text(z.house,u+'.house');point(z,u,512);opt(z,'since',u,number);opt(z,'tired',u,bool);if(v.aboard)fail(u,'pet em dois lugares');});
    });
    if(transferredId(n.id)&&!n.companion)fail(r,'companheiro viajante sem vínculo');
  });});
  opt(x,'villages',p,(a,q)=>{arr(a,q,256);unique(a,q,(v,r)=>{for(const k of ['food','water'])opt(v,k,r,(n,t)=>number(n,t,0,100));opt(v,'work',r,obj);opt(v,'society',r,obj);});});
  opt(x,'foodCooldown',p,(a,q)=>{arr(a,q,5000);for(const v of a){if(!Array.isArray(v)||v.length!==2)fail(q,'registro inválido');text(v[0],q);number(v[1],q);}});
}
function boatState(v,p,max,scene=false){obj(v,p);if(v.state!==undefined&&!['none','beached','sailing','moored'].includes(v.state))fail(p+'.state','estado inválido');if(v.x!==undefined||v.y!==undefined)point(v,p,max);opt(v,'built',p,(z,q)=>point(z,q,max));opt(v,'cabin',p,bool);opt(v,'wreck',p,bool);if(v.wreck&&(v.state!=='none'||v.built||v.wear?.broken!==true||v.wear?.dur!==0||scene))fail(p+'.wreck','deriva incompatível com o estado da embarcação');opt(v,'cargo',p,(z,q)=>{obj(z,q);quantities(z.items,q+'.items');opt(z,'dur',q,durability);if(Object.keys(z.items).length>20||Object.values(z.items).some(n=>n>50))fail(q,'carga excessiva');});if(v.cargo&&Object.keys(v.cargo.items).length&&!v.wear?.sailboat)fail(p,'carga sem veleiro');if(v.cabin&&(!v.wear?.sailboat||v.state!=='sailing'))fail(p,'cabine inválida');opt(v,'wear',p,(z,q)=>{obj(z,q);opt(z,'dur',q,number);opt(z,'max',q,(n,r)=>{number(n,r);if(n<=0||n>100000000||z.dur>n)fail(r,'capacidade inválida');});opt(z,'repairs',q,number);opt(z,'reinforced',q,bool);opt(z,'sailboat',q,bool);if(z.sailboat&&!z.reinforced)fail(q,'veleiro inválido');if(z.reinforced===true&&(z.built!==true||(!v.built&&!z.broken)))fail(q+'.reinforced','casco reforçado sem canoa fabricada');});}
function region(s,p,max) {
  const f=s.fingerprint;
  fingerprint(f,p+'.fingerprint');
  delta(s.delta,p+'.delta',max);
  opt(s,'agents',p,(v,q)=>agents(v,q,max,f));
  opt(s,'ecology',p,(v,q)=>{obj(v,q);opt(v,'fingerprint',q,(z,r)=>{fingerprint(z,r);if(z!==f)fail(r,'não corresponde ao mundo salvo');});opt(v,'pending',q,arr);opt(v,'broods',q,(a,r)=>{arr(a,r,16000);const ids=new Set(),nests=new Set();for(const z of a){if(!Array.isArray(z)||z.length!==2||!Number.isInteger(z[0])||z[0]<0||z[0]>=1000000||ids.has(z[0])||!validBrood(z[1])||z[1].parentId===z[0]||z[1].nestId!=null&&nests.has(z[1].nestId)||!v.pending?.some(p=>Array.isArray(p)&&p[0]===z[0]&&p[1]===z[1].hatchAt))fail(r,'postura inválida');ids.add(z[0]);if(z[1].nestId!=null)nests.add(z[1].nestId);}});});
  opt(s,'caves',p,(v,q)=>{obj(v,q);opt(v,'discoveries',q,(a,r)=>{if(!validDiscoveries(a))fail(r,'descobertas inválidas');});opt(v,'visited',q,arr);opt(v,'deltas',q,(a,r)=>{obj(a,r);for(const [k,b] of Object.entries(a))delta(b,r+'.'+k,max);});});
  opt(s,'harbors',p,(a,q)=>{arr(a,q,1000);unique(a,q,(v,r)=>{point(v,r,max);if(v.kind==='walkway'){if(v.x%32!==16||v.y%32!==16||v.x<48||v.y<48||v.x>max-48||v.y>max-48||![0,1,2,3].includes(v.dir)||v.level!==1)fail(r,'passarela inválida');return;}if(v.kind!==undefined)fail(r,'estrutura náutica desconhecida');if(v.x%32||v.y%32||v.x<64||v.y<64||v.x>max-64||v.y>max-64||![0,1,2,3].includes(v.dir)||![1,2].includes(v.level))fail(r,'píer inválido');},true);const occupied=new Set();for(const h of a){const walk=h.kind==='walkway',w=walk?1:h.dir%2?4:2,n=walk?1:h.dir%2?2:4,x=(h.x-w*16)/32,y=(h.y-n*16)/32;for(let dy=0;dy<n;dy++)for(let dx=0;dx<w;dx++){const key=(x+dx)+','+(y+dy);if(occupied.has(key))fail(q,'plataformas sobrepostas');occupied.add(key);}}});
  opt(s,'homes',p,(a,q)=>{arr(a,q,16000);unique(a,q,(v,r)=>{point(v,r,max);type(v.type,r+'.type');opt(v,'items',r,quantities);opt(v,'insideDelta',r,(z,t)=>delta(z,t,max));opt(v,'upDelta',r,(z,t)=>delta(z,t,max));},true);});
  opt(s,'fires',p,(a,q)=>{arr(a,q,16000);unique(a,q,(v,r)=>{point(v,r,max);opt(v,'fuel',r,(z,t)=>number(z,t));opt(v,'lit',r,bool);});});
  opt(s,'furnaces',p,(a,q)=>{arr(a,q,16000);unique(a,q,(v,r)=>{point(v,r,max);opt(v,'queue',r,(z,t)=>{if(typeof z==='number')number(z,t,0,16000,true);else{arr(z,t,16000);for(const k of z)if(!own(SMELT.recipes,k))fail(t,'receita desconhecida');}});opt(v,'out',r,quantities);});});
  opt(s,'bundles',p,(a,q)=>{arr(a,q,16000);unique(a,q,(v,r)=>{point(v,r,max);opt(v,'items',r,quantities);opt(v,'durability',r,durability);});});
  opt(s,'farm',p,(v,q)=>{obj(v,q);opt(v,'tilled',q,strings);opt(v,'regrow',q,numericMap);opt(v,'plots',q,(a,r)=>{arr(a,r);for(const z of a){obj(z,r);text(z.k,r+'.k');if(z.crop!=null&&!own(CROPS,z.crop))fail(r+'.crop','cultivo desconhecido');for(const k of ['grow','dry','water'])opt(z,k,r,number);}});});
  opt(s,'gps',p,(v,q)=>{obj(v,q);opt(v,'on',q,bool);opt(v,'wp',q,obj);});
  opt(s,'villages',p,(v,q)=>{obj(v,q);for(const k of ['founded','seen','met'])opt(v,k,q,(a,r)=>{arr(a,r,4096);for(const z of a)id(z,r);});});
  opt(s,'beeColonies',p,(v,q)=>{obj(v,q);opt(v,'active',q,(a,r)=>arr(a,r,16000));opt(v,'hurtT',q,number);});
  opt(s,'bed',p,(v,q)=>point(v,q,max));opt(s,'caught',p,arr);
}
// Limites também sobre extensões desconhecidas e objetos aninhados. Protege
// restore, JSON e mapas de chaves perigosas, ciclos e profundidade excessiva.
function boundedTree(root) {
  let nodes=0,textUnits=0;const ancestors=new Set();
  function walk(v,p,depth) {
    if(++nodes>MAX_NODES||depth>40)fail(p,'estrutura muito grande ou profunda');
    if(v===null||v===undefined||typeof v==='boolean')return;
    if(typeof v==='number'){if(!Number.isFinite(v))fail(p,'números inválidos');return;}
    if(typeof v==='string'){textUnits+=v.length;if(v.length>MAX_TEXT||textUnits>25*1024*1024)fail(p,'texto muito grande');return;}
    if(!Array.isArray(v)&&!record(v))fail(p,'tipo de dado inválido');
    if(ancestors.has(v))fail(p,'referência circular'); ancestors.add(v);
    if(Array.isArray(v)){if(v.length>MAX_COLLECTION)fail(p,'lista muito grande');for(let i=0;i<v.length;i++)walk(v[i],p+'['+i+']',depth+1);}
    else {const keys=Object.keys(v);if(keys.length>MAX_COLLECTION)fail(p,'mapa muito grande');for(const k of keys){if(['__proto__','prototype','constructor'].includes(k)||k.length>256)fail(p,'chave inválida');textUnits+=k.length;walk(v[k],p+'.'+k,depth+1);}}
    ancestors.delete(v);
  }
  walk(root,'save',0);
}
export function validateSemantics(s) {
  try {
    boundedTree(s);
    const parsed=parseCode(s.code);if(!parsed.ok)fail('code',parsed.error);
    const max=SIZES_BY_VERSION[parsed.code.version][parsed.code.size]*32;
    obj(s.clock,'clock');number(s.clock.minutes,'clock.minutes',0,MAX_CLOCK);
    opt(s.clock,'day','clock',(v,p)=>number(v,p,1,Math.floor(MAX_CLOCK/1440)+1,true));
    point(s.player,'player',max);
    opt(s.player,'water','player',bool);if(s.player.water&&(s.scene||s.boat?.state==='sailing'||s.boat?.wreck))fail('player.water','posição aquática incompatível');
    opt(s.player,'character','player',(v,p)=>{if(typeof v!=='string'||!own(CHARACTERS,v))fail(p,'personagem desconhecido');});
    opt(s.player,'facing','player',(v,p)=>{if(!['up','down','left','right','up-left','up-right','down-left','down-right','upleft','upright','downleft','downright','upLeft','upRight','downLeft','downRight'].includes(v))fail(p,'direção inválida');});
    opt(s,'items','save',quantities);opt(s,'durability','save',durability);
    opt(s,'activeHand','save',(v,p)=>{if(v!=='auto'&&v!=='empty')item(v,p);});
    opt(s,'equip','save',(v,p)=>{obj(v,p);for(const k of ['head','body','feet'])opt(v,k,p,item);});
    opt(s,'onboarding','save',(v,p)=>{obj(v,p);for(const k of ['enabled','kit','placed','fire','tool'])opt(v,k,p,bool);
      opt(v,'graceUntil',p,number);
      opt(v,'counts',p,(z,q)=>{obj(z,q);for(const [k,max] of Object.entries({madeira:2,pedra:5,graveto:3}))opt(z,k,q,(n,r)=>number(n,r,0,max,true));});
      opt(v,'seen',p,(a,q)=>{arr(a,q,4096);for(const k of a)text(k,q,256);});});
    opt(s,'traits','save',(v,p)=>numericMap(v,p,0,100));
    opt(s,'vitals','save',(v,p)=>{obj(v,p);for(const k of ['hunger','energy','res','water','temperature'])opt(v,k,p,(z,q)=>number(z,q,0,100));opt(v,'wetness',p,(z,q)=>number(z,q,0,1));opt(v,'hp',p,(z,q)=>number(z,q,0,160));opt(v,'poison',p,(z,q)=>number(z,q,0,150));opt(v,'poultice',p,number);opt(v,'tired',p,bool);});
    opt(s,'skills','save',(v,p)=>{obj(v,p);for(const k of ['xp','pending','gained'])opt(v,k,p,numericMap);for(const k of ['journal','explored'])opt(v,k,p,strings);opt(v,'fauna',p,(a,q)=>{obj(a,q);for(const [k,e] of Object.entries(a)){if(!own(FAUNA_DIARY,k))fail(q,'espécie desconhecida');obj(e,q+'.'+k);number(e.count,q+'.count',1,3,true);number(e.at,q+'.at',0,MAX_CLOCK);text(e.encounter,q+'.encounter',120);if(!e.encounter.length)fail(q,'encontro vazio');opt(e,'seen',q,(z,r)=>{arr(z,r,3);for(const v of z){text(v,r,120);if(!v.length)fail(r,'encontro vazio');}});}});});
    opt(s,'legends','save',(v,p)=>{obj(v,p);for(const key of ['rituals','known','practiced'])opt(v,key,p,(a,q)=>{arr(a,q,10);for(const k of a)if(!own(LEGENDS,k))fail(q,'lenda desconhecida');});opt(v,'active',p,(a,q)=>{obj(a,q);for(const [k,z] of Object.entries(a)){if(!own(LEGENDS,k))fail(q,'lenda desconhecida');obj(z,q+'.'+k);if(z.tier!=null&&!own(TIERS,z.tier))fail(q+'.'+k,'ritual inválido');opt(z,'until',q+'.'+k,number);}});});
    opt(s,'boat','save',(v,p)=>boatState(v,p,max,s.scene));
    for(const k of ['torch','torchStub'])opt(s,k,'save',(v,p)=>{obj(v,p);opt(v,'left',p,number);});
    opt(s,'scene','save',(v,p)=>{obj(v,p);if(v.house==null&&v.cave==null)fail(p,'cena inválida');if(v.house!=null)id(v.house,p+'.house');if(v.cave!=null)id(v.cave,p+'.cave');});
    opt(s,'veteran','save',(v,p)=>{if(!validVeteranState(v,max,s.code,s.clock.minutes))fail(p,'registro do viajante inválido');});
    opt(s,'npcProfiles','save',(v,p)=>{if(max!==12800||!validNpcRegistry(v))fail(p,'registro de perfis inválido');});
    region(s,'save',max);
    const pets=new Set();let occupants=0;
    const checkPets=(r,active)=>{for(const q of r.agents?.animals||[]){if(transferredId(q.id)){if(pets.has(q.id))fail('agents','companheiro viajante duplicado');pets.add(q.id);}if(q.companion?.aboard&&(!active||++occupants>(s.boat?.wear?.sailboat?2:1)||s.boat?.state!=='sailing'||!s.boat?.wear?.reinforced))fail('agents','passageiro sem embarcação ou capacidade');if(q.companion?.cabin&&!s.boat?.wear?.sailboat)fail('agents','cabine ausente');if(q.companion?.shelter&&!r.homes?.some(h=>h.id===q.companion.shelter.house&&!h.inHouse))fail('agents','abrigo do companheiro não existe');}};
    const discoveries=new Set();
    const checkStories=(r,regionId,at)=>{
      for(const entry of r.caves?.discoveries||[]){
        if(discoveries.has(entry.id))fail('caves.discoveries','descoberta duplicada');
        discoveries.add(entry.id);
        if(VETERAN_DISCOVERY_ID.test(entry.id)){
          const found=s.veteran?.discoveries?.find(e=>e.id===entry.id);
          if(!found||found.region!==regionId||found.reward!==entry.reward||found.day>Math.floor(at/1440)+1||entry.source!=='Viajante')fail('caves.discoveries','pista do viajante incompatível');
          continue;
        }
        const profile=entry.id.slice(0,9);
        if(!Object.entries(s.npcProfiles?.assignments||{}).some(([k,v])=>k.startsWith(regionId+'|')&&v===profile))fail('caves.discoveries','perfil não pertence à região');
        if(!(r.agents?.npcs||[]).some(n=>n.identity?.catalogStory?.profile===profile&&n.identity.catalogStory.secrets.includes(entry.id)))fail('caves.discoveries','segredo não revelado');
      }
      for(const n of r.agents?.npcs||[]){
        if(n.identity?.playerResponse&&!validNpcResponse(n.identity.playerResponse,at))fail('agents.npcs.identity.playerResponse','resposta futura ou inválida');
        const story=n.identity?.catalogStory;if(!story)continue;
        if(!validCatalogStory(story,Math.floor(at/1440)+1)||s.npcProfiles?.assignments?.[regionId+'|'+n.id]!==story.profile)fail('agents.npcs.identity.catalogStory','história não pertence ao morador ou à data salva');
      }
    };
    checkStories(s,s.atlas?.active||'C',s.clock.minutes);
    checkPets(s,true);
    for(const [id,a] of Object.entries(s.atlas?.archives||{})){region(a.state,'atlas.archives.'+id+'.state',12800);if(a.state.parkedBoat!==undefined){const b=a.state.parkedBoat;if(!b||!['none','beached','moored'].includes(b.state)||b.wreck||b.cabin)fail('atlas.archives.'+id+'.parkedBoat','embarcação estacionada inválida');boatState(b,'atlas.archives.'+id+'.parkedBoat',12800);}checkPets(a.state,false);checkStories(a.state,id,a.at);}
    for(const e of s.veteran?.discoveries||[])if(!discoveries.has(e.id))fail('caves.discoveries','pista do viajante ausente');
    return {ok:true};
  } catch(e) { return {ok:false,error:'Save inconsistente: '+e.message}; }
}
