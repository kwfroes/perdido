// Verificação estática dos caminhos e interações da página pública,
// sem carregar recursos do motor ou requerer um navegador instalado.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const html=fs.readFileSync('index.html','utf8');
const attrs=(attr)=>[...html.matchAll(new RegExp(attr+'="([^"]+)"','g'))].map(m=>m[1]);
const ids=new Set(attrs('id'));
const links=attrs('href');
for(const url of links){
 if(url.startsWith('#'))assert.ok(ids.has(url.slice(1)),url);
 else if(!/^https?:/.test(url))assert.ok(fs.existsSync(url.split('#')[0]),url);
}
for(const src of attrs('src'))assert.ok(fs.existsSync(src),src);
const faunaHD=attrs('src').filter(s=>s.startsWith('assets/landing/fauna_hd/'));
assert.equal(faunaHD.length,14);
assert.ok(!faunaHD.some(s=>s.includes("jiboia")));
for(const src of faunaHD){
 const b=fs.readFileSync(src);
 assert.equal(b.toString('ascii',0,4),'RIFF');
 assert.equal(b.toString('ascii',8,16),'WEBPVP8L');
 assert.equal(b[20],0x2f);
 const dims=b.readUInt32LE(21), width=(dims&0x3fff)+1, height=((dims>>>14)&0x3fff)+1;
 assert.ok(Math.max(width,height)>=240,src+' resolução insuficiente');
}
const personagensHD=attrs('src').filter(s=>s.startsWith('assets/landing/personagens_hd_v2/'));
assert.equal(personagensHD.length,4);
for(const src of personagensHD){
 const b=fs.readFileSync(src);
 assert.equal(b.toString('ascii',0,4),'RIFF');
 assert.equal(b.toString('ascii',8,16),'WEBPVP8X');
 assert.ok(b[20]&0x10,src+' precisa de transparência');
 const width=b.readUIntLE(24,3)+1,height=b.readUIntLE(27,3)+1;
 assert.ok(height>=600&&width>=200,src+' resolução insuficiente');
}
assert.ok(links.filter(s=>s.startsWith('jogar.html')).length>=5);
assert.ok(/#seed=V9-E-1808-1997/.test(html));
assert.ok(/<meta property="og:image" content="https:\/\/kwfroes.github.io\/perdido\/assets\/landing\/social.jpg"/.test(html));
assert.ok(fs.existsSync('assets/landing/social.jpg'));
assert.match(html,/Já disponível/);assert.match(html,/Em planejamento/);
assert.match(html,/location.replace\('jogar.html' \+ location.hash\)/);
assert.match(fs.readFileSync('landing/index.html','utf8'),/location.replace\('\.\.\/' \+ location.search \+ location.hash\)/);
const element=()=>{const events={},attrs={},classes=new Set();return {events,attrs,classes,textContent:'',classList:{add:v=>classes.add(v),contains:v=>classes.has(v),toggle:(v,on)=>on?classes.add(v):classes.delete(v)},addEventListener:(k,f)=>events[k]=f,setAttribute:(k,v)=>attrs[k]=v,focus(){this.focused=true;},contains(t){return t===this;}};};
const toggle=element(),nav=element(),link=element(),copy=element(),seed=element(),feedback=element(),docEvents={};
nav.querySelectorAll=()=>[link];seed.textContent='V9-E-1808-1997';
const dom={'nav-toggle':toggle,'main-nav':nav,'btn-copy-seed':copy,'seed-preview':seed,'copy-feedback':feedback};
let copied='',selected=false;
const doc={getElementById:id=>dom[id],documentElement:element(),addEventListener:(k,f)=>docEvents[k]=f,createRange:()=>({selectNodeContents(){}})};
const navigator={clipboard:{writeText:async s=>{copied=s;}}};
const win={matchMedia:()=>({addEventListener(){}}),getSelection:()=>({removeAllRanges(){},addRange(){selected=true;}})};
vm.runInNewContext(fs.readFileSync('landing/script.js','utf8'),{document:doc,navigator,window:win});
toggle.events.click();assert.equal(toggle.attrs['aria-expanded'],'true');assert.ok(nav.classes.has('open'));
link.events.click();assert.equal(toggle.attrs['aria-expanded'],'false');
toggle.events.click();docEvents.keydown({key:'Escape'});assert.ok(toggle.focused&&!nav.classes.has('open'));
toggle.events.click();docEvents.click({target:{}});assert.ok(!nav.classes.has('open'));
await copy.events.click();assert.equal(copied,seed.textContent);assert.match(feedback.textContent,/copiado/);
navigator.clipboard.writeText=async()=>{throw Error('sem permissão');};
await copy.events.click();assert.ok(selected);assert.match(feedback.textContent,/Selecione/);
console.log('OK | referências, âncoras, CTAs, semente, redirecionamento, compartilhamento, menu, Escape e cópia/fallback');
