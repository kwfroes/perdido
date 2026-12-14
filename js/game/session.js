import {RestMixin} from './rest.js';
import {findArrival,ARRIVAL_GRACE} from './arrival.js';
import {Prologue} from './prologue.js';
import { VeteranMixin } from './veteran.js';
import {applyIdentityTraits} from '../systems/npcIdentity.js';
import {NpcProfileRegistry} from '../systems/npcProfiles.js';
import {canObserveCat} from '../systems/bigCats.js';
import {marineForces,marinePhase,maritimeWear,compassDirection} from '../systems/marinePhysics.js';
import {createMarineProfile,marineAt} from '../world/marine.js';
import {travelOffers,travelOffer,landTravelOffers,openLandTravel} from './regionTravel.js';
import { cargoLabel } from '../systems/npcWork.js';
import { FamiliarityMixin } from './familiarity.js';
import {faunaObservation,observationAction} from "../systems/faunaDiary.js";
import { ActiveHandMixin, heldItem } from './activeHand.js';
import { colonySpecs, initDefensiveBees, updateDefensiveBees, drawDefensiveBees, defensiveBeesToJSON, DEFENSIVE_BEES, warningRadius } from './defensiveBees.js';
import { CONFIG } from '../core/config.js';
import { WATER_KIND as WK, TILE as TS } from '../world/constants.js';
import { Camera } from '../engine/camera.js';
import { AgentPhysics } from '../engine/agentPhysics.js';
import { AgentNavigation } from '../engine/agentNavigation.js';
import { SoundField } from '../engine/perception.js';
import { CollisionWorld } from '../engine/collision.js';
import { ObjectIndex } from '../engine/objectIndex.js';
import { ChunkedGround } from '../world/chunkedGround.js';
import { buildWaterRects } from '../world/worldCollision.js';
import {drawFreshwaterPlants,nearFreshwaterPlant} from '../world/freshwater.js';
import { WaterAnimator, loadWaterPref, saveWaterPref } from '../world/waterAnim.js';
import { Player } from '../entities/player.js';
import { WorldObject } from '../entities/worldObject.js';
import { Interaction } from '../systems/interaction.js';
import { Fauna } from '../systems/fauna.js';
import { HarborMixin } from './harbor.js';
import { Boat } from '../systems/boat.js';
import { GameClock } from '../core/clock.js';
import { Weather } from '../systems/weather.js';
import { WorldDelta, objectId, worldFingerprint } from '../save/worldState.js';
import { agentsToJSON, restoreAgents, abstractAgents } from '../save/agentState.js';
import {restoreRenewals,renewalSnapshot,renewWildlife,removeWildlife,adoptLegacyPredation} from '../systems/ecology.js';
import {replayRegionalAbsence} from '../save/regionCatchup.js';
import { RegionAtlas } from '../save/regionState.js';
import { SAVE_VERSION } from '../save/saveData.js';
import { Seasons } from '../systems/seasons.js';
import { SEASONS } from '../data/calendar.js';
import { Dialog } from '../ui/dialog.js';
import { Overview } from '../ui/overview.js';
import { drawPrompt, drawHud } from '../ui/hud.js';
import { Onboarding, actionPresentation } from './onboarding.js';
import { ControlsHelp } from '../ui/controlsHelp.js';
import { Inventory } from '../ui/inventory.js';
import { Terminal } from '../ui/terminal.js';
import { CHARACTERS } from '../data/characters.js';
import { Vitals } from '../systems/vitals.js';
import { Fires } from '../systems/fire.js';
import { Furnaces } from '../systems/furnace.js';
import { ActionMenu } from '../ui/actionMenu.js';
import { CANOE, canoeBudget, wearStage } from '../systems/canoeWear.js';
import { ITEMS } from '../data/items.js';

import { GatheringMixin } from './gathering.js';
import { StationsMixin } from './stations.js';
import { PlacementMixin } from './placement.js';
import { LightingMixin } from './lighting.js';
import { CompanionTravelMixin } from './companionTravel.js';
import { CanoeMixin } from './canoe.js';
import { CavesMixin } from './caves.js';
import { HomeMixin } from './home.js';
import { HouseInMixin, houseLevel } from './houseIn.js';
import { HuntMixin } from './hunt.js';
import { FarmMixin } from './farm.js';
import { SwimMixin } from './swim.js';
import { VillagesMixin } from './villages.js';
import { NpcMixin } from './npcs.js';
import { GpsMixin } from './gps.js';
import { DevMixin } from './devTools.js';
import { RiverMixin } from './river.js';
import {TideMixin} from './tides.js';
import { computeDepth } from '../world/depth.js';
import { ProgressMixin } from './progress.js';
import { LegendsMixin } from './legendsGame.js';
import { HydrationMixin } from './hydration.js';
import { CaatingaMixin } from './caatinga.js';
import { GearMixin } from './gear.js';
import { LEGENDS } from '../systems/legends.js';
import { FISH } from '../data/items.js';
import { SKILL_ORDER } from '../systems/skills.js';

// Uma partida: mundo gerado + jogador + câmera + sistemas.
// R1: os métodos por assunto ficam em js/game/<assunto>.js (classes "mixin") e são copiados para o protótipo no fim deste arquivo.
export class Session {
  // save: dados validados de um jogo salvo (js/save/saveData.js) para continuar; null = jogo novo
  constructor({ world, assets, renderer, input, onCopy, save = null, character = null, deferBindings = false, newGameArrival = false, playPrologue = true }) {
    this.world = world; this.fingerprint = worldFingerprint(world); this.delta = new WorldDelta(save && save.delta); this.playTime = save ? save.playTime || 0 : 0;
    this.items = { ...(save && save.items || {}) }; this.dur = { ...(save && save.durability || {}) }; this.ensureDur(); this.restoreNotes = []; this.assets = assets; this.renderer = renderer; this.input = input; this.onCopy = onCopy;
    const WORLD_W = world.W * world.T, WORLD_H = world.H * world.T;
    this.ground = new ChunkedGround(world, assets);
    this.water = new WaterAnimator(world, assets);
    this.time = 0;                                            // relógio da animação (s); não é o relógio do jogo da Fase 3
    this.water.setEnabled(loadWaterPref());
    // objetos gerados, cada um com id estável (tipo + posição); o delta do save tira, troca e acrescenta objetos
    const all = world.objects.map(o => { const id = objectId(o), variant = world.coldFlora?.[id]; const w = this.makeObject(variant ? {...o,type:variant} : o); w.id = id; return w; });
    const beeSpecs=colonySpecs(world,this.fingerprint);
    this.allIds = new Set([...all.map(o => o.id),...beeSpecs.map(o=>o.id)]);
    if (save && save.fingerprint !== this.fingerprint) {                       // o gerador mudou desde o save
      const n = this.delta.sanitize(this.allIds); this.restoreNotes.push(`O mundo mudou desde o save${n ? `: ${n} mudança(s) descartada(s)` : ''}.`);
    }
    this.canoeObj = all.find(o => o.type === 'canoe') || null; this.foundCanoe = this.canoeObj; this.paddleObj = all.find(o => o.type === 'paddle') || null;
    this.objects = [];
    for (const o of all) {
      if (this.delta.removed.has(o.id)) continue;
      const nt = this.delta.changed.get(o.id);
      if (nt) { const w = this.makeObject({ type: nt, x: o.x, y: o.y, flip: o.flip }); w.id = o.id; this.objects.push(w); } else this.objects.push(o);
    }
    for (const a of this.delta.added) { const w = this.makeObject(a); w.id = a.id || `+${a.type}:${a.x}:${a.y}`; this.objects.push(w); }
    this.objects.sort((a, b) => a.sortY - b.sortY || a.x - b.x);
    this.index = new ObjectIndex(this.objects.slice());                        // lista própria (objetos entram e saem)
    this.collision = new CollisionWorld(WORLD_W, WORLD_H);
    this.agentPhysics = new AgentPhysics(this.collision); this.agentNav = new AgentNavigation(this.agentPhysics); this.sounds = new SoundField();
    this.depth = world.terrain ? computeDepth(world) : null;                   // S4: profundidade (nado até o 5º bloco)
    buildWaterRects(world, this.depth).forEach(r => this.collision.add(r, 'water'));
    this.objects.forEach(o => { if (o.collider) o._crect = this.collision.add(o.collider, o); });
    this.boat = new Boat(world, this.canoeObj); this.initHarbors(save);
    // remo = item 'remo' do inventário (eterno: sem desgaste). Embarcar exige o remo; desembarcar, não.
    this.boat.paddleGet = () => (this.items.remo || 0) > 0;
    this.boat.paddleSet = (v) => { if (v && !this.items.remo) this.give('remo', 1); else if (!v) delete this.items.remo; };
    this.fauna = new Fauna(world, this.collision); this.fauna.sounds=this.sounds; this.fauna.harborWalkable=(x,y)=>this.harborWalkable(x,y,true);
    this.fauna.props = this.fauna.props.filter(p => !(p.kind === 'owl_pellet' && this.delta.removed.has(`pellet:${Math.round(p.x)}:${Math.round(p.y)}`)));
    this.caught = new Set(save && Array.isArray(save.caught) ? save.caught : []); this.fauna.animals = this.fauna.animals.filter(a => !this.caught.has(a.id));   // L1: animais pegos não voltam
    // ---- Fase 3: relógio e estações ----
    this.clock = new GameClock(save ? save.clock.minutes : undefined);
    restoreRenewals(this,save?.ecology);
    this.fauna.onPredation=a=>removeWildlife(this,a);
    this.seasons = new Seasons(this.objects, assets, this.delta);
    this.weather = new Weather(world);
    this.initTide(save?.atlas?.rootCode||world.code);
    this.applyCalendar();
    this.clock.onDay = (i) => { this.seasons.apply(i); this.applyBiomeSeason(i); this.toast(`Dia ${i.day} · ${i.seasonLabel}`, 2.5); };
    this.clock.onSeason = (i) => this.toast(SEASONS[i.season].start, 3.5);              // animais: nascem por semente (fluxo próprio), andam perto da câmera
    this._fvis = [];
    const startChar = character && CHARACTERS[character] && assets.characters[character] ? character : CONFIG.PLAYER.DEFAULT;
    this.player = new Player(world.start.x, world.start.y, startChar);
    this.menu = new ActionMenu(); this.task = null; this.wreck = null; this.builtCanoe = null;
    if (save) this.restore(save);
    { // C1: desgaste da canoa (distância). Canoa feita pelo jogador dura 3x.
      const sw = save && save.boat && save.boat.wear, built = !!(sw && sw.built) || !!this.builtCanoe, max = Number.isFinite(sw?.max) && sw.max > 0 ? sw.max : canoeBudget(world, built, this.boat.reinforced,this.boat.sailboat);
      this.canoe = { max, dur: sw && Number.isFinite(sw.dur) ? Math.max(0, Math.min(max, sw.dur)) : max, built, reinforced:!!sw?.reinforced && built, sailboat:!!sw?.sailboat && built, repairs: sw ? sw.repairs | 0 : 0, broken: !!(sw && sw.broken), warned: 0 };
      this.canoe.warned = CANOE.WARN.filter(t => this.canoe.dur / max < t).length;
    }
    // S1/P1: qualidades vêm do save; saves antigos (sem traits) usam o perfil do personagem. Status: do save ou cheios.
    const cdef = CHARACTERS[this.player.characterId] || {};
    this.vitals = new Vitals(save ? (save.traits || cdef.legacyTraits || cdef.traits) : cdef.traits, save && save.vitals);
    this.equip = { head: null, body: null, feet: null, ...((save && save.equip) || {}) };           // 0.2.1: equipamento vestido (nome do item)
    this.gearSync = this.gearSync.bind(this); this.gearSync();
    this.bundles = (save && Array.isArray(save.bundles) ? save.bundles : []).filter(b => b && Number.isFinite(b.x) && Number.isFinite(b.y) && b.items);
    for (const b of this.bundles) if (b.cave === undefined) b.obj = this.addObject({ type: 'trouxa', x: b.x, y: b.y }, `trouxa:${b.id}`);   // as da caverna entram com ela
    // 4d.1: fogueiras (dados no save como `fires`; o objeto do mundo só desenha e colide)
    this.fires = new Fires(save && save.fires); this.placing = null;
    for (const f of this.fires.list) if (!f.scene) this.attachFire(f);   // fogo de dentro de casa entra com a casa
    // 4d.2: fornos (save `furnaces`) e argila nas margens (por semente; a que foi pega fica em delta.removed)
    this.furnaces = new Furnaces(save && save.furnaces);
    for (const f of this.furnaces.list) this.attachFurnace(f);
    this.placeClay();
    this.initSkills(save);
    this.initLegends(save);                                                    // L1: lendas                                                     // S3: habilidades e Diário
    this.initHomes(save);
    this.initHunt();                                                           // 5C.1: caça e pesca                                                      // 5B: casa, cama, baú, bancada, abrigo
    this.placeCaves(save && save.caves);
    this.initRiver();                                                          // correnteza dos rios
    this.initVillages(save);
    this.initGps(save);                                                        // Interface 2: destino e GPS
    this.npcProfiles=new NpcProfileRegistry(world,save);
    this.initNpcs(); initDefensiveBees(this,beeSpecs,save?.atlas?.pendingCatchup&&save.atlas.pendingCatchup.to-save.atlas.pendingCatchup.from>=60?{...save,beeColonies:null}:save); restoreAgents(this,save?.agents); adoptLegacyPredation(this,save?.agents); this.ensureVillageHealers();                                                           // 6B: moradores (posição calculada pela agenda)                                                   // 6A: vilas nas ilhas novas (antes da roça e das ruínas)
    this.assignNpcProfiles();
    this.initFarm(save);                                                       // 5C.2: roça                                       // 5A: entradas das cavernas (só 400x400)
    this.lanternOff = !!(save && save.lanternOff);
    this.torch = save && save.torch && save.torch.left > 0 ? { left: save.torch.left } : null; this.stub = save && save.torchStub && save.torchStub.left > 0 ? { left: save.torchStub.left } : null;
    this.restoreHand(save);
    this.camera = new Camera(WORLD_W, WORLD_H);
    this.interaction = new Interaction();
    this.dialog = new Dialog();
    this.regionAtlas=new RegionAtlas(world,save,this.clock.minutes);
    this.marine=createMarineProfile(world,this.regionAtlas);
    this.marinePhase=marinePhase(this.regionAtlas.rootCode||world.code);
    this.ground.marine=this.marine;this.water.setMarine(this.marine);
    this.overview = new Overview(world,this.regionAtlas);
    this.inventory = new Inventory(); this.help = new ControlsHelp();
    this.onboarding=new Onboarding(save);this.onboarding.scan(this);
    if(!save&&newGameArrival){
      this.arrival=findArrival(this);
      if(this.arrival){this.player.x=this.arrival.x;this.player.y=this.arrival.y;}
      this.onboarding.graceUntil=this.clock.minutes+ARRIVAL_GRACE;
    }
    this.weather.graceUntil=this.onboarding.graceUntil;
    this.help.guideToggle=()=>this.toggleOnboarding();this.help.guideEnabled=()=>this.onboarding.enabled;
    this.terminal = new Terminal(this, {attach: false}); this.initDev();                       // tela de comandos (celular) e o código secreto
    this.chars = Object.keys(assets.characters);
    this.state = { debugLevel: CONFIG.DEBUG_LEVEL, hintTime: 9, fps: 0, frames: 0, fpsTimer: 0, toast: null };
    if(save?.boat?.wreck)this.restoreWreck(save);else if(save?.player?.water)this.restoreWaterPosition(save);
    this.syncBoatPassenger(0);
    this.toast(this.restoreNotes.length ? this.restoreNotes.join(' ') : save ? `Jogo carregado · Dia ${this.clock.info.day}` : 'Você chegou à ilha. Explore no seu ritmo.', 5);
    this.camera.snapTo(...this.camTarget(), renderer.width, renderer.height);
    this._vis = [];
    if (save && save.scene && Number.isInteger(save.scene.cave) && this.caveList[save.scene.cave]) this.enterCave(save.scene.cave, { x: save.player.x, y: save.player.y });
    else if (save && save.scene && save.scene.house) { const h = this.homes.find(x => x.id === save.scene.house); if (h) { if (save.scene.upper && houseLevel(h.type) >= 3) { this.enterHouse(h); this.useStair('up'); this.player.x = save.player.x; this.player.y = save.player.y; } else this.enterHouse(h, { x: save.player.x, y: save.player.y }); } }
    const pending=this.regionAtlas.pendingCatchup;
    if(pending&&!this.cave&&save?.fingerprint===this.fingerprint){
      this.regionalCatchup=replayRegionalAbsence(this,pending.from,pending.to);
      if(this.regionalCatchup)this.regionAtlas.pendingCatchup=null;
    }else if(pending){this.regionAtlas.pendingCatchup=null;this.toast('Histórico regional preservado; simulação antiga não reaplicada devido a mudança de mundo.',5);}
    if(!this.cave)this.regionAtlas.reveal(this.player.x,this.player.y,this.clock.minutes,(typeof this.surveyRadius==='function'?this.surveyRadius():3));
    this.initVeteran(save);
    if(!save&&newGameArrival&&this.arrival){
      this.weather.update(this.clock.minutes,0);
      if(playPrologue&&!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)this.prologue=new Prologue(this,this.arrival);
      this.toast('Terra firme. Explore no seu ritmo e procure recursos.',5);
    }
    if(!deferBindings)this.bindControls();
  }
  bindControls() {
    const {renderer,input}=this;
    renderer.onResize=()=>this.camera.snapTo(...this.camTarget(),renderer.width,renderer.height);
    renderer.onZoom=()=>{this.camera.snapTo(...this.camTarget(),renderer.width,renderer.height);this.toast(`Zoom ${renderer.scale}x`,1.2);};
    this.terminal.activate(); input.reset();
  }
  makeObject(o) {
    const a = this.assets, sp = o.type.split('_')[0];                       // 'banana_4' -> 'banana'; as estações decidem quando há fruta
    const fruitImgs = (o.flip ? a.fruitTreeFlipped : a.fruitTree)[sp] || null;
    return new WorldObject(o.type, o.x, o.y, (o.flip ? a.flipped : a)[o.type], o.flip, { fruit: o.fruit, fruitN: o.n, fruitImgs,
      flower: o.flower, flowerImgs: o.flower ? (o.flip ? a.flowersFlipped : a.flowers) : null });
  }
  // ---- objetos dinâmicos: tirar e pôr de verdade (índice de desenho, colisão e estações) ----
  removeObject(o) {
    const i = this.objects.indexOf(o); if (i < 0) return false; this.objects.splice(i, 1);
    this.index.remove(o); if (o._crect) { this.collision.remove(o._crect); o._crect = null; } if (this.seasons) this.seasons.remove(o);
    if (this.interaction && this.interaction.target === o) this.interaction.target = null;
    return true;
  }
  addObject(spec, id) {
    const w = this.makeObject(spec); w.id = id || `+${spec.type}:${spec.x}:${spec.y}`;
    this.objects.push(w); this.index.add(w); if (w.collider) w._crect = this.collision.add(w.collider, w); if (this.seasons) { this.seasons.add(w); this.seasons.apply(this.clock.info); }
    return w;
  }
  // troca um objeto por outro tipo no mesmo lugar (minério inteiro -> rachado...) e registra no delta
  changeObject(o, type) { const spec = { type, x: o.x, y: o.y, flip: o.flip }; this.removeObject(o); const w = this.addObject(spec, o.id); if (this.allIds.has(o.id)) this.delta.change(o.id, type); return w; }

  // ---- salvar e carregar ----
  assignNpcProfile(n){const p=this.npcProfiles?.assign(n);applyIdentityTraits(n);return p;}
  assignNpcProfiles(){for(const n of this.npcs||[])this.assignNpcProfile(n);}
  serialize() {
    this.gearSync();this.onboarding.scan(this);
    const c = this.clock.info, b = this.boat, p = this.player;
    return {
      version: SAVE_VERSION, code: this.world.code, fingerprint: this.fingerprint, savedAt: Date.now(), playTime: Math.round(this.playTime),
      clock: { minutes: this.clock.minutes, day: c.day, seasonLabel: c.seasonLabel },
      player: { x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10, facing: p.facing, character: p.characterId, ...(!b.sailing&&!this.wreck&&!this.cave&&(p.swimming||p.wading)&&this.waterDepthAt(p.x,p.y)>0?{water:true}:{}) },
      boat: { state: b.state, x: Math.round(b.x * 10) / 10, y: Math.round(b.y * 10) / 10, dir: b.dir, hasPaddle: b.hasPaddle, built: this.builtCanoe,
        ...(this.wreck?{wreck:true}:{}), cabin:!!b.cabin, cargo:{items:{...b.cargo.items},dur:{...b.cargo.dur}}, wear: { max: this.canoe.max, dur: Math.round(this.canoe.dur), built: this.canoe.built, repairs: this.canoe.repairs, broken: this.canoe.broken, ...(this.canoe.reinforced?{reinforced:true}:{}),...(this.canoe.sailboat?{sailboat:true}:{}) } },
      items: { ...this.items }, durability: { ...this.dur }, delta: (this._over ? this._over.delta : this.delta).toJSON(),
      scene: this.cave ? (this.cave.isHouse ? { house: this.cave.home.id, upper: !!this.cave.upper } : { cave: this.cave.id }) : null, caves: this.cavesToJSON(), torch: this.torch && this.torch.left > 0 ? { left: Math.round(this.torch.left) } : null, torchStub: this.stub && this.stub.left > 0 ? { left: Math.round(this.stub.left) } : null,
      veteran:this.veteranSnapshot(), onboarding:this.onboarding.toJSON(), activeHand: heldItem(this), lanternOff: !!this.lanternOff, equip: { ...this.equip }, vitals: this.vitals.toJSON(), traits: { ...this.vitals.traits }, fires: this.fires.toJSON(), homes: this.homesToJSON(), farm: this.farmToJSON(), gps: this.gpsToJSON(), villages: this.villagesToJSON(), skills: this.skills.toJSON(), legends: this.legends.toJSON(), caught: [...(this.caught || [])], bed: this.bed ? { x: Math.round(this.bed.x), y: Math.round(this.bed.y), ...(this.bed.house ? { house: this.bed.house, upper: !!this.bed.upper } : {}) } : null, furnaces: this.furnaces.toJSON(),
      ...(this.npcProfiles?.data?{npcProfiles:this.npcProfiles.toJSON()}:{}), harbors:this.harbors.map(h=>({...h})), agents: agentsToJSON(this), ...(this.world.W===400?{ecology:renewalSnapshot(this)}:{}), beeColonies: defensiveBeesToJSON(this), ...(this.regionAtlas?.enabled?{atlas:this.regionAtlas.toJSON(this.clock.minutes)}:{}),
      bundles: this.bundles.map(b => ({ id: b.id, x: b.x, y: b.y, items: { ...b.items }, durability: { ...b.durability }, xp: { ...(b.xp || {}) }, ...(b.cave !== undefined ? { cave: b.cave } : {}) })),
    };
  }
  restore(s) {
    const p = this.player, b = this.boat;
    if (s.player.character && this.assets.characters[s.player.character]) p.setCharacter(s.player.character);
    if (s.boat) { b.cargo={items:{...s.boat.cargo?.items},dur:{...s.boat.cargo?.dur},cargo:true}; b.cabin=!!s.boat.cabin; if (s.boat.hasPaddle && !this.items.remo) b.hasPaddle = true;   // saves antigos: remo era só uma marca na canoa
      if (s.boat.state==='none' || s.boat.wear && s.boat.wear.broken && !s.boat.built) { this.hideCanoe(); this.canoeObj = null; b.obj = null; b.state = 'none'; }   // C1: a canoa achada se partiu
      if (s.boat.built && Number.isFinite(s.boat.built.x)) { this.hideCanoe(); this.makeBuiltCanoe(s.boat.built.x, s.boat.built.y, !s.boat.state || s.boat.state === 'beached', s.boat.wear?.reinforced===true,s.boat.wear?.sailboat===true); }
      if (s.boat.state === 'moored' || s.boat.state === 'sailing') { b.state = s.boat.state; b.cabin=!!s.boat.cabin&&b.sailboat&&b.sailing; b.x = s.boat.x; b.y = s.boat.y; b.dir = s.boat.dir | 0; if (this.canoeObj && this.objects.includes(this.canoeObj)) this.removeObject(this.canoeObj); } }
    // 0.4.2d: um save 0.4.2c pode estar até 16 px mais perto da borda.
    // Corrija somente essa faixa anterior, preservando casco, carga e pets.
    if(b.sailboat&&['moored','sailing'].includes(b.state)&&!b.fits(b.x,b.y)){
      const x=Math.max(80,Math.min(this.world.W*TS-80,b.x)),y=Math.max(80,Math.min(this.world.H*TS-80,b.y));
      if((x!==b.x||y!==b.y)&&Math.hypot(x-b.x,y-b.y)<=23&&b.fits(x,y)){b.x=x;b.y=y;this.restoreNotes.push('Veleiro reposicionado junto à borda.');}
    }
    // canoa fora da água (mundo mudou): volta para a praia
    if ((b.state === 'moored' || b.state === 'sailing') && !b.fits(b.x, b.y)&&!b.grounded) {
      b.state = this.canoeObj ? 'beached' : 'none'; b.cabin=false; if (this.canoeObj) { b.x = this.canoeObj.x; b.y = this.canoeObj.y; }
      this.showCanoe();
      this.restoreNotes.push('A canoa voltou para a praia.');
      if (s.boat.state === 'sailing') { p.x = this.world.start.x; p.y = this.world.start.y; }
    }
    if (b.state === 'sailing') { p.x = b.x; p.y = b.y; }
    else if (s.scene && (Number.isInteger(s.scene.cave) || s.scene.house)) { p.x = s.player.x; p.y = s.player.y; }   // caverna ou casa: posição vale lá dentro   // 5A: está numa caverna (vale no fim do construtor)
    else {
      p.x = s.player.x; p.y = s.player.y; if (s.player.facing) p.facing = s.player.facing;
      if (!s.boat?.wreck&&!s.player?.water&&!this.footFreeOnLand(p.x, p.y,true)) { p.x = this.world.start.x; p.y = this.world.start.y; this.restoreNotes.push('Você acordou de volta no início da ilha.'); }
    }
  }
  restoreWaterPosition(save){
    const p=this.player,w=this.world;
    if(!this.boat.sailing&&!save.scene&&save.fingerprint===this.fingerprint&&p.x>0&&p.y>0&&p.x<w.W*TS&&p.y<w.H*TS&&this.footFree(p.x,p.y)&&this.waterDepthAt(p.x,p.y)>0){
      this.updateWaterState();this.restoreNotes.push('Posição na água restaurada.');return;
    }
    if(!this.footFreeOnLand(p.x,p.y,true)){p.x=w.start.x;p.y=w.start.y;this.restoreNotes.push('Posição na água indisponível: retorno seguro ao início da ilha.');}
  }
  // Só um marcador entra no save; o caminho é recalculado e nunca confiado ao arquivo.
  restoreWreck(save) {
    const p=this.player,b=this.boat;
    if(b.state==='none'&&this.canoe.broken&&!this.cave&&!save.scene&&save.fingerprint===this.fingerprint){
      if(this.footFreeOnLand(p.x,p.y,true))return; // já alcançou margem caminhável
      const r=this.shorePath(p.x,p.y);
      if(r&&r.tiles<=50){
        this.wreck={path:r.path,i:1,t:0};p.wading=true;p.swing=null;
        this.restoreNotes.push('Você ainda está à deriva após o naufrágio.');
        return;
      }
    }
    if(!this.footFreeOnLand(p.x,p.y,true)){p.x=this.world.start.x;p.y=this.world.start.y;this.restoreNotes.push('Não foi possível restaurar a deriva: retorno seguro ao início da ilha.');}
  }
  footFreeOnLand(x, y, allowTide=false) { const m = this.area; if(!allowTide&&this.tideDepthAt?.(x,y))return false; return x > 0 && y > 0 && x < m.W * TS && y < m.H * TS && (this.harborWalkable(x,y-1)||m.at(Math.floor(x / TS), Math.floor((y - 1) / TS)) !== 3) && this.footFree(x, y); }
  // true se os pés do jogador estão dentro da água de um vau (só existe no gerador v2). Perto de uma margem de terra o desenho do tile
  // ainda mostra a faixa de areia/espuma (WATER_INSET px): enquanto os pés estão nessa faixa, o personagem ainda não está "na água".
  inFord() {
    const w = this.world; if (!w.waterKind || this.cave) return false;
    const x = this.player.x, y = this.player.y - 1, tx = Math.floor(x / TS), ty = Math.floor(y / TS);
    if (tx < 0 || ty < 0 || tx >= w.W || ty >= w.H || w.waterKind[ty * w.W + tx] !== WK.FORD) return false;
    const I = CONFIG.WATER_INSET, lx = x - tx * TS, ly = y - ty * TS, dry = (nx, ny) => w.at(nx, ny) !== 3;     // 3 = TERRAIN.WATER
    if (lx < I && dry(tx - 1, ty)) return false;
    if (lx > TS - I && dry(tx + 1, ty)) return false;
    if (ly < I && dry(tx, ty - 1)) return false;
    if (ly > TS - I && dry(tx, ty + 1)) return false;
    return true;
  }
  zoom(dir) { return this.renderer.zoom(dir); }
  setWater(on) { this.water.setEnabled(on); saveWaterPref(on); }
  applyCalendar() { const i = this.clock.info; this.seasons.apply(i); this.applyBiomeSeason(i); this.applyNests(i); this.fauna.night = this.clock.isNight; this.fauna.hour = this.clock.hour; this.fauna.season = i.season; this.fauna.minutes = this.clock.minutes; }
  // Caatinga: chuva (Chuvas, Trovoadas) = brotos no chão; seca (Estiagem, Seca) = terra batida e rachada
  applyBiomeSeason(i) { const wet = i.season === 0 || i.season === 3; this.caatWet = wet; if (this.ground) this.ground.setWet(wet); if (this.floodGround) this.floodGround.setWet(wet); }
  // o jogador está numa zona de Caatinga? (gerador v3)
  inCaatinga() { const w = this.world, z = w.zone; if (!z || this.cave) return false; const tx = Math.floor(this.player.x / TS), ty = Math.floor((this.player.y - 1) / TS); return tx >= 0 && ty >= 0 && tx < w.W && ty < w.H && z[ty * w.W + tx] === 1; }
  camTarget() { return this.boat.sailing ? [this.boat.x, this.boat.y] : [this.player.x, this.player.y - 28]; }
  // pés livres para o jogador em (x, y)?
  footFree(x, y) { const fw = CONFIG.PLAYER.FOOT_W, fh = CONFIG.PLAYER.FOOT_H;
    for (const r of this.collision.query(x - fw / 2, y - fh, x + fw / 2, y)) if (r.w && x - fw / 2 < r.x + r.w && x + fw / 2 > r.x && y - fh < r.y + r.h && y > r.y) return false; return true; }
  toast(text, seconds = 2.5) { this.state.toast = { text, t: seconds }; }
  async copyCode() {
    const code=this.regionAtlas?.rootCode||this.world.code;
    try { await this.onCopy(code); this.toast('Código copiado: ' + code); }
    catch (e) { this.toast('Não consegui copiar. Código: ' + code, 6); }
  }
  // modo toque: as janelas desenhadas no canvas mostram textos e botões de toque
  get touchMode() { return this._touch || false; }
  set touchMode(v) { this._touch = !!v; this.inventory.touch = this._touch; this.dialog.touch = this._touch; this.overview.touch = this._touch; }
  syncCraftStations() { const inv=this.inventory;inv.nearBench=this.nearBench();inv.nearSea=this.nearSea();inv.boatBench={common:this.nearBoatBench(false),reinforced:this.nearBoatBench(true)}; }
  toggleOnboarding(){this.onboarding.enabled=!this.onboarding.enabled;return this.onboarding.enabled;}
  onboardingTap(x,y){const r=this.hudHits?.onboarding;if(r&&x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h){this.toggleOnboarding();return true;}return false;}
  craftSelected() { this.syncCraftStations();const it = this.inventory.craft(this.items); if (it) { this.ensureDur(); this.gain('construcao', 2); this.toast(`Você fez: ${ITEMS[it].label}!`, 2.5); } return it; }
  // toque direto no canvas (x, y lógicos). Devolve true se alguma janela usou o toque.
  finishPrologue(){if(!this.prologue)return false;this.prologue=null;this.input.reset();return true;}
  tapAt(x, y) {
    if(this.prologue){if(this.prologue.click(x,y))this.finishPrologue();return true;}
    if (this.help.open) { this.help.tap(x,y); if(!this.help.open)this.input.reset(); return true; }
    if (this.cmd.open) return this.cmd.tap(x, y);
    if (this.menu.open) return this.menu.tap(x, y);
    if (this.placing) { const h = this.placeHits, inR = (r) => r && x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
      if (inR(h && h.ok)) { this.placeStep(true); return true; } if (inR(h && h.cancel)) { this.placing = null; this.toast('Cancelado.', 1.2); return true; } return false; }
    const inv = this.inventory;
    if (inv.open) {
      const h = inv.hitTest(x, y); if (!h) return true;
      if (h.type === 'close' || h.type === 'outside') inv.open = false;
      else if (h.type === 'tab') { if (inv.tab !== h.tab) { inv.tab = h.tab; inv.cat = 0; inv.sel = 0; inv.scroll = 0; inv.msg = null; } }
      else if (h.type === 'slot') inv.sel = h.i;
      else if (h.type === 'scroll') inv.scrollBy(h.d);
      else if (h.type === 'recipe') { if (inv.sel === h.i) this.craftSelected(); else { inv.sel = h.i; inv.msg = null; } }   // 2º toque na receita fabrica
      else if (h.type === 'craft') this.craftSelected();
      else if (h.type === 'legend') this.makeLegend(inv.legendKey(), ['simples', 'curada', 'ritual'][inv.ltier || 0]);
      else if (h.type === 'cat') inv.setCat(h.i);
      else if (h.type === 'skillRow') { inv.sel = h.i; inv.msg = null; }
      else if (h.type === 'legendRow') { inv.sel = h.i; inv.msg = null; }
      else if (h.type === 'ltier') { inv.ltier = h.i; inv.msg = null; }
      else if (h.type === 'eat') { if (inv.chest) this.chestMove(inv.tab === 'items'); else this.useSelected(); }
      return true;
    }
    if (this.overview.open) return this.mapTap(x, y);                                // Interface 2: toque/clique no mapa marca o destino
    if (this.dialog.isOpen) return this.dialog.tap(x,y);
    return this.onboardingTap(x,y)||this.hudTap(x, y);
  }
  update(dt) {
    const { input, state, player, dialog, overview, renderer } = this;
    if(this.prologue){
      if(['Escape','Enter','Space'].some(k=>input.wasPressed(k)))this.finishPrologue();
      else {this.prologue.step(dt);if(this.prologue.done)this.finishPrologue();else input.endFrame();}
      return;
    }
    // F4/?: modal independente, preserva a janela que estava aberta e pausa a simulação.
    if (this.help.open) {
      this.help.handle(input); if(!this.help.open)input.reset(); else input.endFrame();
      this.weatherDt=0; this.clock.paused=true; return;
    }
    if (!this.terminal.open && !this.cmd.open && (input.wasPressed('F4') || input.wasPressed('HelpQuestion'))) {
      this.help.show(this.touchMode); input.reset(); this.secret.reset(); this._holdT=0;
      player.moving=false; player.running=false; this.clock.paused=true; this.weatherDt=0; return;
    }
    this.sounds.advance(dt); if(this.cave)this.sounds.clear();
    this.handSync();
    this.time += dt; this.playTime += dt; this.floodFade(dt);
    state.frames++; state.fpsTimer += dt;
    if (state.fpsTimer >= 0.5) { state.fps = Math.round(state.frames / state.fpsTimer); state.frames = 0; state.fpsTimer = 0; }
    if (state.hintTime > 0) state.hintTime -= dt;
    if (state.toast) { state.toast.t -= dt; if (state.toast.t <= 0) state.toast = null; }
    // terminal (tecla ' / Backquote; pede o código na 1a vez): enquanto aberto, o jogo não recebe teclas e o tempo para
    if (this.cmd.open) { if (input.wasPressed('Escape')) this.cmd.close(); input.pressed.clear(); }
    else if (this.terminal.open) input.pressed.clear();
    else if (!dialog.branching && input.wasPressed('Backquote')) { if(this.menu.kind==='hand')this.menu.close(); this.terminal.show(); input.pressed.clear(); }
    if (input.wasPressed('KeyJ')&&!this.inventory.open&&!overview.open&&!dialog.isOpen&&!this.menu.open&&!this.terminal.open&&!this.cmd.open)this.toggleOnboarding();
    if (input.wasPressed('F3')) state.debugLevel = (state.debugLevel + 1) % 3;
    if (input.wasPressed('KeyM') && !dialog.isOpen && (!this.menu.open || this.menu.kind==='hand')) { if(this.menu.kind==='hand')this.menu.close(); if (this.cave) this.toast(this.cave.isHouse ? 'Você está em casa. A porta fica embaixo.' : 'Sem mapa aqui dentro. A saída fica na parede de cima.', 2); else { this.inventory.open=false; overview.toggle(); } }
    if (input.wasPressed('KeyG') && !overview.open && !this.terminal.open && !this.inventory.open && !dialog.isOpen && !this.menu.open) this.toggleGps();   // G: liga/desliga o GPS
    if (input.wasPressed('KeyK')) this.copyCode();
    if (!dialog.branching && input.wasPressed('KeyP')) { this.companionOpen(); input.pressed.delete('KeyE'); input.pressed.delete('Space'); input.pressed.delete('Enter'); }
    if (!dialog.branching && input.wasPressed('KeyH')) { this.toggleHandMenu(); input.pressed.delete('KeyE'); input.pressed.delete('Space'); input.pressed.delete('Enter'); }
    if (input.wasPressed('KeyT') && !this.terminal.open && !this.inventory.open && !this.dialog.isOpen && !overview.open && !this.menu.open && !this.cmd.open) this.handToggleLight();   // T: apaga / acende a luz que você leva (tocha e lanterna)
    if (input.wasPressed('Minus') || input.wasPressed('NumpadSubtract')) this.zoom(+1);      // afasta: vê mais mundo
    if (input.wasPressed('Equal') || input.wasPressed('NumpadAdd')) this.zoom(-1);          // aproxima
    const restConsumed=this.restInput(dt);
    const act = !restConsumed&&(input.wasPressed('KeyE') || input.wasPressed('Space') || input.wasPressed('Enter'));
    if (this.placing && (input.wasPressed('Escape') || input.wasPressed('KeyI'))) { this.placing = null; this.toast('Cancelado.', 1.2); input.pressed.delete('KeyI'); input.pressed.delete('Escape'); }
    if (input.wasPressed('KeyI') && !dialog.isOpen && (!this.menu.open || this.menu.kind==='hand')) { if(this.menu.kind==='hand')this.menu.close(); overview.open=false; this.inventory.toggle(); }
    if (this.inventory.open) {
      const inv = this.inventory; this.syncCraftStations();
      if (input.wasPressed('Escape')) inv.open = false;
      if (input.wasPressed('Tab')) inv.switchTab();
      if (input.wasPressed('KeyQ')) inv.switchCat();                                 // Interface 1: Q troca a categoria
      const n = inv.listFor(this.items).length;
      if (inv.tab === 'craft' && act) this.craftSelected();
      else if (inv.tab === 'legends' && act) this.makeLegend(inv.legendKey(), ['simples', 'curada', 'ritual'][inv.ltier || 0]);
      else if (inv.chest && act) this.chestMove(inv.tab === 'items');              // 5B: baú aberto: E guarda / pega
      else if (inv.tab === 'items' && act) this.useSelected();
      if (input.wasPressed('ArrowRight') || input.wasPressed('KeyD')) this.inventory.move(1, 0, n);
      if (input.wasPressed('ArrowLeft') || input.wasPressed('KeyA')) this.inventory.move(-1, 0, n);
      if (input.wasPressed('ArrowDown') || input.wasPressed('KeyS')) this.inventory.move(0, 1, n);
      if (input.wasPressed('ArrowUp') || input.wasPressed('KeyW')) this.inventory.move(0, -1, n);
    } else if (overview.open) { if (input.wasPressed('Escape')) overview.open = false; else this.mapKeys(input); }
    else if (dialog.isOpen) {
      dialog.handle(input);
      dialog.update(dt);
    } else if (this.sleeping) {
      /* dormindo */
    } else if (this.menu.open) {
      this.menu.handle(input);
    } else if (this.wreck) {
      /* boiando numa tábua: nada a fazer */
    } else if (this.task) {
      if (input.wasPressed('Escape')) { this.toast(this.task.kind === 'build' ? 'Construção interrompida (o material não foi gasto).' : 'Conserto cancelado.', 1.5); this.task = null; }
    } else if (this.fishing) {
      this.fishInput(act, input);
    } else if (this.placing) {
      this.placeStep(act);
    } else if (act && this.interaction.target?.landTravel) { openLandTravel(this);
    } else if (act && this.interaction.target?.veteranCat) {
      this.veteranCatInteract(this.interaction.target.veteranCat);
    } else if (act && this.interaction.target && this.interaction.target.npc) {
      if(this.interaction.target.npc===this.veteran.active)this.veteranTalk(this.interaction.target.npc);else this.interactNpc(this.interaction.target.npc);
    } else if (act && (this.boat.sailing || this.interaction.target)) {
      if (!this.boatAction() && !this.fieldAction() && this.interaction.target) dialog.show(this.interaction.target.label, this.interaction.target.text);
    }
    else if (act && !this.interaction.target) this.handFreeAction();
    { // segurar E (ou espaço) num alvo de golpe repete o golpe no ritmo da ferramenta
      const held = !restConsumed&&!this.isResting&&!dialog.isOpen && !overview.open && !this.inventory.open && !this.cmd.open && !this.boat.sailing && !this.placing && !this.menu.open && !this.task && !this.wreck && !this.sleeping && !this.fishing && (input.isDown('KeyE') || input.isDown('Space'));
      const tg = this.interaction.target; if (tg && this.delta.hits.get(tg.id)) this._chopIntent = true;   // árvore já começada: segurar E continua cortando
      const a = held && tg ? this.actionFor(tg) : null; this._chopIntent = false;
      if (a && a.kind === 'hit' && a.best) { this._holdT = (this._holdT || 0) + dt; if (this._holdT >= CONFIG.HIT_REPEAT * (this.vitals.tired ? 1.6 : 1)) { this._holdT = 0; this.strike(this.interaction.target, a); } }
      else this._holdT = 0;
      if (act) this._holdT = 0;
    }
    if(this.travelRequest){input.endFrame();return;} // confirmação congela o estado antes do checkpoint
    const ui = dialog.isOpen || overview.open || this.inventory.open || this.terminal.open || this.cmd.open || (this.menu.open && ['hand','village','companion','travel'].includes(this.menu.kind)), locked = ui || !!(player.swing && player.swing.t < 0.12);   // o golpe no ar trava o jogador, mas NÃO o relógio nem o clima (a chuva não pode parar a cada golpe)
    const m0 = this.clock.minutes; this.clock.paused = ui; this.clock.advance(dt); const gameMin = Math.max(0, Math.min(60, this.clock.minutes - m0));   // terminal pulando dias não conta                            // o tempo para com o diálogo ou o mapa abertos
    this.tideStep();
    this.weatherDt = ui ? 0 : dt; this.weather.update(this.clock.minutes, this.weatherDt); this.weather.setSnow(this.climateLocal().snow); this.water.windOff = this.weather.windOff;
    this.fauna.night = this.clock.isNight; this.fauna.hour = this.clock.hour; this.fauna.minutes=this.clock.minutes; this.fauna.season = this.clock.info.season;
    if (this.sleeping && !locked) this.sleepStep(dt);
    if (!locked) { this.shotsStep(dt); this.fishStep(dt); this.groundStep(dt); }
    const ap=this.agentPhysics, P=CONFIG.PLAYER;
    ap.clear();
    if(!this.cave){
      ap.collision=this.collision;
      if(!this.boat.sailing&&!this.wreck&&!player.swimming)ap.set(player,P.FOOT_W,P.FOOT_H,'player');
      this.npcPrepare(locked?0:dt);
      this.fauna.prepareBodies(ap,this.agentNav,Math.round(this.camera.x),Math.round(this.camera.y),renderer.width,renderer.height);
      this.veteranPrepare(locked?0:dt);
    }
    if(!this.cave&&!locked)this.agentNav.beginFrame();
    const playerCollision=!this.cave&&ap.bodies.has(player)?{
      moveFoot:(x,y,w,h,dx,dy)=>{
        // Mantém deslizamento e comportamento original do jogador; só acrescenta corpos dinâmicos.
        const p=this.collision.moveFoot(x,y,w,h,dx,dy);
        // Um save antigo ou teleporte pode começar dentro de um objeto:
        // permite ao motor original sair dele, desde que não invada outro agente.
        if(!ap.free(player,x,y,w,h,null,false)&&ap.free(player,p.x,p.y,w,h))
          return p;
        return ap.move(player,x,y,w,h,p.x-x,p.y-y);
      }
    }:this.collision;
    const still = locked || this.isResting || this.menu.open || !!this.task || !!this.sleeping || !!this.fishing;                         // menu aberto ou consertando: o personagem não anda
    if (this.debris && !locked) this.debris.t += dt;
    if(this.wreck||this.boat.sailing||this.sleeping)player.setPosture('stand');
    if(this.isResting&&this.restBlocked())this.cancelRest();
    if(this.placing)input.pressed.delete('KeyC');
    if(!this.boat.sailing){this.seaForces=null;this._roughSea=false;}
    if (this.wreck) { if (!locked) this.wreckStep(dt); player.moving = false; }
    else if (this.boat.sailing) {
      const b=this.boat,bx0=b.x,by0=b.y,w=this.weather.now;
      this.seaForces=marineForces(this.marine,b.x,b.y,{weather:w,minutes:this.clock.minutes,phase:this.marinePhase,built:this.canoe.built,reinforced:this.canoe.reinforced,sailboat:this.canoe.sailboat,skill:this.sb('navegacao'),energy:this.vitals.energy});
      b.update(dt,input,still,this.seaForces,locked,{energy:this.vitals.energy,weather:w});
      if(!locked&&b.grounded&&!this._grounded)this.toast('A maré baixou: canoa encalhada. Aguarde a preamar ou desembarque.',4);
      if(!locked&&!b.grounded&&this._grounded)this.toast('A água voltou: canoa livre!',2.5);
      this._grounded=b.grounded;
      player.x=b.x;player.y=b.y;player.moving=false;player.wading=false;
      if(!locked){
        const f=this.seaForces,mult=this.fires.heavyRain(w)?CANOE.STORM:this.weather.raining?CANOE.RAIN:1;
        const distance=Math.hypot(b.x-bx0,b.y-by0);
        this.wearCanoe(maritimeWear(f,distance,dt,mult),b.rowDistance);
        const danger=f?.sea.type.id>=2;
        if(!danger)this._roughSea=false;
        else if(!this._roughSea&&b.sailing&&!this.state.toast){this.toast(this.canoe.sailboat?'Mar perigoso! Reduza o risco com vento favorável e procure águas protegidas.':'Mar perigoso! Casco e energia se esgotam mais depressa. Procure águas protegidas.',4);this._roughSea=true;}
      }
    }
    else { this.updateWaterState(); if(this.isResting&&(player.swimming||player.wading||player.inWater))this.cancelRest(); player.mudFactor=this.tideMudAt(player.x,player.y); const px0 = player.x, py0 = player.y; player.update(dt, input, playerCollision, still); ap.sync(player); const mvx = player.x - px0, mvy = player.y - py0, mvd = Math.hypot(mvx, mvy); this._swimLoad = 1; if (!locked) { if(this.tide?.active)this.updateWaterState(); this._swimLoad = this.pushPlayer(dt, mvx, mvy); this.swimStep(dt, mvd); this.deepCheck(); ap.sync(player); }
      if(!locked&&!this.cave){
        const wet=player.swimming||player.wading||player.inWater;
        const kind=wet?'splash':player.running?'run':player.posture==='stand'?'step':player.posture;
        this.sounds.moved(player,player.x-px0,player.y-py0,kind,12,kind==='crouch'||kind==='crawl'?player.stealthNoise:undefined);
      }
      this._stepAcc = (this._stepAcc || 0) + Math.hypot(player.x - px0, player.y - py0);
      if (this._stepAcc > 14 && !this.cave) { this._stepAcc = 0; if (this.weather.onPuddle(player.x, player.y)) this.weather.stepIn(player.x, player.y); } }
    { // 4d.1: fogueiras queimam no tempo do jogo (também longe do jogador)
      for (const { f, why } of this.fires.update(gameMin, this.weather.now, (f) => this.shelterAt(f.x, f.y - 2) === 'abrigo'))
        if (Math.hypot(f.x - player.x, f.y - player.y) < 400) this.toast(why === 'rain' ? 'A chuva forte apagou a fogueira.' : 'A fogueira apagou: acabou a lenha.', 2.5);
      for (const f of this.fires.list) if (f.saltLeft > 0 && f.lit && gameMin > 0) { f.saltLeft -= gameMin; if (f.saltLeft <= 0) { f.saltLeft = 0; f.salt = FISH.SALT_OUT; this.toast('O sal secou no pote. Pegue na fogueira.', 2.5); } }
      for (const f of this.fires.list) if (f.obj) { const k = this.fires.frame(f, this.time); if (f.obj._frame !== k) { f.obj._frame = k; f.obj.img = this.assets[k]; } }
      for (const { f, items } of this.furnaces.update(gameMin))
        if (Math.hypot(f.x - player.x, f.y - player.y) < 400) this.toast(`O forno terminou: ${Object.entries(items).map(([k, n]) => `${n} ${ITEMS[k].label.toLowerCase()}`).join(', ')}.`, 2.5);
      for (const f of this.furnaces.list) if (f.obj) { const k = this.furnaces.frame(f, this.time); if (f.obj._frame !== k) { f.obj._frame = k; f.obj.img = this.assets[k]; } }
      if (this.placing) this.placeTrack();
      this.riverStep(); this.taskStep(gameMin); this.farmStep(gameMin); if (!locked) { this.villageStep(); this.gpsStep(); }
      if (!locked) this.npcStep(dt); if (!locked) this.exploreStep(); if (gameMin > 0) this.legendStep(); this.torchStep(gameMin); if (this.cave && !locked) this.caveStep(dt);
      { const st = wearStage(this.canoeFrac); this.boat.wearStage = st; const c = this.canoeObj, im = (this.canoe.reinforced?this.assets.reinforcedEmptyWorn:this.assets.canoeEmptyWorn)?.[st]; if (c && im && c.img !== im) c.img = im; }
    }
    if(!locked){const hp=this.vitals.hp;updateDefensiveBees(this,dt);if(this.isResting&&this.vitals.hp<hp)this.cancelRest();}
    { // S1: status (pausa junto com o relógio)
      const rdt = locked ? 0 : dt, v = this.vitals, sail = this.boat.sailing;
      this.gearSync(); v.update(gameMin, rdt, { running: !sail && player.moving && player.running, rowing: (sail && this.boat.moving) || !!this.wreck, rowLoad:sail?this.boat.rowLoad:1, rowRest:sail?(this.boat.cabin?Math.max(.65,this.seaForces?.rest??1):this.seaForces?.rest):1, mudLoad: !sail&&player.moving?1-this.tideMudAt(player.x,player.y):0, wading: !sail && player.moving && player.wading && !player.inWater, swimming: !sail && !this.wreck && !!player.swimming, swimLoad: this._swimLoad || 1, deep: !sail && !!player.swimming && player.depth >= 6, moving: sail ? this.boat.moving : player.moving }, this.envFor ? this.envFor() : null);
      player.tired = v.tired || v.thermal.critical; player.thermalSpeed=v.thermalSpeed;
      if (v.dead) { const ct = this.deathCause(); v.cause = null; this.die(ct ? { text: ct } : {}); }
      else { const lowH = v.hunger < 15, lowHp = v.hp < v.maxHp * 0.25;
        if (lowH && !this._warnH) this.toast('Você está com muita fome. Coma alguma coisa (I).', 3.5); this._warnH = lowH;
        if (v.tired && !this._warnE) this.toast(sail?'Sem fôlego para remar com força. Descanse, mas cuidado com a deriva.':'Sem fôlego para correr. Descanse um pouco.', 2.5); this._warnE = v.tired;
        if (lowHp && !this._warnHp) this.toast('Sua vida está baixa!', 3); this._warnHp = lowHp;
        this.hydrationWarn();
        const lowRes=v.res<=0; if(lowRes&&!this._warnC)this.toast('Resistência esgotada. Descanse e procure abrigo.',3);this._warnC=lowRes;
        const state=v.thermal.key;if(state!==this._thermalState&&gameMin>0){if(state==='cold')this.toast('Com frio. Procure abrigo ou uma fogueira.',3);else if(state==='hot')this.toast('Com calor. Procure sombra e hidrate-se.',3);else if(state==='hypothermia')this.toast('Hipotermia! Procure calor imediatamente.',4);else if(state==='hyperthermia')this.toast('Hipertermia! Afaste-se do calor e refresque-se.',4);this._thermalState=state;} }
    }
    this.overview.bundles = this.bundles.filter(b => b.cave === undefined); this.overview.caves = this.caveList.map(c => ({ x: c.x, y: c.y, seen: this.caveSaved.visited.has(c.id) })); this.overview.villages = this.villages.map(v => ({ x: v.x, y: v.y, seen: this.villageSaved.seen.has(v.isle) }));
    this.overview.wp = this.gps.wp; this.overview.gpsOn = this.gps.on;
    this.overview.canoePos = this.boat.state === 'beached' || this.boat.state === 'none' ? null : { x: this.boat.x, y: this.boat.y };
    this.syncFamiliarity();
    if(!locked){this.syncBoatPassenger(gameMin);if(this.cave?.isHouse)this.agentNav.beginFrame();this.syncPetShelters(dt,gameMin);if(this.cave?.isHouse)this.agentNav.endFrame(64,2);}
    if (!this.cave) { this.fauna.rain = !!this.weather.raining; this.fauna.playerLit=!!(this.lanternOn()||(this.torch&&this.torch.left>0)); this.fauna.minutes=this.clock.minutes; this.fauna.playerSafe=!!(this.boat.sailing||this.player.swimming||this.wreck||this.sleeping); this.fauna.playerSafeFromCaiman=!!(this.boat.sailing||this.wreck||this.sleeping); this.fauna.resourceIndex=this.index; if (!locked) { this.fauna.update(dt, player, Math.round(this.camera.x), Math.round(this.camera.y), renderer.width, renderer.height); this.faunaEvents(); if(this.isResting&&this.restThreat())this.cancelRest(); this.veteranStep(dt); this.agentNav.endFrame(128,this.touchMode?2:3); } }
    if(gameMin>0){abstractAgents(this,gameMin);this.villageSocietyStep();if((this.ecologyRenewals?.size||this.world.version>=8&&this.world.W===400)&&(this._ecologyCheckAt==null||this.clock.minutes>=this._ecologyCheckAt)){this._ecologyCheckAt=this.clock.minutes+10;renewWildlife(this);}}
    if (this.wreck) this.interaction.target = null;
    else if (this.boat.sailing) {                                                   // remando: desembarcar (perto da terra) ou consertar (canoa gasta)
      const offers=travelOffers(this),travel=offers[0];
      this.interaction.target = this.boat.grounded?{label:'Encalhada · desembarcar / aguardar',isBoat:true,text:''}:this.boat.sailboat?{label:'Veleiro · ações',isBoat:true,text:''}:travel ? {label:offers.length>1?'Escolher travessia':travel.label,text:'',isBoat:true} : this.boat.landingPoint((x, y) => this.footFreeOnLand(x, y)) ? { label: 'Desembarcar', text: '', isBoat: true }
        : this.canRepair() ? { label: `Canoa ${Math.round(this.canoeFrac * 100)}% (consertar)`, text: '', isBoat: true } : null;
    } else {
      this.interaction.update(player, this.index);
      if (this.boat.state === 'moored' && Math.hypot(player.x - this.boat.x, player.y - this.boat.y) < (this.boat.sailboat?152:this.boat.reinforced?94:76))   // > alcance máximo do desembarque (64 px)
        this.interaction.target = { label: this.boat.grounded?'Canoa encalhada':this.boat.canNavigate ? `${this.canoeName}${this.canoeFrac < 1 ? ' ' + Math.round(this.canoeFrac * 100) + '%' : ''} (embarcar)` : 'Canoa', text: this.canoe.built ? 'Sua canoa nova, ancorada na beira.' : 'A canoa, ancorada na beira.', isBoat: true, hit: { x: this.boat.x - 30, y: this.boat.y - 10, w: 60, h: 20 } };
      else if (this.canoeObj && this.interaction.target === this.canoeObj && this.boat.hasPaddle) this.interaction.target = { label: `${this.canoe.reinforced?'Canoa reforçada':'Canoa'}${this.canoeFrac < 1 ? ' ' + Math.round(this.canoeFrac * 100) + '%' : ''} (embarcar)`, text: '', isBoat: true, hit: this.canoeObj.hit };
    }
    if(!this.interaction.target&&this.nearHarbor())this.interaction.target={isHarbor:true,label:this.nearHarbor().level===2?'Estaleiro':'Píer',text:''};
    if (!this.boat.sailing && !this.wreck && !this.cave) { // animal ou sinal perto dos pés também é alvo (ganha do objeto se estiver mais perto)
      const t = this.interaction.target, near = this.fauna.nearest(player.x, player.y, CONFIG.INTERACT_RANGE + 6);
      if (near) { const c = t && (t.hit || t.collider), dObj = c ? Math.hypot(player.x - Math.min(Math.max(player.x, c.x), c.x + c.w), player.y - Math.min(Math.max(player.y, c.y), c.y + c.h)) : Infinity;
        if (near.dist < dObj) this.interaction.target = near.target; }
      { const nn = this.npcNear(player.x, player.y - 10, 34); if (nn) this.interaction.target = { npc: nn.target, label: this.npcLabel(nn.target), text: '', x: nn.target.x, y: nn.target.y }; }   // 6B: morador perto
      const veteran=this.veteranNear();if(veteran)this.interaction.target={npc:veteran,id:"npc_veterano_001",label:"Viajante",text:"",x:veteran.x,y:veteran.y};
      // 5C.1: minhoca e sombra de peixe (perto); bicho no alcance do arco; água à frente (vara) — só se não houver alvo melhor
      const cat=this.veteranCatNear(),catChosen=cat&&(!veteran||Math.hypot(cat.x-player.x,cat.y-player.y)<Math.hypot(veteran.x-player.x,veteran.y-player.y));
      if(catChosen)this.interaction.target={veteranCat:cat,id:cat.id,label:'Interagir com '+this.veteranCatName(cat),text:'',x:cat.x,y:cat.y};
      const ps = this.pseudoTarget(); if (ps&&!veteran&&!catChosen) this.interaction.target = ps;
      else if (!this.interaction.target) { const feline=this.fauna.animals.filter(a=>canObserveCat(this,a)).sort((a,b)=>Math.hypot(player.x-a.x,player.y-a.y)-Math.hypot(player.x-b.x,player.y-b.y))[0]; if(feline)this.interaction.target=feline; const b = !feline&&this.bowTarget(); if (b) this.interaction.target = b; else if(!feline) { const ft = this.waterTarget() || this.fillTarget() || this.fishTarget() || this.farmTarget();
          const plant=nearFreshwaterPlant(this.world,player);
          if(plant&&(!ft||['water','fill','fish'].includes(ft.pseudo))){
            if(!ft)this.interaction.target=plant;
            else {const opts=ft.pseudo==='water'?[...ft.opts]:[{op:ft.pseudo,label:ft.label,t:ft}];
              this.interaction.target={pseudo:'water',opts:[...opts,{op:'plant',label:plant.label,t:plant}],spot:ft.spot,label:'Água / '+plant.name+'…',text:'',x:ft.x,y:ft.y};}
          }else if(ft)this.interaction.target=ft; } } }
    if(!this.boat.sailing){const land=landTravelOffers(this)[0];if(land)this.interaction.target={label:land.label,text:'',landTravel:true,x:player.x,y:player.y};}
    if (player.swimming && !this.boat.sailing) { const t = this.interaction.target; if (!(t && t.isBoat)) this.interaction.target = null; }   // S4: nadando só sobe na canoa
    { // rótulo da ação no balão (colher, pegar, bater); some quando o alvo muda
      const t = this.interaction.target; if (this._labeled && this._labeled !== t) { this._labeled.actionLabel = null; this._labeled = null; }
      if (t && t.type) { const a = this.actionFor(t); t.actionLabel = a && a.label || null; this._labeled = t; }
      else if (t && (t.kind === 'owl_pellet' || t.kind === 'owl_egg' || t.kind === 'calango_ninho' || t.kind === 'oyster_bed' || t.kind === 'guaiamum_burrow' || t.kind === 'uca_burrow')) t.label = this.actionFor(t).label;
      else if (t && t.species) { const a = this.actionFor(t); t.actionLabel = a && a.kind !== 'catchInfo' ? a.label : null; this._labeled = t; }
      if(t&&!t.pseudo&&faunaObservation(this,t)){
        const a=this.actionFor(t);
        if(observationAction(this,a,heldItem(this))){
          if(t.kind==='oyster_bed')t.label='Observar ostras';else {t.actionLabel='Observar '+(t.variant==='melanistic'?'onça-preta':(t.def?.label||'fauna').toLowerCase());this._labeled=t;}
        }
      } }
    this.onboarding.scan(this);
    if(!locked&&!this.menu.open&&!this.help.open&&!this.sleeping&&!this.placing&&!this.task&&!this.fishing)this.onboarding.observe(this.interaction.target,this.regionAtlas.active||'C',this.time);
    else this.onboarding.focus=null;
    if (this.hitFx) { this.hitFx.t -= dt; if (this.hitFx.t <= 0) this.hitFx = null; }
    for (const o of this._vis || []) if (o.shake > 0) o.shake = Math.max(0, o.shake - dt);
    if (player.swing) { player.swing.t += dt; if (player.swing.t > 0.32) player.swing = null; }
    this.camera.follow(...this.camTarget(), renderer.width, renderer.height, dt, CONFIG.CAMERA_SMOOTH);
    if (!this.cave) { this.ground.prefetch(Math.round(this.camera.x), Math.round(this.camera.y), renderer.width, renderer.height); this.floodPrefetch(Math.round(this.camera.x), Math.round(this.camera.y), renderer.width, renderer.height); }
    input.endFrame();
  }
  render() {
    if(this.prologue&&this.prologue.phase!=='shore'){this.prologue.sea();return;}
    const { ctx, width: vw, height: vh } = this.renderer, { player, assets, state } = this;
    this.renderer.clear('#0e1410');
    const camX = Math.round(this.camera.x), camY = Math.round(this.camera.y);
    ctx.save(); ctx.translate(-camX, -camY);
    if (this.cave && this.cave.isHouse) this.drawHouseInside(ctx, camX, camY, vw, vh);   // casa por dentro
    else if (this.cave) this.drawCaveGround(ctx, camX, camY, vw, vh);              // 5A: chão e paredes da caverna
    else {
      this.syncTideVisual();this.ground.draw(ctx, camX, camY, vw, vh);
      const fa = this._fa || 0; if (fa > 0 && this.floodGround) this.drawFloodGround(ctx, camX, camY, vw, vh, fa);   // cheia: o chão refeito com a margem alagada como água do rio (sobe e baixa em fusão)
      this.drawWaterDepth(ctx, camX, camY, vw, vh);
      this.drawRiver(ctx, camX, camY, vw, vh);                                 // barrento na cheia, margem alagada, espuma da corredeira                            // S4: água escurece com a profundidade
      if(this.prologue)this.water.draw(ctx,camX,camY,vw,vh,this.prologue.t);else this.drawWaters(ctx, camX, camY, vw, vh, fa); drawFreshwaterPlants(ctx,this.world,camX,camY,vw,vh,this.assets.freshwaterPlants); this.drawHarbors(ctx,camX,camY,vw,vh);                            // correnteza e ondas por cima do chão, por baixo dos objetos (na cheia, a água da vista da cheia)
      this.weather.drawGround(ctx, camX, camY, vw, vh);                        // poças e ondinhas dos passos
      this.drawFarmGround(ctx, camX, camY, vw, vh);                           // 5C.2: terra capinada e covas
      this.drawGroundLife(ctx);                                                // 5C.1: minhocas e sombras de peixe
      this.drawDebris(ctx);                                                    // C1: pedaços da canoa boiando
    }
    // objetos visíveis já vêm ordenados por y; o jogador entra na posição certa (Y-sort sem reordenar)
    const vis = this.index.visible(camX - 8, camY - 8, camX + vw + 8, camY + vh + 8, this._vis);
    const fv0 = this.cave ? this.indoorPetEntities() : this.fauna.visible(camX - 8, camY - 8, camX + vw + 8, camY + vh + 8, this._fvis), air = [];
    const nv = this.npcVisible(camX, camY, camX + vw, camY + vh), ve=this.veteranEntity({x:camX,y:camY,w:vw,h:vh}), vc=this.veteranCatEntities({x:camX,y:camY,w:vw,h:vh}), camp=this.veteranCampEntities({x:camX,y:camY,w:vw,h:vh}), fv = nv.length||ve||vc.length||camp.length ? [...fv0, ...nv.map(n => ({ npc: n, sortY: n.y })),...(ve?[ve]:[]),...vc,...camp].sort((a, b) => a.sortY - b.sortY) : fv0;   // 6B: moradores na mesma ordem
    // três listas já ordenadas por y (objetos, animais, jogador) intercaladas: Y-sort sem reordenar
    let drawn = false, j = 0;
    const drawPlayer = () => { if(this.prologue)this.prologue.drawShorePlayer(ctx);else if (this.wreck) this.drawWreck(ctx); else if (!this.boat.sailing && player.swimming && this.drawSwim(ctx)) { /* nadando */ } else if (this.boat.sailing) {this.boat.draw(ctx, assets, player.characterId);if(this.boat.sailboat)this.drawSailPlayer(ctx);this.drawBoatPassenger(ctx);} else if (!this.drawRestPlayer(ctx)&&!this.drawSwinging(ctx)) { player.draw(ctx, assets.characters[player.characterId], !this.lanternOn()&&this.torch?.left>0, () => { this.drawHandTorch(ctx,false); this.drawHeldItem(ctx,false); }); this.drawHandTorch(ctx,true); this.drawHeldItem(ctx,true); } };
    const moored = this.boat.state === 'moored' ? this.boat : null; let mooredDrawn = !moored;
    const drawMooredUpTo = (y) => { if (!mooredDrawn && moored.sortY <= y) { moored.draw(ctx, assets, player.characterId); mooredDrawn = true; } };
    const drawAnimalsUpTo = (y) => { while (j < fv.length && fv[j].sortY <= y) { const e = fv[j++]; if(e.veteranCamp)this.veteranCampDraw(ctx,e.veteranCamp,e.layer);else if(e.veteran)this.veteranDraw(ctx,e.veteran);else if(e.veteranCat)this.veteranCatDraw(ctx,e.veteranCat);else if (e.npc) this.drawNpc(ctx, e.npc); else if (e.alt > 2) air.push(e); else this.fauna.drawEntity(ctx, e, assets); } };
    const renderObjects=vis.some(o=>o.renderSortY!=null&&o.renderSortY!==o.sortY)?[...vis].sort((a,b)=>(a.renderSortY??a.sortY)-(b.renderSortY??b.sortY)):vis;
    for (const o of renderObjects) {
      const depth=o.renderSortY??o.sortY;
      drawAnimalsUpTo(depth - 0.001); drawMooredUpTo(depth - 0.001);
      if (!drawn && player.sortY < depth) { drawAnimalsUpTo(player.sortY - 0.001); drawPlayer(); drawn = true; }
      o.draw(ctx);
      if (o.fire && (o.fire.saltLeft > 0 || o.fire.salt > 0) && assets.pote_fogo) { const im = assets.pote_fogo; ctx.drawImage(im, Math.round(o.x - im.width / 2), Math.round(o.y - im.height - 4)); }   // pote de sal
      if (o.type === 'trouxa' && !o.discoveryId && assets.trouxa_glow) { ctx.globalAlpha = 0.45 + 0.45 * Math.sin(this.time * 3); ctx.drawImage(assets.trouxa_glow, Math.round(o.x - assets.trouxa_glow.width / 2), Math.round(o.y - assets.trouxa_glow.height)); ctx.globalAlpha = 1; }
    }
    if (!drawn) { drawAnimalsUpTo(player.sortY - 0.001); drawPlayer(); }
    drawAnimalsUpTo(Infinity); drawMooredUpTo(Infinity);
    for (const e of air) this.fauna.drawEntity(ctx, e, assets);       // quem está voando passa por cima das copas
    if (this.cave) this.drawBats(ctx);
    this.drawBees(ctx, camX, camY, vw, vh); drawDefensiveBees(this,ctx,camX,camY,vw,vh); this.drawShots(ctx); this.drawFishing(ctx);
    this.drawNight(ctx, camX, camY, vw, vh);                                     // luz do dia (com a luz das fogueiras)
    this.drawPlacing(ctx);
    this.drawNpcConversation(ctx,camX,camY,vw,vh);
    const debugLabels = [];
    if (state.debugLevel >= 2) this.drawDebug(ctx, camX, camY, vw, vh, debugLabels);

    if (this.hitFx) { const k = this.hitFx.t / 0.25; ctx.fillStyle = `rgba(255,240,200,${k.toFixed(2)})`;
      for (let j = 0; j < 6; j++) { const a = j * 1.047 + 0.4, r = 4 + (1 - k) * 10; ctx.fillRect(Math.round(this.hitFx.x + Math.cos(a) * r), Math.round(this.hitFx.y + Math.sin(a) * r * 0.7), 2, 2); } }
    ctx.restore();
    if (!this.cave) this.weather.drawSky(ctx, vw, vh, this.weatherDt || 0);
    if(this.prologue){this.prologue.overlay();return;}
    // UI desenhada em plano transparente independente do zoom do mundo.
    const { uiCtx: ui, uiWidth: uw, uiHeight: uh, scale, uiScale } = this.renderer;
    this.renderer.clearUi();
    for (const label of debugLabels) {
      const [x,y] = this.renderer.worldToUi(label.x,label.y,camX,camY);
      ui.font = "9px monospace"; ui.fillStyle = label.color; ui.fillText(label.text,Math.round(x),Math.round(y));
    }
    if (!this.dialog.isOpen && !this.overview.open && !this.menu.open && !this.task && !this.fishing&&!this.inventory.open&&!this.help.open&&!this.cmd.open&&!this.terminal.open&&!this.placing) {
      const p = this.boat.sailing ? { x: this.boat.x, y: this.boat.y + 30 } : player;
      const [x,y] = this.renderer.worldToUi(p.x,p.y,camX,camY);
      drawPrompt(ui, { x,y,postureProfile:this.isResting?{height:.72}:p.postureProfile }, this.isResting?{name:'Descansando',label:'Levantar'}:actionPresentation(this.interaction.target,this.onboarding,this.regionAtlas.active||'C',this.time,this.touchMode,state.debugLevel), this.touchMode, scale/uiScale);
    }
    if(state.debugLevel>=2&&!this.cave&&!this.inventory.open&&!this.overview.open&&!this.dialog.isOpen&&!this.cmd.open&&!this.menu.open&&!this.terminal.open)this.drawAgentPanel(ui,uw,uh);                     // nuvens, chuva, respingos e relâmpago (na tela)
    if(!this.dialog.branching)this.dialog.draw(ui, uw, uh);
    this.inventory.vitals = this.vitals; this.inventory.equip = this.equip; this.inventory.skills = this.skills; this.inventory.game = this; this.inventory.bundles = this.bundles; this.inventory.draw(ui, uw, uh, this.items, this.assets.itemIcons, this.dur);
    drawHud(ui, { quiet: this.inventory.open || this.cmd.open || this.help.open, ...state, uiScale, objective:!this.boat.sailing&&!this.cave&&!this.overview.open&&!this.dialog.isOpen&&!this.menu.open&&!this.task&&!this.fishing&&!this.placing&&!this.terminal.open&&!this.sleeping&&!this.wreck?this.onboarding.objective(this.items,this.touchMode):null, debugRoutes: !this.cave ? "Rotas: "+this.agentNav.stats.queued+" | IA: "+this.agentNav.stats.units+"/128 | "+this.agentNav.stats.ms.toFixed(1)+"ms | buscas: "+this.agentPhysics.materializationStats.searches+"/8 | fuga: "+this.agentNav.stats.escapeSearches+"/1" : null, hintTime: this.inventory.open ? 0 : state.hintTime, touch: this.touchMode, hand:this.handInfo(), handIcon:this.assets.itemIcons?.[heldItem(this)], resting:this.isResting, restAvailable:!this.touchMode&&(this.isResting||this.canRest()), posture:player.posture, postureLabel:player.postureProfile.label, hudHits: this.hudHits, vitals: this.vitals, legends: this.legends.hud(this.clock.minutes), legendIcons: this.assets.legendIcons, light: this.lanternOn() ? 'lanterna' : this.torch && this.torch.left > 0 ? `tocha ~${(this.torch.left / 60).toFixed(1).replace('.', ',')} h` : null, invBox: this.inventory.open && this.inventory.hits ? this.inventory.hits.box : null, canoe: this.boat.sailing || (this.task && this.task.kind === 'repair') ? { frac: this.canoeFrac, built: this.canoe.built, reinforced:this.canoe.reinforced, sailboat:this.canoe.sailboat } : null, time: this.time, clock: this.clock.info, tide: this.tideHud(),coldZone:!this.cave?this.world.cold?.[Math.floor((player.y-1)/TS)*this.world.W+Math.floor(player.x/TS)]:0, weather: this.weather.now, items: this.items, vw:uw, vh:uh, worldWidth:vw, worldHeight:vh, scale: this.renderer.scale, px: player.x, py: player.y, code: this.world.code, chunks: this.cave ? `caverna ${this.cave.id}` : `${this.ground.cache.size}/${this.ground.max}` });
    if(this.boat.sailing&&!this.cave&&state.debugLevel===0&&!this.inventory.open&&!this.overview.open&&!this.dialog.isOpen&&!this.menu.open&&!this.cmd.open&&!this.help.open&&!this.terminal.open){
      const view=this.overview.worldView,guide=view?.guide(player);
      if(guide){
        const offer=guide.tiles===0?travelOffer(this,guide.to):null;
        const text=guide.heading+' · '+guide.name+' · '+(guide.tiles?guide.tiles+' tiles até borda':!offer?'Procure mar livre':offer.blocked||'E / AGIR para viajar');
        ui.save();ui.font='bold 9px monospace';const w=Math.min(uw-8,Math.ceil(ui.measureText(text).width)+12),x=Math.round((uw-w)/2),y=48;
        ui.fillStyle='rgba(15,30,37,.90)';ui.fillRect(x,y,w,15);ui.strokeStyle='#75dbef';ui.strokeRect(x+.5,y+.5,w-1,14);
        ui.fillStyle='#75dbef';ui.textAlign='center';ui.fillText(text,uw/2,y+11,w-8);ui.restore();
      }
      const sea=marineAt(this.marine,this.boat.x,this.boat.y);
      if(sea){
        const text=sea.type.label+' · '+sea.depthLabel,y=guide?65:48;
        ui.save();ui.font='bold 9px monospace';const w=Math.min(uw-8,Math.ceil(ui.measureText(text).width)+12),x=Math.round((uw-w)/2);
        ui.fillStyle='rgba(15,30,37,.90)';ui.fillRect(x,y,w,15);ui.strokeStyle=sea.type.color;ui.strokeRect(x+.5,y+.5,w-1,14);
        ui.fillStyle=sea.type.color;ui.textAlign='center';ui.fillText(text,uw/2,y+11,w-8);ui.restore();
        const f=this.seaForces;
        if(f){
          const wind=compassDirection(f.sailX??f.bx,f.sailY??f.by),drift=compassDirection(f.dx,f.dy);
          const mode=({row:'Remo',sail:'Vela',reef:'Vela reduzida',paddle:'Remo auxiliar',maneuver:'Manobra lenta',cabin:'Cabine',drift:'À deriva'})[this.boat.driveMode]||'À deriva';
          const line=mode+' · Vento '+wind+' · Deriva '+drift+' '+Math.round(Math.hypot(f.dx,f.dy));
          const wm=this.fires.heavyRain(this.weather.now)?CANOE.STORM:this.weather.raining?CANOE.RAIN:1;
          const wearRate=maritimeWear(f,this.boat.actualSpeed||0,1,wm)*(1-this.sb('navegacao'));
          const horizon=wearRate>0?this.canoe.dur/wearRate:null;
          const hint='Esforço '+(this.boat.moving?this.boat.rowLoad:0).toFixed(1)+'× · Casco '+Math.round(this.canoeFrac*100)+'%'+(horizon!==null&&wearRate>1?' · ~'+(horizon<60?Math.max(0,Math.floor(horizon))+' s':Math.floor(horizon/60)+' min')+' ao ritmo atual':'');
          ui.save();ui.font='8px monospace';ui.textAlign='center';
          // Rodapé separado: não cobre o prompt de conserto/desembarque sobre a canoa.
          const narrowTouch=this.touchMode&&uw*uiScale<600;
          const available=this.touchMode&&!narrowTouch?Math.max(120,uw-Math.ceil(360/uiScale)):uw-8;
          const bw=Math.min(uw-8,available,Math.ceil(Math.max(ui.measureText(line).width,ui.measureText(hint).width))+12);
          const bx=Math.round((uw-bw)/2),by=narrowTouch?Math.max(100,uh-Math.ceil(150/uiScale)-26):uh-45;
          ui.fillStyle='rgba(15,30,37,.90)';ui.fillRect(bx,by,bw,23);
          ui.strokeStyle=sea.type.color;ui.strokeRect(bx+.5,by+.5,bw-1,22);
          ui.fillStyle=sea.type.color;ui.fillText(line,uw/2,by+9,bw-6);ui.fillText(hint,uw/2,by+19,bw-6);ui.restore();
        }
      }
    }
    this.drawGps(ui, uw, uh, Math.round(this.camera.x), Math.round(this.camera.y));   // Interface 2: minimapa, bússola e seta
    this.drawPlaceButtons(ui, uw, uh); this.drawTask(ui, uw, uh); this.drawSleep(ui, uw, uh);
    this.menu.draw(ui, uw, uh, this.touchMode);
    if(this.dialog.branching)this.dialog.draw(ui,uw,uh); // diálogos de escolha sobre HUD e minimapa
    this.terminal.draw(ui, uw, uh);                                            // por cima de tudo
    this.cmd.draw(ui, uw, uh);
    if (this.overview.open) this.overview.draw(ui, uw, uh, player, this.camera, vw, vh);
    this.help.draw(ui,uw,uh,this.touchMode);   // por cima de tudo
  }
  drawAgentPanel(ctx,vw,vh){
    const p=this.player;let nearest=null,bd=Infinity;
    for(const b of this.agentPhysics.bodies.values()){
      if(b.kind==='player'||!b.agent.mind)continue;
      const d=Math.hypot(b.agent.x-p.x,b.agent.y-p.y);if(d<bd){bd=d;nearest=b.agent;}
    }
    // Aves pequenas e em voo não têm corpo físico no chão, mas também pensam.
    for(const a of this.fauna.animals){
      if(!['garca','sanhaco','gralha_azul'].includes(a.species)||!this.fauna.present(a)||a.sheltered||a._blockedSpawn)continue;
      const d=Math.hypot(a.x-p.x,a.y-p.y);if(d<bd){bd=d;nearest=a;}
    }
    if(!nearest||bd>240)return;
    const m=nearest.mind,W=Math.min(174,vw-12),H=Math.min(138,vh-54),x=6,y=51;
    ctx.save();ctx.fillStyle='rgba(12,22,25,0.89)';ctx.fillRect(x,y,W,H);
    ctx.font='8px monospace';ctx.fillStyle='#8ee7bc';ctx.fillText('IA: '+(nearest.name||nearest.species),x+4,y+10);
    ctx.fillStyle='#fff';ctx.fillText(m.goal+' · '+nearest.state,x+4,y+20);
    const n=m.needs;ctx.fillText('Fome '+Math.round(n.hunger)+' Sede '+Math.round(n.thirst),x+4,y+31);
    ctx.fillText('Cansaço '+Math.round(n.fatigue)+' Social '+Math.round(n.social),x+4,y+41);
    for(let i=0;i<Math.min(4,m.scores.length);i++){
      const a=m.scores[i], yy=y+53+i*11;
      ctx.fillStyle=a.id===m.goal?'#8ee7bc':'#b9c4be';ctx.fillText(a.id+' '+a.score,x+4,yy);
      ctx.fillRect(x+78,yy-6,Math.min(W-82,Math.max(0,a.score)*0.8),4);
    }
    ctx.fillStyle='#cde5db';
    const plan=m.plan;
    ctx.fillText(plan?'Plano '+(plan.index+1)+'/'+plan.steps.length+': '+plan.steps[plan.index]:'Sem plano ativo',x+4,y+100,W-8);
    const failure=m.history?.slice().reverse().find(e=>e.event==='failed');
    ctx.fillText(nearest.work&&Object.keys(nearest.work.cargo).length?'Carga: '+cargoLabel(nearest):m.carry?.food||m.carry?.water?'Carga: '+m.carry.food+' alimento / '+m.carry.water+' água':failure?'Falha: '+failure.detail:m.reason,x+4,y+112,W-8);
    const reservation=nearest._pantryReserved;
    if(nearest._coldActivity){const t=nearest._coldActivity, pct=v=>Math.round(v/Math.max(.01,t.time)*100);ctx.fillText('Mov '+pct(t.travel)+'% Rep '+pct(t.rest)+'% '+Math.round(t.distance)+'px',x+4,y+124,W-8);}
    else if(reservation)ctx.fillText('Reserva: '+(reservation==='food'?'alimento':'água'),x+4,y+124,W-8);
    else if(nearest._help)ctx.fillText('Ajuda: '+(nearest._help.resource==='water'?'água':'alimento')+' • '+nearest._help.from,x+4,y+124,W-8);
    else if(nearest._invite)ctx.fillText('Convite: '+nearest._invite.partner,x+4,y+124,W-8);
    else if(m.memory?.reportedThreat?.expires>this.clock.minutes)ctx.fillText('Avisado por: '+m.memory.reportedThreat.reporter,x+4,y+124,W-8);
    else if(nearest._socialPartner)ctx.fillText('Companhia: '+nearest._socialPartner.name,x+4,y+124,W-8);
    else if(nearest.work&&Object.keys(nearest.work.tools).length)ctx.fillText('Ferramenta: '+Math.round(Math.min(...Object.values(nearest.work.tools)))+'% (mín.)',x+4,y+124,W-8);
    else if(m.targetFailures&&Object.keys(m.targetFailures).length)ctx.fillText('Alvos evitados: '+Object.keys(m.targetFailures).filter(k=>m.targetFailures[k]>this.clock.minutes).length,x+4,y+124,W-8);
    ctx.restore();
  }
  drawDebug(ctx, camX, camY, vw, vh, labels = []) {
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,60,60,0.9)';
    for (const r of this.collision.query(camX, camY, camX + vw, camY + vh))
      ctx.strokeRect(Math.round(r.x) + 0.5, Math.round(r.y) + 0.5, r.w, r.h);
    const f = this.player.footBox;
    ctx.strokeStyle = 'rgba(60,255,90,0.95)'; ctx.strokeRect(Math.round(f.x) + 0.5, Math.round(f.y) + 0.5, f.w, f.h);
    const t = this.interaction.target;
    if (t && (t.hit || t.collider)) { const c = t.hit || t.collider; ctx.strokeStyle = 'rgba(255,230,60,0.95)'; ctx.strokeRect(Math.round(c.x) + 0.5, Math.round(c.y) + 0.5, c.w, c.h); }
    if(!this.cave)for(const b of this.agentPhysics.query({x:camX,y:camY,w:vw,h:vh})){
      const a=b.agent,r=b.rect;
      ctx.strokeStyle=b.kind==='npc'?'#69dfff':b.kind==='animal'?'#ffc76c':'#60ff90';
      ctx.strokeRect(r.x,r.y,r.w,r.h);
      if(b.kind==='player')continue;
      ctx.font='9px monospace';ctx.fillStyle=ctx.strokeStyle;
      labels.push({ text:(a.companion?.name||a.name||a.species)+' '+a.state+(a.mind?' / '+a.mind.goal:'')+(a._nav?' / '+a._nav.status:'')+(a.def?.familiar?' / confiança '+Math.round(a.familiarity?.trust||0)+'%':''), x:a.x-15,y:a.y+14,color:ctx.strokeStyle });
      const memories=['threat','prey','sound','player'].map(k=>a.mind?.memory[k]).filter(m=>m&&m.expires>=this.clock.minutes);
      for(const m of memories){ctx.strokeStyle=m.sense==='hearing'?'#ffda85':'#93f5aa';ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(m.x,m.y);ctx.stroke();ctx.strokeRect(m.x-2,m.y-2,4,4);}
      ctx.strokeStyle=b.kind==='npc'?'#69dfff':'#ffc76c';
      const path=a._escape?.path?.length?a._escape.path:a._nav?.yield?.path||a._nav?.path;
      if(path?.length){ctx.beginPath();ctx.moveTo(a.x,a.y);for(const p of path)ctx.lineTo(p.x,p.y);ctx.stroke();}
    }
    if(!this.cave)for(const s of this.defensiveBees.values()){
      const {x,y}=s.hive,R=DEFENSIVE_BEES.LEASH;
      if(x<camX-R||x>camX+vw+R||y<camY-R||y>camY+vh+R)continue;
      ctx.save();ctx.strokeStyle='rgba(239,175,85,.55)';ctx.beginPath();ctx.arc(x,y,warningRadius(this.player),0,Math.PI*2);ctx.stroke();
      ctx.strokeStyle='rgba(230,95,65,.35)';ctx.beginPath();ctx.arc(x,y,R,0,Math.PI*2);ctx.stroke();
      labels.push({text:'Enxame: '+s.state,x:x-25,y:y+14,color:'#ffca80'});
      if(s.state==='defend'||s.state==='return'){ctx.strokeStyle='#ff9c65';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(s.x,s.y);ctx.stroke();}
      ctx.restore();
    }
    // chunks
    ctx.strokeStyle = 'rgba(120,160,255,0.45)';
    const cs = this.ground.cs;
    for (let x = Math.floor(camX / cs) * cs; x < camX + vw; x += cs) { ctx.beginPath(); ctx.moveTo(x + 0.5, camY); ctx.lineTo(x + 0.5, camY + vh); ctx.stroke(); }
    for (let y = Math.floor(camY / cs) * cs; y < camY + vh; y += cs) { ctx.beginPath(); ctx.moveTo(camX, y + 0.5); ctx.lineTo(camX + vw, y + 0.5); ctx.stroke(); }
  }
}
// R1: instala os métodos dos módulos (inclui getters/setters) no protótipo da Session
function installMixins(target, ...mixins) {
  for (const M of mixins) for (const [k, d] of Object.entries(Object.getOwnPropertyDescriptors(M.prototype))) if (k !== 'constructor') {
    if (Object.prototype.hasOwnProperty.call(target.prototype, k)) throw new Error(`método repetido na Session: ${k}`);
    Object.defineProperty(target.prototype, k, d);
  }
}
installMixins(Session, RestMixin, VeteranMixin, HarborMixin, ActiveHandMixin, FamiliarityMixin, HydrationMixin, CaatingaMixin, GearMixin, GatheringMixin, StationsMixin, PlacementMixin, LightingMixin, CanoeMixin, CompanionTravelMixin, CavesMixin, HomeMixin, ProgressMixin, LegendsMixin, HouseInMixin, HuntMixin, FarmMixin, SwimMixin, VillagesMixin, NpcMixin, GpsMixin, DevMixin, RiverMixin, TideMixin);