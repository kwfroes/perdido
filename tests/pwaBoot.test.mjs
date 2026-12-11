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
function boot(){
 const elements=Object.fromEntries(['boot-status','boot-message','boot-detail','boot-retry'].map(k=>[k,{style:{},hidden:true,addEventListener(t,f){this[t]=f;}}]));
 const listeners={};let tick,reloads=0,cleared=false;
 const window={document:{getElementById:id=>elements[id]},navigator:{onLine:true},location:{reload(){reloads++;}},matchMedia:q=>({matches:q.includes('standalone')}),setTimeout:f=>(tick=f,1),clearTimeout:()=>{cleared=true;},addEventListener:(t,f)=>listeners[t]=f};
 vm.runInNewContext(fs.readFileSync(new URL('js/pwa-boot.js',root),'utf8'),{window});
 return {elements,listeners,window,get reloads(){return reloads;},get cleared(){return cleared;},timeout:()=>tick()};
}
{
 const b=boot();b.timeout();assert.match(b.elements['boot-message'].textContent,/demorando/);assert.equal(b.elements['boot-retry'].hidden,false);assert.match(b.elements['boot-detail'].textContent,/Aplicativo instalado/);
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
console.log('OK | identidade preservada, abertura standalone, diagnóstico antes do motor, recarga manual e falhas de script; manifesto e capturas de instalação válidos');
