// Atlas autoral independente; nunca deve entrar na lista de personagens jogáveis.
export const VETERAN_SPRITES = Object.freeze({
  file:'assets/npcs/veteran_walk.png',
  size:Object.freeze([240,512]),
  cell:Object.freeze([48,64]),
  anchor:Object.freeze([24,63]),
  rows:Object.freeze({down:0,up:1,right:2,left:3,downRight:4,downLeft:5,upLeft:6,upRight:7}),
  steps:Object.freeze([0,1,2,3]),
  idle:4,
  stepDistance:9,
});
const ANGLES=['right','downRight','down','downLeft','left','upLeft','up','upRight'];
export function veteranDirection(dx,dy,previous='down'){
  if(!Number.isFinite(dx)||!Number.isFinite(dy)||Math.hypot(dx,dy)<.001)
    return Object.hasOwn(VETERAN_SPRITES.rows,previous)?previous:'down';
  return ANGLES[(Math.round(Math.atan2(dy,dx)/(Math.PI/4))+8)%8];
}
export function veteranFrame({dx=0,dy=0,previous='down',moving=false,stepAcc=0}={}){
  const dir=veteranDirection(dx,dy,previous);
  const col=moving&&Math.hypot(dx,dy)>=.001
    ? VETERAN_SPRITES.steps[Math.floor(Math.max(0,Number.isFinite(stepAcc)?stepAcc:0)/VETERAN_SPRITES.stepDistance)%4]
    : VETERAN_SPRITES.idle;
  return {dir,row:VETERAN_SPRITES.rows[dir],col};
}
export function validVeteranSheet(image){
  return !!image&&image.width===VETERAN_SPRITES.size[0]&&image.height===VETERAN_SPRITES.size[1];
}
