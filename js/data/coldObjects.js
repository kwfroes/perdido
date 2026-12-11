// A pegada física ocupa somente o tronco e nunca aumenta em relação à base V5.
const adult={dir:'cold',runtime:true,sprite:[96,144],label:'Araucária',collider:{w:16,h:10},shadow:{w:52,h:10},radius:24,text:'Uma araucária adulta. Na safra fria, pinhões maduros caem ao pé do tronco.'};
const bush={dir:'cold',runtime:true,sprite:[42,32],label:'Arbusto de altitude',collider:{w:18,h:8},shadow:{w:29,h:6},radius:11,text:'Arbusto resistente ao frio. Seus ramos podem render gravetos.'};
const grass={dir:'cold',runtime:true,sprite:[32,26],label:'Capim de campo frio',collider:null,hit:{w:16,h:10},shadow:null,radius:10,text:'Capim áspero dos campos de altitude. Serve para fazer fibra.'};
export const COLD_DEFS={
  tree_araucaria:{...adult,img:'tree_araucaria'},
  tree_araucaria_snow:{...adult,img:'tree_araucaria_snow',label:'Araucária com geada'},
  tree_araucaria_young:{dir:'cold',runtime:true,img:'tree_araucaria_young',sprite:[52,82],label:'Araucária jovem',collider:{w:8,h:6},shadow:{w:23,h:6},radius:10,text:'Ainda não produz pinhões.'},
  bush_frio:{...bush,img:'bush_frio'},bush_frio_snow:{...bush,img:'bush_frio_snow'},
  plant_campo_frio:{...grass,img:'plant_campo_frio'},plant_geada:{...grass,img:'plant_geada',label:'Capim com geada'},
  plant_frio_fern:{dir:'cold',runtime:true,img:'plant_frio_fern',sprite:[34,21],label:'Vegetação rasteira',collider:null,shadow:null,radius:6,text:''}
};
export const PINHAO_TREES=new Set(['tree_araucaria','tree_araucaria_snow']);
