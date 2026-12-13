// Identidades fixas: não são espécies de fauna nem pets do jogador.
const adult=(name,extra)=>Object.freeze({name,lifeStage:'adult',enabled:true,protectedMemorial:true,recruitable:false,file:'assets/animals/companions/'+name.toLowerCase()+'.png',size:[176,396],cell:44,anchor:[22,38],foot:[14,8],...extra});
export const VETERAN_CATS=Object.freeze({
 veteran_cat_eva:Object.freeze({name:'Eva',lifeStage:'kitten',enabled:true,protectedMemorial:true,recruitable:false,file:'assets/animals/companions/eva.png',size:[144,324],cell:36,anchor:[18,32],foot:[10,6],pace:42,playPace:54,comfort:44,returnAt:86,exploreRadius:88,playChance:.82,petChance:.8,description:'Uma gatinha curiosa, de pelagem clara e olhos atentos. Ela acompanha o viajante e gosta de explorar por conta própria.'}),
 veteran_cat_dolly:adult('Dolly',{pace:29,playPace:44,comfort:42,returnAt:75,exploreRadius:60,playChance:.32,petChance:.8,poses:{sit:3,sleep:2,stretch:0,look:1},description:'Peluda, cinza e branca, com o queixo cinza. Gosta de brincar, mas adora deitar e observar tudo ao redor.'}),
 veteran_cat_marvel:adult('Marvel',{pair:'veteran_cat_marvin',pace:37,playPace:48,comfort:30,returnAt:76,exploreRadius:65,playChance:.52,petChance:1,description:'Tigrado, de peito e patas brancos. Afetuoso, gosta de ficar perto de quem para e quase sempre está com o irmão.'}),
 veteran_cat_marvin:adult('Marvin',{pair:'veteran_cat_marvel',pace:37,playPace:48,comfort:46,returnAt:84,exploreRadius:73,playChance:.43,petChance:0,poses:{sit:1,sleep:3,stretch:0,look:1},description:'Todo preto, atento e reservado. Prefere manter distância de desconhecidos e anda sempre com o irmão Marvel.'}),
});
export const EVA_ID='veteran_cat_eva',DOLLY_ID='veteran_cat_dolly',MARVEL_ID='veteran_cat_marvel',MARVIN_ID='veteran_cat_marvin';
export const CAT_ROWS=Object.freeze({right:0,left:1,down:2,up:3,downRight:4,downLeft:5,upLeft:6,upRight:7});
export const CAT_POSES=Object.freeze({sit:0,sleep:1,stretch:2,look:3});
export function validCompanionSheet(im,id=EVA_ID){const s=VETERAN_CATS[id]?.size;return !!s&&!!im&&im.width===s[0]&&im.height===s[1];}
export function companionFrame(c){
 const poses=VETERAN_CATS[c.id]?.poses||CAT_POSES;
 if(!c.moving&&Object.hasOwn(poses,c.pose))return {row:8,col:poses[c.pose]};
 const row=CAT_ROWS[c.dir]??2;
 return {row,col:c.moving?1+Math.floor((c.stepAcc||0)/5)%3:0};
}
