import assert from 'node:assert/strict';
import { loadImage, loadImageEntries } from '../js/engine/imageLoader.js';

let requests = [], outcomes = [];
class MockImage {
  set src(url) {
    requests.push(url);
    const outcome = outcomes.shift();
    if (outcome !== 'hang') queueMicrotask(() => outcome === 'ok' ? this.onload?.() : this.onerror?.());
  }
  removeAttribute() {}
}
const opts = {ImageClass: MockImage, http:true, isOnline:()=>true, retryDelays:[0,0], sleep:async()=>{}, timeoutMs:30};
outcomes=['fail','ok'];
await loadImage('assets/boat/reinforced_hull.png',opts);
assert.equal(requests[0],'assets/boat/reinforced_hull.png');
assert.match(requests[1], /reinforced_hull\.png\?__perdido_asset_retry=/);
requests=[]; outcomes=['fail','fail','fail'];
await assert.rejects(loadImage('assets/boat/reinforced_hull.png',opts), /Não foi possível carregar: assets\/boat\/reinforced_hull.png/);
assert.equal(requests.length,3);
requests=[]; outcomes=['fail'];
await assert.rejects(loadImage('offline.png',{...opts,isOnline:()=>false}), /offline.png/);
assert.equal(requests.length,1);
requests=[]; outcomes=['hang','ok'];
await loadImage('timeout.png',opts);
assert.equal(requests.length,2);

let active=0, max=0, progress=[];
const entries=Array.from({length:47},(_,i)=>['k'+i,'f'+i]);
const loaded=await loadImageEntries(entries,{
  concurrency:10,
  onProgress:(n,total)=>progress.push([n,total]),
  load:async f=>{active++;max=Math.max(active,max);await new Promise(r=>setTimeout(r,2));active--;return f;}
});
assert.deepEqual(loaded,entries);
assert.equal(max,10);
assert.deepEqual(progress.at(-1),[47,47]);
await assert.rejects(loadImageEntries(entries,{load:async()=>{throw Error('recurso ausente');}}),/recurso ausente/);
console.log('OK | Tentativas com recuperação, limite de espera, offline, concorrência, progresso e erro honesto.');
