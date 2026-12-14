import {endVeteran,veteranDay} from '../systems/veteran.js';
// Envelope opcional sobre save v1. O mundo ativo continua nos campos originais;
// estados das regiões inativas ficam separados, sem cópia do inventário global.
import {CENTER,REGION_SCHEMA,REGIONS,regionalRoot,regionCode,regionById} from '../world/regions.js';
import {geographyPlan,geographyToken} from '../world/geography6.js';
import {parseCode} from '../world/seed.js';
import {birthCartography} from '../world/birthCartography.js';
import {PROFILE_VERSION,SUPPORTED_PROFILE_VERSIONS,LEGACY_PROFILE_VERSION,regionProfile} from '../world/regionProfiles.js';
export const CHART_SIZE=100, CHART_CELL=4, CHART_LENGTH=CHART_SIZE**2;
export const CHART_ALPHABET='0123456789abcdefg';
const CHART_RE=/^[0-9a-g]{10000}$/;
export const REGION_FIELDS=Object.freeze(['fingerprint','delta','caves','fires','homes','harbors','farm','villages','gps','caught','bed','furnaces','agents','beeColonies','bundles','ecology','parkedBoat']);
export const GLOBAL_FIELDS=Object.freeze(['version','savedAt','playTime','clock','items','durability','activeHand','lanternOff','equip','onboarding','npcProfiles','veteran','vitals','traits','skills','legends','torch','torchStub','boat']);
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
const minute=(x,max)=>Number.isFinite(x)&&x>=0&&x<=max;
export function validateAtlas(raw,code,now){
 if(raw==null)return true;
 if(!obj(raw)||raw.schema!==REGION_SCHEMA||regionalRoot(raw.rootCode)!==raw.rootCode||!regionById(raw.active)||regionCode(raw.rootCode,raw.active)!==code||!obj(raw.regions)||!obj(raw.archives))return false;
 for(const [id,r] of Object.entries(raw.regions)){
   if(!regionById(id)||!obj(r)||!minute(r.firstSeen,now)||!minute(r.lastSeen,now)||r.firstSeen>r.lastSeen||typeof r.chart!=='string'||!CHART_RE.test(r.chart))return false;
 }
 if(!Object.hasOwn(raw.regions,raw.active))return false;
 if(raw.birthChart!==undefined&&(!Object.hasOwn(raw.regions,CENTER)||typeof raw.birthChart!=='string'||!CHART_RE.test(raw.birthChart)||parseCode(raw.rootCode).code.version<8))return false;
 if(raw.profileVersion!==undefined&&!SUPPORTED_PROFILE_VERSIONS.includes(raw.profileVersion))return false;
 if(raw.pendingCatchup!==undefined&&(!obj(raw.pendingCatchup)||!minute(raw.pendingCatchup.from,now)||raw.pendingCatchup.to!==now||raw.pendingCatchup.from>=now))return false;
 for(const [id,r] of Object.entries(raw.archives)){
   if(id===raw.active||!regionById(id)||!Object.hasOwn(raw.regions,id)||!obj(r)||!minute(r.at,now)||!obj(r.state)||typeof r.state.fingerprint!=='string'||!obj(r.state.delta)||Object.keys(r.state).some(k=>!REGION_FIELDS.includes(k)))return false;
 }
 return true;
}
const clone=o=>JSON.parse(JSON.stringify(o));
export const TRANSFER_BASE=1000000, TRANSFER_STRIDE=10000;
export const transferredId=id=>Number.isInteger(id)&&id>=TRANSFER_BASE&&id<TRANSFER_BASE+REGIONS.length*TRANSFER_STRIDE;
export function companionTransferConflict(save,to,selected=null){const pets=selected||save.agents?.animals?.filter(a=>a.companion?.aboard)||[];return pets.some(pet=>(save.atlas?.archives?.[to]?.state?.agents?.animals||[]).some(a=>a.companion&&(a.species===pet.species||transferredId(pet.id)&&a.id===pet.id)));}

export function snapshotRegion(save){
 const state={};for(const k of REGION_FIELDS)if(save[k]!==undefined)state[k]=clone(save[k]);
 delete state.parkedBoat;return {at:save.clock.minutes,state};
}
// Futura transição trabalha numa cópia. O documento original permanece
// utilizável até que geração, chegada e gravação tenham todas sido aprovadas.
export function stageRegionSave(save,to,fingerprint,arrival,chart='0'.repeat(CHART_LENGTH),{mode='sea',companions=[]}={}){
 const a=save.atlas,now=save.clock.minutes;
 if(!a||a.pendingCatchup||!validateAtlas(a,save.code,now)||!regionById(to)||to===a.active||typeof fingerprint!=='string'||!arrival||!Number.isFinite(arrival.x)||!Number.isFinite(arrival.y)||arrival.x<0||arrival.y<0||arrival.x>=12800||arrival.y>=12800||!CHART_RE.test(chart))return null;
 const from=regionById(a.active),dest=regionById(to);
 const land=mode==='land';
 if(!['sea','land'].includes(mode)||Math.abs(from.x-dest.x)+Math.abs(from.y-dest.y)!==1||save.scene||save.boat?.wreck||save.player?.water||(!land&&save.boat?.state!=='sailing')||(land&&save.boat?.state==='sailing'))return null;
 if(land){const root=parseCode(a.rootCode),link=geographyPlan(geographyToken(a.rootCode)).link;
   if(!root.ok||root.code.version<7||!((link.a===a.active&&link.b===to)||(link.b===a.active&&link.a===to))||!Array.isArray(companions)||companions.length>2||new Set(companions.map(q=>q.id)).size!==companions.length)return null;
 }

 arrival={x:arrival.x,y:arrival.y};
 const atlas=clone(a),old=atlas.archives[to];
 const passengers=save.agents?.animals?.filter(q=>land?companions.some(p=>p.id===q.id):q.companion?.aboard)||[];
 if(land&&(passengers.length!==companions.length||passengers.some(q=>!q.companion?.bonded||q.companion.mode!=='follow'||q.companion.aboard||q.companion.shelter||Math.hypot(q.x-save.player.x,q.y-save.player.y)>128)||companions.some(q=>!Number.isFinite(q.x)||!Number.isFinite(q.y)||q.x<=0||q.y<=0||q.x>=12800||q.y>=12800||Math.hypot(q.x-arrival.x,q.y-arrival.y)>128)||companionTransferConflict(save,to,passengers)))return null;
 if(!land&&passengers.length&&(passengers.length>(save.boat.wear?.sailboat?2:1)||(!save.boat.wear?.reinforced||companionTransferConflict(save,to))))return null;
 if(old&&old.state.fingerprint!==fingerprint)return null;
 if(!land&&['beached','moored'].includes(old?.state?.parkedBoat?.state))return null; // mudança de gerador exige tratamento explícito
 atlas.archives[a.active]=snapshotRegion(save);if(land&&save.boat)atlas.archives[a.active].state.parkedBoat=clone(save.boat);atlas.regions[a.active].lastSeen=now;
 delete atlas.archives[to];atlas.active=to;atlas.profileVersion ||= LEGACY_PROFILE_VERSION;
 if(old&&old.at<now)atlas.pendingCatchup={from:old.at,to:now};
 atlas.regions[to] ||= {firstSeen:now,lastSeen:now,chart};atlas.regions[to].lastSeen=now;
 const out={};for(const k of GLOBAL_FIELDS)if(save[k]!==undefined)out[k]=clone(save[k]);
 if(out.veteran){endVeteran(out.veteran,veteranDay(now));out.veteran.pendingDay=null;}
 // Identidades locais nunca se misturam com a região anterior.
 Object.assign(out,old?clone(old.state):{delta:{},caught:[]},{version:save.version,code:regionCode(a.rootCode,to),fingerprint,atlas,scene:null,player:{...save.player,...arrival},boat:{...save.boat,...arrival}});
 // A embarcação construída é global durante a viagem: a origem da construção
 // precisa da mesma coordenada de chegada, nunca do continente anterior.
 delete out.parkedBoat;delete out.player.water;
 if(land){
   out.boat=old?.state?.parkedBoat?clone(old.state.parkedBoat):{state:'none',...arrival,dir:2,built:null,cabin:false,cargo:{items:{},dur:{}}};
   out.boat.hasPaddle=(out.items?.remo||0)>0;
 }else if(out.boat.built)out.boat.built={...out.boat.built,...arrival};
 const moved=[];
 for(const passenger of passengers){
   const source=atlas.archives[a.active].state;source.agents.animals=source.agents.animals.filter(q=>q.id!==passenger.id);
   const native=!transferredId(passenger.id);
   if(native){if(!Number.isInteger(passenger.id)||passenger.id<0||passenger.id>=TRANSFER_STRIDE)return null;source.caught=[...new Set([...(source.caught||[]),passenger.id])];}
   const q=clone(passenger);if(native)q.id=TRANSFER_BASE+REGIONS.findIndex(r=>r.id===a.active)*TRANSFER_STRIDE+q.id;
   const at=land?companions.find(p=>p.id===passenger.id):arrival;
   const point={x:at.x,y:at.y};
   Object.assign(q,point,{homeX:point.x,homeY:point.y});q.companion.anchor={...point};q.companion.last={...point};
   if(land){delete q.companion.aboard;delete q.companion.cabin;q.den=false;q.air=false;}
   if(q.mind){q.mind.memory={};q.mind.blocked={};q.mind.targetFailures={};q.mind.goal='routine';q.mind.plan=null;q.mind.hold=0;}
   out.agents ||= {fingerprint,animals:[]};out.agents.animals ||= [];out.agents.animals.push(q);moved.push({id:q.id,...point});
 }
 return {save:out,moved,elapsed:old?Math.max(0,now-old.at):0,from:a.active,to};
}
export function chartCell(world,tx,ty){
 const x=Math.min(world.W-1,tx*CHART_CELL+2),y=Math.min(world.H-1,ty*CHART_CELL+2),i=y*world.W+x,t=world.terrain[i],b=world.biome[i];
 if(world.cold?.[i]&&t!==3)return 12+world.cold[i];
 if(world.brackish?.[i])return 12;
 if(b===7)return 11;
 if(t===3)return ({1:4,2:5,3:6,4:7})[world.waterKind?.[i]]||4;
 if(t===0){if(b===2)return 1;if(b===3)return 8;if(b===4)return 9;if(b===6)return 10;return 1;}
 return t===1?2:t===2?3:1;
}
export class RegionAtlas {
 constructor(world,save,now){
   this.world=world;this.enabled=world.W===400&&world.H===400&&!!regionalRoot(world.code);
   this.revision=0;this.lastCell=null;this.charts={};this.counts={};this._encoded=new Map();this.regions={};this.archives={};this.birthMask=null;this.birthChart=null;this._birthEncoded=null;
   if(!this.enabled)return;
   const raw=save?.atlas,valid=raw&&validateAtlas(raw,world.code,now);
   // Código regional V6 aberto diretamente: mundo local, sem fingir ser a região central.
   if(world.version>=6&&world.geography?.id!=='C'&&!valid){this.enabled=false;return;}
   this.rootCode=valid?raw.rootCode:world.code;this.active=valid?raw.active:CENTER;this.profileVersion=valid?(raw.profileVersion||LEGACY_PROFILE_VERSION):PROFILE_VERSION;this.profile=regionProfile(this.rootCode,this.active,this.profileVersion);this.pendingCatchup=valid?raw.pendingCatchup||null:null;
   if(valid){this.regions=clone(raw.regions);this.archives=clone(raw.archives);
     if(raw.birthChart){this._birthEncoded=raw.birthChart;this.birthChart=Uint8Array.from(raw.birthChart,c=>CHART_ALPHABET.indexOf(c));}
     for(const [id,r] of Object.entries(this.regions)){const a=Uint8Array.from(r.chart,c=>CHART_ALPHABET.indexOf(c));this.charts[id]=a;this.counts[id]=a.reduce((n,c)=>n+(c!==0),0);}
   }
   if(!this.charts[this.active]){
     this.charts[this.active]=new Uint8Array(CHART_LENGTH);this.counts[this.active]=0;this.regions[this.active]={firstSeen:now,lastSeen:now,chart:''};
     // Histórico anterior ao atlas: a habilidade já registrava blocos 16x16.
     // Recupera somente os blocos conhecidos, sem marcar o resto da ilha.
     if(!valid&&Array.isArray(save?.skills?.explored))for(const key of save.skills.explored){
       if(typeof key!=='string'||!/^\d{1,2},\d{1,2}$/.test(key))continue;
       const [bx,by]=key.split(',').map(Number);if(bx>=25||by>=25)continue;
       for(let y=by*4;y<by*4+4;y++)for(let x=bx*4;x<bx*4+4;x++)this.discover(x,y);
     }
   }
   // V8/V9: mapa geográfico inicial derivado da semente, distinto de
   // células visitadas. Saves antigos ganham a carta ao carregar a Central.
   // Fora dela, usa somente a miniatura já persistida, sem gerar vizinhos.
   if(world.version>=8&&this.active===CENTER){
     this.birthMask=birthCartography(world);
     if(this.birthMask){
       this.birthChart=new Uint8Array(CHART_LENGTH);
       for(let y=0;y<CHART_SIZE;y++)for(let x=0;x<CHART_SIZE;x++){
         const i=(y*CHART_CELL+2)*world.W+x*CHART_CELL+2;
         if(this.birthMask[i])this.birthChart[y*CHART_SIZE+x]=chartCell(world,x,y);
       }
       this._birthEncoded=Array.from(this.birthChart,c=>CHART_ALPHABET[c]).join('');
     }
   }
   // Se o gerador mudou, recolore apenas o que já foi descoberto.
   if(valid&&save?.fingerprint!==undefined){const a=this.charts[this.active];for(let i=0;i<a.length;i++)if(a[i])a[i]=chartCell(world,i%CHART_SIZE,Math.floor(i/CHART_SIZE));}
 }
 discover(x,y){if(x<0||y<0||x>=CHART_SIZE||y>=CHART_SIZE)return false;
   const a=this.charts[this.active],i=y*CHART_SIZE+x;if(a[i])return false;
   a[i]=chartCell(this.world,x,y);this.counts[this.active]++;this.revision++;return true;
 }
 reveal(px,py,now,radius=3){
   if(!this.enabled||!Number.isFinite(px)||!Number.isFinite(py))return false;
   const x=Math.floor(px/32/CHART_CELL),y=Math.floor(py/32/CHART_CELL);if(x<0||y<0||x>=CHART_SIZE||y>=CHART_SIZE)return false;
   this.regions[this.active].lastSeen=now;
   radius=radius===5?5:3;
   const key=x+','+y+','+radius;if(key===this.lastCell)return false;this.lastCell=key;
   let changed=false;for(let j=-radius;j<=radius;j++)for(let i=-radius;i<=radius;i++)if(i*i+j*j<=radius*radius)changed=this.discover(x+i,y+j)||changed;
   return changed;
 }
 discovered(tx,ty,id=this.active){
   if(!this.enabled)return true;
   if(!Number.isFinite(tx)||!Number.isFinite(ty)||tx<0||ty<0||tx>=400||ty>=400)return false;
   return !!this.charts[id]?.[Math.floor(ty/CHART_CELL)*CHART_SIZE+Math.floor(tx/CHART_CELL)];
 }
 percent(id){return Math.round((this.counts[id]||0)*1000/CHART_LENGTH)/10;}
 toJSON(now){
   if(!this.enabled)return undefined;
   const regions={};for(const [id,a] of Object.entries(this.charts)){
     const r=this.regions[id],count=this.counts[id];let encoded=this._encoded.get(id);
     if(!encoded||encoded.count!==count){encoded={count,chart:Array.from(a,c=>CHART_ALPHABET[c]).join('')};this._encoded.set(id,encoded);}
     regions[id]={firstSeen:Math.min(r.firstSeen,now),lastSeen:id===this.active?now:Math.min(r.lastSeen,now),chart:encoded.chart};
   }
   return {schema:REGION_SCHEMA,profileVersion:this.profileVersion,...(this.pendingCatchup?{pendingCatchup:{...this.pendingCatchup}}:{}),rootCode:this.rootCode,active:this.active,regions,archives:clone(this.archives),...(this._birthEncoded?{birthChart:this._birthEncoded}:{})};
 }
}
