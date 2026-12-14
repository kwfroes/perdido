// Quadros norte/sul originais. O movimento horizontal mantém a tira lateral.
export const FRESHWATER_VERTICAL={
 capivara:[34,40],capivara_f:[24,29],jacare:[40,54],jacare_f:[28,35]
};
export const FRESHWATER_VERTICAL_FRAMES=['idle','alert','rest','action','walk0','walk1','walk2','walk3','swim0','swim1','swim2','swim3'];
export function freshwaterDirection(a){
 if(!FRESHWATER_VERTICAL[a.sheet])return null;
 const [x,y]=a._senseFace||[a.facing||1,0];
 return Math.abs(y)>Math.abs(x)&&Math.abs(y)>.01?(y<0?'n':'s'):null;
}
export function freshwaterFrame(a,wet){
 if(wet)return a.anim==='alert'?1:a.anim==='bite'?3:a.state==='idle'||a.state==='rest'?8:8+Math.floor(a.animT*5)%4;
 if(a.anim==='alert'||a.anim==='look')return 1;
 if(a.anim==='rest')return 2;
 if(a.anim==='bite'||a.anim==='eat')return 3;
 if(['walk','run','swim'].includes(a.anim))return 4+Math.floor(a.animT*(a.anim==='run'?9:6))%4;
 return 0;
}
