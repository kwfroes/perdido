import { TADPOLE_SEASONS, FROG_CALL_SEASONS } from './calendar.js';
// Animais: dados (habitat, horário, comportamento, animações). A lógica fica em js/world/fauna.js (onde nascem) e
// js/systems/fauna.js (como se movem). Sprites: js/data/animalSprites.js (gerado) + assets/animals/<sheet>.png.
//
// Nem todo animal está em todo bioma (como as plantas). Habitat = onde o animal NASCE e por onde ANDA:
//   biomes: biomas permitidos (FOREST, MEADOW, ROCKY, BEACH, CLEARING)       near: { water: 'any'|'fresh'|'sea', max: tiles }
//   on: tipo de chão onde fica ('land' terra firme, 'shore' areia na beira d'água, 'water' dentro d'água rasa de lago, 'perch' poleiro)
// Horário (activity): 'day' | 'night' | 'twilight' (sai no fim da tarde e de manhã cedo). Fora do horário o animal DESCANSA
// (pose de descanso: jabuti recolhido, coruja dormindo, morcego pendurado, gato enrolado). A Fase 3 liga isso ao relógio;
// por enquanto o jogo é sempre de dia, e a tecla N simula a noite.
//
// behavior: 'walker' anda no chão | 'hopper' pula | 'wader' anda na beira e voa se assustado | 'flyer' pousa e voa | 'swimmer' nada
// flee: como reage ao jogador: 'hide' (recolhe e fica parado), 'run' (corre para longe), 'hop', 'fly' (voa e pousa longe), 'dive' (afunda)
// density: animais por 10.000 tiles de terra no mapa (200x200 tem ~16 mil tiles de terra; 400x400 ~60 mil)
// anims: nome -> { frames: [nomes de quadro], fps } (quadros de js/data/animalSprites.js)
// Pose em terra, voo de quatro fases, entrada na água e secagem.
function riverBirdAnims(){return {
 idle:{frames:['idle'],fps:1},rest:{frames:['idle'],fps:1},alert:{frames:['alert'],fps:1},
 walk:{frames:['idle'],fps:1},run:{frames:['idle'],fps:1},fly:{frames:['fly0','fly1','fly2','fly3'],fps:8},
 dive:{frames:['dive'],fps:1},swim:{frames:['swim0','swim1'],fps:5},eat:{frames:['eat'],fps:1},dry:{frames:['dry'],fps:1}
};}
export const ANIMALS = {
  jabuti: {
    label: 'Jabuti-piranga', sheet: 'jabuti', behavior: 'walker', activity: 'twilight', flee: 'hide',
    habitat: { biomes: ['MEADOW', 'CLEARING', 'FOREST'], forestEdge: true, on: 'land', mainOnly: true }, density: 5, group: [1, 1],
    speed: 7, fear: 44, home: 160, foot: [12, 4],
    anims: { walk: { frames: ['walk0', 'walk1', 'walk2', 'walk3'], fps: 3 }, idle: { frames: ['idle'], fps: 1 }, rest: { frames: ['hide'], fps: 1 },
             hide: { frames: ['hide'], fps: 1 }, eat: { frames: ['eat', 'idle'], fps: 1.2 }, look: { frames: ['look'], fps: 1 } },
    idles: ['idle', 'eat', 'look'],
    young: { sheet: 'jabuti_f', chance: 0.25, label: 'Filhote de jabuti', speed: 6 },
    text: 'Um jabuti de casco escuro e manchas amarelas. As patas e a cabeça têm escamas vermelhas. Anda devagar, comendo folhas e frutas caídas.',
    restText: 'O jabuti está recolhido no casco, quieto. Ele sai no começo da manhã e no fim da tarde.',
  },
  teiu: {
    label: 'Teiú', sheet: 'teiu', behavior: 'walker', activity: 'day', flee: 'run', swims: true,   // A1: nada em rio, vau e lago (foge pela água)
    habitat: { biomes: ['MEADOW', 'CLEARING', 'BEACH', 'ROCKY'], on: 'land' }, density: 4, group: [1, 1],
    speed: 16, runSpeed: 70, fear: 70, home: 220, foot: [14, 4],
    anims: { walk: { frames: ['walk0', 'walk1', 'walk2', 'walk3'], fps: 8 }, idle: { frames: ['idle'], fps: 1 }, tongue: { frames: ['tongue0', 'tongue1', 'idle'], fps: 6 },
             bask: { frames: ['bask'], fps: 1 }, eat: { frames: ['eat', 'idle'], fps: 2 }, rest: { frames: ['bask'], fps: 1 } },
    idles: ['idle', 'tongue', 'bask', 'eat'],
    text: 'Um teiú grande, preto com faixas claras. Toma sol nas pedras e some num instante quando se assusta. Come ovos e frutas.',
    restText: 'O teiú está quieto, escondido. Só sai com o sol forte.',
  },
  cururu: {
    label: 'Sapo-cururu', sheet: 'cururu', behavior: 'hopper', activity: 'night', flee: 'hop',
    habitat: { biomes: ['MEADOW', 'FOREST', 'CLEARING', 'BEACH'], near: { water: 'fresh', max: 4 }, on: 'land' }, density: 10, group: [1, 3],
    speed: 0, hop: 22, fear: 30, home: 70, foot: [8, 3],
    anims: { idle: { frames: ['idle'], fps: 1 }, hop: { frames: ['hop0', 'hop1', 'hop1', 'hop2'], fps: 8 }, call: { frames: ['call0', 'call1', 'call0', 'idle'], fps: 3 },
             rest: { frames: ['idle'], fps: 1 } },
    idles: ['idle', 'call'], dayIdles: ['idle'], callSeasons: FROG_CALL_SEASONS,
    text: 'Um sapo-cururu gordo e cheio de verrugas. As glândulas atrás dos olhos têm veneno: melhor não pegar.',
    restText: 'Um sapo-cururu parado na beira da água, esperando a noite.',
  },
  girino: {
    label: 'Girinos', sheet: 'girino', behavior: 'swimmer', activity: 'any', flee: 'dive',
    habitat: { on: 'water', near: { water: 'fresh', max: 2 } }, density: 6, group: [3, 5], seasons: TADPOLE_SEASONS,
    speed: 9, fear: 26, home: 40, foot: [4, 2],
    anims: { swim: { frames: ['swim0', 'swim1', 'swim2', 'swim1'], fps: 7 }, idle: { frames: ['swim1'], fps: 1 }, rest: { frames: ['swim1'], fps: 1 } },
    idles: ['idle'],
    text: 'Girinos de sapo-cururu nadando na água rasa, perto da margem.',
  },
  sanhaco: {
    label: 'Sanhaço-do-coqueiro', sheet: 'sanhaco', behavior: 'flyer', activity: 'day', flee: 'fly',
    habitat: { biomes: ['MEADOW', 'CLEARING', 'BEACH', 'FOREST'], nearTree: ['coco_4', 'siri_4', 'banana_4', 'tree_fruit', 'coco_3'], on: 'land' }, density: 9, group: [2, 4],
    speed: 0, hop: 10, flySpeed: 90, fear: 50, home: 120, foot: [4, 2], alt: 26,
    anims: { idle: { frames: ['idle'], fps: 1 }, flick: { frames: ['flick', 'idle'], fps: 4 }, hop: { frames: ['hop0', 'hop1'], fps: 8 },
             peck: { frames: ['peck0', 'peck1', 'peck0', 'idle'], fps: 6 }, fly: { frames: ['fly0', 'fly1', 'fly2', 'fly1'], fps: 12 }, rest: { frames: ['idle'], fps: 1 } },
    idles: ['idle', 'flick', 'peck', 'hop'],
    text: 'Um sanhaço-do-coqueiro, verde-acinzentado, beliscando frutas maduras. Espalha as sementes da siriguela por aí.',
  },
  garca: {
    label: 'Garça-branca', sheet: 'garca', behavior: 'wader', activity: 'day', flee: 'fly',
    habitat: { on: 'shore', near: { water: 'any', max: 1 } }, density: 3, group: [1, 1],
    speed: 9, flySpeed: 70, fear: 80, home: 260, foot: [8, 3], alt: 40,
    anims: { walk: { frames: ['walk0', 'walk1', 'walk2', 'walk3'], fps: 3 }, idle: { frames: ['idle'], fps: 1 }, fish: { frames: ['aim', 'aim', 'strike', 'aim', 'idle'], fps: 3 },
             fly: { frames: ['fly0', 'fly1', 'fly2', 'fly3'], fps: 5 }, rest: { frames: ['idle'], fps: 1 } },
    idles: ['idle', 'fish', 'idle'],
    text: 'Uma garça-branca, alta e imóvel na beira da água, esperando um peixe ou um sapo passar.',
  },
  coruja: {
    label: 'Coruja-suindara', sheet: 'coruja', behavior: 'flyer', activity: 'night', flee: 'fly',
    habitat: { on: 'perch', perch: ['tree_stump', 'rock_l', 'tree_dead', 'hive_quiet'] }, density: 2, group: [1, 1],
    speed: 0, hop: 0, flySpeed: 60, fear: 40, home: 400, foot: [6, 2], alt: 30,
    anims: { idle: { frames: ['idle'], fps: 1 }, look: { frames: ['look', 'idle'], fps: 0.8 }, rest: { frames: ['sleep'], fps: 1 },
             fly: { frames: ['fly0', 'fly1', 'fly2', 'fly3'], fps: 6 } },
    idles: ['idle', 'look'],
    text: 'Uma coruja-suindara, de rosto branco em forma de coração. Caça ratos à noite, voando sem fazer barulho.',
    restText: 'A coruja dorme de olhos fechados. Ela sai para caçar quando escurece.',
    extras: { pellet: 0.6 },
  },
  morcego: {
    label: 'Morcego', sheet: 'morcego', behavior: 'flyer', activity: 'night', flee: 'fly',
    habitat: { on: 'perch', perch: ['tree_dead', 'tree_giant'], hang: true }, density: 3, group: [1, 3],
    speed: 0, hop: 0, flySpeed: 80, fear: 36, home: 300, foot: [6, 2], alt: 34,
    anims: { rest: { frames: ['hang0', 'hang0', 'hang1'], fps: 1 }, idle: { frames: ['hang0'], fps: 1 }, fly: { frames: ['fly0', 'fly1', 'fly2', 'fly1'], fps: 10 } },
    idles: ['idle'],
    text: 'Um morcego frugívoro pendurado de cabeça para baixo. À noite ele visita as bananeiras e os coqueiros em flor.',
    restText: 'Um morcego dorme pendurado, enrolado nas asas.',
  },
  gato: {
    label: 'Gato-do-mato', sheet: 'gato', familiar: { foods:['file_peixe'], range:90, comfort:25, gain:18 }, behavior: 'walker', activity: 'night', flee: 'run',
    habitat: { biomes: ['FOREST'], on: 'land', mainOnly: true }, density: 1, min: { 200: 3, 400: 5 }, group: [1, 1],   // A1: era raro demais (1 por mapa)
    speed: 22, runSpeed: 95, fear: 110, home: 400, foot: [14, 4],
    anims: { walk: { frames: ['walk0', 'walk1', 'walk2', 'walk3'], fps: 6 }, idle: { frames: ['alert'], fps: 1 }, sit: { frames: ['sit'], fps: 1 },
             stalk: { frames: ['stalk'], fps: 1 }, run: { frames: ['run', 'walk1'], fps: 8 }, rest: { frames: ['sleep'], fps: 1 } },
    idles: ['sit', 'stalk', 'idle'],
    text: 'Um gato-do-mato, pequeno e pintado. Olha você por um instante e some entre as árvores.',
    restText: 'Um gato-do-mato enrolado, dormindo. Melhor deixar quieto.',
  },
  // ---- Caatinga (0.2.0; zonas do gerador v3). Só nascem em BIOME.CAATINGA; a densidade é por 10.000 tiles de Caatinga ----
  sarue: {
    label: 'Saruê', sheet: 'sarue', behavior: 'walker', activity: 'night', flee: 'run',
    habitat: { biomes: ['CAATINGA'], on: 'land' }, density: 7, group: [1, 1],
    shelter: { range: 420, when: 'day', rain: true },                      // 0.2.2: dorme de dia na toca
    speed: 14, runSpeed: 62, fear: 64, home: 260, foot: [14, 4],
    anims: { walk: { frames: ['walk0', 'walk1', 'walk2', 'walk3'], fps: 7 }, idle: { frames: ['idle'], fps: 1 }, sniff: { frames: ['sniff', 'idle'], fps: 2 }, eat: { frames: ['eat', 'idle'], fps: 2 },
             look: { frames: ['look'], fps: 1 }, hiss: { frames: ['hiss'], fps: 1 }, run: { frames: ['walk0', 'walk2'], fps: 10 }, rest: { frames: ['sleep'], fps: 1 } },
    idles: ['idle', 'sniff', 'eat', 'look'],
    text: 'Um saruê de pelo cinza e focinho comprido. Fuça o chão atrás de frutos, insetos e ovos, sempre de noite.',
    restText: 'Um saruê dormindo, enrodilhado à sombra. Só acorda à noite.',
  },
  tatu_bola: {
    label: 'Tatu-bola', sheet: 'tatu_bola', behavior: 'walker', activity: 'twilight', flee: 'hide',
    habitat: { biomes: ['CAATINGA'], on: 'land' }, density: 7, group: [1, 1],
    shelter: { range: 320, rain: true },                                   // 0.2.2: só na chuva
    speed: 9, fear: 52, home: 200, foot: [12, 4],
    anims: { walk: { frames: ['walk0', 'walk1', 'walk2', 'walk3'], fps: 5 }, idle: { frames: ['idle'], fps: 1 }, sniff: { frames: ['sniff', 'idle'], fps: 2 }, alert: { frames: ['alert'], fps: 1 },
             hide: { frames: ['ball'], fps: 1 }, rest: { frames: ['ball'], fps: 1 } },
    idles: ['idle', 'sniff', 'alert'],
    text: 'Um tatu-bola, o bicho que se enrola numa bolinha de couraça quando se assusta. Cava o chão seco atrás de formigas.',
    restText: 'O tatu-bola está enrolado numa bola. Espere um pouco: ele desenrola.',
  },
  calango: {
    label: 'Calango', sheet: 'calango', behavior: 'walker', activity: 'day', flee: 'run',
    habitat: { biomes: ['CAATINGA'], on: 'land' }, density: 14, group: [1, 2],
    shelter: { range: 360, when: 'night', rain: true },                    // 0.2.2: à noite e na chuva
    speed: 20, runSpeed: 115, fear: 46, home: 150, foot: [10, 3],
    anims: { walk: { frames: ['walk0', 'walk1', 'walk2', 'walk3'], fps: 12 }, idle: { frames: ['idle'], fps: 1 }, display: { frames: ['display', 'display_low'], fps: 2.5 }, alert: { frames: ['alert'], fps: 1 },
             run: { frames: ['sprint', 'walk1'], fps: 10 }, rest: { frames: ['idle'], fps: 1 } },
    idles: ['idle', 'display', 'alert'],
    text: 'Um calango vigiando o chão quente. Balança o corpo como quem faz flexão e sai correndo num instante.',
    restText: 'Um calango parado, esperando o sol voltar.',
  },
  // Perigosos (behavior 'ambush'): não andam; avisam antes de atacar. ambush = distâncias (px), tempos (s) e dose de veneno. Ver js/systems/fauna.js (updateAmbush).
  cascavel: {
    label: 'Cascavel', sheet: 'cascavel', behavior: 'ambush', activity: 'any', flee: 'none',
    habitat: { biomes: ['CAATINGA'], on: 'land', under: ['lajedo_toca', 'lajedo_toca_b', 'pedra_fresta', 'pedra_fresta_b'], underShare: 0.6 }, density: 5, group: [1, 1],
    speed: 0, fear: 0, home: 40, foot: [24, 5],
    ambush: { warn: 92, rattle: 66, strike: 36, windup: 1.4, strikeT: 0.35, recoilT: 0.7, cooldown: 5, dose: 55, warnText: 'Um chocalho! Uma cascavel avisa: afaste-se devagar.', biteText: 'A cascavel picou você! Está envenenado: descanse, coma e não se esforce (andar pode).' },
    anims: { idle: { frames: ['coil'], fps: 1 }, rest: { frames: ['coil'], fps: 1 }, alert: { frames: ['alert'], fps: 1 }, rattle: { frames: ['rattle', 'alert'], fps: 9 }, strike: { frames: ['strike'], fps: 1 }, recoil: { frames: ['recoil'], fps: 1 } },
    idles: ['idle'],
    text: 'Uma cascavel enrodilhada. Se o chocalho soar, é o último aviso: dê a volta. A picada envenena.',
    restText: 'Uma cascavel enrodilhada à sombra. Melhor dar a volta.',
  },
  escorpiao: {
    label: 'Escorpião', sheet: 'escorpiao', behavior: 'ambush', activity: 'any', flee: 'none',
    habitat: { biomes: ['CAATINGA'], on: 'land', under: ['rock_s', 'rock_m', 'rock_l', 'lajedo', 'lajedo_toca', 'lajedo_toca_b', 'pedra_fresta', 'pedra_fresta_b', 'tronco_seco', 'cacto_morto'] }, density: 8, group: [1, 1],
    speed: 0, fear: 0, home: 30, foot: [14, 4],
    ambush: { hidden: true, reveal: 46, warn: 46, rattle: 46, strike: 22, windup: 0.9, strikeT: 0.25, recoilT: 0.6, cooldown: 4, dose: 25, warnText: 'Um escorpião saiu de baixo da pedra! Afaste-se.', biteText: 'O escorpião ferroou você. Está envenenado: descanse, coma e não se esforce (andar pode).' },
    anims: { idle: { frames: ['rest'], fps: 1 }, rest: { frames: ['rest'], fps: 1 }, alert: { frames: ['alert'], fps: 1 }, rattle: { frames: ['alert', 'idle'], fps: 4 }, strike: { frames: ['sting'], fps: 1 }, recoil: { frames: ['idle'], fps: 1 } },
    idles: ['idle'],
    text: 'Um escorpião amarelo, de pinças erguidas. A ferroada envenena.',
    restText: 'Um escorpião quieto sob a pedra.',
  },
  // Acrescentar novas espécies no fim: preserva IDs, RNG e posições dos saves antigos.
  cachorro_do_mato: {
    label:'Cachorro-do-mato', sheet:'cachorro_do_mato', directionalOnly:true, behavior:'walker', activity:'twilight', flee:'run',
    habitat:{biomes:['FOREST','MEADOW','CLEARING','CAATINGA'],forestEdge:true,on:'land',mainOnly:true},
    density:1.2,min:{200:2,400:4},group:[1,1],speed:24,runSpeed:86,fear:95,home:420,foot:[16,5],
    familiar:{foods:['carne_ave','garca_carne','carne_teiu','carne_sapo','carne_jabuti','carne_veado'],range:108,comfort:24,gain:22},
    anims:{walk:{frames:['walk0','walk1','walk2','walk3'],fps:6},run:{frames:['walk0','walk1','walk2','walk3'],fps:10},idle:{frames:['idle'],fps:1},rest:{frames:['idle'],fps:1}},
    idles:['idle'],
    text:'Um cachorro-do-mato de pelo cinza e focinho estreito. Investiga os arredores, atento a ruídos.',
    restText:'Um cachorro-do-mato quieto, descansando no território.',
  },
  uca: {
    label:'Caranguejo-uçá',sheet:'uca',behavior:'crab',activity:'any',flee:'burrow',
    habitat:{biomes:['MANGUE'],on:'land'},density:0,group:[1,1],
    speed:15,runSpeed:58,fear:64,home:28,foot:[6,3],
    anims:{idle:{frames:['idle'],fps:1},walk:{frames:['walk0','walk1','walk2','walk3'],fps:8},
      flee:{frames:['walk0','walk1','walk2','walk3'],fps:14},eat:{frames:['eat','idle'],fps:2},rest:{frames:['idle'],fps:1}},
    idles:['idle','eat'],text:'Um caranguejo de carapaça escura e patas avermelhadas. Procura folhas na lama e corre de lado para a própria toca quando assustado.',
  },

  guaiamum:{
    label:'Guaiamum',sheet:'guaiamum',behavior:'crab',activity:'any',flee:'burrow',
    habitat:{biomes:['MANGUE'],on:'land'},density:0,group:[1,1],
    speed:18,runSpeed:53,fear:72,home:28,foot:[7,4],crab:{roam:[9,15],quiet:5,range:19,food:'carne_guaiamum'},
    anims:{idle:{frames:['idle'],fps:1},walk:{frames:['walk0','walk1','walk2','walk3'],fps:7},flee:{frames:['walk0','walk1','walk2','walk3'],fps:12},eat:{frames:['eat','idle'],fps:2},rest:{frames:['idle'],fps:1}},
    idles:['idle','eat'],text:'Caranguejo azulado, maior que o uçá. Vive na terra mais alta junto ao manguezal, com sua própria toca.'
  },
  aratu:{
    label:'Aratu',sheet:'aratu',behavior:'crab',activity:'any',flee:'climb',
    habitat:{biomes:['MANGUE'],on:'land'},density:0,group:[1,1],
    speed:25,runSpeed:77,fear:78,home:28,foot:[5,3],crab:{roam:[7,13],quiet:4,range:22,food:'carne_aratu',climb:17},
    anims:{idle:{frames:['idle'],fps:1},walk:{frames:['walk0','walk1','walk2','walk3'],fps:11},flee:{frames:['walk0','walk1','walk2','walk3'],fps:16},eat:{frames:['eat','idle'],fps:3},rest:{frames:['idle'],fps:1}},
    idles:['idle','eat'],text:'Pequeno caranguejo avermelhado e ágil. Escala raízes do mangue quando percebe perigo ou água subindo.'
  },
  gralha_azul: {
    label:'Gralha-azul',sheet:'gralha_azul',behavior:'flyer',activity:'day',flee:'fly',
    habitat:{on:'land',cold:[2,3,4],coldTrees:true},density:4,group:[2,4],
    speed:0,hop:13,flySpeed:112,fear:72,home:210,foot:[5,3],alt:32,
    anims:{idle:{frames:['idle'],fps:1},flick:{frames:['look','idle'],fps:2},hop:{frames:['hop0','hop1'],fps:8},peck:{frames:['peck0','peck1','idle'],fps:5},fly:{frames:['fly0','fly1','fly2','fly1'],fps:9},rest:{frames:['rest'],fps:1}},
    idles:['idle','flick'],
    text:'Uma gralha-azul de cabeça negra. Vasculha o solo junto às araucárias, procura pinhões e alerta o bando ao perceber perigo.',
  },
  veado_campeiro:{
    label:'Veado-campeiro',sheet:'veado_campeiro',femaleSheet:'veado_campeiro_f',behavior:'walker',activity:'twilight',flee:'run',
    habitat:{on:'land',cold:[2,3],openCold:true},density:2,group:[3,5],herd:true,
    speed:22,runSpeed:108,fear:112,home:300,foot:[20,7],
    anims:{idle:{frames:['idle'],fps:1},look:{frames:['look'],fps:1},walk:{frames:['walk0','walk1','walk2','walk3'],fps:6},run:{frames:['run0','run1','run2','run3'],fps:10},eat:{frames:['eat','idle'],fps:1.4},rest:{frames:['rest'],fps:1}},
    idles:['look','idle'],text:'Um cervo dos campos de altitude. Pasteja em pequenos grupos; os machos têm galhadas. Ao menor sinal de perigo, o grupo dispara.',
  },
  graxaim_do_campo:{
    label:'Graxaim-do-campo',sheet:'graxaim_do_campo',behavior:'walker',activity:'twilight',flee:'run',
    habitat:{on:'land',cold:[2,3],openCold:true},density:1,group:[1,1],
    speed:25,runSpeed:90,fear:105,home:450,foot:[16,5],
    anims:{idle:{frames:['idle'],fps:1},look:{frames:['look'],fps:1},walk:{frames:['walk0','walk1','walk2','walk3'],fps:7},
      run:{frames:['run0','run1','run2','run3'],fps:11},eat:{frames:['eat','idle'],fps:2},rest:{frames:['rest'],fps:1}},
    idles:['look','idle'],
    text:'Um graxaim de pelagem acinzentada e cauda espessa. Percorre os campos frios à procura de frutos, insetos e pequenas presas; evita aproximações bruscas.',
    restText:'Um graxaim repousa no campo. Mesmo quieto, permanece atento aos arredores.',
  },
  pinguim_magalhaes:{
    label:'Pinguim-de-magalhães',sheet:'pinguim_magalhaes',behavior:'penguin',activity:'day',flee:'run',swims:true,
    habitat:{on:'land',cold:[1],marineCoast:true},density:2,group:[3,5],speed:18,runSpeed:37,swimSpeed:66,fear:75,home:260,foot:[11,5],
    anims:{idle:{frames:['idle'],fps:1},look:{frames:['look'],fps:1},walk:{frames:['walk0','walk1','walk2','walk3'],fps:6},
      run:{frames:['walk0','walk1','walk2','walk3'],fps:10},rest:{frames:['rest'],fps:1},eat:{frames:['preen','idle'],fps:2},
      swim:{frames:['swim0','swim1','swim2','swim3'],fps:8}},
    idles:['idle','look','eat'],text:'Um pinguim-de-magalhães de duas faixas escuras no peito. Visita a costa fria em parte do ano; caminha em grupo e procura peixes no mar.',
    restText:'Um pinguim repousa na costa, perto de outros visitantes sazonais.',
  },
  jiboia:{
    label:'Jiboia',sheet:'jiboia',behavior:'serpent',activity:'any',flee:'run',
    habitat:{on:'land',biomes:['FOREST','CLEARING','MEADOW','CAATINGA']},density:1,group:[1,1],
    speed:17,runSpeed:39,fear:56,home:300,foot:[12,6],
    anims:{idle:{frames:['idle'],fps:1},rest:{frames:['idle'],fps:1},
      walk:{frames:['walk0','walk1','walk2','walk3'],fps:6},run:{frames:['walk0','walk1','walk2','walk3'],fps:10},
      alert:{frames:['alert'],fps:1},strike:{frames:['strike'],fps:1},
      constrict:{frames:['constrict'],fps:1},digest:{frames:['digest'],fps:1}},
    idles:['idle'],text:'Uma jiboia de manchas castanhas. Espera pequenas presas e as imobiliza pelo aperto do corpo; não tem peçonha.',
  },
  onca:{
    label:'Onça-pintada',sheet:'onca',behavior:'bigcat',directionalOnly:true,activity:'any',flee:'run',swims:true,
    habitat:{on:'land',biomes:['FOREST','CLEARING','MEADOW','CAATINGA']},density:0,group:[1,1],
    speed:32,runSpeed:116,fear:110,home:520,foot:[24,10],anims:{idle:{frames:['idle'],fps:1}},idles:['idle'],
    text:'Um grande felino de corpo robusto, com rosetas na pelagem. Caça de tocaia e atravessa rios de água doce.'
  },
  sucuarana:{
    label:'Suçuarana',sheet:'sucuarana',behavior:'bigcat',directionalOnly:true,activity:'any',flee:'run',swims:true,
    habitat:{on:'land',biomes:['FOREST','CLEARING','MEADOW','CAATINGA','ROCKY']},density:0,group:[1,1],
    speed:35,runSpeed:124,fear:120,home:500,foot:[22,9],anims:{idle:{frames:['idle'],fps:1}},idles:['idle'],
    text:'Um felino ágil de pelagem parda e cauda longa. Desloca-se silenciosamente e caça pequenas e médias presas.'
  },
  // Acrescentada por último: preserva IDs da fauna anterior.
  capivara:{
    label:'Capivara',sheet:'capivara',behavior:'capybara',activity:'any',flee:'run',swims:true,herd:true,
    habitat:{on:'land',freshwater:true},density:0,group:[3,5],speed:23,runSpeed:92,swimSpeed:63,fear:120,home:260,foot:[22,8],
    young:{sheet:'capivara_f',label:'Filhote de capivara',chance:0,speed:18,runSpeed:68,swimSpeed:48,foot:[14,6],hp:2},
    anims:{idle:{frames:['idle'],fps:1},look:{frames:['look'],fps:1},walk:{frames:['walk0','walk1','walk2','walk3'],fps:6},
      run:{frames:['run0','run1','run2','run3'],fps:10},eat:{frames:['eat','idle'],fps:1.5},rest:{frames:['rest'],fps:1},
      swim:{frames:['swim0','swim1','swim2','swim3'],fps:6}},
    idles:['look','idle'],text:'Uma capivara de pelo castanho. Pastam em grupos nas margens e procuram abrigo na água doce quando ameaçadas.',
    restText:'Uma capivara repousa perto da água, em companhia do grupo.'
  },
  jacare:{
    label:'Jacaré-de-papo-amarelo',sheet:'jacare',behavior:'caiman',activity:'any',flee:'run',swims:true,herd:true,
    habitat:{on:'land',freshwater:true},density:0,group:[3,4],speed:20,runSpeed:75,swimSpeed:70,fear:85,home:350,foot:[34,10],
    young:{sheet:'jacare_f',label:'Filhote de jacaré',chance:0,speed:16,runSpeed:55,swimSpeed:52,foot:[20,6],hp:3},
    anims:{idle:{frames:['idle'],fps:1},alert:{frames:['alert'],fps:1},walk:{frames:['walk0','walk1','walk2','walk3'],fps:6},
      run:{frames:['run0','run1','run2','run3'],fps:9},bite:{frames:['bite'],fps:1},rest:{frames:['rest'],fps:1},
      swim:{frames:['swim0','swim1','swim2','swim3'],fps:5}},
    idles:['idle'],text:'Um jacaré de focinho largo e dorso escamoso. Observe de longe, principalmente na água.',
    restText:'Um jacaré repousa na margem.'
  },
  sucuri:{
    label:'Sucuri-verde',sheet:'sucuri',behavior:'anaconda',activity:'any',flee:'run',swims:true,herd:true,
    habitat:{on:'land',freshwater:true},density:0,group:[3,3],speed:15,runSpeed:39,swimSpeed:56,fear:65,home:360,foot:[20,7],
    young:{sheet:'sucuri_f',label:'Filhote de sucuri',chance:0,speed:13,runSpeed:31,swimSpeed:42,foot:[12,5],hp:3},
    anims:{idle:{frames:['idle'],fps:1},walk:{frames:['walk0','walk1','walk2','walk3'],fps:6},run:{frames:['walk0','walk1','walk2','walk3'],fps:9},
      swim:{frames:['walk0','walk1','walk2','walk3'],fps:6},alert:{frames:['alert'],fps:1},constrict:{frames:['constrict'],fps:1},digest:{frames:['digest'],fps:1},rest:{frames:['idle'],fps:1}},
    idles:['idle'],text:'Uma sucuri-verde de manchas escuras. Nada em água doce e captura presas por constrição, sem peçonha.'
  },
  lontra:{
    label:'Lontra-neotropical',sheet:'lontra',behavior:'riverHunter',activity:'any',flee:'run',swims:true,herd:true,
    habitat:{on:'land',freshwater:true},density:0,group:[3,3],speed:26,runSpeed:70,swimSpeed:64,fear:85,home:360,foot:[14,6],
    young:{sheet:'lontra_f',label:'Filhote de lontra',chance:0,speed:20,runSpeed:48,swimSpeed:42,foot:[9,4],hp:2},
    anims:{idle:{frames:['idle'],fps:1},rest:{frames:['idle'],fps:1},walk:{frames:['walk0','walk1','walk2','walk3'],fps:6},run:{frames:['walk0','walk1','walk2','walk3'],fps:10},swim:{frames:['swim0','swim1','swim2','swim3'],fps:7},dive:{frames:['swim1'],fps:1},alert:{frames:['alert'],fps:1},eat:{frames:['eat'],fps:1},drink:{frames:['drink'],fps:1}},
    idles:['idle'],text:'Uma lontra de pelagem castanha e cauda longa, procurando peixes na água doce.'
  },
  martim_pescador:{
    label:'Martim-pescador-verde',sheet:'martim_pescador',behavior:'riverHunter',activity:'day',flee:'fly',swims:true,herd:true,
    habitat:{on:'land',freshwater:true},density:0,group:[3,3],speed:8,runSpeed:18,swimSpeed:15,flySpeed:115,alt:34,fear:74,home:310,foot:[5,3],
    young:{sheet:'martim_pescador_f',label:'Filhote de martim-pescador',chance:0,speed:6,runSpeed:13,swimSpeed:12,flySpeed:80,foot:[4,2],hp:1},
    anims:riverBirdAnims(),idles:['idle'],text:'Uma pequena ave de bico comprido, que mergulha rapidamente para pescar e retorna à margem.'
  },
  biguatinga:{
    label:'Biguatinga',sheet:'biguatinga',behavior:'riverHunter',activity:'day',flee:'fly',swims:true,herd:true,
    habitat:{on:'land',freshwater:true},density:0,group:[3,3],speed:12,runSpeed:22,swimSpeed:40,flySpeed:85,alt:42,fear:82,home:360,foot:[8,3],
    young:{sheet:'biguatinga_f',label:'Filhote de biguatinga',chance:0,speed:9,runSpeed:15,swimSpeed:29,flySpeed:60,foot:[6,2],hp:1},
    anims:riverBirdAnims(),idles:['idle'],text:'Uma ave de pescoço longo. Nada, mergulha para pescar e estende as asas para secá-las.'
  },
};

// objetos estáticos que acompanham animais (decorativos, sem colisão): ninho de jabuti, ovos, egagrópilo de coruja, cordão de ovos de sapo
export const FAUNA_PROPS = {
  oyster_bed:{sheet:'ostra',frame:'full',label:'Banco de ostras',text:'Ostras fixadas junto à margem. Colha apenas as maiores na maré baixa; as pequenas permanecem.'},
  guaiamum_burrow:{sheet:'guaiamum',frame:'den',label:'Toca de guaiamum',text:'Uma abertura maior na terra alta, refúgio de um guaiamum.'},
  uca_burrow:{sheet:'uca',frame:'den',label:'Toca de uçá',text:'Uma abertura na lama. O caranguejo pode estar abrigado da maré; não dá para capturá-lo dentro da toca.'},
  jabuti_nest: { sheet: 'jabuti_f', frame: 'nest', label: 'Ninho de jabuti', text: 'Ovos brancos e redondos enterrados pela metade na terra revirada. Um jabuti fez o ninho aqui.' },
  cururu_eggs: { sheet: 'girino', frame: 'eggs', label: 'Ovos de sapo', text: 'Um cordão gelatinoso cheio de pontinhos pretos: ovos de sapo-cururu.' },
  owl_egg: { sheet: 'coruja', frame: 'egg', nest: 'prop_ninho_coruja_a', label: 'Ovo de coruja', text: 'Um ovo branco e redondo, no ninho que a coruja fez no toco, ao pé do poleiro.' },
  calango_ninho: { img: 'prop_calango_ninho_a', label: 'Ninho de calango', text: 'Terra mexida num cantinho: um calango enterrou os ovos aqui, na estação das chuvas. Dá para cavar com uma pá.' },
  toca_chao: { img: 'prop_toca_chao_a', label: 'Toca', text: 'Uma toca cavada no chão seco. Algum bicho mora aqui, ou morava.' },
  owl_pellet: { sheet: 'coruja', frame: 'pellet', label: 'Bolota de pelos', text: 'Uma bolota de pelos com ossinhos dentro. Uma coruja mora por perto.' },
};
