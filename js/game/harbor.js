// 0.4.2c — infraestrutura regional. A praia e a semente nunca são alteradas.
import { TILE as T, TERRAIN as TR, WATER_KIND as WK } from '../world/constants.js';
import { canoeBudget } from '../systems/canoeWear.js';
const V=[[0,-1],[1,0],[0,1],[-1,0]];
export const YARD_COST={madeira:16,madeira_nobre:6,barra_ferro:4,corda:4};
export const SAIL_COST={madeira:24,madeira_nobre:16,barra_ferro:8,corda:10,lona:3};
const has=(g,c)=>Object.entries(c).every(([k,n])=>(g.items[k]||0)>=n);
const pay=(g,c)=>{for(const [k,n] of Object.entries(c)){g.items[k]-=n;if(!g.items[k])delete g.items[k];}};
export const deck=h=>h.kind==='walkway'?{x:h.x-16,y:h.y-16,w:32,h:32}:({x:h.x-(h.dir%2?64:32),y:h.y-(h.dir%2?32:64),w:h.dir%2?128:64,h:h.dir%2?64:128});
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const contains=(r,x,y)=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h;
const distance=(r,x,y)=>Math.hypot(x-Math.max(r.x,Math.min(r.x+r.w,x)),y-Math.max(r.y,Math.min(r.y+r.h,y)));
export class HarborMixin {
  initHarbors(save){
    this.harbors=(save?.harbors||[]).map(h=>({...h}));for(const h of this.harbors)this.openDeck(h);
    this.boat.blockedAt=(x,y)=>this.harborWalkable(x,y)||((this.homes||save?.homes||[]).some(h=>!h.inHouse&&h.type.startsWith('palafita')&&Math.abs(x-h.x)<72&&y>h.y-84&&y<h.y+6));
    this.boat.landAt=(x,y)=>this.harborWalkable(x,y-1);
  }
  harborWalkable(x,y,outside=false){
    if((!outside&&this.cave)||!this.harbors?.length)return false;
    if(this._deckCount!==this.harbors.length){
      this._deckCount=this.harbors.length;this._deckTiles=new Set();
      for(const h of this.harbors){const r=deck(h);for(let ty=r.y/T;ty<(r.y+r.h)/T;ty++)for(let tx=r.x/T;tx<(r.x+r.w)/T;tx++)this._deckTiles.add(ty*this.world.W+tx);}
    }
    const tx=Math.floor(x/T),ty=Math.floor(y/T);
    return tx>=0&&ty>=0&&tx<this.world.W&&ty<this.world.H&&this._deckTiles.has(ty*this.world.W+tx);
  }
  openDeck(h){
    const d=deck(h),c=this.collision;
    for(const r of c.query(d.x,d.y,d.x+d.w,d.y+d.h)){
      if(r.owner!=='water'||!overlap(r,d))continue;
      const x=Math.max(r.x,d.x),y=Math.max(r.y,d.y),xx=Math.min(r.x+r.w,d.x+d.w),yy=Math.min(r.y+r.h,d.y+d.h);
      c.remove(r);for(const q of [{x:r.x,y:r.y,w:r.w,h:y-r.y},{x:r.x,y:yy,w:r.w,h:r.y+r.h-yy},{x:r.x,y,w:x-r.x,h:yy-y},{x:xx,y,w:r.x+r.w-xx,h:yy-y}])if(q.w>0&&q.h>0)c.add(q,'water');
    }
  }
  harborOverlaps(r){return !this.cave&&this.harbors?.some(h=>overlap(deck(h),r));}
  harborProtectsHabitat(r){return this.fauna?.props.some(e=>['uca_burrow','guaiamum_burrow','oyster_bed'].includes(e.kind)&&contains(r,e.x,e.y-1));}
  walkwayAt(x,y){return this.harbors?.some(h=>h.kind==='walkway'&&contains(deck(h),x,y));}
  walkwayTrack(pl){
    const p=this.player,[fx,fy]=p.facingVec;
    const dir=Math.abs(fx)>Math.abs(fy)?(fx>0?1:3):(fy>0?2:0),[dx,dy]=V[dir];
    pl.dir=dir;pl.kind='walkway';pl.x=(Math.floor(p.x/T)+dx)*T+16;pl.y=(Math.floor((p.y-1)/T)+dy)*T+16;
    pl.why=this.walkwayReason(pl);pl.ok=!pl.why;
  }
  walkwayReason(h){
    if(this.cave||this.boat.sailing||this.player.swimming||!this.tide?.active)return 'Passarelas são montadas no mangue, a pé.';
    if(!Number.isInteger(h.x)||!Number.isInteger(h.y)||h.x%T!==16||h.y%T!==16||Math.hypot(h.x-this.player.x,h.y-this.player.y)>65)return 'Aproxime-se do trecho.';
    if(this.harbors.length>=1000)return 'Limite de estruturas desta região.';
    const i=this.tide.index(h.x,h.y),w=this.world,r=deck(h);
    if(i<0||h.x<48||h.y<48||h.x>w.W*T-48||h.y>w.H*T-48)return 'Longe demais da margem.';
    if(!(w.mangrove[i]||w.brackish[i]))return 'Monte na lama ou água salobra.';
    if(w.terrain[i]===TR.WATER&&(!w.brackish[i]||this.depth[i]>2))return 'Água funda: deixe o canal livre.';
    if(this.harborOverlaps(r))return 'Já existe uma plataforma aqui.';
    if(this.harborProtectsHabitat(r))return 'Preserve tocas e bancos de ostras.';
    const k=Math.floor(h.x/T)+','+Math.floor(h.y/T);if(this.farm?.tilled.has(k)||this.farm?.plots.has(k))return 'Retire a roça do caminho.';
    if(!V.some(([dx,dy])=>{
      const x=h.x+dx*T,y=h.y+dy*T,j=this.tide.index(x,y);
      return this.harborWalkable(x,y)||(j>=0&&w.terrain[j]!==TR.WATER&&!this.tide.potential(j)&&this.footFree(x,y+8));
    }))return 'Ligue cada trecho à terra firme ou a outra plataforma.';
    if([...this.collision.query(r.x,r.y,r.x+r.w,r.y+r.h)].some(q=>q.owner!=='water'&&overlap(q,r)))return 'Retire os obstáculos.';
    const b=this.boat;if(b.state!=='none'&&distance(r,b.x,b.y)<(b.sailboat?90:b.reinforced?32:22))return 'Afaste a embarcação.';
    return '';
  }
  placeWalkway(pl){
    const why=this.walkwayReason(pl);if(why||!this.items[pl.item]){this.toast(why||'Kit indisponível.',3);return false;}
    pay(this,{[pl.item]:1});const h={id:'walkway:'+pl.x+':'+pl.y,x:pl.x,y:pl.y,dir:pl.dir,level:1,kind:'walkway'};
    this.harbors.push(h);this._deckCount=-1;this.openDeck(h);this.placing=null;this.gain('construcao',5);this.toast('Passarela pronta: transite mesmo na maré alta.',2);return true;
  }
  drawWalkway(ctx,h){
    const r=deck(h),vertical=h.dir%2===0;
    const art=this.assets?.walkwayAtlas;
    if(art){ctx.drawImage(art,(vertical?0:32),0,32,32,r.x,r.y,32,32);return;}
    ctx.fillStyle='#503b27';ctx.fillRect(r.x,r.y,r.w,r.h);
    for(let i=0;i<4;i++){ctx.fillStyle=i%2?'#a77545':'#b88750';const x=r.x+(vertical?1:i*8+1),y=r.y+(vertical?i*8+1:1);ctx.fillRect(x,y,vertical?30:6,vertical?6:30);ctx.fillStyle='#d1a06a';ctx.fillRect(x,y,vertical?30:1,vertical?1:30);ctx.fillStyle='#65503a';ctx.fillRect(x+(vertical?3:2),y+(vertical?2:3),2,2);ctx.fillRect(x+(vertical?25:2),y+(vertical?2:25),2,2);}
    ctx.fillStyle='#674729';for(const x of [r.x+1,r.x+28])for(const y of [r.y+1,r.y+28])ctx.fillRect(x,y,3,3);
  }
  pierTrack(pl){
    const p=this.player,[fx,fy]=p.facingVec;pl.dir=Math.abs(fx)>Math.abs(fy)?(fx>0?1:3):(fy>0?2:0);
    const [dx,dy]=V[pl.dir];pl.x=Math.round((p.x+dx*48)/T)*T;pl.y=Math.round((p.y+dy*48)/T)*T;
    pl.why=this.pierReason(pl);if(pl.why){const x=pl.x,y=pl.y;for(const f of [32,-32,64]){const q={...pl,x:x+dx*f,y:y+dy*f};if(!this.pierReason(q)){Object.assign(pl,q);pl.why='';break;}}}pl.ok=!pl.why;
  }
  pierReason(h){
    if(this.cave||this.boat.sailing||!this.nearBoatBench(false))return 'Bancada próxima de água navegável';
    if(!this.items.machado_ferro&&!this.items.machado_platina)return 'Machado de ferro ou platina';
    const [dx,dy]=V[h.dir],r=deck(h);
    if(this.harbors.length>=1000)return 'Limite de estruturas desta região.';
    if(this.harborOverlaps(r))return 'Já existe uma plataforma aqui';
    if(this.harborProtectsHabitat(r))return 'Preserve tocas e bancos de ostras.';
    for(let i=0;i<4;i++)for(const side of [-16,16]){
      const x=h.x+dx*(i*32-48)-dy*side,y=h.y+dy*(i*32-48)+dx*side,t=this.world.at(Math.floor(x/T),Math.floor(y/T));
      if(i===0&&this.tideRisk?.(x,y))return 'Base do píer em zona de maré.';
      if(x<32||y<32||x>=this.world.W*T-32||y>=this.world.H*T-32||(i===0?(t===TR.WATER||t===4):t!==TR.WATER))return 'Alinhe 2×4 blocos: 1 fileira em terra, 3 na água';
    }
    if([...this.collision.query(r.x,r.y,r.x+r.w,r.y+r.h)].some(q=>q.owner!=='water'&&overlap(r,q)))return 'Retire os obstáculos';
    if(this.boat.state==='moored'&&distance(r,this.boat.x,this.boat.y)<70)return 'Afaste a embarcação';
    return '';
  }
  placePier(pl){
    const why=this.pierReason(pl);if(why||!this.items[pl.item]){this.toast(why||'Kit indisponível',3);return false;}
    pay(this,{[pl.item]:1});const h={id:'pier:'+pl.x+':'+pl.y,x:pl.x,y:pl.y,dir:pl.dir,level:1};this.harbors.push(h);this._deckCount=-1;this.openDeck(h);this.placing=null;this.gain('construcao',10);this.mark?.('pier');this.toast('Píer pronto! Aproxime-se da plataforma para atracar.',3);return true;
  }
  nearHarbor(){if(this.cave||this.player.swimming||this.boat.sailing)return null;return this.harbors?.filter(h=>h.kind!=='walkway'&&distance(deck(h),this.player.x,this.player.y)<=24).sort((a,b)=>b.level-a.level)[0]||null;}
  portForBoat(){const b=this.boat;if(b.state!=='moored'&&b.state!=='beached')return null;return this.harbors?.filter(h=>h.kind!=='walkway'&&distance(deck(h),b.x,b.y)<=110&&distance(deck(h),this.player.x,this.player.y)<=32).sort((a,b)=>b.level-a.level)[0]||null;}
  yardLaunch(h){
    const b=this.boat,[dx,dy]=V[h.dir];for(const d of [0,24,48])for(const side of [88,-88,104,-104,120,-120]){
      const x=h.x+dx*(32+d)-dy*side,y=h.y+dy*(32+d)+dx*side;
      const i=Math.floor(y/T)*this.world.W+Math.floor(x/T);
      if((!this.world.waterKind||this.world.waterKind[i]===WK.SEA)&&b.fits(x,y,true,true))return {x,y};
    }return null;
  }
  yardReason(h){if(!this.nearBench())return 'Bancada próxima';if(!this.items.machado_ferro&&!this.items.machado_platina)return 'Machado de ferro ou platina';if(!this.yardLaunch(h))return 'Precisa de acesso ao mar e espaço para o casco';if(!has(this,YARD_COST))return '16 madeira, 6 madeira nobre, 4 ferro, 4 corda';return '';}
  sailReason(h){if(h.level!==2||!this.nearBench())return 'Estaleiro e bancada próximos';if(!this.items.machado_ferro&&!this.items.machado_platina)return 'Machado de ferro ou platina';if(!this.yardLaunch(h))return 'Sem espaço para lançar';if(Object.keys(this.boat.cargo?.items||{}).length)return 'Esvazie a carga da embarcação atual';if(!has(this,SAIL_COST))return '24 madeira, 16 nobre, 8 ferro, 10 corda, 3 lona';return '';}
  buildSail(h){const why=this.sailReason(h);if(why){this.toast(why,3);return false;}const q=this.yardLaunch(h);pay(this,SAIL_COST);this.hideCanoe();this.makeBuiltCanoe(q.x,q.y,false,true,true);Object.assign(this.boat,q,{state:'moored',dir:(h.dir*2)%8,cabin:false});const max=canoeBudget(this.world,false)*12;this.canoe={max,dur:max,built:true,reinforced:true,sailboat:true,repairs:0,broken:false,warned:0};this.gain('construcao',30);this.mark?.('veleiro');this.toast('Veleiro pronto, ancorado junto ao estaleiro.',4);return true;}
  openHarbor(h){const why=h.level===1?this.yardReason(h):this.sailReason(h);const opts=[h.level===1?{label:'Ampliar para estaleiro',hint:why||'16 madeira, 6 nobre, 4 ferro, 4 corda',disabled:!!why,run:()=>{if(!this.yardReason(h)){pay(this,YARD_COST);h.level=2;this.gain('construcao',20);this.mark?.('estaleiro');this.toast('Estaleiro pronto!',3);}}}:{label:'Construir veleiro',hint:why||'24 madeira, 16 nobre, 8 ferro, 10 corda, 3 lona',disabled:!!why,run:()=>this.buildSail(h)}];if(this.portForBoat()===h)opts.push({label:'Embarcação',run:()=>this.openCanoeMenu(false)});this.menu.show(h.level===2?'Estaleiro':'Píer',opts);}
  drawPier(ctx,h){const im=this.assets.pierAtlas;if(im)ctx.drawImage(im,h.dir*160,0,160,160,h.x-80,h.y-80,160,160);if(h.level===2){const [dx,dy]=V[h.dir],x=h.x-dx*48,y=h.y-dy*48;if(this.assets.yardMarker)ctx.drawImage(this.assets.yardMarker,x-20,y-20);}}
  drawHarbors(ctx,camX,camY,vw,vh){for(const h of this.harbors||[]){if(camX!==undefined&&(h.x<camX-90||h.x>camX+vw+90||h.y<camY-90||h.y>camY+vh+90))continue;h.kind==='walkway'?this.drawWalkway(ctx,h):this.drawPier(ctx,h);}}
}
