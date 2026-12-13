// Mão ativa: referência a itens reais, nunca um segundo inventário.
// Sem seleção explícita, as ferramentas continuam automáticas (saves legados).
import { ITEMS, TOOL_ITEM } from '../data/items.js';
import { HAND_POINTS } from '../data/handPoints.js';

export const HAND_FOOD = Object.freeze(['file_peixe','carne_ave','garca_carne','carne_teiu','carne_sapo','carne_jabuti','carne_veado']);
export const HAND_ITEMS = Object.freeze([...new Set(['tocha','lanterna',...HAND_FOOD,'adaga',...Object.values(TOOL_ITEM)])]);
// Ícones originais de ferramentas apontam para cima/direita; a pegada
// fica SOBRE o cabo, não no meio do retângulo. Coordenadas normalizadas
// permitem compartilhar a pose entre os níveis de pedra, ferro e platina.
const SHAFT_GRIP = [.30,.70];
function itemGrip(k) {
  if(k==='arco')return [.20,.51]; // madeira do arco, não a corda
  if(k==='adaga')return [.21,.77];
  if(k==='tocha')return [.27,.73];
  if(k==='vara')return [.27,.74];
  if(k==='pedra'||k==='lanterna'||HAND_FOOD.includes(k))return null;
  return SHAFT_GRIP;
}
// Ângulos a partir do ícone diagonal original. O espelho é aplicado
// depois da rotação local para que o cabo continue preso à mesma mão.
const CARRY_TILT={right:18,left:18,upRight:-12,upLeft:-12,downRight:54,downLeft:54,up:-35,down:82};
const lit = t => Number.isFinite(t?.left) && t.left > 0;
export function handAvailable(g,k) {
  return HAND_ITEMS.includes(k) && ((g.items?.[k]||0)>0 || k==='tocha'&&(lit(g.torch)||lit(g.stub)));
}
export function heldItem(g) { return handAvailable(g,g.activeHand)?g.activeHand:null; }
export function allowsHand(g,k) { const h=heldItem(g);return !h||h===k; }
export function handToolItems(g) { const h=heldItem(g);return h?{[h]:g.items[h]||0}:g.items; }
export function heldCount(g,k) { return (g.items[k]||0)+(k==='tocha'&&(lit(g.torch)||lit(g.stub))?1:0); }

export class ActiveHandMixin {
  handSync(){ this.activeHand=heldItem(this); return this.activeHand; }
  handInfo(){
    const k=heldItem(this);
    return k?{key:k,label:ITEMS[k].label,count:heldCount(this,k)}:{key:null,label:'Automática',count:0};
  }
  restoreHand(save){
    this.activeHand=handAvailable(this,save?.activeHand)?save.activeHand:null;
    // Saves anteriores (sem seleção) mantêm sua iluminação original.
    if(this.activeHand) this.applyHandLight(this.activeHand);
  }
  applyHandLight(k){
    if(k!=='tocha'&&lit(this.torch)){this.stub={left:this.torch.left};this.torch=null;}
    if(k!=='lanterna')this.lanternOff=true;
  }
  selectHand(k){
    if(k!==null&&!handAvailable(this,k)){this.toast('Esse item não está na mochila.',2);return false;}
    this.applyHandLight(k);
    this.activeHand=k;
    this.toast(k?'Na mão: '+ITEMS[k].label+'.':'Mão livre: ferramentas automáticas.',2);
    return true;
  }
  handCanOpen(){
    return !this.inventory.open&&!this.overview.open&&!this.dialog.isOpen&&!this.cmd.open&&!this.terminal.open&&
      !this.placing&&!this.task&&!this.wreck&&!this.sleeping&&!this.fishing&&!this.boat.sailing&&!this.player.swimming&&!this.player.swing;
  }
  toggleHandMenu(){
    if(this.menu.open){if(this.menu.kind==='hand'){this.menu.close();return true;}return false;}
    if(!this.handCanOpen())return false;
    this.showHandPage(0);return true;
  }
  showHandPage(page=0){
    // Cabe mesmo no canvas lógico pequeno; paginação em vez de lista cortada.
    const items=HAND_ITEMS.filter(k=>handAvailable(this,k));
    const h=heldItem(this),light=h==='tocha'||h==='lanterna';
    const rh=this.touchMode?18:13, cap=Math.max(1,Math.min(6,Math.floor(((this.renderer.uiHeight||180)-70)/rh)-2-(light?1:0)));
    const pages=Math.max(1,Math.ceil(items.length/cap));page=(page+pages)%pages;
    const opts=[{label:'Mão livre (auto)',hint:!heldItem(this)?'✓':'',run:()=>this.selectHand(null)}];
    if(light)opts.push({label:this.lanternOn()||lit(this.torch)?'Apagar luz':'Acender luz',run:()=>this.handToggleLight()});
    for(const k of items.slice(page*cap,(page+1)*cap)){
      const selected=heldItem(this)===k, name=ITEMS[k].label;
      opts.push({label:name,hint:(selected?'✓ ': '')+'×'+heldCount(this,k),run:()=>this.selectHand(k)});
    }
    if(pages>1)opts.push({label:'Mais itens →',hint:(page+1)+'/'+pages,run:()=>this.showHandPage(page+1)});
    this.menu.show('Mão ativa',opts);this.menu.kind='hand';
  }
  handToggleLight(){
    // Atalho T mantém comportamento anterior se não houver seleção explícita.
    const h=heldItem(this);
    if(!h)return this.toggleLight();
    if(h==='tocha')return lit(this.torch)?this.snuffTorch():this.lightTorch();
    if(h==='lanterna'){
      this.lanternOff=!this.lanternOff;
      this.toast(this.lanternOff?'Você apagou a lanterna.':'Você acendeu a lanterna.',2);
      return true;
    }
    const k=handAvailable(this,'lanterna')?'lanterna':handAvailable(this,'tocha')?'tocha':null;
    if(!k){this.toast('Sem luz para acender.',2);return false;}
    this.selectHand(k);return this.handToggleLight();
  }
  handFreeAction(){
    const h=heldItem(this);
    return h==='tocha'||h==='lanterna'?this.handToggleLight():false;
  }
  // Sobreposição compacta dos ícones existentes; nas poses furtivas dedicadas
  // a indicação permanece na HUD até que haja âncoras específicas revisadas.
  drawHeldItem(ctx,front){
    const k=heldItem(this),p=this.player;
    if(!k||p.swing||p.swimming||p.wading||this.boat.sailing||this.wreck||k==='tocha'&&lit(this.torch))return;
    if(/^up/.test(p.facing)===front)return;
    const lf=p.lastFrame,hp=HAND_POINTS[p.characterId],im=this.assets.itemIcons?.[k];
    if(!lf||lf.stealth||!hp||!im?.width||!im?.height)return;
    const pt=(lf.diag?hp.diag:lf.flip?hp.other:hp.main)[lf.row]?.[lf.col];
    if(!pt)return;
    const [hx,hy]=pt,cw=p.def.cell[0],x=lf.px+(lf.flip?cw-1-hx:hx),y=p.y+(lf.py+hy-p.y)*p.postureProfile.height;
    const grip=itemGrip(k),max=grip?19:17;
    const scale=Math.min(1,max/Math.max(im.width,im.height)),w=Math.max(1,Math.round(im.width*scale)),h=Math.max(1,Math.round(im.height*scale));
    // Em repouso diagonal, o corpo usa a pose frontal/traseira.
    const dir=!lf.diag&&p.isDiag?(lf.row===p.def.rows.up?'up':lf.row===p.def.rows.down?'down':p.facing):p.facing;
    const side=/left$/i.test(dir)?-1:/right$/i.test(dir)?1:x<p.x?-1:1;
    const sway=p.moving?[-5,0,5,0,0][lf.col]||0:0;
    ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(side,1);
    if(grip){
      ctx.rotate((CARRY_TILT[dir]+sway)*Math.PI/180);
      ctx.drawImage(im,-Math.round(w*grip[0]),-Math.round(h*grip[1]),w,h);
    }else ctx.drawImage(im,-Math.round(w/2),-Math.round(h/2),w,h);
    ctx.restore();
  }
}
