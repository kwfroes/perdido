import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const root=new URL('../',import.meta.url);
const manifest=JSON.parse(fs.readFileSync(new URL('manifest.webmanifest',root),'utf8'));
assert.equal(manifest.id,'perdido');assert.equal(manifest.start_url,'./jogar.html?app=1');assert.equal(manifest.scope,'./');
assert.equal(manifest.display,'standalone');assert.equal(manifest.orientation,'any');
assert.deepEqual(manifest.categories,['games','entertainment']);
assert.equal(manifest.dir,'ltr');assert.equal(manifest.prefer_related_applications,false);
assert.ok(!manifest.related_applications && !manifest.iarc_rating_id);
const ratios=new Map();
for(const shot of manifest.screenshots){
 assert.equal(shot.type,'image/png');
 assert.ok(shot.label && ['wide','narrow'].includes(shot.form_factor));
 const data=fs.readFileSync(new URL(shot.src,root));
 assert.equal(data.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
 const w=data.readUInt32BE(16),h=data.readUInt32BE(20);
 assert.equal(shot.sizes,w+'x'+h);
 assert.ok(Math.min(w,h)>=320 && Math.max(w,h)<=3840);
 assert.ok(Math.max(w,h)/Math.min(w,h)<=2.3);
 if(ratios.has(shot.form_factor)) assert.equal(ratios.get(shot.form_factor),w/h);
 ratios.set(shot.form_factor,w/h);
}
assert.ok(ratios.has('wide') && ratios.has('narrow'));

const html=fs.readFileSync(new URL('jogar.html',root),'utf8');
assert.ok(html.indexOf('id="boot-status"')<html.indexOf('src="js/pwa-boot.js"'));
assert.ok(html.indexOf('src="js/pwa-boot.js"')<html.indexOf('src="js/main.js"'));
function boot(storage=new Map([['perdido.boot.tipNext','0']])){
 const elements=Object.fromEntries(['boot-status','boot-message','boot-detail','boot-retry','boot-progress','boot-percent','boot-animal','boot-tip-title','boot-tip-text'].map(k=>[k,{style:{setProperty(k,v){this[k]=v;}},hidden:true,removeAttribute(k){delete this[k];},setAttribute(k,v){this[k]=v;},addEventListener(t,f){this[t]=f;}}]));
 const listeners={};let tick,rotate,reloads=0,cleared=false,stopped=false;
 const window={localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},document:{getElementById:id=>elements[id]},navigator:{onLine:true},location:{reload(){reloads++;}},matchMedia:q=>({matches:q.includes('standalone')}),setTimeout:f=>(tick=f,1),clearTimeout:()=>{cleared=true;},setInterval:f=>(rotate=f,2),clearInterval:()=>{stopped=true;},addEventListener:(t,f)=>listeners[t]=f};
 vm.runInNewContext(fs.readFileSync(new URL('js/pwa-boot.js',root),'utf8'),{window});
 return {elements,listeners,window,get reloads(){return reloads;},get cleared(){return cleared;},timeout:()=>tick(),rotate:()=>rotate(),get stopped(){return stopped;}};
}
{
 const b=boot();b.timeout();assert.match(b.elements['boot-message'].textContent,/demorando/);assert.equal(b.elements['boot-retry'].hidden,false);assert.match(b.elements['boot-detail'].textContent,/Modo: standalone/);
 b.elements['boot-retry'].click();assert.equal(b.reloads,1);
 b.window.__perdidoBoot.ready();assert.equal(b.elements['boot-status'].style.display,'none');assert.equal(b.cleared,true);
 b.listeners.error({message:'Late'});
}
{
 const b=boot();b.listeners.error({target:{tagName:'SCRIPT',getAttribute:()=> 'js/main.js'}});assert.match(b.elements['boot-detail'].textContent,/js\/main.js/);assert.equal(b.elements['boot-retry'].hidden,false);
}
{
 const b=boot();b.listeners.unhandledrejection({reason:{message:'erro de recurso'}});assert.match(b.elements['boot-detail'].textContent,/erro de recurso/);
}
{
 const b=boot(), api=b.window.__perdidoBoot, e=b.elements;
 assert.ok(e['boot-animal'].style.backgroundImage.includes('garca.png'));
 b.rotate();assert.ok(e['boot-animal'].style.backgroundImage.includes('uca.png'));
 assert.equal(e['boot-tip-title'].textContent,'Marés');
 api.progress(486,532);assert.equal(e['boot-progress'].max,532);assert.equal(e['boot-progress'].value,486);
 assert.equal(e['boot-percent'].textContent,'91%');
 assert.equal(e['boot-message'].textContent,'Carregando imagens e recursos…');
 api.progress(487,532);assert.equal(e['boot-percent'].textContent,'91%');assert.equal(e['boot-progress'].value,487);
 b.timeout();assert.equal(e['boot-retry'].hidden,false);
 api.progress(532,532);assert.equal(e['boot-percent'].textContent,'100%');assert.equal(e['boot-retry'].hidden,true);
 api.stage('Preparando atlas');assert.equal(e['boot-progress'].value,undefined);assert.equal(e['boot-percent'].textContent,'');
 api.ready();assert.equal(b.stopped,true);assert.equal(e['boot-animal'].style.animationPlayState,'paused');
 api.progress(1,2);assert.equal(e['boot-progress'].value,undefined);
}
{
 const b=boot();b.window.__perdidoBoot.fail('arquivo ausente');assert.equal(b.stopped,true);
 assert.equal(b.elements['boot-status']['data-failed'],'');
 b.window.__perdidoBoot.progress(9,10);assert.match(b.elements['boot-detail'].textContent,/arquivo ausente/);
}
{
 // Reaberturas rápidas, com mesmo armazenamento, não repetem o animal.
 const storage=new Map([['perdido.boot.tipNext','0']]),seen=[];
 for(let i=0;i<11;i++){
  const b=boot(storage);seen.push(b.elements['boot-animal'].style.backgroundImage);
  b.window.__perdidoBoot.ready();
 }
 assert.equal(new Set(seen).size,11);
 assert.ok(seen.some(s=>s.includes('graxaim_do_campo.png')));
 assert.ok(seen.some(s=>s.includes('pinguim_magalhaes.png')));assert.ok(seen.some(s=>s.includes('jiboia.png')));
 assert.equal(boot(storage).elements['boot-animal'].style.backgroundImage,seen[0]);
 // Em sessões longas, a próxima abertura continua depois da última dica.
 const b=boot(storage);b.rotate();const last=b.elements['boot-animal'].style.backgroundImage;
 b.window.__perdidoBoot.ready();assert.notEqual(boot(storage).elements['boot-animal'].style.backgroundImage,last);
 // Storage bloqueado, por exemplo em navegação privada, não bloqueia o jogo.
 const blocked={get(){throw new Error('storage disabled');},set(){throw new Error('storage disabled');}};
 const fallback=boot(blocked);assert.match(fallback.elements['boot-animal'].style.backgroundImage,/assets\/animals\//);
 fallback.rotate();fallback.window.__perdidoBoot.ready();
}
{
 const b=boot(),api=b.window.__perdidoBoot,e=b.elements;
 api.ready();api.loadingStart('Lendo o jogo salvo…');
 assert.equal(e['boot-status'].style.display,'grid');assert.equal(e['boot-animal'].style.animationPlayState,'running');
 assert.ok(e['boot-animal'].style.backgroundImage.includes('uca.png'));
 assert.equal(e['boot-progress'].value,undefined);assert.equal(e['boot-retry'].hidden,true);
 api.loadingStart('Carregando o jogo salvo…'); // mesma operação, mesma dica
 assert.ok(e['boot-animal'].style.backgroundImage.includes('uca.png'));
 api.loadingProgress('Gerando mundo',.45);assert.equal(e['boot-progress'].value,45);assert.equal(e['boot-percent'].textContent,'45%');
 b.rotate();assert.ok(e['boot-animal'].style.backgroundImage.includes('guaiamum.png'));
 api.loadingEnd();assert.equal(e['boot-status'].style.display,'none');assert.equal(e['boot-animal'].style.animationPlayState,'paused');
 api.loadingProgress('Evento atrasado',1);assert.equal(e['boot-percent'].textContent,'45%');
 api.loadingStart('Restaurando outro save…');assert.ok(e['boot-animal'].style.backgroundImage.includes('gralha_azul.png'));
 assert.equal(e['boot-percent'].textContent,'');api.loadingEnd();
}
console.log('OK | progresso real, fase indeterminada, dicas e sprites rotativos, watchdog por atividade e encerramento das animações');
console.log('OK | identidade preservada, abertura standalone, diagnóstico antes do motor, recarga manual e falhas de script; manifesto e capturas de instalação válidos');
