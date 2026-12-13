// Sequência visual isolada: usa as texturas, embarcações e sprites existentes.
// Não toca no relógio, nas entidades, na canoa real nem no delta do mundo.
import {CHARACTERS} from '../data/characters.js';
import {CANOE_SPRITES} from '../data/islandSprites.js';
import {SWIM_SPRITES} from '../data/swimSprites.js';
import {WRECK_SPRITES} from '../data/wreckSprites.js';
import {drawBlob} from '../engine/autotile.js';
import {Weather} from '../systems/weather.js';
import {SHORE_START,SHORE_THOUGHT,SHORE_FRONT,shoreFrame,drawProloguePose,validPrologueAtlas} from '../data/prologueSprites.js';
export const PROLOGUE_DURATION=30;
export const INTRO_STORIES={
 female:{first:'A tempestade virou a canoa de Nawa e de seu irmão.',drift:'Separada do irmão, Nawa se agarra ao que resta da canoa.',thought:'Preciso encontrar abrigo. Talvez alguém esteja me procurando.'},
 male:{first:'Ao mergulhar perto dos recifes, Cauã foi levado pela correnteza.',drift:'Sem forças para nadar, Cauã encontra um tronco à deriva.',thought:'Onde vim parar? Preciso explorar a costa.'},
 explorer_f:{first:'O barco da expedição de Helena encalhou durante a tempestade.',drift:'Helena luta para se manter à tona, entre os destroços.',thought:'Preciso me afastar do mar e encontrar abrigo.'},
 explorer_m:{first:'Mateus viu o barco da expedição afundar perto da costa.',drift:'Entre os destroços, Mateus tenta alcançar terra firme.',thought:'Estou vivo. Preciso de água, abrigo e ferramentas.'},
};
const clamp=v=>Math.max(0,Math.min(1,v));
export class Prologue{
 constructor(s,arrival){this.s=s;this.arrival=arrival;this.t=0;this.dt=0;this.id=s.player.characterId;this.def=CHARACTERS[this.id];this.story=INTRO_STORIES[this.id];this.weather=new Weather(s.world);this.weather.force='storm';this.weather.lightning=false;this.hit=null;}
 get phase(){return this.t<6?'sea':this.t<SHORE_START?'drift':'shore';}
 get done(){return this.t>=PROLOGUE_DURATION;}
 step(dt){this.dt=dt;this.t=Math.min(PROLOGUE_DURATION,this.t+dt);}
 click(x,y){const r=this.hit;return !!r&&x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h;}
 get fade(){const t=this.t;return Math.max(clamp(1-t/1.2),clamp(1-Math.abs(t-6)/.75),clamp(1-Math.abs(t-SHORE_START)/1.3));}
 sea(){
  const {renderer:r,assets:a,water}=this.s,{ctx,width:w,height:h}=r,t=this.t,tag=this.def.canoe;
  r.clear('#284c63');r.clearUi();ctx.save();
  // Tile cheio do próprio tileset; cristas e correnteza do animador real.
  for(let y=0;y<h;y+=32)for(let x=0;x<w;x+=32)drawBlob(ctx,a.sand_water,46,x,y,32);
  if(water.enabled){
    water.fill(ctx,water.tex.river.E,t*17,t*5,0,0,w,h,.48);
    water.fill(ctx,water.tex.marine?.crests[3]||water.tex.crest,-t*22,t*8,0,0,w,h,.85);
    water.fill(ctx,water.tex.fine.W,-t*12,-t*5,0,0,w,h,.55);
    water.fill(ctx,water.tex.marine?.foam[3]||water.tex.crest,t*28,t*9,0,0,w,h,.85);
  }
  ctx.fillStyle='rgba(11,22,40,.57)';ctx.fillRect(0,0,w,h);
  const cx=w/2+Math.sin(t*.8)*w*.07,cy=h*.48+Math.sin(t*2.1)*4;
  if(this.phase==='drift')this.shark(ctx,w,h,t);
  const obj=(im,x,y,rot=0)=>{if(!im)return;ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.rotate(rot);ctx.drawImage(im,-im.width/2,-im.height/2);ctx.restore();};
  if(this.phase==='sea'&&this.id!=='male'&&t<5.4){
    const im=this.id==='female'?a.canoeStrips[tag]:a.sailHull;
    if(this.id==='female'&&im){
      const [cw,ch]=CANOE_SPRITES[tag].cell;ctx.save();ctx.translate(cx,cy);ctx.rotate(Math.sin(t*2)*.12+clamp((t-4)/2)*.35);ctx.drawImage(im,(Math.floor(t*4)%4)*cw,2*ch,cw,ch,-cw/2,-ch/2,cw,ch);ctx.restore();
    }else if(im){
      ctx.save();ctx.translate(cx,cy);ctx.rotate(Math.sin(t*2)*.13+clamp((t-4)/2)*.3);
      ctx.drawImage(im,Math.min(3,Math.floor(t/2))*192,2*192,192,192,-96,-116,192,192);
      if(a.sailTop)ctx.drawImage(a.sailTop,192,2*192,192,192,-96,-116,192,192);
      ctx.restore();
    }else obj(a.canoe,cx,cy,Math.sin(t*2)*.13);
  }else if(this.id==='male'&&this.phase==='sea'&&a.swim_m){
    const [cw,ch]=SWIM_SPRITES.cell;ctx.drawImage(a.swim_m,(Math.floor(t*3)%2)*cw,2*ch,cw,ch,Math.round(cx-cw/2),Math.round(cy-ch/2),cw,ch);
  }else{
    if(this.id!=='male'){
      const debris=[a.wreck_hull,a.wreck_plank0,a.wreck_plank1,a.wreck_drift,a.wreck_plank0];
      for(let i=0;i<debris.length;i++)obj(debris[i],cx+Math.cos(i*2.4+t*.1)*(44+i*w*.03),cy+Math.sin(i*2.4+t*.15)*(30+i*h*.04),Math.sin(t+i)*.15);
    }
    const im=a['float_'+tag],[cw,ch]=WRECK_SPRITES.float.cell;
    if(im)ctx.drawImage(im,(Math.floor(t*1.6)%2)*cw,0,cw,ch,Math.round(cx-cw/2),Math.round(cy-ch/2),cw,ch);
  }
  this.weather.force=this.id==='male'?'cloudy':'storm';this.weather.update(390,this.dt);this.weather.drawSky(ctx,w,h,this.dt);ctx.restore();this.overlay();
 }
 // Apenas um vulto e uma barbatana em passagem, fora da rota do náufrago.
 // Sem entidade, colisão, dano, RNG ou alteração da fauna do mundo.
 shark(ctx,w,h,t){
  if(t<8.5||t>14.5)return;
  const u=(t-8.5)/6,x=Math.round(-35+(w+70)*u),y=Math.round(h*.30+Math.sin(u*Math.PI)*4);
  const opacity=Math.min(1,u*8,(1-u)*8);
  ctx.save();ctx.translate(x,y);ctx.globalAlpha=opacity*.42;
  // Silhueta submersa pixelada: cauda, corpo e focinho.
  ctx.fillStyle='#132b38';
  ctx.fillRect(-21,1,35,5);ctx.fillRect(-13,0,22,8);ctx.fillRect(14,2,7,3);
  ctx.fillRect(-26,-2,5,11);ctx.fillRect(-29,-4,3,4);ctx.fillRect(-29,7,3,4);
  ctx.fillRect(-6,7,8,3);ctx.fillRect(-8,10,5,2);
  ctx.globalAlpha=opacity*.88;
  const fin=[[-4,0,12],[-3,-2,10],[-2,-4,7],[0,-6,4],[1,-8,2]];
  ctx.fillStyle='#172f3c';for(const [fx,fy,fw] of fin)ctx.fillRect(fx,fy,fw,2);
  ctx.fillStyle='#53717b';ctx.fillRect(1,-7,2,2);ctx.fillRect(3,-4,2,2);
  ctx.globalAlpha=opacity*.46;ctx.fillStyle='#91b5bf';ctx.fillRect(-16,4,12,1);ctx.fillRect(-30,6,9,1);ctx.fillRect(8,3,5,1);
  ctx.restore();
 }
 drawShorePlayer(ctx){
  const {player:p,assets:a}=this.s,im=a.characters[this.id],d=this.def,[cw,ch]=d.cell,[ax,ay]=d.anchor;
  // A pose final olha para a frente antes da entrega de controle; nenhum facing
  // persistente é alterado, inclusive quando o jogador pula ou reduz movimento.
  const atlas=a.prologue?.[this.id];
  // O corpo deitado é maior que o colisor. Checar o chão sem mover o spawn.
  const room=this.shoreRoom??=(this.arrival.beach&&[-24,-12,12,24].every(dx=>this.s.footFreeOnLand(p.x+dx,p.y)));
  if(room&&validPrologueAtlas(atlas)&&this.t<SHORE_FRONT&&drawProloguePose(ctx,atlas,shoreFrame(this.t),p.x,p.y))return;
  // Se a praia é estreita ou inexiste, não desenhar corpo atravessando obstáculos.
  // Se a arte faltar, conservar a animação anterior em espaço livre.
  if(room&&!validPrologueAtlas(atlas)&&this.t<24){
    const angle=-Math.PI/2*(1-clamp((this.t-19)/4));
    ctx.save();ctx.translate(Math.round(p.x),Math.round(p.y-14));ctx.rotate(angle);
    ctx.drawImage(im,d.idle*cw,d.rows.down*ch,cw,ch,-ax,-ay+14,cw,ch);ctx.restore();return;
  }
  ctx.drawImage(im,d.idle*cw,d.rows.down*ch,cw,ch,Math.round(p.x-ax),Math.round(p.y-ay),cw,ch);
 }
 overlay(){
  const r=this.s.renderer,{uiCtx:u,uiWidth:w,uiHeight:h}=r;
  r.clearUi();u.save();
  if(this.fade>0){u.fillStyle='rgba(0,0,0,'+this.fade+')';u.fillRect(0,0,w,h);}
  const line=this.phase==='sea'?this.story.first:this.phase==='drift'?this.story.drift:this.t<SHORE_THOUGHT?(this.arrival.beach?'Terra firme. Uma praia desconhecida.':'Terra firme. Um lugar desconhecido.'):this.story.thought;
  u.font='bold 11px monospace';u.textAlign='center';u.textBaseline='middle';
  const max=Math.max(100,Math.min(w-24,380)),lines=[];let str='';
  for(const word of line.split(' ')){const candidate=str?str+' '+word:word;if(str&&u.measureText(candidate).width>max){lines.push(str);str=word;}else str=candidate;}if(str)lines.push(str);
  const y=h-58-lines.length*14;
  u.fillStyle='rgba(7,13,18,.86)';u.fillRect(Math.round((w-max-16)/2),y-10,max+16,lines.length*14+20);
  u.fillStyle='#f3e9d8';lines.forEach((l,i)=>u.fillText(l,w/2,y+7+i*14));
  u.font='10px monospace';const bw=Math.min(w-12,155),bx=w-bw-6,by=6;this.hit={x:bx,y:by,w:bw,h:30};
  u.fillStyle='rgba(7,13,18,.9)';u.fillRect(bx,by,bw,30);u.strokeStyle='#c8bfae';u.strokeRect(bx+.5,by+.5,bw-1,29);
  u.fillStyle='#f3e9d8';u.fillText(this.s.touchMode?'Pular prólogo':'Pular prólogo · Esc',bx+bw/2,by+15,bw-8);u.restore();
 }
}
