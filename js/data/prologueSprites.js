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
export function drawProloguePose(ctx,atlas,frame,x,y){
 if(!validPrologueAtlas(atlas)||!Number.isInteger(frame)||frame<0||frame>6)return false;
 const c=PROLOGUE_CELL,[ax,ay]=PROLOGUE_ANCHOR;
 ctx.drawImage(atlas,frame*c,0,c,c,Math.round(x-ax),Math.round(y-ay),c,c);
 return true;
}
