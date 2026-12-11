// Save ilustrativo: reutiliza a região Sul explorada do teste 0.4.3a.
import assert from 'node:assert/strict';
import fs from 'node:fs';
process.env.CODE='V4-E-1808-1997';process.env.W='960';process.env.H='540';
const {G,shot}=await import('./harness.mjs');
const {Session}=await import('../../js/game/session.js');
const {generateWorld}=await import('../../js/world/index.js');
const {parseCode}=await import('../../js/world/seed.js');
const {tideAt}=await import('../../js/world/tides.js');
const {validateSave}=await import('../../js/save/saveData.js');
const {makePortableExport,parsePortableImport}=await import('../../js/save/portableSave.js');
const src=process.env.OLD_TEST_SAVE;
if(!src)throw Error('Informe OLD_TEST_SAVE=Perdido-Teste-Manguezal-0.4.3a.perdido');
const prev=(await parsePortableImport(fs.readFileSync(src))).data;
const world=await generateWorld(parseCode(prev.code).code);
const reopen=save=>new Session({world,assets:G.assets,renderer:G.renderer,input:G.input,onCopy:async()=>{},save,deferBindings:true});
const S=reopen(prev);assert.equal(S.fingerprint,prev.fingerprint);assert.equal(S.regionAtlas.active,'S');
const f=S.tide,root=S.regionAtlas.rootCode;
let rise=Math.ceil(S.clock.minutes)+5;while(!(tideAt(rise-1,root).stage===0&&tideAt(rise,root).stage===1))rise++;
let crest=rise;while(tideAt(crest,root).stage!==2)crest++;
S.clock.setMinutes(rise-20);S.tideStep();assert.equal(f.info.stage,0);
const pets=['gato','cachorro_do_mato'].map(s=>S.fauna.animals.find(a=>a.species===s));assert.ok(pets.every(Boolean));
const candidates=[];
const baseX=Math.floor(S.player.x/32),baseY=Math.floor(S.player.y/32);
for(let y=Math.max(3,baseY-25);y<Math.min(world.H-3,baseY+25);y++)for(let x=Math.max(3,baseX-25);x<Math.min(world.W-3,baseX+25);x++){
 const i=y*world.W+x;if(f.tier[i]!==1||f.distance[1][i]!==1)continue;
 const px=x*32+16,py=y*32+22;
 if(!S.footFree(px,py))continue;
 const exits=f.neighbors(i).filter(j=>world.terrain[j]!==3&&f.tier[j]!==1&&S.footFree((j%world.W)*32+16,Math.floor(j/world.W)*32+22));
 if(exits.length)candidates.push({i,x:px,y:py,exits});
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
candidates.sort((a,b)=>dist(a,S.player)-dist(b,S.player));
let first,second,dry;
outer:for(const a of candidates)for(const b of candidates){
 if(dist(a,b)<36||dist(a,b)>110)continue;
 for(let j of a.exits){const q={x:(j%world.W)*32+16,y:Math.floor(j/world.W)*32+22};if(dist(q,b)<25||f.potential(j)||!S.footFree(q.x,q.y))continue;first=a;second=b;dry=q;break outer;}
}
assert.ok(first&&second&&dry,'margem adequada não encontrada');
Object.assign(S.player,dry);
for(let k=0;k<pets.length;k++){
 const a=pets[k],p=[first,second][k];
 Object.assign(a,{x:p.x,y:p.y,homeX:p.x,homeY:p.y,alt:0,lift:0,state:'idle',anim:'idle',sheltered:false});
 a.familiarity={trust:95,day:S.clock.info.day,feeds:5,lastFed:S.clock.minutes};
 a.companion={bonded:true,mode:'wait',name:k?'Caju':'Jaci',anchor:{x:p.x,y:p.y},last:{x:dry.x,y:dry.y}};
}
S.regionAtlas.reveal(dry.x,dry.y,S.clock.minutes);S.state.toast=null;S.camera.snapTo(...S.camTarget(),S.renderer.width,S.renderer.height);
S.render();
const lowSave=JSON.parse(JSON.stringify(S.serialize()));
assert.equal(validateSave(lowSave).ok,true);
const portable=await makePortableExport(lowSave);assert.deepEqual((await parsePortableImport(portable.bytes)).data,lowSave);
const R=reopen(lowSave);assert.equal(R.tide.info.stage,0);assert.equal(R.companionList().length,2);
assert.equal(R.regionAtlas.active,'S');assert.deepEqual(Object.keys(lowSave.atlas.regions).sort(),['C','S']);
if(process.env.EXPORT_TEST_SAVE){fs.writeFileSync(process.env.EXPORT_TEST_SAVE,portable.bytes);await shot('perdido_043b_baixa');}
R.clock.setMinutes(crest);R.tideStep();assert.equal(R.tide.info.stage,2);
const a=R.companionList();
assert.ok(a.every(p=>R.tideDepthAt(p.x,p.y)>0));assert.equal(R.tideDepthAt(R.player.x,R.player.y),0);
assert.equal(R.fauna.traversable(a[0],dry.x,dry.y),true); // dry remains accessible
assert.equal(R.fauna.traversable({...a[0],...dry},first.x,first.y),false);
assert.equal(R.canPlace('fogueira',first.x,first.y).ok,false);
assert.equal(R.waterDepthAt(first.x,first.y),2);
const snapHigh=JSON.parse(JSON.stringify(R.serialize())),H=reopen(snapHigh);
assert.equal(H.tide.info.stage,2);assert.ok(H.companionList().every(p=>H.tideDepthAt(p.x,p.y)>0)); // não teleporta na importação
H.camera.snapTo(...H.camTarget(),H.renderer.width,H.renderer.height);H.render();
if(process.env.EXPORT_TEST_SAVE)await shot('perdido_043b_alta');
const sim=H.fauna,ap=H.agentPhysics,nav=H.agentNav;
const pet=H.companionList(),initial=pet.map(p=>({x:p.x,y:p.y}));
for(let t=0;t<180;t++){
 ap.clear();ap.set(H.player,16,10,'player');sim.prepareBodies(ap,nav,H.player.x-250,H.player.y-150,500,300);nav.beginFrame();
 for(const p of pet){const old={x:p.x,y:p.y};sim.tideEscape(p,1/30);assert.ok(dist(old,p)<4,'deslocamento incompatível com caminhada');}
 nav.endFrame(128,3);
 if(pet.every(p=>!H.tideDepthAt(p.x,p.y)))break;
}
assert.ok(pet.every(p=>!H.tideDepthAt(p.x,p.y)),JSON.stringify(pet.map(p=>({x:p.x,y:p.y,goal:p._tideTarget,comp:p._compState}))));
assert.ok(pet.some((p,i)=>dist(p,initial[i])>2));
for(const Q of [G,S,R,H]){Q.terminal.dispose();Q.cmd.dispose();}
console.log('OK | save da 0.4.3a restaurado, duas regiões, dois pets, maré baixa/alta, evacuação por caminhada;',f.counts,'minutos até enchente',rise-S.clock.minutes,'posição',dry);
