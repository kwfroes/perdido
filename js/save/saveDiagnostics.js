import { validateSave } from './saveData.js';
import { IndexedDbSaveStore } from './indexedDbStore.js';

const bytes = v => new TextEncoder().encode(JSON.stringify(v)).length;
export function inspectSave(data, backend = 'local') {
  const validation = validateSave(data);
  if (!validation.ok) return { format:'perdido-diagnostic', ok:false, error:validation.error, backend };
  const report=(id,s)=>({ id, bytes:bytes(s), npcs:s.agents?.npcs?.length||0, animals:s.agents?.animals?.length||0, companions:s.agents?.animals?.filter(a=>a.companion?.bonded).length||0, homes:s.homes?.length||0 });
  const {atlas,...active}=data;
  return {format:'perdido-diagnostic',ok:true,backend,code:data.code,version:data.version,bytes:bytes(data),regions:[report(atlas?.active||'C',active),...Object.entries(atlas?.archives||{}).map(([id,a])=>report(id,a.state))],visited:Object.keys(atlas?.regions||{}).length||1};
}
export function diagnosticLines(r) {
  if (!r.ok) return r.error;
  return ['Save válido · '+r.backend, 'Total JSON: '+r.bytes+' bytes · '+r.visited+' região(ões)',...r.regions.map(q=>q.id+': '+q.bytes+' B · '+q.npcs+' NPC · '+q.animals+' fauna · '+q.companions+' pets · '+q.homes+' casas')].join('\n');
}
// Banco exclusivo e efêmero. Jamais injeta falha na partida do jogador.
export async function testSaveRollback(data, api=globalThis.indexedDB) {
  if (!api) return {ok:false,error:'IndexedDB não disponível para simular rollback.'};
  const name='perdido-dev-test-'+Date.now()+'-'+Math.random().toString(36).slice(2);
  let st;
  try {
    st=await IndexedDbSaveStore.open({indexedDB:api,legacyStorage:null,dbName:name});
    const saved=await st.save(1,data);if(!saved.ok)return saved;
    const before=await st.load(1);let aborted=false;
    try { await st.transact('readwrite',table=>{table.put({slot:1,deleted:true,current:null,previous:null});throw new Error('Falha simulada');}); }
    catch {aborted=true;}
    const after=await st.load(1);
    return aborted&&after.ok&&JSON.stringify(after.data)===JSON.stringify(before.data)?{ok:true}:{ok:false,error:'Rollback não confirmado.'};
  } finally {
    st?.db.close();
    try { api.deleteDatabase(name); } catch { /* somente banco de teste */ }
  }
}
