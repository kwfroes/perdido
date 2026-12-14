// Guia de controles do jogador; não divulga o acesso de desenvolvimento.
export const HELP_PAGES = [
  { title:'Movimento e câmera', rows:[
    ['W A S D / setas','Andar em oito direções'],
    ['Shift (segurar)','Correr em pé, fora da água'],
    ['C','Em pé → agachado → rastejando → em pé'],
    ['R','Descansar à sombra / levantar; andar interrompe'],
    ['+ / = / numérico +','Aproximar o mundo'],
    ['− / numérico −','Afastar o mundo'],
    ['Ctrl + / −','Zoom do navegador, não do jogo']
  ]},
  { title:'Ações e mão ativa', rows:[
    ['E / Espaço / Enter','Interagir, coletar, escolher e confirmar'],
    ['E / Espaço (segurar)','Repetir golpes com a ferramenta'],
    ['H','Escolher o item na mão ou modo automático'],
    ['T','Acender / apagar tocha ou lanterna'],
    ['P','Companheiros: seguir, esperar, chamar'],
    ['Esc','Cancelar ação ou fechar janela'],
    ['1–9 / W S / ↑↓','Escolher ação ou resposta de diálogo']
  ]},
  { title:'Mochila e mapa', rows:[
    ['I','Abrir / fechar mochila'],
    ['Tab / Q','Trocar aba / categoria da mochila'],
    ['Setas / W A S D','Selecionar item ou mover cursor do mapa'],
    ['M','Abrir / fechar mapa'],
    ['Tab (no mapa 400×400)','Alternar mapa local e mundial'],
    ['E / X (mapa mundial)','Marcar / limpar rumo para região vizinha'],
    ['E / AGIR (borda do mar)','Travessia com canoa fabricada'],
    ['E / AGIR (borda continental)','Travessia a pé (V7–V9)'],
    ['G','Ligar / desligar GPS'],
    ['Clique / E / Enter','Marcar destino no mapa; X / Delete limpa']
  ]},
  { title:'Sistema e informações', rows:[
    ['F4 / ?','Abrir / fechar este guia'],
    ['F2','Salvar e voltar ao menu'],
    ['F3','Alternar HUD normal, diagnóstico e colisões'],
    ['K','Copiar código do mundo'],
    ['J','Mostrar / ocultar primeiros passos'],
    ['Roda do mouse','Rolar listas, sem alterar o zoom'],
    ['F1','Reservado ao navegador']
  ]},
  { title:'Celular e toque', rows:[
    ['Analógico','Andar; empurre até a borda para correr'],
    ['FURTIVO','Alternar entre as três posturas'],
    ['DESCANSAR','Sob uma árvore, sentar ou levantar'],
    ['AGIR','Toque para interagir; segure para golpear'],
    ['Diálogos com opções','Toque na resposta; Sair cancela'],
    ['MÃO','Selecionar item para carregar'],
    ['🐾','Abrir controle dos companheiros'],
    ['Mochila / mapa','Toque nos ícones; use abas, categorias e X'],
    ['Lupas + / − e ?','Zoom do mundo e este guia']
  ]}
];
const inside = (r,x,y) => r && x>=r.x && x<r.x+r.w && y>=r.y && y<r.y+r.h;
export class ControlsHelp {
  constructor(){this.open=false;this.page=0;this.hits=null;}
  show(touch=false){this.open=true;this.page=touch?HELP_PAGES.length-1:0;this.hits=null;}
  close(){this.open=false;this.hits=null;}
  move(d){this.page=(this.page+d+HELP_PAGES.length)%HELP_PAGES.length;}
  handle(input) {
    if(input.wasPressed('Escape')||input.wasPressed('F4')||input.wasPressed('HelpQuestion')) this.close();
    else if(input.wasPressed('ArrowLeft')||input.wasPressed('KeyA')) this.move(-1);
    else if(input.wasPressed('ArrowRight')||input.wasPressed('KeyD')||input.wasPressed('Tab')) this.move(1);
  }
  tap(x,y) {
    const h=this.hits;if(!h)return true;
    if(inside(h.close,x,y))this.close();
    else if(inside(h.guide,x,y))this.guideToggle?.();
    else if(inside(h.prev,x,y))this.move(-1);
    else if(inside(h.next,x,y))this.move(1);
    return true;
  }
  draw(ctx,vw,vh,touch=false) {
    if(!this.open)return;
    const p=HELP_PAGES[this.page], w=Math.min(vw-12,500),h=Math.min(vh-12,250),x=Math.round((vw-w)/2),y=Math.round((vh-h)/2);
    ctx.fillStyle='rgba(5,8,6,.8)';ctx.fillRect(0,0,vw,vh);
    ctx.fillStyle='#211a12';ctx.fillRect(x,y,w,h);ctx.strokeStyle='#d9a066';ctx.strokeRect(x+.5,y+.5,w-1,h-1);
    ctx.font='bold 13px monospace';ctx.fillStyle='#d9a066';ctx.fillText('Controles e atalhos',x+10,y+17,w-50);
    const button=(r,label)=>{ctx.fillStyle='#3e3023';ctx.fillRect(r.x,r.y,r.w,r.h);ctx.strokeStyle='#9b7045';ctx.strokeRect(r.x+.5,r.y+.5,r.w-1,r.h-1);ctx.font='bold 10px monospace';ctx.fillStyle='#f3e9d8';ctx.fillText(label,r.x+5,r.y+Math.floor(r.h/2)+4,r.w-10);return r;};
    const close=button({x:x+w-41,y:y+4,w:34,h:24},'X');
    ctx.font='bold 10px monospace';ctx.fillStyle='#f3e9d8';ctx.fillText(p.title+' · '+(this.page+1)+'/'+HELP_PAGES.length,x+10,y+32,w-20);
    const rowH=Math.max(12,Math.min(28,Math.floor((h-72)/p.rows.length))), keyW=Math.min(155,Math.floor((w-24)*.39));
    p.rows.forEach(([key,label],i)=>{
      const ry=y+39+i*rowH;
      ctx.fillStyle=i%2?'rgba(255,255,255,.035)':'rgba(217,160,102,.09)';ctx.fillRect(x+7,ry,w-14,rowH-1);
      ctx.font='bold 9px monospace';ctx.fillStyle='#e9bc83';ctx.fillText(key,x+12,ry+Math.floor(rowH/2)+3,keyW-7);
      ctx.font='9px monospace';ctx.fillStyle='#eee1cb';ctx.fillText(label,x+12+keyW,ry+Math.floor(rowH/2)+3,w-keyW-25);
    });
    const fy=y+h-29,prev=button({x:x+8,y:fy,w:78,h:24},'◀ Anterior'),next=button({x:x+w-86,y:fy,w:78,h:24},'Próximo ▶');
    ctx.font='9px monospace';ctx.textAlign='center';ctx.fillStyle='#c7b7a0';if(!this.guideToggle||w<270)ctx.fillText(`${this.page+1}/${HELP_PAGES.length} · ${touch?'Toque em X':'← → páginas · Esc fecha'}`,x+w/2,fy+16,Math.max(10,w-184));ctx.textAlign='left';
    const guide=this.guideToggle&&w>=270?button({x:Math.round(x+w/2-48),y:fy,w:96,h:24},'Dicas: '+(this.guideEnabled?.()?'sim':'não')):null;
    this.hits={close,prev,next,guide};
  }
}
