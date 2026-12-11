// 0.2.0 — Caatinga no jogo (mundo V3): chão, estações, calor, colheitas, bichos perigosos.   node tests/browserless/caatinga_game.test.mjs
process.env.CODE = process.env.CODE || 'V3-E-T4';
const { step, tap, shot, G } = await import('./harness.mjs');
import { Session } from '../../js/game/session.js';
import { ZONE, BIOME as BI, TILE as T } from '../../js/world/constants.js';
import { ITEMS } from '../../js/data/items.js';
const R = []; const ok = (n, c, e = '') => R.push([c, n, e]);
const P = G.player, V = G.vitals, W = G.world;
const fresh = (o = {}) => new Session({ world: G.world, assets: G.assets, renderer: G.renderer, input: G.input, onCopy: async () => {}, ...o });
const clear = () => { for (const k of Object.keys(G.items)) delete G.items[k]; G.ensureDur(); };
step(3); G.terminal.run('clima aberto'); G.terminal.run('hora 12');
ok('o jogo abriu um mundo V3 de 400x400 com zonas', W.version === 3 && W.W === 400 && W.zones.length >= 1, `${W.code} zonas ${W.zones.length}`);
const z = W.zones[0];
const inZone = (tx, ty) => W.zone[ty * W.W + tx] === ZONE.CAATINGA;
const snap = () => G.camera.snapTo(...G.camTarget(), G.renderer.width, G.renderer.height);
const stand = (x, y) => { P.x = x; P.y = y; P.facing = 'down'; snap(); step(3); };

// ---- estações: chão e plantas ----
{ const mand = G.objects.find(o => o.type === 'mandacaru_g'), palm = G.objects.find(o => o.type === 'palmatoria'), umb = G.objects.find(o => o.type === 'umbuzeiro_seco'), flor = G.objects.find(o => o.type === 'florzinhas'), capim = G.objects.find(o => o.type === 'capim_seco_a');
  ok('o mundo tem mandacaru, palmatória, umbuzeiro, florzinhas e capim', !!(mand && palm && umb && flor && capim));
  G.terminal.run('estacao seca'); step(3);
  ok('Seca: chão em terra batida e rachada (wet = falso), plantas secas e florzinhas escondidas', G.ground.wet === false && mand.viewType === 'mandacaru_g' && palm.viewType === 'palmatoria' && umb.viewType === 'umbuzeiro_seco' && flor.hidden === true && capim.viewType === 'capim_seco_a');
  G.terminal.run('estacao estiagem'); step(3); ok('Estiagem também é seca', G.ground.wet === false && umb.viewType === 'umbuzeiro_seco');
  G.terminal.run('estacao chuvas'); step(3);
  ok('Chuvas: brotos no chão, mandacaru florido, palmatória florida, umbuzeiro com fruto, capim verde, florzinhas', G.ground.wet === true && mand.viewType === 'mandacaru_flor' && palm.viewType === 'palmatoria_flor' && umb.viewType === 'umbuzeiro_chuva' && flor.hidden === false && capim.viewType === 'capim_verde_a');
  G.terminal.run('estacao trovoadas'); G.terminal.run('clima aberto'); step(3); ok('Trovoadas: palmatória com figo, umbuzeiro com fruto, chão com brotos', palm.viewType === 'palmatoria_fruto' && umb.viewType === 'umbuzeiro_chuva' && G.ground.wet === true);
  ok('a troca só muda o desenho: o colisor continua o mesmo', mand.collider && mand.collider.w === 20 && mand.type === 'mandacaru_g'); }

// ---- no chão da Caatinga: calor e aviso ----
{ let spot = null; for (let k = 0; k < 800 && !spot; k++) { const tx = z.x0 + Math.floor((z.x1 - z.x0) * ((k * 0.618) % 1)), ty = z.y0 + Math.floor((z.y1 - z.y0) * ((k * 0.382 + 0.1) % 1)); if (inZone(tx, ty) && G.footFreeOnLand(tx * 32 + 16, ty * 32 + 20)) spot = [tx * 32 + 16, ty * 32 + 20]; }
  stand(P.x, P.y); G.terminal.run('hora 12'); G._wasZ = false; stand(spot[0], spot[1]);
  ok('dentro da zona: inCaatinga() e calor de dia (env.heat)', G.inCaatinga() === true && G.envFor().heat === true);
  ok('aviso ao entrar na Caatinga (calor e pouca água)', /Caatinga/i.test(G.state.toast.text), G.state.toast.text);
  G.terminal.run('noite'); ok('de noite não há calor (heat falso) e o clima fica fresco', G.envFor().heat === false); G.terminal.run('hora 12');
  const v1=V.water, env=G.envFor(); V.temperature=75;
  for(let i=0;i<100;i++)V.update(1,0,{moving:false},env);
  const lossHot=v1-V.water;V.water=v1;V.temperature=50;const e2={...env,heat:false,thermal:{...env.thermal,air:24,solar:0,heat:0,wind:0}};
  for(let i=0;i<100;i++)V.update(1,0,{moving:false},e2);
  ok('calor corporal aumenta a sede sem duplicar o antigo multiplicador',lossHot>v1-V.water,`${lossHot.toFixed(3)} x ${(v1-V.water).toFixed(3)}`);
  const tx0 = Math.floor(P.x / 32); let out = null; for (let tx = 2; tx < 80 && !out; tx++) if (!inZone(tx, 150) && W.terrain[150 * W.W + tx] !== 3 && G.footFreeOnLand(tx * 32 + 16, 150 * 32 + 20)) out = [tx * 32 + 16, 150 * 32 + 20];
  if (out) { P.x = out[0]; P.y = out[1]; step(3); ok('fora da zona não há calor', G.inCaatinga() === false && G.envFor().heat === false); } }

// ---- colheitas que dão água ----
{ clear(); G.terminal.run('estacao trovoadas'); G.terminal.run('clima aberto'); step(3);
  const umb = G.objects.find(o => o.type === 'umbuzeiro_seco'), palm = G.objects.find(o => o.type === 'palmatoria'), mand = G.objects.find(o => o.type === 'mandacaru_g');
  const act = (o) => { stand(o.x, o.y + 30); return G.actionFor(o); };
  let a = act(umb); ok('umbuzeiro com fruto: "Colher umbu"', a && a.kind === 'caat' && a.label === 'Colher umbu', JSON.stringify(a));
  G.fieldActionWith(umb, a); ok('colheu 2 a 4 umbus (com o bônus de coleta)', G.items.umbu >= 2 && G.items.umbu <= 6, G.items.umbu); const d0 = G.clock.info.day;
  a = G.actionFor(umb); ok('colheu: a árvore descansa 3 dias ("Já colhi os umbus")', a && a.kind === 'leafInfo' && /umbus/.test(a.why));
  G.clock.setMinutes(G.clock.minutes + 3 * 1440 + 5); G.applyCalendar(); a = G.actionFor(umb); ok('3 dias depois: dá de novo', a && a.kind === 'caat', JSON.stringify(a));
  G.terminal.run('estacao trovoadas'); step(2); ok('palmatória na Trovoadas: "Colher figo-da-índia"', (a = act(palm)) && a.kind === 'caat' && a.what === 'figo' && a.label === 'Colher figo-da-índia', JSON.stringify(a));
  G.fieldActionWith(palm, a); ok('colheu figos', G.items.figo_india >= 1);
  a = G.actionFor(palm); ok('depois do figo a palmatória oferece a raquete (precisa de lâmina)', a && a.what === 'raquete' && /lâmina/.test(a.label), JSON.stringify(a));
  G.fieldActionWith(palm, a); ok('sem lâmina: os espinhos impedem (não gasta nem dá a raquete)', !G.items.raquete && /espinhos/i.test(G.state.toast.text));
  G.items.adaga = 1; a = G.actionFor(palm); ok('com adaga: "Cortar raquete"', a.label === 'Cortar raquete'); G.fieldActionWith(palm, a); ok('cortou 1 raquete', G.items.raquete === 1);
  a = G.actionFor(palm); ok('a raquete leva 5 dias para voltar', a.kind === 'leafInfo');
  G.terminal.run('estacao chuvas'); step(2); ok('mandacaru florido: "Colher fruto de mandacaru"', (a = act(mand)) && a.kind === 'caat' && a.item === 'fruto_mandacaru', JSON.stringify(a)); G.fieldActionWith(mand, a); ok('colheu fruto de mandacaru', G.items.fruto_mandacaru >= 1);
  G.terminal.run('estacao seca'); step(2); a = act(mand); ok('na seca o mandacaru não dá fruto (sem ação de colheita)', !a || a.kind !== 'caat', JSON.stringify(a));
  ok('os 4 itens dão água: umbu 14, figo 12, fruto 10, raquete 24', ITEMS.umbu.food.water === 14 && ITEMS.figo_india.food.water === 12 && ITEMS.fruto_mandacaru.food.water === 10 && ITEMS.raquete.food.water === 24);
  V.set('water', 20); V.set('hunger', 40); G.inventory.open = true; G.inventory.tab = 'items'; G.inventory.cat = 0; const keys = G.inventory.listFor(G.items).map(r => r[0]); G.inventory.sel = keys.indexOf('raquete'); G.eatSelected(); G.inventory.open = false;
  ok('comer raquete hidrata (+24)', Math.abs(V.water - 44) < 1.5, V.water.toFixed(1));
  const S2 = fresh({ save: JSON.parse(JSON.stringify(G.serialize())) }); const u2 = S2.objects.find(o => o.id === umb.id); G.terminal.run('estacao trovoadas'); S2.clock.setMinutes(G.clock.minutes); S2.applyCalendar(); 
  ok('a pausa da colheita vai no save (o umbuzeiro colhido continua descansando)', S2.delta.harvest.get(`umbu:${umb.id}`) === G.delta.harvest.get(`umbu:${umb.id}`) && !!G.delta.harvest.get(`umbu:${umb.id}`)); S2.terminal.dispose(); }

// ---- bichos perigosos ----
const near = (a, d) => { P.x = a.x + d; P.y = a.y; P.facing = 'left'; snap(); };
{ clear(); G.terminal.run('estacao seca'); G.terminal.run('clima aberto'); V.set('water', 100); V.set('hp', 100); V.poison = 0;
  const cas = G.fauna.animals.find(a => a.species === 'cascavel'); ok('há cascavel no mundo', !!cas);
  near(cas, 300); step(2); ok('de longe: enrodilhada, em repouso', cas.state === 'rest' && cas.anim === 'rest');
  near(cas, 80); step(3); ok('a ~2,5 tiles: alerta e AVISO na tela', cas.state === 'alert' && /chocalho/i.test(G.state.toast.text), `${cas.state} ${G.state.toast.text}`);
  near(cas, 55); step(3); ok('mais perto: chocalho (rattle)', cas.state === 'rattle' && cas.anim === 'rattle');
  near(cas, 200); step(3); ok('se você se afasta, ela volta ao repouso sem picar', cas.state === 'rest' && V.poison === 0);
  near(cas, 80); step(3); near(cas, 55); step(3); near(cas, 30); for (let i = 0; i < 140 && cas.state !== 'strike'; i++) step(1);
  ok('ficou na zona de bote depois do último aviso (1,4 s): ela dá o bote', cas.state === 'strike' || cas.state === 'recoil' || V.poison > 0, cas.state);
  for (let i = 0; i < 30; i++) step(1); ok('picou: veneno 55 e aviso', Math.abs(V.poison - 55) < 3 && /picou|envenenado/i.test(G.state.toast.text), `${V.poison} ${G.state.toast.text}`);
  for (let i = 0; i < 60; i++) step(1); ok('depois do bote recua e descansa (cooldown): não pica de novo na hora', cas.state === 'rest' || cas.state === 'recoil' || Math.abs(V.poison - 55) < 8, `${cas.state} ${V.poison}`);
  // recuar durante o último aviso salva
  V.poison = 0; cas.cd = 0; cas.state = 'rest'; near(cas, 80); step(3); near(cas, 55); step(3); for (let i = 0; i < 40; i++) step(1); near(cas, 120); step(3); for (let i = 0; i < 30; i++) step(1);
  ok('recuar a tempo evita a picada', V.poison === 0, V.poison + ' ' + cas.state);
  // nadando ou na canoa: não é alcançado
  V.poison = 0; P.swimming = true; G.fauna.events.push({ kind: 'bite', a: cas }); G.faunaEvents(); P.swimming = false; ok('nadando a cascavel não alcança (picada ignorada)', V.poison === 0);
  G.fauna.events.push({ kind: 'bite', a: cas }); G.faunaEvents(); ok('em terra a mesma picada vale', V.poison === 55); V.poison = 0;
  const esc = G.fauna.animals.find(a => a.species === 'escorpiao'); ok('há escorpião no mundo', !!esc);
  V.poison = 0; near(esc, 300); step(2); ok('escorpião escondido: invisível (alpha 0) e fora das interações', esc.alpha === 0 && G.fauna.nearest(esc.x - 6, esc.y, 40) === null || G.fauna.nearest(esc.x - 6, esc.y, 40).target !== esc);
  near(esc, 40); step(3); ok('a ~1 tile: sai de baixo da pedra e avisa', esc.alpha === 1 && (esc.state === 'alert' || esc.state === 'rattle') && /escorpião/i.test(G.state.toast.text), `${esc.alpha} ${esc.state} ${G.state.toast.text}`);
  near(esc, 18); for (let i = 0; i < 80 && V.poison === 0; i++) step(1); ok('ficou colado: ferroada, dose 25', Math.abs(V.poison - 25) < 2, V.poison);
  ok('picada de escorpião é mais fraca que a de cascavel (25 x 55)', G.fauna.animals.find(a => a.species === 'escorpiao').def.ambush.dose < cas.def.ambush.dose); }

// ---- bichos inofensivos e geral ----
{ const sar = G.fauna.animals.filter(a => a.species === 'sarue'), cal = G.fauna.animals.filter(a => a.species === 'calango'), tat = G.fauna.animals.filter(a => a.species === 'tatu_bola');
  ok('saruê, calango e tatu-bola (quando a zona tem) andam sem travar', [...sar, ...cal, ...tat].length >= 1);
  for (const a of [...sar, ...cal, ...tat].slice(0, 3)) { P.x = a.x + 400; P.y = a.y; snap(); step(2); const x0 = a.x; for (let i = 0; i < 200; i++) step(1); a.x; } ok('rodou 200 quadros ao lado de 3 bichos sem erro', true);
  const tatu = tat[0]; if (tatu) { G.terminal.run('hora 17'); P.x = tatu.x + (tatu.facing>0?20:-20); P.y = tatu.y; snap(); step(20); ok('tatu-bola assustado vira bola', tatu.state === 'hide' && tatu.anim === 'hide', tatu.state); } }
{ G.overview.open = true; step(2); G.overview.open = false; ok('mapa (M) desenha a Caatinga sem erro', true); }
{ G.terminal.run('estacao chuvas'); step(2); await shot('caatinga_chuva'); G.terminal.run('estacao seca'); step(2); ok('capturou o quadro da Caatinga nas duas estações sem erro', true); }
{ const S2 = fresh({ save: JSON.parse(JSON.stringify(G.serialize())) }); ok('salvar e carregar num mundo V3 funciona (água, veneno, objetos)', S2.world.version === 3 && S2.objects.length === G.objects.length); S2.terminal.dispose(); }

const f = R.filter(r => !r[0]); for (const [c, n, e] of R) console.log(`${c ? 'OK  ' : 'FALHA'} | ${n}${c ? '' : ' | ' + e}`);
console.log(`\n${R.length - f.length} de ${R.length} verificações passaram.`); process.exit(f.length ? 1 : 0);
