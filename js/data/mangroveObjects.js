const tree=(img,sprite,label,text)=>({img,sprite,dir:'mangrove',label,text,collider:{w:22,h:12},shadow:{w:40,h:10},radius:21});
const decor=(img,sprite,label)=>({img,sprite,dir:'mangrove',label,text:'',collider:null,shadow:null,radius:0});
export const MANGROVE_DEFS={
 tree_mangue_vermelho:tree('tree_mangue_vermelho',[84,88],'Mangue-vermelho','Raízes arqueadas sustentam a copa sobre a margem lodosa.'),
 tree_mangue_preto:tree('tree_mangue_preto',[72,79],'Mangue-preto','Árvore adaptada à lama salobra.'),
 tree_mangue_branco:tree('tree_mangue_branco',[66,73],'Mangue-branco','Folhas claras junto ao estuário.'),
 mangue_raizes:decor('mangue_raizes',[34,15],'Raízes aéreas'),
 mangue_folhas:decor('mangue_folhas',[24,14],'Folhas na lama')
};
