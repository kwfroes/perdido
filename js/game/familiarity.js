// Ponte entre inventário real, ações contextuais e cognição da fauna.
import {bonded,companions,canBond,bond,commandCompanion,companionStatus,CALL_RANGE,BOND_TRUST} from '../systems/companions.js';
import { heldItem } from './activeHand.js';
import { canOffer, familiarityStatus } from '../systems/familiarity.js';
import { TERRAIN as TR,TILE } from '../world/constants.js';
import { ITEMS } from '../data/items.js';
export class FamiliarityMixin {
  familiarContext(){
    const p=this.player;
    const item=heldItem(this),calm=!this.cave&&!this.wreck&&!this.boat.sailing&&!p.swimming&&!p.wading&&!p.inWater&&!p.running&&!p.swing&&
      !this.sleeping&&!this.fishing&&!this.task&&!this.placing&&!this.menu.open&&!this.inventory.open&&!this.overview.open&&!this.dialog.isOpen&&!this.terminal.open&&!this.cmd.open&&
      !this.lanternOn()&&!(this.torch?.left>0)&&!this.fires.litNear(p.x,p.y,36);
    return {player:p,item,calm,safe:calm&&!!item,trustMult:p.def?.talent?.trustGain ?? 1,catLesson:!!this.veteran?.lessons?.catFamiliarity,
      consume:(a,offer)=>this.consumeFamiliarFood(a,offer),
      cancel:message=>this.toast(message,2),
      accepted:a=>{this.mark?.('animal_oferta');this.toast(a.def.label+' aceitou! Confiança: '+Math.round(a.familiarity.trust)+'% · '+familiarityStatus(a)+'.',3);}};
  }
  familiarAction(a){
    const ctx=this.familiarContext(),status=familiarityStatus(a),trust=Math.round(a.familiarity?.trust||0);
    const info=why=>({kind:'catchInfo',label:a.def.label,why:a.def.label+' · '+status+' ('+trust+'%). '+why});
    if(this.fauna.offer?.id===a.id)return {kind:'leafInfo',label:'Aguardando aceitação',why:'Fique parado e aguarde o animal aceitar.'};
    if(bonded(a))return {kind:'companionMenu',label:a.companion.name+' · '+companionStatus(a)};
    if(trust>=BOND_TRUST&&canBond(this.fauna,a,ctx))return {kind:'companionBond',label:'Criar vínculo'};
    if(!ctx.item||!a.def.familiar.foods.includes(ctx.item))return info('Selecione '+(a.species==='gato'?'filé de peixe cru':'carne crua')+' na mão (H / Mão).');
    if(this.fauna.offer)return info('Já existe uma oferta pendente.');
    if(!canOffer(this.fauna,a,ctx,this.clock.minutes))return info('Ele não está pronto para aceitar; mantenha distância, calma e tente mais tarde.');
    return {kind:'familiarOffer',label:'Oferecer '+ITEMS[ctx.item].label.toLowerCase(),item:ctx.item};
  }
  offerFamiliar(a){
    const ctx=this.familiarContext();
    if(this.fauna.offer||!this.fauna.animals.includes(a)||ctx.player.moving||!canOffer(this.fauna,a,ctx,this.clock.minutes)){this.toast('O animal ainda não aceita a oferta.',2);return true;}
    this.fauna.offer={id:a.id,item:ctx.item,elapsed:0};
    this.toast('Oferecendo alimento… fique parado.',2);return true;
  }
  consumeFamiliarFood(a,offer){
    const ctx=this.familiarContext(),f=this.fauna;
    if(f.offer!==offer||offer.id!==a.id||ctx.item!==offer.item||!f.animals.includes(a)||ctx.player.moving||!canOffer(f,a,ctx,this.clock.minutes)||!(this.items[offer.item]>0))return false;
    if(--this.items[offer.item]<=0)delete this.items[offer.item];
    this.handSync();return true;
  }
  companionLand(){const p=this.player,w=this.world;const dry=this.harborWalkable?.(p.x,p.y-1)||!w?.terrain||w.terrain[Math.floor((p.y-1)/TILE)*w.W+Math.floor(p.x/TILE)]!==TR.WATER;return dry&&!this.tideDepthAt?.(p.x,p.y)&&!this.cave&&!this.wreck&&!this.boat.sailing&&!p.inWater&&!p.swimming&&!p.wading;}
  companionList(){return companions(this.fauna);}
  companionCanOpen(){return !this.terminal.open&&!this.cmd.open&&!this.dialog.isOpen&&!this.overview.open&&!this.inventory.open&&!this.task&&!this.placing&&!this.sleeping&&!this.fishing&&!this.menu.open;}
  companionOpen(){
    if(this.menu.kind==='companion'){this.menu.close();return true;}
    if(!this.companionCanOpen())return false;
    const list=this.companionList();
    if(!list.length){this.toast('Ainda não há companheiros. Conquiste a confiança de um gato ou cachorro-do-mato.',3);return true;}
    this.menu.show('Companheiros',list.map(a=>({label:a.companion.name,hint:companionStatus(a),run:()=>this.companionMenu(a)})));
    this.menu.kind='companion';return true;
  }
  companionBond(a){
    if(!canBond(this.fauna,a,this.familiarContext())){this.toast('O animal ainda não está pronto para criar vínculo.',2);return true;}
    this.menu.show('Criar vínculo?',[
      {label:'Adotar companheiro',run:()=>{if(bond(this.fauna,a,this.familiarContext())){this.mark?.(a.species==='gato'?'companheiro_gato':'companheiro_cao');const species=new Set(this.companionList().map(p=>p.species));if(species.has('gato')&&species.has('cachorro_do_mato'))this.mark?.('companhia_dupla');this.toast(a.def.label+' tornou-se seu companheiro!',3);this.companionMenu(a);}else this.toast('Vínculo indisponível.',2);}},
      {label:'Agora não',run:()=>{}}
    ]);this.menu.kind='companion';return true;
  }
  companionMenu(a){
    if(!bonded(a)||!this.fauna.present(a))return false;
    const c=a.companion,p=this.player,d=Math.hypot(a.x-p.x,a.y-p.y);
    const available=!c.aboard&&!c.shelter;const reachable=available&&this.companionLand()&&d<=CALL_RANGE,near=available&&d<=28&&this.companionLand();
    const command=cmd=>()=>{if(commandCompanion(this.fauna,a,cmd,p,this.companionLand()))this.toast(cmd==='wait'?c.name+' vai esperar aqui.':c.name+' ouviu seu chamado.',2);else this.toast('Fora do alcance em terra.',2);};
    const ctx=this.familiarContext(),feed=near&&canOffer(this.fauna,a,ctx,this.clock.minutes);
    this.menu.show(c.name,[
      {label:'Situação',hint:companionStatus(a),run:()=>this.dialog.show(c.name,'Modo: '+(c.mode==='wait'?'esperar':'seguir')+'. Estado: '+companionStatus(a)+'. Distância: '+Math.round(d/32)+' tiles. Fome '+Math.round(a.mind.needs.hunger)+'%; sede '+Math.round(a.mind.needs.thirst)+'%; cansaço '+Math.round(a.mind.needs.fatigue)+'%.')},
      {label:'Acompanhar',disabled:!reachable,run:command('follow')},
      {label:'Esperar aqui',disabled:!reachable,run:command('wait')},
      {label:'Chamar de volta',hint:reachable?'':'Fora do alcance',disabled:!reachable,run:command('call')},
      {label:'Oferecer alimento',disabled:!feed,run:()=>this.offerFamiliar(a)},
      {label:'Escolher nome',run:()=>this.companionNames(a)}
    ]);this.menu.kind='companion';return true;
  }
  companionNames(a){
    const names=a.species==='gato'?['Jaci','Jaguá','Nina','Pintado','Gato-do-mato']:['Caju','Bento','Poti','Lua','Cachorro-do-mato'];
    this.menu.show('Escolher nome',names.map(name=>({label:name,run:()=>{a.companion.name=name;this.companionMenu(a);}})));this.menu.kind='companion';
  }
  syncFamiliarity(){
    const f=this.fauna,ctx=f.familiarContext=this.familiarContext(),offer=f.offer;
    f.companionShelterStep=(a,dt)=>this.companionShelterStep(a,dt);
    if(f._companionArchive!==this.regionAtlas?.archives){f._companionArchive=this.regionAtlas?.archives;f.archivedCompanionSpecies=new Set(Object.values(f._companionArchive||{}).flatMap(r=>(r.state.agents?.animals||[]).filter(a=>a.companion).map(a=>a.species)));}
    f.companionLand=this.companionLand();f.ownerWalking=!!this.input&&['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].some(k=>this.input.isDown(k));if(!f.companionLand)f._trailBreak=true;
    if(!offer)return;
    const a=f.animals.find(a=>a.id===offer.id);
    if(ctx.item!==offer.item||!canOffer(f,a,ctx,this.clock.minutes)||ctx.player.moving){
      f.offer=null;this.toast('Oferta interrompida; alimento guardado.',2);
    }
  }
}
