import { CHARACTERS } from '../data/characters.js';
import { CONFIG } from '../core/config.js';
import { TERRAIN as TR, TILE as T } from '../world/constants.js';
import { boatDrive } from './marinePhysics.js';
import { CANOE_SPRITES } from '../data/islandSprites.js';

// Canoa navegável (só na sessão; o save vem depois, com o delta sobre a semente).
//   'beached'  parada na praia onde o mundo a gerou (é o objeto 'canoe' do mundo)
//   'sailing'  o personagem está nela, remando (WASD/setas, 8 direções)
//   'moored'   ancorada na água onde o jogador desembarcou (desenhada aqui, vazia)
// Regras: precisa do remo para embarcar; a canoa só anda sobre água (mar, lago, rio e vau), nunca sobre terra;
// a borda do mapa barra; E perto de terra desembarca. A correnteza dos rios empurra a canoa rio abaixo.
const DIRS = CANOE_SPRITES.dirs;                                  // N, NE, E, SE, S, SW, W, NW
const VEC = { N: [0, -1], NE: [1, -1], E: [1, 0], SE: [1, 1], S: [0, 1], SW: [-1, 1], W: [-1, 0], NW: [-1, -1] };
const FLOW = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];   // world.flow 1..8

export class Boat {
  constructor(world, canoeObj) {
    this.world = world; this.obj = canoeObj;                      // objeto do mundo (a canoa na praia)
    this.state = canoeObj ? 'beached' : 'none';
    this.x = canoeObj ? canoeObj.x : 0; this.y = canoeObj ? canoeObj.y : 0;
    this.reinforced = false;this.sailboat=false;this.cabin=false;this.cargo={items:{},dur:{},cargo:true};
    this.dir = 2;                                                 // E
    this.animT = 0; this.moving = false; this._paddle = false; this.wearStage = 0;   // C1: estágio das manchas (0..3), posto pela sessão
    // o remo é um item do inventário: a sessão liga paddleGet/paddleSet aos itens (sem eles, vale o campo interno)
    this.paddleGet = null; this.paddleSet = null;
  }
  get hasPaddle() { return this.paddleGet ? this.paddleGet() : this._paddle; }
  set hasPaddle(v) { if (this.paddleSet) this.paddleSet(!!v); else this._paddle = !!v; }
  get sailing() { return this.state === 'sailing'; }
  get canNavigate(){return this.sailboat||this.hasPaddle;}
  get petCapacity() { return this.state==='none'?0:this.sailboat?2:this.reinforced?1:0; }
  petSeat(i=0,cabin=false) { if(this.sailboat)return this.sailSeat(cabin?-49:12,i?16:-16);const a=this.dir*Math.PI/4-Math.PI/2;return this.petCapacity ? {x:this.x-30*Math.cos(a),y:this.y-26*Math.sin(a)} : null; }
  sailSeat(u=12,v=0){const a=this.dir*Math.PI/4-Math.PI/2;return {x:this.x+u*Math.cos(a)-v*Math.sin(a),y:this.y+(u*Math.sin(a)+v*Math.cos(a))*.72};}
  get sortY() { return this.y + 6; }
  isWater(px, py) { return this.world.at(Math.floor(px / T), Math.floor(py / T)) === TR.WATER; }
  // a canoa cabe aqui? Área do casco fixa (centro + 8 pontos num círculo de 16 px), igual em qualquer rumo: virar nunca prende a canoa.
  // As pontas do casco (60 px) podem passar um pouco sobre a espuma da beira, como uma canoa encostando.
  fits(x, y, reinforced=this.reinforced, sail=this.sailboat, potential=false) {
    const wet=(px,py)=>this.isWater(px,py)||(!sail&&!reinforced&&!!this.tidalWater?.(px,py,potential));
    const M = sail?80:2*T, W = this.world.W * T, H = this.world.H * T; if (x < M || y < M || x > W - M || y > H - M) return false;
    if (!wet(x, y)||this.blockedAt?.(x,y)) return false;
    for (let k = 0; k < (sail?16:8); k++) { const a = k * Math.PI / (sail?8:4); const px=x+Math.cos(a)*(sail?78:reinforced?26:16),py=y+Math.sin(a)*(sail?78:reinforced?20:12);if(!wet(px,py)||this.blockedAt?.(px,py))return false; }
    if(sail)for(const r of [26,52])for(let k=0;k<12;k++){const a=k*Math.PI/6,px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;if(!this.isWater(px,py)||this.blockedAt?.(px,py))return false;}
    return true;
  }
  get grounded(){return !this.sailboat&&!this.reinforced&&['sailing','moored'].includes(this.state)&&!this.fits(this.x,this.y)&&this.fits(this.x,this.y,false,false,true);}
  // ponto de água logo à frente da canoa na praia (para embarcar)
  launchPoint(x0=this.x,y0=this.y,reinforced=this.reinforced,sail=this.sailboat) {
    for (let d = 20; d <= (sail?180:reinforced?112:90); d += 4) for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const x = x0 + dx * d, y = y0 + dy * d - 8; if (this.fits(x, y, reinforced,sail)) return [x, y, dx, dy];
    }
    return null;
  }
  board(player) {
    if (this.state === 'beached') {
      const p = this.launchPoint(); if (!p) return false;
      [this.x, this.y] = p; this.dir = DIRS.indexOf(p[2] ? (p[2] > 0 ? 'E' : 'W') : (p[3] > 0 ? 'S' : 'N'));
    } else if (this.state !== 'moored'||this.grounded) return false;
    this.state = 'sailing'; this.cabin=false;this.animT = 0; player.x = this.x; player.y = this.y;
    return true;
  }
  // terra firme onde o jogador pode pisar, perto da canoa
  landingPoint(isFree) {
    let best = null;
    for (let d = 26; d <= (this.sailboat?140:this.reinforced?82:64); d += 6) for (let k = 0; k < 16; k++) {
      const a = k / 16 * Math.PI * 2, x = this.x + Math.cos(a) * d, y = this.y + Math.sin(a) * d;
      if (this.world.at(Math.floor(x / T), Math.floor((y - 1) / T)) === TR.WATER&&!this.landAt?.(x,y)) continue;
      if (!isFree(x, y)) continue;
      const dock=!!this.landAt?.(x,y);if(!best||(dock&&!best.dock)||(dock===best.dock&&d<best.d))best={d,x,y,dock};
    }
    return best?{d:best.d,x:best.x,y:best.y}:null;
  }
  disembark(player, isFree) {
    const p = this.landingPoint(isFree); if (!p) return false;
    player.x = p.x; player.y = p.y; this.state = 'moored'; this.cabin=false;this.moving = false;
    return true;
  }
  update(dt, input, locked, marine = null, paused = false, conditions={}) {
    if (!this.sailing) return;
    this.rowLoad=1;this.rowDistance=0;this.driveMode=this.cabin?'cabin':'drift';this.driveSpeed=0;
    if(paused||this.grounded){this.moving=false;this.actualSpeed=0;return;}
    let dx = 0, dy = 0;
    if (!locked&&!this.cabin) {
      if (input.isDown('KeyA') || input.isDown('ArrowLeft')) dx -= 1;
      if (input.isDown('KeyD') || input.isDown('ArrowRight')) dx += 1;
      if (input.isDown('KeyW') || input.isDown('ArrowUp')) dy -= 1;
      if (input.isDown('KeyS') || input.isDown('ArrowDown')) dy += 1;
    }
    this.moving = dx !== 0 || dy !== 0;
    let vx = 0, vy = 0;
    if (this.moving) {
      const name = (dy < 0 ? 'N' : dy > 0 ? 'S' : '') + (dx > 0 ? 'E' : dx < 0 ? 'W' : '');
      this.dir = DIRS.indexOf(name);
      const L = Math.hypot(dx,dy),d=boatDrive(marine,dx,dy,{...conditions,sailboat:this.sailboat,reinforced:this.reinforced,hasPaddle:this.hasPaddle});const factor=this.channelFactorAt?.(this.x,this.y)??1;this.rowLoad=d.load*(d.mode==='row'?1+(1-factor)*.8:1);this.driveMode=d.mode;this.driveSpeed=d.speed*factor;vx=dx/L*this.driveSpeed;vy=dy/L*this.driveSpeed;
      this.animT += dt;
    }
    this.rowDistance=Math.hypot(vx,vy)*dt;
    const x0=this.x,y0=this.y;
    // correnteza: em rio, a água empurra a canoa no sentido do fluxo
    if (this.currentAt) { const [cx, cy] = this.currentAt(this.x, this.y); vx += cx; vy += cy; }      // correnteza nova (força varia por ponto e tempo)
    else { const w = this.world, i = Math.floor(this.y / T) * w.W + Math.floor(this.x / T), f = w.flow ? w.flow[i] : 0;
      if (f) { vx += FLOW[f - 1][0] * CONFIG.BOAT_CURRENT; vy += FLOW[f - 1][1] * CONFIG.BOAT_CURRENT; } }
    if(marine){vx+=marine.dx;vy+=marine.dy;}
    const nx = this.x + vx * dt, ny = this.y + vy * dt;
    if (this.fits(nx, this.y)) this.x = nx;                       // eixo a eixo: desliza ao longo da costa
    if (this.fits(this.x, ny)) this.y = ny;
    this.rowDistance=Math.min(this.rowDistance,Math.max(0,((this.x-x0)*dx+(this.y-y0)*dy)/(Math.hypot(dx,dy)||1)));
    this.actualSpeed=dt>0?Math.hypot(this.x-x0,this.y-y0)/dt:0;
  }
  drawSailTop(ctx,assets){if(!assets.sailTop)return;const f=this.cabin?2:this.sailing&&this.driveMode==='reef'&&assets.sailTop.width>=768?3:this.sailing&&(!this.driveMode||['sail','reef'].includes(this.driveMode))?0:1;ctx.drawImage(assets.sailTop,f*192,this.dir*192,192,192,Math.round(this.x)-96,Math.round(this.y)-116,192,192);}
  // desenho: remando (tira do personagem) ou ancorada (canoa vazia; vertical = a horizontal girada 90°)
  draw(ctx, assets, characterId) {
    if (this.state === 'beached' || this.state === 'none') return;
    const gx = Math.round(this.x), gy = Math.round(this.y), t = performance.now() / 1000;
    // marola em volta do casco
    if(!this.grounded){ctx.strokeStyle = `rgba(235,250,255,${this.moving ? 0.55 : 0.35})`; ctx.lineWidth = 1;
    const k = (t * (this.moving ? 1.6 : 0.8)) % 1;
    ctx.beginPath(); ctx.ellipse(gx, gy + 4, (this.sailboat?75:this.reinforced?46:30) + 6 * k, (this.sailboat?22:this.reinforced?14:9) + 3 * k, 0, 0, Math.PI * 2); ctx.stroke();}
    if(this.sailboat&&assets.sailHull){ctx.drawImage(assets.sailHull,(this.wearStage|0)*192,this.dir*192,192,192,gx-96,gy-116,192,192);this.drawSailTop(ctx,assets);return;}
    if(this.reinforced && assets.reinforcedHull){ctx.drawImage(assets.reinforcedHull,(this.wearStage|0)*112,this.dir*100,112,100,gx-56,gy-50,112,100);if(!this.sailing)return;}
    if (this.sailing) {
      const tag = (CHARACTERS[characterId] && CHARACTERS[characterId].canoe) || 'f', [cw, ch] = CANOE_SPRITES[tag].cell, st = this.wearStage | 0, img = (assets.canoeWorn && assets.canoeWorn[tag] && assets.canoeWorn[tag][st]) || assets.canoeStrips[tag];
      const fr = this.moving ? Math.floor(this.animT * CONFIG.BOAT_FPS) % 4 : 0;
      const a=this.dir*Math.PI/4-Math.PI/2, off=this.reinforced?7:0;
      ctx.drawImage(img, fr * cw, this.dir * ch, cw, ch, gx - cw / 2 + Math.round(off*Math.cos(a)), gy - ch / 2 - 6 + Math.round(off*Math.sin(a)*.87), cw, ch);
    } else {
      const im = (assets.canoeEmptyWorn && assets.canoeEmptyWorn[this.wearStage | 0]) || assets.canoe, vert = DIRS[this.dir] === 'N' || DIRS[this.dir] === 'S';
      if (vert) {                                                       // canoa ancorada de proa para cima/baixo: o desenho é visto de LADO, então girar 90° deixa o casco "em pé".
        // Aqui o casco é desenhado deitado e encurtado (visto em perspectiva pela proa), com a sombra na água; um sprite próprio de frente/trás fica no cronograma.
        const w = im.width, h = im.height, sx = 0.52, sy = 1.0;
        ctx.save(); ctx.translate(gx, gy + 2); ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.beginPath(); ctx.ellipse(0, 4, w * sx * 0.5, 4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.scale(sx, sy); ctx.drawImage(im, -w / 2, -h / 2 - 2); ctx.restore(); }
      else ctx.drawImage(im, gx - im.width / 2, gy - im.height / 2);
    }
  }
}
