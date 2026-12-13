// Pré-QA portátil: o usuário desenvolve em Windows; não depender de
// sintaxe W=... H=... de shells POSIX nos scripts npm.
import {spawnSync} from 'node:child_process';
const runs=[['tests/browserless/menu.test.mjs',{}]];
for(const [W,H] of [['800','450'],['640','360']]){
 for(const name of ['touch','inventory'])runs.push(['tests/browserless/'+name+'.test.mjs',{W,H}]);
}
runs.push(['tests/pwaBoot.test.mjs',{}],['tests/sw.test.mjs',{}]);
for(const [file,env] of runs){
 console.log('===',file,env);
 const r=spawnSync(process.execPath,[file],{stdio:'inherit',env:{...process.env,...env}});
 if(r.status!==0)process.exit(r.status??1);
}
