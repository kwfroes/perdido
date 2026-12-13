import {DialogueFlow} from '../systems/dialogueChoices.js';
// Caixa de diálogo desenhada no canvas, com texto "digitado".
export class Dialog {
  constructor() { this.isOpen = false; this.title = ''; this.text = ''; this.shown = 0; this.touch = false; this.flow=null; this.sel=0; this.hits=null; }
  show(title, text) { this.flow=null; this.hits=null; this.page=0; this.isOpen = true; this.title = title; this.text = text; this.shown = 0; }
  showChoices(title,scene,onChoose) { this.show(title,scene.prompt); this.flow=new DialogueFlow(scene,onChoose); this.sel=0; this.shown=this.text.length; }
  get branching(){return this.isOpen&&!!this.flow;}
  choose(i=this.sel){
    if(!this.branching)return false;
    const reply=this.flow.choose(i);
    if(reply===null)return false;
    this.text=reply;this.shown=reply.length;this.hits=null;this.page=0;return true;
  }
  handle(input){
    if(input.wasPressed('Escape')){this.close();return;}
    if(this.branching&&this.hits?.reading){if(input.wasPressed('KeyE')||input.wasPressed('Space')||input.wasPressed('Enter'))this.advance();return;}
    if(this.branching&&this.flow.phase==='prompt'){
      const n=this.flow.scene.choices.length;
      if(input.wasPressed('ArrowUp')||input.wasPressed('KeyW'))this.sel=(this.sel+n-1)%n;
      if(input.wasPressed('ArrowDown')||input.wasPressed('KeyS'))this.sel=(this.sel+1)%n;
      for(let i=0;i<n;i++)if(input.wasPressed('Digit'+(i+1))||input.wasPressed('Numpad'+(i+1))){this.choose(i);return;}
    }
    if(input.wasPressed('KeyE')||input.wasPressed('Space')||input.wasPressed('Enter'))this.advance();
  }
  tap(x,y){
    if(!this.isOpen)return false;
    if(!this.flow){this.advance();return true;}
    const inside=r=>r&&x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h;
    if(inside(this.hits?.close)){this.close();return true;}
    if(this.hits?.reading){if(inside(this.hits.next))this.advance();return true;}
    if(this.flow.phase==='prompt'){
      const i=this.hits?.rows.findIndex(inside)??-1;
      if(i>=0){this.sel=i;this.choose(i);}
    }else if(inside(this.hits?.next))this.close();
    return true; // toque fora não escolhe nem interage com o mundo
  }
  advance() { if(this.branching){if(this.hits?.reading){this.page++;this.hits=null;return;}if(this.flow.phase==='prompt')this.choose();else this.close();return;} if (this.shown < this.text.length) this.shown = this.text.length; else this.close(); }
  close() { this.isOpen = false; this.flow=null; this.hits=null; }
  update(dt) { if (this.isOpen && this.shown < this.text.length) this.shown = Math.min(this.text.length, this.shown + dt * 45); }

  draw(ctx, vw, vh) {
    if (!this.isOpen) return;
    if(this.flow){this.drawChoices(ctx,vw,vh);return;}
    const w = Math.min(vw - 24, 340), x = Math.round((vw - w) / 2);
    ctx.font = '10px monospace';
    const lines = wrap(ctx, this.text, w - 20);
    const h = 26 + lines.length * 12 + 4, y = vh - h - 14;
    ctx.fillStyle = 'rgba(24,18,12,0.94)'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#d9a066'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    ctx.fillStyle = '#d9a066'; ctx.font = 'bold 10px monospace'; ctx.fillText(this.title, x + 10, y + 14);
    ctx.fillStyle = '#f3e9d8'; ctx.font = '10px monospace';
    let left = Math.floor(this.shown);
    lines.forEach((ln, i) => { const part = ln.slice(0, Math.max(0, left)); left -= ln.length + 1; if (part) ctx.fillText(part, x + 10, y + 30 + i * 12); });
    if (this.shown >= this.text.length) { ctx.fillStyle = '#d9a066'; const t = this.touch ? '[toque]' : '[E]'; ctx.fillText(t, x + w - 10 - ctx.measureText(t).width, y + h - 6); }
  }
  drawChoices(ctx,vw,vh){
    const flow=this.flow,prompt=flow.phase==='prompt';let opts=prompt?flow.scene.choices:[];
    const w=Math.min(vw-12,390),x=Math.round((vw-w)/2);
    if(w<70||vh<70){this.hits=null;return;}
    ctx.save();ctx.textAlign='left';ctx.textBaseline='alphabetic';
    // Dimensiona pelo texto real; opções têm alvo próprio, inclusive quando quebram linha.
    let font=11,lh,lines,rows,heights,h,compact=false;
    let rowGap=4,header=27,footer=30,bodyGap=10;
    const layout=()=>{
      ctx.font=font+'px monospace';lh=font+3;lines=wrap(ctx,this.text,w-24);
      rows=opts.map((o,i)=>wrap(ctx,(i+1)+'. '+o.label,w-36));
      rowGap=compact?3:4;header=compact?24:27;footer=compact?25:30;bodyGap=compact?6:10;
      heights=rows.map(r=>Math.max(this.touch?24:21,r.length*lh+(compact?6:10)));
      h=header+lines.length*lh+bodyGap+heights.reduce((a,b)=>a+b+rowGap,0)+footer;
    };
    layout();while(h>vh-10&&font>7){font--;layout();}
    if(h>vh-10){compact=true;layout();}
    // Se uma fala e suas escolhas não couberem juntas, primeiro leia a
    // fala em páginas; só então são exibidas as escolhas. Sem truncar texto.
    let reading=false,pageLabel='';
    if(h>vh-10){
      const full=lines,fit=Math.max(1,Math.floor((vh-10-header-footer-bodyGap)/lh));
      const pages=Math.ceil(full.length/fit);
      const page=Math.min(this.page||0,prompt?pages:pages-1);this.page=page;
      if(page<pages){
        lines=full.slice(page*fit,(page+1)*fit);rows=[];heights=[];
        reading=prompt||page<pages-1;pageLabel=(page+1)+'/'+pages;
      }else{
        lines=[];pageLabel='Responda';
        // Última tela contém somente as opções, com seus alvos intactos.
      }
      h=header+lines.length*lh+bodyGap+heights.reduce((a,b)=>a+b+rowGap,0)+footer;
    }else this.page=0;
    const y=Math.max(5,Math.round((vh-h)/2));let cy=y+header+2;
    ctx.fillStyle='rgba(0,0,0,.45)';ctx.fillRect(0,0,vw,vh);
    ctx.fillStyle='#211a12';ctx.fillRect(x,y,w,h);
    ctx.strokeStyle='#d9a066';ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,w-1,h-1);
    ctx.font='bold '+(font+1)+'px monospace';ctx.fillStyle='#d9a066';ctx.fillText(this.title,x+12,y+17,w-100);
    const close={x:x+w-80,y:y+4,w:74,h:20};
    ctx.font=font+'px monospace';ctx.fillStyle='#bfae99';ctx.fillText(prompt?'Sair':'Fechar',close.x+6,close.y+13);
    ctx.fillStyle='#f3e9d8';for(const line of lines){ctx.fillText(line,x+12,cy);cy+=lh;}
    cy+=compact?3:5;const hitRows=[];
    rows.forEach((r,i)=>{
      const ry=cy,rh=heights[i];hitRows.push({x:x+9,y:ry,w:w-18,h:rh});
      ctx.fillStyle=i===this.sel&&!this.touch?'#62492f':'#30271d';ctx.fillRect(x+9,ry,w-18,rh);
      ctx.strokeStyle=i===this.sel&&!this.touch?'#d9a066':'#5b4a35';ctx.strokeRect(x+9.5,ry+.5,w-19,rh-1);
      ctx.fillStyle='#f3e9d8';let by=ry+Math.floor((rh-r.length*lh)/2)+font;
      for(const line of r){ctx.fillText(line,x+17,by);by+=lh;}
      cy+=rh+rowGap;
    });
    let next=null;
    if(prompt&&!reading){ctx.fillStyle='#bfae99';ctx.font=Math.min(font,9)+'px monospace';ctx.fillText(this.touch?'Toque em uma resposta':'1–4 / ↑↓ · E confirma · Esc sai',x+12,y+h-10,w-24);}
    else{next={x:x+w-116,y:y+h-26,w:105,h:22};ctx.fillStyle='#d9a066';ctx.fillRect(next.x,next.y,next.w,next.h);ctx.fillStyle='#211a12';ctx.fillText(this.touch?'Continuar':'Continuar [E]',next.x+8,next.y+14,next.w-12);if(pageLabel){ctx.fillStyle='#bfae99';ctx.fillText(pageLabel,x+12,y+h-10,w-130);}}
    this.hits={rows:hitRows,close,next,reading,box:{x,y,w,h}};ctx.restore();
  }

}
function wrap(ctx, text, maxW) {
  const words = text.split(' '), lines = []; let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}
