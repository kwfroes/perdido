// V6: só este ponto de entrada ativa o plano geográfico. V5 mantém regras antigas.
import {generateWorld as generateV5} from './generator5.js';
import {formatCode} from './seed.js';
import {geographyFor} from './geography6.js';
export async function generateWorld(code,opts={}){
 if(code.version!==6)throw Error('Gerador V6 requer código V6');
 const geography=code.size==='E'?geographyFor(code):null;
 const w=await generateV5({...code,version:5},{...opts,geography});
 w.version=6;w.code=formatCode(code);w.key=w.code+(w.attempt?'#'+w.attempt:'');
 if(geography)w.geography=geography.metadata;
 return w;
}
