// Grade lógica. A região central usa o código raiz; V4 codifica elegibilidade climática nas regiões.
import {parseCode,formatCode,streamSeed} from './seed.js';
import {biomePlan7} from './biomes7.js';
import {geographyToken} from './geography6.js';
import {regionProfile,biomeCandidates} from './regionProfiles.js';
export const REGION_SIZE=400, CENTER='C', REGION_SCHEMA=1;
export const REGIONS=Object.freeze([
 {id:'NO',x:-1,y:-1,label:'Noroeste'},{id:'N',x:0,y:-1,label:'Norte'},{id:'NE',x:1,y:-1,label:'Nordeste'},
 {id:'O',x:-1,y:0,label:'Oeste'},{id:CENTER,x:0,y:0,label:'Central'},{id:'L',x:1,y:0,label:'Leste'},
 {id:'SO',x:-1,y:1,label:'Sudoeste'},{id:'S',x:0,y:1,label:'Sul'},{id:'SE',x:1,y:1,label:'Sudeste'}
].map(Object.freeze));
export const regionById=id=>REGIONS.find(r=>r.id===id)||null;
export function regionalRoot(code){
 const p=parseCode(code);return p.ok&&p.code.size==='E'&&p.code.version>=2?formatCode(p.code):null;
}
export function regionCode(root,id){
 const canonical=regionalRoot(root),r=regionById(id);if(!canonical||!r)return null;
 if(id===CENTER)return canonical;
 const p=parseCode(canonical).code;
 // ID no texto evita colisões entre regiões até se o hash coincidir.
 const hash=p.version>=6?geographyToken(canonical):streamSeed(canonical,'region:'+r.x+','+r.y).toString(36).toUpperCase();
 const profile=regionProfile(canonical,id);
 const climate=p.version>=7?({gelo:"-F",caatinga:"-D",manguezal:"-M",mata:"-X"}[biomePlan7(hash)[id]]):p.version>=5&&profile.dominant==='gelo'?'-F':p.version>=4?(biomeCandidates(regionProfile(canonical,id),{coast:true,estuary:true,salinity:.35,altitude:.1}).includes('manguezal')?'-M':'-X'):'';
 return formatCode({...p,seed:'REG-'+id+'-'+hash+climate});
}
export function adjacentRegion(id,dx,dy){
 const r=regionById(id);
 if(!r||!Number.isInteger(dx)||!Number.isInteger(dy)||Math.abs(dx)+Math.abs(dy)!==1)return null;
 return REGIONS.find(q=>q.x===r.x+dx&&q.y===r.y+dy)||null;
}
export function globalTile(id,tx,ty){
 const r=regionById(id);if(!r||!Number.isFinite(tx)||!Number.isFinite(ty)||tx<0||ty<0||tx>=REGION_SIZE||ty>=REGION_SIZE)return null;
 return {x:(r.x+1)*REGION_SIZE+tx,y:(r.y+1)*REGION_SIZE+ty};
}
export function regionalTile(x,y){
 if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||y<0||x>=REGION_SIZE*3||y>=REGION_SIZE*3)return null;
 return {id:REGIONS[Math.floor(y/REGION_SIZE)*3+Math.floor(x/REGION_SIZE)].id,tx:x%REGION_SIZE,ty:y%REGION_SIZE};
}
// Proposta geométrica, não autorização de viagem: regionTravel verifica mar
// navegável, progressão, casco, vitais e persistência.
export function boundaryPlan(root,id,dx,dy,parallel){
 const r=adjacentRegion(id,dx,dy),code=r&&regionCode(root,r.id);if(!code||!Number.isFinite(parallel))return null;
 const p=Math.max(2,Math.min(REGION_SIZE-3,parallel)),side=dx||dy;
 return {from:id,to:r.id,code,entry:{tx:dx?(side>0?2:REGION_SIZE-3):p,ty:dy?(side>0?2:REGION_SIZE-3):p}};
}

// Orientação geométrica: não consulta terreno, não abre névoa nem promete um caminho livre.
export function regionalDirection(from,to){
 const a=regionById(from),b=regionById(to);if(!a||!b)return null;
 const dx=b.x-a.x,dy=b.y-a.y;
 if(Math.abs(dx)+Math.abs(dy)!==1)return null;
 return {dx,dy,heading:dx>0?'L':dx<0?'O':dy>0?'S':'N',name:b.label,to};
}
export function regionGuide(from,to,x,y){
 const route=regionalDirection(from,to);if(!route||!Number.isFinite(x)||!Number.isFinite(y))return null;
 const d=route.dx>0?REGION_SIZE-x:route.dx<0?x:route.dy>0?REGION_SIZE-y:y;
 return {...route,tiles:Math.max(0,Math.ceil(d-3.5))};
}
