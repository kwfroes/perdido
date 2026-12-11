import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateSave } from '../js/save/saveData.js';
import { inspectSave, diagnosticLines, testSaveRollback } from '../js/save/saveDiagnostics.js';
import { parseImport, makeExport } from '../js/save/saveFile.js';
import { parsePortableImport, makePortableExport } from '../js/save/portableSave.js';
import { Terminal } from '../js/ui/terminal.js';
import { COMMANDS } from '../js/data/commands.js';
const base={version:1,code:'V3-E-TESTE',fingerprint:'abcd1234',clock:{minutes:100,day:1},player:{x:100,y:200,character:'female',facing:'upRight'},items:{pedra:4,machado_pedra:1},durability:{machado_pedra:20},delta:{removed:[],changed:{},added:[],harvest:{},hits:{}},vitals:{hp:105,hunger:50,energy:100,water:99,poison:150,poultice:3},traits:{vigor:50,hardiness:60},farm:{plots:[{k:'3,4',crop:null,grow:0,dry:0,water:0}]},agents:{fingerprint:'abcd1234',animals:[{id:1,species:'gato',x:400,y:400,homeX:400,homeY:400,familiarity:{trust:80},companion:{bonded:true,mode:'follow',name:'Félix',anchor:{x:400,y:400},last:{x:400,y:400}}}],npcs:[{id:'1:1',x:300,y:400,mind:{needs:{hunger:50},traits:{caution:0.5}}}],villages:[]}};
const verify = d=>assert.equal(validateSave(d).ok,true,validateSave(d).error);
verify(base);
const platforms=structuredClone(base);platforms.harbors=[{id:'pier:128:128',x:128,y:128,dir:0,level:1},{id:'walkway:208:144',kind:'walkway',x:208,y:144,dir:0,level:1}];verify(platforms);
Object.assign(platforms.harbors[1],{x:112,y:144});assert.match(validateSave(platforms).error,/sobrepostas/);
verify({version:1,code:'V1-P-ANTIGO',fingerprint:'11112222',clock:{minutes:0},player:{x:10,y:10},delta:{},furnaces:[{id:'1',x:10,y:10,queue:3,bars:2}]});
const changes=[
 ['versão',d=>d.version=0,/versão/],
 ['gerador',d=>d.code='V99-E-TESTE',/gerador/],
 ['posição',d=>d.player.x=-100,/player.x/],
 ['personagem',d=>d.player.character='fantasma',/personagem/],
 ['relógio',d=>d.clock.minutes=-1,/clock.minutes/],
 ['vida',d=>d.vitals.hp=10000,/vitals.hp/],
 ['hidratação',d=>d.vitals.water=101,/vitals.water/],
 ['item inválido',d=>d.items.naoexiste=2,/item desconhecido/],
 ['quantidade negativa',d=>d.items.pedra=-1,/items.pedra/],
 ['quantidade fracionada',d=>d.items.pedra=1.5,/items.pedra/],
 ['durabilidade',d=>d.durability.machado_pedra=46,/durability/],
 ['objeto inválido',d=>d.delta.added.push({type:'fantasma',x:10,y:10}),/objeto desconhecido/],
 ['delta corrompido',d=>d.delta.removed={},/lista inválida/],
 ['fauna duplicada',d=>d.agents.animals.push(structuredClone(d.agents.animals[0])),/duplicado/],
 ['espécie',d=>d.agents.animals[0].species='dragao',/espécie/],
 ['vínculo',d=>d.agents.animals[0].familiarity.trust=10,/vínculo/],
 ['necessidade',d=>d.agents.npcs[0].mind.needs.hunger=1000,/hunger/],
 ['fingerprint',d=>d.agents.fingerprint='outro',/não corresponde/],
 ['profundidade',d=>{let o=d;for(let i=0;i<50;i++)o=o.deep={};},/profunda/],
 ['ciclo',d=>d.circular=d,/circular/],
 ['chave perigosa',d=>d.items=JSON.parse('{"__proto__":{"pedra":2}}'),/chave inválida/],
 ['plantio',d=>d.farm.plots[0].crop='invalido',/cultivo/]
];
for(const [name,mutate,regex] of changes){const d=structuredClone(base);mutate(d);const r=validateSave(d);assert.equal(r.ok,false,name);assert.match(r.error,regex,name);}
const bad=structuredClone(base);bad.items.pedra=-1;
assert.equal(parseImport(makeExport(bad).text).ok,false);
await assert.rejects(makePortableExport(bad),/inconsistente/);
const good=await makePortableExport(base);assert.deepEqual((await parsePortableImport(good.bytes)).data,base);
const info=inspectSave(base,'indexeddb');assert.equal(info.ok,true);assert.equal(info.regions[0].companions,1);assert.match(diagnosticLines(info),/1 NPC/);assert.equal(parseImport(JSON.stringify(info)).ok,false);
assert.equal(inspectSave(bad).ok,false);assert.equal((await testSaveRollback(base,null)).ok,false);
const s={serialize:()=>structuredClone(base),cmd:{open:false},toast(){}};
const term=new Terminal(s);term.unlocked=false;assert.match(term.run('save validar'),/modo desenvolvedor/);term.unlocked=true;assert.match(term.run('save stats'),/Save válido/);term.dispose();
assert.equal(COMMANDS.filter(c=>c.cat==='save').length,5);
if(process.env.PERDIDO_TEST_SAVE){const old=parseImport(readFileSync(process.env.PERDIDO_TEST_SAVE,'utf8'));assert.equal(old.ok,true,old.error);const converted=await makePortableExport(old.data);assert.deepEqual((await parsePortableImport(converted.bytes)).data,old.data);console.log('Save completo antigo validado sem alterações.');}
console.log('Validação semântica: '+changes.length+' rejeições, legado, diagnóstico, comandos e roundtrip OK.');
