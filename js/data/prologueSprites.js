// Poses cinematográficas; independentes de postura, IA e presença física.
export const PROLOGUE_ATLASES=Object.freeze({
 female:'assets/characters/prologue/nawa-prologo-atlas-64x64.png',
 male:'assets/characters/prologue/caua-prologo-atlas-64x64.png',
 explorer_f:'assets/characters/prologue/helena-prologo-atlas-64x64.png',
 explorer_m:'assets/characters/prologue/mateus-prologo-atlas-64x64.png',
});
export const PROLOGUE_CELL=64;
export const PROLOGUE_ANCHOR=[32,63];
export const validPrologueAtlas=im=>!!im&&im.width===448&&im.height===64;
// Segundos absolutos do prólogo: deitado, acorda, apoio, sentado, joelho,
// levanta, idle lateral. A última pausa frontal pertence à folha original.
export const SHORE_START=16;
export const SHORE_THOUGHT=20.5;
export const SHORE_FRONT=28;
const ENDS=[18.2,19.3,20.5,23.2,24.4,25.5,SHORE_FRONT];
export function shoreFrame(t){const f=ENDS.findIndex(end=>t<end);return f<0?6:f;}
// Escala de apresentação, sem editar o atlas nem alterar a âncora real.
export const POSE_SCALE=Object.freeze([.94,.94,.86,.86,.86,.89,1]);
export function drawProloguePose(ctx,atlas,frame,x,y,flip=false){
 if(!validPrologueAtlas(atlas)||!Number.isInteger(frame)||frame<0||frame>6)return false;
 const c=PROLOGUE_CELL,[ax,ay]=PROLOGUE_ANCHOR;
 const size=Math.round(c*POSE_SCALE[frame]),scale=size/c;
 const px=Math.round(x-ax*scale),py=Math.round(y-ay*scale);
 if(flip){ctx.save();ctx.translate(px+size,py);ctx.scale(-1,1);ctx.drawImage(atlas,frame*c,0,c,c,0,0,size,size);ctx.restore();}
 else ctx.drawImage(atlas,frame*c,0,c,c,px,py,size,size);
 return true;
}
