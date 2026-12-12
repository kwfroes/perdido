// Atlases de locomoção do canídeo (0.3.5b) e do felino (0.3.5d).
// Colunas 0–3: marcha; 4: repouso em pé. Cinco vistas-base + três espelhos.
const bigCat=(name)=>({file:'assets/animals/directional/'+name+'_walk.png',cell:[72,56],anchor:[36,50],size:[360,280],stepDist:8});
export const QUADRUPED_WALK={
  onca:bigCat('onca'),onca_preta:bigCat('onca_preta'),sucuarana:bigCat('sucuarana'),
  cachorro_do_mato:{file:'assets/animals/directional/cachorro_do_mato_walk.png',cell:[52,48],anchor:[26,43],size:[260,240],stepDist:6.5},
  gato:{file:'assets/animals/directional/gato_do_mato_walk.png',cell:[52,48],anchor:[26,43],size:[260,240],stepDist:5.5}
};
const catPose=name=>({file:'assets/animals/directional/'+name+'_poses.png',size:[216,280],cell:[72,56],anchor:[36,50]});
export const QUADRUPED_POSES={onca:catPose('onca'),onca_preta:catPose('onca_preta'),sucuarana:catPose('sucuarana'),cachorro_do_mato:{file:'assets/animals/directional/cachorro_do_mato_poses.png',size:[156,240],cell:[52,48],anchor:[26,43]}};
export const QUADRUPED_DIRS=['right','downRight','down','downLeft','left','upLeft','up','upRight'];
const VIEWS={down:[0,false],up:[1,false],right:[2,false],left:[2,true],upRight:[3,false],upLeft:[3,true],downRight:[4,false],downLeft:[4,true]};
const TAU=Math.PI*2;
export function quadrupedDirection(dx,dy,previous='down'){
  if(!Number.isFinite(dx)||!Number.isFinite(dy)||Math.hypot(dx,dy)<.02)return VIEWS[previous]?previous:'down';
  const a=Math.atan2(dy,dx),prior=QUADRUPED_DIRS.indexOf(previous);
  if(prior>=0){
    const delta=Math.abs(((a-prior*Math.PI/4+Math.PI+TAU)%TAU)-Math.PI);
    if(delta<Math.PI/8+.08)return previous;
  }
  return QUADRUPED_DIRS[(Math.round(a/(Math.PI/4))+8)%8];
}
export function quadrupedWalkFrame(spec,dir,distance,moving){
  const [row,flip]=VIEWS[dir]||VIEWS.down;
  return {row,flip,col:moving?Math.floor(Math.max(0,Number.isFinite(distance)?distance:0)/spec.stepDist)%4:4};
}

export function quadrupedPose(a){if(a.walkMoving)return null;if(a.state==='drink'||a.state==='accepting')return 2;if(a.state==='rest'||a.anim==='rest')return 1;if(a.anim==='sit')return 0;return null;}
