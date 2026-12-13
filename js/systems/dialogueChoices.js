// Contrato reutilizável: dados narrativos não executam ações. A sessão dona do diálogo
// valida e resolve a escolha; um Flow só aceita uma resposta, mesmo com cliques repetidos.
export class DialogueFlow {
 constructor(scene,onChoose) {
  if(!scene||typeof scene.prompt!=='string'||!Array.isArray(scene.choices)||scene.choices.length<2||scene.choices.length>4||new Set(scene.choices.map(c=>c.id)).size!==scene.choices.length||scene.choices.some(c=>typeof c.id!=='string'||typeof c.label!=='string'||typeof c.reply!=='string'))throw new TypeError('Diálogo inválido');
  this.scene=scene;this.onChoose=onChoose;this.phase='prompt';this.selected=null;this.resolving=false;
 }
 choose(i) {
  const choice=this.scene.choices[i];
  if(this.phase!=='prompt'||this.resolving||!choice)return null;
  this.resolving=true;
  try {
   const resolved=this.onChoose?.(choice,this.scene);if(resolved===false)return null;
   this.selected=choice.id;this.phase='reply';return typeof resolved==='string'?resolved:choice.reply;
  } finally {this.resolving=false;}
 }
}
