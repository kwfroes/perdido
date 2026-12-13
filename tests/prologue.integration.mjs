// Rodada de integração multiplataforma: npm run test:prologue
import {spawnSync} from 'node:child_process';
const scenarios=[
 {CHARACTER:'female',W:'960',H:'540',SKIP:'keyboard',SKIP_AT:'2'},
 {CHARACTER:'male',W:'960',H:'540',SKIP:'pointer',SKIP_AT:'11.5'},
 {CHARACTER:'explorer_f',W:'844',H:'390',SKIP:'touch',SKIP_AT:'18.5'},
 {CHARACTER:'explorer_m',W:'1280',H:'720',SKIP:'natural'},
 {CHARACTER:'female',W:'844',H:'390',CODE:'V5-E-TESTE-0001',SKIP:'keyboard',KEY:'Enter',SKIP_AT:'23.5'},
 {CHARACTER:'male',W:'844',H:'390',REDUCED:'1'},
 {CHARACTER:'explorer_f',W:'960',H:'540',CODE:'V5-G-PRAIA-TESTE',SKIP:'pointer'},
 {CHARACTER:'explorer_m',W:'960',H:'540',CODE:'V1-P-PRAIA',SKIP:'keyboard',KEY:'Space',SKIP_AT:'29'},
];
for(const env of scenarios){
 const r=spawnSync(process.execPath,['tests/browserless/prologue.test.mjs'],{stdio:'inherit',env:{...process.env,INTRO:'1',REDUCED:'0',CODE:'V2-G-TESTE-0001',...env}});
 if(r.status!==0)process.exit(r.status||1);
}

const climate=spawnSync(process.execPath,['tests/browserless/arrivalClimate.test.mjs'],{stdio:'inherit',env:{...process.env,INTRO:'1',REDUCED:'0',CODE:'V2-G-TESTE-0001',WEATHER:'auto'}});
if(climate.status!==0)process.exit(climate.status||1);
