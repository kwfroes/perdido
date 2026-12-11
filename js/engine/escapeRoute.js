// Fuga terrestre local: só escolhe destinos conectados à posição atual.
// Busca limitada, acionada quando o caminho direto está bloqueado, e rota
// mantida entre quadros. Não materializa agentes nem contorna água por teleporte.
const STEP=16, RADIUS=7;
const DIRS=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function findEscapeRoute(physics,nav,a,threat,w,h,valid,keep){
  const origin={x:a.x,y:a.y}, away=distance(origin,threat);
  const clear=(p,q)=>{
    if(!nav.segment(a,p,q,w,h,valid,keep))return false;
    // Evita selecionar uma passagem ocupada por outro agente, inclusive o jogador.
    const steps=Math.ceil(distance(p,q)/4);
    for(let i=1;i<=steps;i++){const t=i/steps;if(!physics.free(a,p.x+(q.x-p.x)*t,p.y+(q.y-p.y)*t,w,h,valid,true,keep))return false;}
    return true;
  };
  const d=away||1, dx=(origin.x-threat.x)/d,dy=(origin.y-threat.y)/d;
  const direct={x:origin.x+(dx||(!away?1:0))*80,y:origin.y+dy*80};
  if(clear(origin,direct))return {path:[direct],detour:false};
  if(nav.takeEscapeSlot&&!nav.takeEscapeSlot())return {deferred:true};
  const queue=[{ix:0,iy:0,...origin,cost:0,parent:null}], seen=new Set(['0,0']);
  let best=null,score=-Infinity;
  for(let i=0;i<queue.length;i++){
    const p=queue[i];
    if(p.parent&&distance(origin,p)>=STEP*2){
      // Recompensa afastamento e espaço para continuar, não simplesmente
      // a posição mais próxima da beira. Aceita recuar para sair de um beco.
      const open=DIRS.slice(0,4).filter(([x,y])=>physics.free(a,p.x+x*STEP,p.y+y*STEP,w,h,valid,true,keep)).length;
      const value=distance(p,threat)+open*7-p.cost*.17;
      if(value>score){best=p;score=value;}
    }
    for(const [sx,sy] of DIRS){
      const ix=p.ix+sx,iy=p.iy+sy,key=ix+','+iy;
      if(Math.abs(ix)>RADIUS||Math.abs(iy)>RADIUS||seen.has(key))continue;
      const q={ix,iy,x:origin.x+ix*STEP,y:origin.y+iy*STEP,cost:p.cost+Math.hypot(sx,sy)*STEP,parent:p};
      if(!clear(p,q))continue;
      seen.add(key);queue.push(q);
    }
  }
  // Se for uma prisão real, esperar e tentar depois é melhor do que correr no lugar.
  if(!best||distance(best,threat)<Math.min(away,22))return null;
  const path=[];for(let p=best;p.parent;p=p.parent)path.unshift({x:p.x,y:p.y});
  return {path,detour:true};
}
