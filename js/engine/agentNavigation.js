// Planejamento incremental por agente. A grade usa apenas obstáculos estáticos;
// outros seres são tratados pelo motor de movimento e pelo protocolo de passagem.
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const copy=p=>({x:p.x,y:p.y});
class Heap {
  constructor(){this.a=[];}
  push(v){const a=this.a;let i=a.length;a.push(v);while(i){const p=(i-1)>>1;if(a[p].f<=v.f)break;a[i]=a[p];i=p;}a[i]=v;}
  pop(){const a=this.a,r=a[0],v=a.pop();if(a.length){let i=0;while(i*2+1<a.length){let j=i*2+1;if(j+1<a.length&&a[j+1].f<a[j].f)j++;if(a[j].f>=v.f)break;a[i]=a[j];i=j;}a[i]=v;}return r;}
}
// Interseção do segmento com o interior de um retângulo expandido pela pegada.
function hit(a,b,x0,y0,x1,y1){
  let lo=0,hi=1;
  for(const [p,d,min,max] of [[a.x,b.x-a.x,x0,x1],[a.y,b.y-a.y,y0,y1]]){
    if(Math.abs(d)<1e-9){if(p<=min||p>=max)return false;continue;}
    let l=(min-p)/d,r=(max-p)/d;if(l>r)[l,r]=[r,l];lo=Math.max(lo,l);hi=Math.min(hi,r);if(lo>=hi)return false;
  }return true;
}
export class AgentNavigation {
  constructor(physics,cell=16){this.physics=physics;this.cell=cell;this.jobs=[];this.frame=0;this.inFrame=false;this.order=new WeakMap();this.nextOrder=0;this.stats={queued:0,units:0,ms:0,escapeSearches:0};this.escapeSearches=0;}
  segment(agent,a,b,w,h,valid,keep){
    const c=this.physics.collision,E=1e-5;
    if(!this.physics.free(agent,b.x,b.y,w,h,valid,false,keep))return false;
    for(const r of c.query(Math.min(a.x,b.x)-w/2,Math.min(a.y,b.y)-h,Math.max(a.x,b.x)+w/2,Math.max(a.y,b.y))){
      if(keep&&!keep(r))continue;
      if(hit(a,b,r.x-w/2+E,r.y+E,r.x+r.w+w/2-E,r.y+r.h+h-E))return false;
    }
    if(valid){const n=Math.max(1,Math.ceil(distance(a,b)/4));for(let i=1;i<n;i++){let f=i/n;if(!valid(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f))return false;}}
    return true;
  }
  // Longas verificações são divididas em pequenos trechos para limitar o custo.
  *clearLine(agent,a,b,w,h,valid,keep){
    const n=Math.max(1,Math.ceil(distance(a,b)/64));let p=a;
    for(let i=1;i<=n;i++){const q={x:a.x+(b.x-a.x)*i/n,y:a.y+(b.y-a.y)*i/n};if(!this.segment(agent,p,q,w,h,valid,keep))return false;p=q;yield;}
    return true;
  }
  *plan(agent,start,target,w,h,valid,keep){
    if(yield* this.clearLine(agent,start,target,w,h,valid,keep))return [target];
    const c=this.physics.collision;
    // Sem corte de 100 células. Amplia a área de busca; refina passagens estreitas.
    for(const [C,pad,aligned] of [[this.cell,112,false],[this.cell,416,false],[Math.max(4,this.cell/2),192,true],[this.cell,960,false]]){
      const x0=Math.max(0,Math.floor((Math.min(start.x,target.x)-pad)/C))*C;
      const y0=Math.max(0,Math.floor((Math.min(start.y,target.y)-pad)/C))*C;
      const W=Math.ceil((Math.min(c.worldW,Math.max(start.x,target.x)+pad)-x0)/C);
      const H=Math.ceil((Math.min(c.worldH,Math.max(start.y,target.y)+pad)-y0)/C);
      const ox=aligned?target.x%C:C/2,oy=aligned?target.y%C:C/2;
      const point=i=>({x:x0+(i%W)*C+ox,y:y0+Math.floor(i/W)*C+oy});
      const cache=new Map();
      const free=i=>{if(!cache.has(i)){const p=point(i);cache.set(i,this.physics.free(agent,p.x,p.y,w,h,valid,false,keep));}return cache.get(i);};
      const self=this;
      function* nearest(p){
        const cx=Math.floor((p.x-x0)/C),cy=Math.floor((p.y-y0)/C), candidates=[];
        for(let y=cy-2;y<=cy+2;y++)for(let x=cx-2;x<=cx+2;x++)if(x>=0&&x<W&&y>=0&&y<H){const i=y*W+x;candidates.push([i,distance(p,point(i))]);}
        candidates.sort((a,b)=>a[1]-b[1]);for(const [i] of candidates){yield;if(free(i)&&self.segment(agent,p,point(i),w,h,valid,keep))return i;}return -1;
      }
      const s=yield* nearest(start),t=yield* nearest(target);if(s<0||t<0)continue;
      const open=new Heap(),g=new Map([[s,0]]),parent=new Map(),closed=new Set(),tp=point(t);
      open.push({i:s,f:distance(point(s),tp)});let found=false,expanded=0;
      while(open.a.length&&expanded<12000){
        const {i}=open.pop();yield;if(closed.has(i))continue;if(i===t){found=true;break;}closed.add(i);expanded++;
        const x=i%W,y=Math.floor(i/W),p=point(i);
        for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
          const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=W||yy>=H)continue;
          const j=yy*W+xx,ng=g.get(i)+Math.hypot(dx,dy)*C;
          if(closed.has(j)||ng>=(g.get(j)??Infinity)||!free(j))continue;
          const q=point(j);if(!this.segment(agent,p,q,w,h,valid,keep))continue;
          g.set(j,ng);parent.set(j,i);open.push({i:j,f:ng+distance(q,tp)});
        }
      }
      if(!found)continue;
      const ids=[t];while(ids[ids.length-1]!==s)ids.push(parent.get(ids[ids.length-1]));
      const raw=[...ids.reverse().map(point),target],path=[];let a=start,i=0;
      while(i<raw.length){
        let j=i; // limita o lookahead da suavização, sem cortar quinas.
        while(j+1<raw.length&&j-i<16&&(yield* this.clearLine(agent,a,raw[j+1],w,h,valid,keep)))j++;
        if(distance(a,raw[j])>0.01)path.push(raw[j]);a=raw[j];i=j+1;yield;
      }return path.length?path:[target];
    }return null;
  }
  route(agent,target,w,h,valid,keep){const it=this.plan(agent,copy(agent),copy(target),w,h,valid,keep);let r;do{r=it.next();}while(!r.done);return r.value;}
  beginFrame(){this.inFrame=true;this.frame++;this.escapeSearches=0;}
  // Fuga em linha reta e movimento continuam imediatos. Só a busca
  // completa na grade local é limitada, para evitar várias no mesmo quadro.
  takeEscapeSlot(){if(!this.inFrame)return true;if(this.escapeSearches>=1)return false;this.escapeSearches++;return true;}
  endFrame(maxUnits=128,maxMs=3){
    this.jobs=this.jobs.filter(j=>j.agent._nav===j.n&&j.n.requested===this.frame&&this.physics.bodies.has(j.agent)&&j.rev===this.physics.collision.revision);
    let units=0;const start=performance.now();
    while(this.jobs.length&&units<maxUnits&&(units===0||performance.now()-start<maxMs)){
      const j=this.jobs.shift(),r=j.it.next();units++;
      if(r.done){j.n.path=r.value;j.n.status=r.value?'moving':'blocked';j.n.retry=r.value?0:1.5;j.n.failures=r.value?0:j.n.failures+1;j.n.pending=false;}
      else this.jobs.push(j);
    }
    const pending=new Set(this.jobs.map(j=>j.n));
    // Jobs removidos por alteração de mapa, troca de intenção ou saída de cena não ficam presos.
    for(const b of this.physics.bodies.values()){const n=b.agent._nav;if(n?.pending&&!pending.has(n)){n.pending=false;if(!n.path)n.status='waiting';}}
    this.stats={queued:this.jobs.length,units,ms:performance.now()-start,escapeSearches:this.escapeSearches};this.inFrame=false;
  }
  blocker(agent,target,w,h,limit=18){
    const d=distance(agent,target);if(d<1)return null;
    for(let k=2;k<=Math.min(d,limit);k+=2){
      const r={x:agent.x+(target.x-agent.x)*k/d-w/2,y:agent.y+(target.y-agent.y)*k/d-h,w,h};
      for(const b of this.physics.query(r))if(b.agent!==agent&&r.x<b.rect.x+b.rect.w&&r.x+r.w>b.rect.x&&r.y<b.rect.y+b.rect.h&&r.y+r.h>b.rect.y)return b;
    }return null;
  }
  // Em passagem estreita, um cede espaço a quem segue na direção oposta.
  tryYield(agent,n,p,w,h,valid,keep,blocker=null){
    const other=blocker||this.blocker(agent,p,w,h),on=other?.agent._nav;
    if(!on||on.yield||n.yield||this.order.get(agent)<this.order.get(other.agent))return false;
    if(this.inFrame&&on.requested<this.frame-1)return false;
    const d=distance(agent,p),q=on.path?.[0]||on.goal,od=distance(other.agent,q);if(d<1||od<1)return false;
    const ux=(p.x-agent.x)/d,uy=(p.y-agent.y)/d;
    if(ux*(q.x-other.agent.x)/od+uy*(q.y-other.agent.y)/od>-.5)return false;
    for(let back=0;back<=160;back+=8){
      const a={x:agent.x-ux*back,y:agent.y-uy*back};if(!this.segment(agent,agent,a,w,h,valid,keep))break;
      for(const side of [1,-1]){
        const clear=Math.abs(uy)*(w+other.w)/2+Math.abs(ux)*(h+other.h)/2+4;
        const b={x:a.x-uy*side*clear,y:a.y+ux*side*clear};
        if(this.segment(agent,a,b,w,h,valid,keep)&&this.physics.free(agent,b.x,b.y,w,h,valid,true,keep)){
          n.yield={path:[a,b],other:other.agent,ux,uy,exit:a,time:0};agent._avoid=null;n.status='yield';return true;
        }
      }
    }return false;
  }
  yieldMove(agent,n,speed,dt,w,h,valid,keep){
    const y=n.yield;y.time+=dt;
    while(y.path.length&&distance(agent,y.path[0])<0.8)y.path.shift();
    if(!y.path.length){
      const other=y.other,passed=(other.x-y.exit.x)*y.ux+(other.y-y.exit.y)*y.uy< -Math.max(w,h,24);
      if(passed||!this.physics.bodies.has(other)||y.time>12){n.yield=null;n.path=null;n.retry=0;n.stuck=0;}
      return 0;
    }
    if(y.time>12){n.yield=null;n.path=null;n.retry=0.5;n.stuck=0;return 0;}
    const p=y.path[0],d=distance(agent,p),s=Math.min(d,speed*dt),old=copy(agent);
    Object.assign(agent,this.physics.move(agent,agent.x,agent.y,w,h,(p.x-agent.x)*s/d,(p.y-agent.y)*s/d,valid,keep));this.physics.sync(agent);
    return distance(old,agent);
  }
  move(agent,target,speed,dt,w,h,valid=null,keep=null){
    if(!target)return 0;if(!this.order.has(agent))this.order.set(agent,this.nextOrder++);
    let n=agent._nav;const rev=this.physics.collision.revision;
    if(!n||distance(target,n.goal)>12){n=agent._nav={goal:copy(target),path:null,retry:0,stuck:0,failures:0,rev,status:'waiting'};agent._avoid=null;}
    n.requested=this.frame;
    if(n.rev!==rev){n.rev=rev;if(n.pending)n.pending=false;if(n.path&&!this.segment(agent,agent,n.path[0],w,h,valid,keep)){n.path=null;n.retry=0;}n.yield=null;}
    if(n.yield)return this.yieldMove(agent,n,speed,dt,w,h,valid,keep);
    if(distance(agent,target)<0.5){n.status='arrived';return 0;}
    n.retry-=dt;
    if(!n.path&&!n.pending&&n.retry<=0){
      // Destinos próximos livres não precisam disputar a fila.
      if(distance(agent,target)<=64&&this.segment(agent,agent,target,w,h,valid,keep)){n.path=[copy(target)];n.failures=0;}
      else if(this.inFrame){n.pending=true;n.status='planning';this.jobs.push({agent,n,rev,it:this.plan(agent,copy(agent),copy(target),w,h,valid,keep)});}
      else {n.path=this.route(agent,target,w,h,valid,keep);n.retry=n.path?0:1.5;n.failures=n.path?0:n.failures+1;}
    }
    if(!n.path){n.status=n.pending?'planning':'blocked';return 0;}
    while(n.path.length>1&&distance(agent,n.path[0])<0.8)n.path.shift();
    let p=n.path[0];
    if(n.path.length===1&&distance(p,target)>0.5&&distance(agent,p)<1){n.path=null;n.retry=0;return 0;}
    // Dois moradores que se cruzam não devem ambos improvisar uma
    // esquiva a cada quadro. Prioridade estável; apenas um cede passagem.
    if(this.physics.bodies.get(agent)?.kind==='npc'){
      const b=this.blocker(agent,p,w,h,36),other=b?.agent,on=other?._nav;
      if(b?.kind==='npc'&&on){
        if(on.yield?.other===agent&&on.yield.path.length){
          agent._avoid=null;n.stuck=0;n.status='yield';return 0;
        }
        const q=on.path?.[0]||on.goal,d=distance(agent,p),od=distance(other,q);
        const opposing=d>1&&od>1&&((p.x-agent.x)*(q.x-other.x)+(p.y-agent.y)*(q.y-other.y))/(d*od)<-.5;
        if(opposing&&this.order.has(other)&&!on.yield){
          if(this.tryYield(agent,n,p,w,h,valid,keep,b)){n.stuck=0;return this.yieldMove(agent,n,speed,dt,w,h,valid,keep);}
          // O agente com prioridade espera a cessão somente quando o
          // outro está em movimento e realmente pode negociar passagem.
          if(this.order.get(agent)<this.order.get(other)&&this.inFrame&&on.requested>=this.frame-1){
            agent._avoid=null;n.stuck+=dt;n.status='yield';
            if(n.stuck<1.2)return 0;
          }
        }
      }
    }
    const before=distance(agent,p);n.status='moving';
    const moved=this.physics.steer(agent,p,speed,dt,w,h,valid,keep);
    if(agent._avoid){agent._avoid.t=(agent._avoid.t||0)+dt;if(agent._avoid.t>3)agent._avoid=null;}
    const progress=before-distance(agent,p);
    if(before>1&&progress<speed*dt*0.15)n.stuck+=dt;else n.stuck=Math.max(0,n.stuck-dt*2);
    if(n.stuck>0.85){
      if(this.tryYield(agent,n,p,w,h,valid,keep)){n.stuck=0;return moved;}
      n.path=null;n.retry=0.35;n.stuck=0;n.status='waiting';agent._avoid=null;agent._avoidSide=-(agent._avoidSide||1);
    }
    return moved;
  }
}
