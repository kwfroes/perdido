import {spawnSync} from 'node:child_process';
for(const [CHARACTER,W,H] of [['female','960','540'],['male','844','390'],['explorer_f','640','360'],['explorer_m','1280','720']]){
 const r=spawnSync(process.execPath,['tests/browserless/rest.test.mjs'],{stdio:'inherit',env:{...process.env,CHARACTER,W,H,INTRO:'0'}});
 if(r.status!==0)process.exit(r.status||1);
}
