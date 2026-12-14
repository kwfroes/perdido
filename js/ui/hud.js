import {thermalState} from '../systems/thermal.js';
import { CONFIG } from '../core/config.js';
import { formatTime, phaseOf } from '../data/calendar.js';

export function drawPrompt(ctx, player, target, touch = false, worldRatio = 1) {
  if (!target) return;
  const lines = [];
  if (target.name) lines.push([target.name, '#e9c38d', false]);
  if (target.label) lines.push([touch ? target.label : `E  ${target.label}`, '#f3e9d8', true]);
  const h=15, base=Math.round(player.y-CONFIG.PLAYER.ANCHOR_Y*(player.postureProfile?.height||1)*worldRatio-h-4);
  lines.forEach(([label,color,action],i)=>{
    ctx.font=action?'bold 10px monospace':'9px monospace';
    const max=ctx.canvas?.width||640,w=Math.min(max-4,Math.ceil(ctx.measureText(label).width)+10);
    const x=Math.max(2,Math.min(max-w-2,Math.round(player.x-w/2))),y=Math.max(2,base-(lines.length-1-i)*(h+2));
    ctx.fillStyle='rgba(24,18,12,.92)';ctx.fillRect(x,y,w,h);
    ctx.strokeStyle=action?'#d9a066':'#9b8059';ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,w-1,h-1);
    ctx.fillStyle=color;ctx.fillText(label,x+5,y+11,w-10);
  });
}

function box(ctx, text, x, y, color = '#f3e9d8', bg = 'rgba(0,0,0,0.55)') {
  ctx.fillStyle = bg; ctx.fillRect(x, y, Math.ceil(ctx.measureText(text).width) + 10, 14);
  ctx.fillStyle = color; ctx.fillText(text, x + 5, y + 10);
}

// relógio (canto superior direito): ícone de sol ou lua, hora, dia e estação
export function drawClock(ctx, c, vw, weather) {   // devolve { clock, weather }: retângulos (px locais) usados pelo toque
  const txt = `${formatTime(c.hour)}  Dia ${c.day}  ${c.seasonLabel}`;
  ctx.font = 'bold 10px monospace'; const w = Math.ceil(ctx.measureText(txt).width) + 26, x = vw - w - 6, y = 5;
  ctx.fillStyle = 'rgba(24,18,12,0.85)'; ctx.fillRect(x, y, w, 16);
  ctx.strokeStyle = '#d9a066'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, 15);
  const ph = phaseOf(c.hour), cx = x + 10, cy = y + 8;
  if (ph === 'night') { ctx.fillStyle = '#e8e6c8'; ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(24,18,12,1)'; ctx.beginPath(); ctx.arc(cx + 2.2, cy - 1.5, 3.8, 0, Math.PI * 2); ctx.fill(); }
  else { ctx.fillStyle = ph === 'day' ? '#ffd23f' : '#ff9a4a'; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#f3e9d8'; ctx.fillText(txt, x + 19, y + 12);
  const rects = { clock: { x, y, w, h: 16 }, weather: { x: x - 22, y, w: 18, h: 16 } };         // alvo visível também em tempo aberto
  if (weather) {                       // ícone do tempo à esquerda do relógio
    const ix = x - 22, iy = y; ctx.fillStyle = 'rgba(24,18,12,0.85)'; ctx.fillRect(ix, iy, 18, 16); ctx.strokeStyle = '#d9a066'; ctx.strokeRect(ix + 0.5, iy + 0.5, 17, 15);
    if (weather.state === 'clear') { ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(ix + 9, iy + 8, 4, 0, Math.PI * 2); ctx.fill(); return rects; }
    ctx.fillStyle = weather.state === 'storm' ? '#9aa3b2' : '#d8dde4'; ctx.beginPath(); ctx.arc(ix + 7, iy + 7, 3.2, 0, Math.PI * 2); ctx.arc(ix + 11, iy + 6.5, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(ix + 4, iy + 7, 11, 3);
    if(weather.snow){ctx.fillStyle='#e2f2fa';for(const dx of [4,8,12]){ctx.fillRect(ix+dx,iy+11+(dx%3),2,2);}}
    else if (weather.state === 'rain' || weather.state === 'storm') { ctx.fillStyle = '#7fc4ff'; for (const dx of [5, 9, 13]) ctx.fillRect(ix + dx, iy + 11, 1, 3); }
    if (weather.state === 'storm'&&!weather.snow) { ctx.fillStyle = '#ffd23f'; ctx.fillRect(ix + 9, iy + 10, 2, 2); ctx.fillRect(ix + 8, iy + 12, 2, 2); }
  }
  return rects;
}

// S1: barras de Vida, Fome e Energia (+ S2 Resistência) no canto superior esquerdo; abaixo das linhas de depuração quando elas aparecem
const ICONS = {
  hp: ['.r.r.', 'rrrrr', 'rrrrr', '.rrr.', '..r..'],
  hunger: ['..g..', '.ooo.', 'ooooo', 'ooooo', '.ooo.'],
  energy: ['..yy.', '.yy..', 'yyyy.', '..yy.', '.yy..'],
  res: ['.bbb.', 'bbbbb', 'bbbbb', '.bbb.', '..b..'],
  water: ['..c..', '.ccc.', 'ccwcc', 'cwccc', '.ccc.'],
  temperature: ['..w..', '..w..', '..w..', '.www.', '.www.'],
  poison: ['.sss.', 's.s.s', 'sssss', '.sss.', '.s.s.'],
};
const ICOL = { r: '#e05a4a', o: '#e8913a', g: '#5fae4a', y: '#f2d24a', b: '#a6a5d7', c: '#22d6d0', w: '#c8f2fb', s: '#a6dc4c' };
export function drawVitals(ctx, v, x, y, t = 0, legends = null, icons = null, maxTagW = Infinity, compact = false) {
  const rows = [['hp', v.hp / v.maxHp, '#e05a4a', 0.25], ['hunger', v.hunger / 100, '#e8913a', 0.2], ['energy', v.energy / 100, '#f2d24a', 0.15]];
  if (Number.isFinite(v.res)) rows.push(['res', v.res / 100, '#a6a5d7', 0.2]);
  if (Number.isFinite(v.water)) rows.push(['water', v.water / 100, '#22d6d0', 0.2]);             // 0.1.6: hidratação
  const thermal=Number.isFinite(v.temperature)?thermalState(v.temperature):null;
  if(thermal)rows.push(['temperature',v.temperature/100,thermal.color,0]);
  if (v.poison > 0) rows.push(['poison', Math.min(1, v.poison / 100), '#8fd34a', 0]);          // 0.1.6: só aparece envenenado (barra cheia = veneno alto)
  const W=compact?26:40, labelW=compact?57:65, rowH=compact?10:11, bx=x+11+labelW, panelW=11+labelW+W+26, H=rows.length*rowH+5;
  const labels={hp:'Vida',hunger:'Fome',energy:'Energia',res:'Resistência',water:'Hidratação',temperature:'Temperatura',poison:'Veneno'};
  ctx.fillStyle = 'rgba(24,18,12,0.8)'; ctx.fillRect(x, y, panelW, H); ctx.strokeStyle = '#d9a066'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, panelW - 1, H - 1);
  rows.forEach(([k, f, col, low], i) => {
    const ry = y + 3 + i * rowH, blink = f < low && Math.sin(t * 8) > 0;
    ICONS[k].forEach((r, yy) => [...r].forEach((c, xx) => { if (c !== '.') { ctx.fillStyle = ICOL[c]; ctx.fillRect(x + 3 + xx, ry + yy, 1, 1); } }));
    ctx.font='8px monospace';ctx.fillStyle='#f3e9d8';ctx.fillText(labels[k],x+11,ry+6,labelW-2);
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(bx, ry + 1, W, 4);
    if(k==='temperature'){
      // Uma cor para todo o intervalo; o marcador branco percorre a barra.
      ctx.fillStyle=col;ctx.fillRect(bx,ry+1,W,4);
      ctx.fillStyle='rgba(255,255,255,.45)';ctx.fillRect(bx+Math.floor(W/2),ry+1,1,4);
      const m=bx+Math.round((W-2)*Math.max(0,Math.min(1,f)));
      ctx.fillStyle=thermal.critical&&Math.sin(t*5)>0?'#e8d7ba':'#fff';ctx.fillRect(m,ry,2,6);
    }else{ctx.fillStyle = blink ? '#ffffff' : col; ctx.fillRect(bx, ry + 1, Math.round(W * Math.max(0, Math.min(1, f))), 4);}
    if(k!=='temperature'){ctx.fillStyle='#e4dfcc';ctx.font='8px monospace';ctx.fillText(Math.round(Math.max(0,Math.min(1,f))*100)+'%',bx+W+3,ry+6,22);}
    else {ctx.fillStyle=col;ctx.fillText(thermal.key==='comfort'?'OK':'!',bx+W+4,ry+6,22);}
    const lk=k==='temperature'?'thermal':k, lg = legends && legends[lk], im = lg && icons && icons[lk];                 // L1: ícone da lenda ao lado do status
    if (im && !(lg.frac < 0.1 && Math.sin(t * 6) > 0)) { const ix = x + panelW + 2, iy = ry - 3, w=Math.min(12,im.width), h=Math.min(12,im.height);
      if (lg.ritual) { ctx.fillStyle = '#e8c84a'; ctx.fillRect(ix - 1, iy - 1, w + 2, h + 2); ctx.fillStyle = 'rgba(24,18,12,0.9)'; ctx.fillRect(ix, iy, w, h); }
      ctx.drawImage(im, ix, iy,w,h); }
  });
  { const sp = legends && legends.speed, si = sp && icons && icons.speed;                            // 0.2.1: lenda de velocidade (ícone ao lado do da energia)
    if (si && !(sp.frac < 0.1 && Math.sin(t * 6) > 0)) { const ei = rows.findIndex(r => r[0] === 'energy'), eg = legends.energy && icons.energy, ix = x + panelW + 2 + (eg ? icons.energy.width + 3 : 0), iy = y + 3 + ei * rowH - 3;
      if (sp.ritual) { ctx.fillStyle = '#e8c84a'; ctx.fillRect(ix - 1, iy - 1, si.width + 2, si.height + 2); ctx.fillStyle = 'rgba(24,18,12,0.9)'; ctx.fillRect(ix, iy, si.width, si.height); }
      ctx.drawImage(si, ix, iy); } }
  const tags = []; if(legends?.mud)tags.push('Força do mangue');if(legends?.stealth)tags.push('Passos de garça'); if (v.poison > 0) tags.push(v.poultice > 0 ? 'envenenado · cataplasma' : 'envenenado'); if (Number.isFinite(v.water) && v.water < 20) tags.push(v.water <= 0 ? 'desidratado' : 'com sede'); if (v.tired) tags.push('cansado'); if (v.gearTag) tags.push(v.gearTag); if (v.warm&&(!thermal||v.temperature<60)) tags.push('aquecido'); if (v.sheltered) tags.push('abrigado da chuva'); if(thermal&&thermal.key!=='comfort')tags.push(thermal.label); if(Number.isFinite(v.res)&&v.res<=0)tags.push('resistência esgotada');
  ctx.font = '8px monospace'; const lines=[];
  for(const tag of tags){const i=lines.length-1,combined=i>=0?lines[i]+' · '+tag:tag;
    if(i>=0&&ctx.measureText(combined).width+6<=maxTagW)lines[i]=combined;else lines.push(tag);}
  lines.forEach((label,i)=>{const ty=y+H+1+i*12;ctx.fillStyle='rgba(24,18,12,.88)';ctx.fillRect(x,ty,Math.min(maxTagW,Math.ceil(ctx.measureText(label).width)+6),11);ctx.fillStyle='#f2d24a';if(Number.isFinite(maxTagW))ctx.fillText(label,x+3,ty+8,Math.max(1,maxTagW-6));else ctx.fillText(label,x+3,ty+8);});
  const keys = rows.map(r => r[0]); keys.tagLine = tags.length > 0;keys.tagLines=lines.length;keys.panelW=panelW;keys.rowH=rowH;keys.height=H;     // 0.2.1: a linha de estado (abrigado, envenenado...) ocupa 12 px; o resto do HUD desce
  return keys;
}

// C1: barra da canoa (só remando ou consertando)
const BOAT_ICON = ['.......', 'b.....b', '.bbbbb.'];
export function drawCanoeBar(ctx, c, x, y, t = 0) {
  const W = 40, f = Math.max(0, Math.min(1, c.frac)), blink = f < 0.1 && Math.sin(t * 8) > 0;
  ctx.fillStyle = 'rgba(24,18,12,0.8)'; ctx.fillRect(x, y, W + 65, 12); ctx.strokeStyle = '#d9a066'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, W + 64, 11);
  BOAT_ICON.forEach((r, yy) => [...r].forEach((ch, xx) => { if (ch !== '.') { ctx.fillStyle = c.sailboat ? '#e1d2a7' : c.reinforced ? '#bcc3b7' : '#b07a46'; ctx.fillRect(x + 2 + xx, y + 3 + yy, 1, 1); } }));
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x + 40, y + 4, W, 4);
  ctx.fillStyle = blink ? '#ffffff' : f > 0.5 ? '#b07a46' : f > 0.25 ? '#e8913a' : '#e05a4a'; ctx.fillRect(x + 40, y + 4, Math.round(W * f), 4);
  ctx.font='8px monospace';ctx.fillStyle='#f3e9d8';ctx.fillText('Casco',x+11,y+9);ctx.fillText(Math.round(f*100)+'%',x+W+43,y+9,21);
}

// No celular os indicadores são desenhados maiores (as barras eram pequenas demais para o dedo); o toque vale numa área um pouco maior que o desenho.
function drawToast(ctx, info) {
  if (info.toast && info.toast.t > 0) {
    ctx.globalAlpha = Math.min(1, info.toast.t);
    ctx.font = 'bold 10px monospace';
    const w = Math.min(info.vw-8,Math.ceil(ctx.measureText(info.toast.text).width) + 16);
    const x = Math.round((info.vw - w) / 2), b = info.invBox;
    // mochila aberta: o aviso vai para baixo dela (ou para o rodapé), em vez de cobrir as abas
    const y = !b ? 28 : b.y + b.h + 24 <= info.vh ? b.y + b.h + 4 : info.vh - 22;
    ctx.fillStyle = 'rgba(24,18,12,0.94)'; ctx.fillRect(x, y, w, 18);
    ctx.strokeStyle = '#d9a066'; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, 17);
    ctx.fillStyle = '#f3e9d8'; ctx.fillText(info.toast.text, x + 8, y + 12,w-16);
    ctx.globalAlpha = 1;
  }
}
export const HUD_TOUCH_SCALE = 1.6;
export function drawHud(ctx, info) {
  const hits = info.hudHits || null;
  if (hits) for (const key of Object.keys(hits)) delete hits[key];
  if (info.quiet) { drawToast(ctx, info); return; }
  const k = info.touch ? HUD_TOUCH_SCALE : 1, compact=info.touch||info.vw<400, gap = k > 1 ? 8 * k : 0, PADH = 2;
  let vy0=info.debugLevel>0?36:4;
  // Modo de colisão: o diagnóstico da IA usa o lugar das barras de sobrevivência.
  if (info.debugLevel >= 2) {
    ctx.font = '10px monospace';
    box(ctx, `FPS ${info.fps} | ${info.scale}x | vista ${info.worldWidth ?? info.vw}x${info.worldHeight ?? info.vh} | pos ${Math.round(info.px)},${Math.round(info.py)} | chunks ${info.chunks}`, 4, 3, '#fff');
    box(ctx, `mundo ${info.code}`, 4, 19, '#ffd9a0');
    if (info.debugRoutes) box(ctx, info.debugRoutes, 4, 35, '#fff');
    return;
  }
  if (info.clock) { ctx.save(); ctx.translate(info.vw, 0); ctx.scale(k, k); const r = drawClock(ctx, info.clock, 0, info.weather); ctx.restore();
    if((compact?120:142)*k+6>info.vw+r.weather.x*k)vy0=Math.max(vy0,(r.clock.y+r.clock.h)*k+4);
    if(info.tide){ctx.save();ctx.translate(info.vw,0);ctx.scale(k,k);ctx.font='8px monospace';const title='Maré '+info.tide.label,tw=ctx.measureText(title).width+10,ty=Math.max(r.clock.y+r.clock.h,r.weather.y+r.weather.h)+3;box(ctx,title,-tw-4,ty,'#b4dcca');if(info.tide.next){const n=info.tide.next,t=n.label+' ~'+Math.floor(n.minutes/60)+'h'+String(n.minutes%60).padStart(2,'0');box(ctx,t,-ctx.measureText(t).width-14,ty+13,'#b4dcca');}ctx.restore();}
    if(info.coldZone){ctx.save();ctx.translate(info.vw,0);ctx.scale(k,k);ctx.font='8px monospace';const t=['','Costa fria','Campo frio','Geada','Neve nas serras'][info.coldZone];box(ctx,t,-ctx.measureText(t).width-14,Math.max(r.clock.y+r.clock.h,r.weather.y+r.weather.h)+3,'#cae4ed');ctx.restore();}
    if (hits) for (const n of ['clock', 'weather']) { const q = r[n]; hits[n] = { x: info.vw + q.x * k - PADH, y: q.y * k - PADH, w: q.w * k + 2 * PADH, h: q.h * k + 2 * PADH }; hits.clockBottom = (r.clock.y + r.clock.h) * k; } }
  let vitH = 41;
  if (info.vitals) { ctx.save(); ctx.translate(4, vy0); ctx.scale(k, k); const keys = drawVitals(ctx, info.vitals, 0, 0, info.time || 0, info.legends, info.legendIcons, (info.vw-8)/k,compact); ctx.restore(); vitH = keys.height + keys.tagLines*12;
    if (hits) keys.forEach((n, i) => { hits[n] = { x: 0, y: vy0 + (2 + i * keys.rowH) * k, w: 4 + keys.panelW * k, h: keys.rowH * k }; }); }
  if (info.light) { const y = vy0 + vitH * k + gap + (info.canoe ? 24 : 12) - (k > 1 ? 0 : 0); ctx.font = '8px monospace'; ctx.fillStyle = 'rgba(24,18,12,0.75)'; const t = '✦ ' + info.light, w = ctx.measureText(t).width + 6; ctx.fillRect(4, y - 8, w, 11); ctx.fillStyle = '#f2c46a'; ctx.fillText(t, 7, y); }
  if(!info.touch&&info.restAvailable&&!info.quiet&&!info.canoe){
    const y=vy0+vitH*k+gap+(info.light?29:15)+(info.posture&&info.posture!=='stand'?14:0);ctx.font='8px monospace';box(ctx,info.resting?'Levantar · R':'Descansar à sombra · R',4,y-8,'#b2e5bd');
  }
  if(!info.touch&&info.posture&&info.posture!=='stand'&&!info.canoe){
    const y=vy0+vitH*k+gap+(info.light?26:12);
    ctx.font='8px monospace';box(ctx,info.postureLabel+' · C',4,y-8,'#b2e5bd');
  }
  if(!info.touch&&info.hand&&!info.canoe){
    const y=vy0+vitH*k+gap+(info.light?29:15)+(info.restAvailable?14:0)+(info.posture&&info.posture!=='stand'?14:0);
    const h=info.hand,t='H · '+h.label+(h.key?' ×'+h.count:''),icon=info.handIcon;
    ctx.font='8px monospace'; const w=Math.min(info.vw-8,Math.ceil(ctx.measureText(t).width)+26);
    ctx.fillStyle='rgba(24,18,12,.88)';ctx.fillRect(4,y-5,w,18);ctx.strokeStyle='#a98054';ctx.strokeRect(4.5,y-4.5,w-1,17);
    if(icon?.width&&icon?.height){const f=Math.min(13/icon.width,13/icon.height);ctx.drawImage(icon,7,y-2,Math.round(icon.width*f),Math.round(icon.height*f));}
    ctx.fillStyle='#e9d8bd';ctx.fillText(t,22,y+7,w-20);
    if(hits)hits.hand={x:4,y:y-5,w,h:18};
  }
  if (info.canoe) drawCanoeBar(ctx, info.canoe, 4, vy0 + vitH * k + gap + 12, info.time || 0);
  ctx.font = '10px monospace';
  if (info.hintTime > 0 && !info.touch) {
    ctx.globalAlpha = Math.min(1, info.hintTime);
    box(ctx, 'F4 / ? · Controles e atalhos', 6, info.vh - 20);
    ctx.globalAlpha = 1;
  }
  if (info.debugLevel > 0) {
    box(ctx, `FPS ${info.fps} | ${info.scale}x | vista ${info.worldWidth ?? info.vw}x${info.worldHeight ?? info.vh} | pos ${Math.round(info.px)},${Math.round(info.py)} | chunks ${info.chunks}`, 4, 3, '#fff');
    box(ctx, `mundo ${info.code}`, 4, 19, '#ffd9a0');
  }
  if(info.objective&&info.debugLevel===0)drawObjective(ctx,info,hits);
  drawToast(ctx, info);
}
function drawObjective(ctx,info,hits){
  const q=info.objective,safe=info.touch?Math.ceil(212/(info.uiScale||1)):6;
  const free=info.vw-2*safe, w=Math.min(275,free>=125?free:info.vw-12), h=info.touch?46:39;
  if(w<95||info.vh<160)return;
  const x=Math.round((info.vw-w)/2),y=info.vh-h-(info.touch?(free>=125?8:Math.ceil(150/(info.uiScale||1))+8):25);
  if(y<40)return;
  ctx.fillStyle='rgba(24,18,12,.93)';ctx.fillRect(x,y,w,h);
  ctx.strokeStyle='#9b8059';ctx.strokeRect(x+.5,y+.5,w-1,h-1);
  ctx.font=info.touch?'10px monospace':'8px monospace';ctx.fillStyle='#d9a066';ctx.fillText('PRIMEIROS PASSOS · '+Math.min(q.total,q.done+1)+'/'+q.total,x+6,y+(info.touch?12:10),w-31);
  ctx.font=info.touch?'bold 12px monospace':'bold 10px monospace';ctx.fillStyle='#f3e9d8';ctx.fillText(q.title,x+6,y+(info.touch?28:23),w-12);
  ctx.font=info.touch?'10px monospace':'8px monospace';ctx.fillStyle='#c8bfae';ctx.fillText(q.hint,x+6,y+(info.touch?41:34),w-12);
  const r={x:x+w-23,y:y+1,w:22,h:info.touch?18:14};
  ctx.fillStyle='#403324';ctx.fillRect(r.x,r.y,r.w,r.h);ctx.fillStyle='#f3e9d8';ctx.fillText('X',r.x+7,r.y+10);
  if(hits)hits.onboarding=r;
}
