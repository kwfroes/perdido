// Variantes determinísticas sobre as posições V5 originais: IDs, fingerprint e reservas ficam intactos.
import {COLD,TILE as T} from './constants.js';
import {streamSeed} from './seed.js';
import {makeNoise2D,fbm01} from './noise.js';
import {objectId} from '../save/worldState.js';
export function coldFlora(w){
  const variants=Object.create(null), counts={}, noise=makeNoise2D(streamSeed(w.code,'araucarias-v1'));
  for(const o of w.objects){
    const x=Math.floor(o.x/T),y=Math.floor((o.y-1)/T),k=w.cold[y*w.W+x];
    if(!k)continue;
    const id=objectId(o),r=streamSeed(w.code,'flora:'+id)%100,forest=fbm01(noise,x*.055,y*.055,3);
    let type;
    if(['tree_01','tree_mature','tree_bushy'].includes(o.type)&&r<(k===COLD.COAST?25:forest>.45?92:55))
      type=k>=COLD.FROST?'tree_araucaria_snow':'tree_araucaria';
    // Árvores altas preservadas como poleiros de coruja e fonte de resina.
    if(o.type==='tree_young'&&r<80)type='tree_araucaria_young';
    if(o.type==='plant_grass')type=k>=COLD.FROST?'plant_geada':'plant_campo_frio';
    if(o.type==='plant_fern'||o.type.startsWith('flower_'))type='plant_frio_fern';
    if(o.type.startsWith('bush_'))type=k>=COLD.FROST?'bush_frio_snow':'bush_frio';
    if(type){variants[id]=type;counts[type]=(counts[type]||0)+1;}
  }
  w.coldFlora=variants;w.coldFloraInfo=counts;
}
