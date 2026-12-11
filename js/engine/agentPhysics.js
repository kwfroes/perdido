// Corpos dinâmicos separados dos objetos estáticos: não interferem em construção,
// interação, projéteis ou índice de árvores. A posição é sempre o centro dos pés.
const EPS = 1e-5, BUCKET = 64;
export const footRect = (x, y, w, h) => ({ x: x - w / 2, y: y - h, w, h });
export const overlaps = (a, b) => a.x < b.x + b.w - EPS && a.x + a.w > b.x + EPS && a.y < b.y + b.h - EPS && a.y + a.h > b.y + EPS;
const keys = (r) => {
  const out = [];
  for (let y = Math.floor(r.y / BUCKET); y <= Math.floor((r.y + r.h) / BUCKET); y++)
    for (let x = Math.floor(r.x / BUCKET); x <= Math.floor((r.x + r.w) / BUCKET); x++) out.push(x + ',' + y);
  return out;
};
export class AgentPhysics {
  constructor(collision) { this.collision = collision; this.bodies = new Map(); this.buckets = new Map(); this.reservations=new Map(); this.materialization=new WeakMap(); this.materializationLimit=8; this.materializationStats={searches:0,deferred:0}; }
  clear() { this.bodies.clear(); this.buckets.clear(); this.materializationStats={searches:0,deferred:0}; }
  remove(agent) {
    const b = this.bodies.get(agent); if (!b) return;
    for (const k of b.keys) { const s = this.buckets.get(k); s.delete(b); if (!s.size) this.buckets.delete(k); }
    this.bodies.delete(agent);
  }
  set(agent, w, h, kind, solid = true) {
    const previous=this.bodies.get(agent);
    if(solid&&previous&&previous.kind===kind&&previous.w===w&&previous.h===h&&previous.rect.x===agent.x-w/2&&previous.rect.y===agent.y-h)return;
    this.remove(agent);
    if (!solid || !Number.isFinite(agent.x) || !Number.isFinite(agent.y)) return;
    const b = { agent, kind, w, h, rect: footRect(agent.x, agent.y, w, h) }; b.keys = keys(b.rect);
    this.bodies.set(agent, b);
    for (const k of b.keys) { if (!this.buckets.has(k)) this.buckets.set(k, new Set()); this.buckets.get(k).add(b); }
  }
  sync(agent) { const b = this.bodies.get(agent); if (b) this.set(agent, b.w, b.h, b.kind); }
  query(rect) {
    const out = new Set();
    for (const k of keys(rect)) for (const b of this.buckets.get(k) || []) out.add(b);
    return out;
  }
  free(agent, x, y, w, h, valid = null, dynamic = true, keep = null) {
    const r = footRect(x, y, w, h), c = this.collision;
    if (r.x < 0 || r.y < 0 || r.x + w > c.worldW || r.y + h > c.worldH || (valid && !valid(x, y))) return false;
    for (const q of c.query(r.x, r.y, r.x + w, r.y + h)) if ((!keep || keep(q)) && overlaps(r, q)) return false;
    if (dynamic) for (const b of this.query(r)) if (b.agent !== agent && overlaps(r, b.rect)) return false;
    return true;
  }
  unreserve(agent){this.reservations.delete(agent);}
  reserve(agent,x,y,w,h){
    const r=footRect(x,y,w,h);
    for(const [other,q] of this.reservations)if(other!==agent&&overlaps(r,q))return false;
    this.reservations.set(agent,r);return true;
  }
  goalFree(agent,x,y,w,h){
    const r=footRect(x,y,w,h);
    for(const [other,q] of this.reservations)if(other!==agent&&overlaps(r,q))return false;
    return true;
  }
  // Posição atual sempre é verificada imediatamente. Só as buscas em anéis
  // (caras, quando a posição está realmente bloqueada) disputam o orçamento.
  materialize(agent,x,y,w,h,valid,now,max=64,keep=null) {
    if(this.free(agent,x,y,w,h,valid,true,keep)){this.materialization.delete(agent);return {x,y};}
    const last=this.materialization.get(agent),rev=this.collision.revision;
    if((last&&last.rev===rev&&last.x===x&&last.y===y&&now<last.next)||this.materializationStats.searches>=this.materializationLimit){
      this.materializationStats.deferred++;return null;
    }
    this.materializationStats.searches++;
    const p=this.findFree(agent,x,y,w,h,valid,max,keep);
    if(p)this.materialization.delete(agent);
    else this.materialization.set(agent,{x,y,rev,next:now+.35});
    return p;
  }
  // Busca posição válida em anéis crescentes. Usada exclusivamente ao materializar
  // um agente, desembarcar ou corrigir um estado inválido, nunca como movimento.
  findFree(agent, x, y, w, h, valid, max = 64, keep = null) {
    if (this.free(agent,x,y,w,h,valid,true,keep)) return {x,y};
    for (let r = 4; r <= max; r += 4) {
      const steps = Math.max(8, Math.ceil(Math.PI * r / 3));
      for (let i = 0; i < steps; i++) {
        const t = i * 2 * Math.PI / steps, nx = x + Math.cos(t) * r, ny = y + Math.sin(t) * r;
        if (this.free(agent,nx,ny,w,h,valid,true,keep)) return {x:nx,y:ny};
      }
    }
    return null;
  }
  // Passos curtos, projeção por eixo e aproximação binária da superfície;
  // sem atravessar um corpo fino mesmo em quadros longos.
  move(agent, x, y, w, h, dx, dy, valid = null, keep = null) {
    if(Math.abs(dx)<EPS&&Math.abs(dy)<EPS)return {x,y};
    const n = Math.max(1, Math.ceil(Math.hypot(dx,dy) / 2));
    let nx=x, ny=y;
    const initial=footRect(x,y,w,h);
    const old=new Map();
    const area=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
    for(const b of this.query(initial))if(b.agent!==agent&&overlaps(initial,b.rect))old.set(b,area(initial,b.rect));
    const free=(a,b)=>{
      if(!this.free(agent,a,b,w,h,valid,false,keep))return false;
      const r=footRect(a,b,w,h);
      for(const body of this.query(r))if(body.agent!==agent&&overlaps(r,body.rect)){
        if(!old.has(body)||area(r,body.rect)>=old.get(body)-EPS)return false;
      }return true;
    };
    const step=(axis,d)=>{
      if (Math.abs(d)<EPS) return;
      const tx=nx+(axis===0?d:0), ty=ny+(axis===1?d:0);
      if(free(tx,ty)){nx=tx;ny=ty;for(const b of old.keys())old.set(b,area(footRect(nx,ny,w,h),b.rect));return;}
      let lo=0,hi=1;
      for(let i=0;i<7;i++){const m=(lo+hi)/2;if(free(nx+(axis===0?d*m:0),ny+(axis===1?d*m:0)))lo=m;else hi=m;}
      if(axis===0) nx+=d*lo; else ny+=d*lo;for(const b of old.keys())old.set(b,area(footRect(nx,ny,w,h),b.rect));
    };
    for(let i=0;i<n;i++){step(0,dx/n);step(1,dy/n);}
    return {x:nx,y:ny};
  }
  // Desvio local: tenta o vetor direto, depois direções laterais. Mantém o
  // lado escolhido por um breve intervalo para evitar oscilar a cada quadro.
  steer(agent, target, speed, dt, w, h, valid = null, keep = null) {
    let dx=target.x-agent.x,dy=target.y-agent.y,d=Math.hypot(dx,dy);
    if(d<0.5){agent._avoid=null;return 0;}
    const ux=dx/d,uy=dy/d,side=agent._avoidSide||1;
    const state=agent._avoid;
    if(state && Math.hypot(state.goal.x-target.x,state.goal.y-target.y)>24)agent._avoid=null;
    if(agent._avoid){
      while(agent._avoid.path.length&&Math.hypot(agent._avoid.path[0].x-agent.x,agent._avoid.path[0].y-agent.y)<1.5)agent._avoid.path.shift();
      if(!agent._avoid.path.length)agent._avoid=null;
    }
    if(!agent._avoid){
      let blocker=null;
      const scan=Math.min(d,36),sweep=footRect(agent.x,agent.y,w,h);
      sweep.x+=Math.min(0,ux*scan);sweep.y+=Math.min(0,uy*scan);sweep.w+=Math.abs(ux*scan);sweep.h+=Math.abs(uy*scan);
      const nearby=[...this.query(sweep)].some(b=>b.agent!==agent&&overlaps(sweep,b.rect));
      for(let k=2;nearby&&k<=scan&&!blocker;k+=2){
        const r=footRect(agent.x+ux*k,agent.y+uy*k,w,h);
        for(const b of this.query(r))if(b.agent!==agent&&overlaps(r,b.rect)){blocker=b;break;}
      }
      if(blocker){
        const b=blocker.rect,cx=b.x+b.w/2,cy=b.y+b.h/2+h/2;
        // Two waypoints: lateral clearance, then past the blocker.
        for(const s of [side,-side]){
          const sx=-uy*s,sy=ux*s,clear=Math.abs(sx)*(w+b.w)/2+Math.abs(sy)*(h+b.h)/2+5;
          const lateral=(cx-agent.x)*sx+(cy-agent.y)*sy+clear;
          const p1={x:agent.x+sx*Math.max(4,lateral),y:agent.y+sy*Math.max(4,lateral)};
          const forward=Math.abs(ux)*(w+b.w)/2+Math.abs(uy)*(h+b.h)/2+6;
          const p2={x:cx+sx*clear+ux*forward,y:cy+sy*clear+uy*forward};
          if(this.free(agent,p1.x,p1.y,w,h,valid,false,keep)&&this.free(agent,p2.x,p2.y,w,h,valid,false,keep)){
            agent._avoid={goal:{...target},path:[p1,p2]};agent._avoidSide=s;break;
          }
        }
      }
    }
    const aim=agent._avoid?.path[0]||target;
    dx=aim.x-agent.x;dy=aim.y-agent.y;d=Math.hypot(dx,dy);
    if(d<0.5)return 0;
    const size=Math.min(d,speed*dt), base=Math.atan2(dy,dx);
    const candidates=[0,side*0.65,-side*0.65,side*1.25,-side*1.25,side*1.8,-side*1.8];
    let best=null, score=-Infinity;
    for(const angle of candidates){
      const a=base+angle, p=this.move(agent,agent.x,agent.y,w,h,Math.cos(a)*size,Math.sin(a)*size,valid,keep);
      const traveled=Math.hypot(p.x-agent.x,p.y-agent.y);
      if(traveled<0.01)continue;
      const progress=d-Math.hypot(aim.x-p.x,aim.y-p.y);
      const s=progress+traveled*0.35-Math.abs(angle)*size*0.07+(angle!==0&&Math.sign(angle)===side?size*0.05:0);
      if(s>score){best={...p,traveled,angle};score=s;}
      if(angle===0&&progress>=size*0.92)break;
    }
    if(!best)return 0;
    if(best.angle&&!agent._avoid)agent._avoidSide=Math.sign(best.angle);
    agent.x=best.x;agent.y=best.y;this.sync(agent);
    return best.traveled;
  }
}
