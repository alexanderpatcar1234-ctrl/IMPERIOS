'use strict';
/* ---------------- datos ---------------- */
const CFG = { gm: 'skirmish', diff: 'normal', map: 'pradera', rand: false,
  // partida personalizada: ranura 0 = tú; las demás son bots que se pueden añadir/quitar, con equipo y dificultad propios
  slots: [{ on: true, team: 1, diff: 'normal', civ: 'lobo' }, { on: true, team: 1, diff: 'normal', civ: 'lobo' }, { on: true, team: 2, diff: 'normal', civ: 'lobo' }, { on: true, team: 2, diff: 'normal', civ: 'lobo' }, { on: false, team: 3, diff: 'normal', civ: 'lobo' }, { on: false, team: 4, diff: 'normal', civ: 'lobo' }] };
const SLOT_SPOTS = ['SW', 'NW', 'NE', 'SE', 'W', 'E'];
const SLOT_BOTS = [null, { name: 'La Dama Sayra', t: 2, k: 4, n: 2, atk: 300 }, { name: 'El Barón Corvo', t: 3, k: 0, n: 0, atk: 240 }, { name: 'El General Brunco', t: 4, k: 2, n: 1, atk: 285 },
  { name: 'Lord Aldren', t: 3, k: 1, n: 1, atk: 270 }, { name: 'La Reina Kuntur', t: 2, k: 3, n: 2, atk: 310 }];
function buildSolo() {                                   // arma la lista de jugadores a partir de la pantalla de partida personalizada
  const ids = CFG.slots.map((s, i) => i).filter(i => i === 0 || CFG.slots[i].on);
  const spots = SLOT_SPOTS.slice(); if (CFG.rand) for (let i = spots.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [spots[i], spots[j]] = [spots[j], spots[i]]; }
  return ids.map((i, n) => {
    const q = CFG.slots[i], b = SLOT_BOTS[i];
    return i === 0 ? { spot: spots[n], ally: q.team, name: 'Tú', civ: q.civ || 'lobo' } : { spot: spots[n], ally: CFG.gm === 'zombies' ? CFG.slots[0].team : q.team, name: b.name, civ: q.civ || 'lobo', bd: q.diff, bot: { t: b.t, k: b.k, n: b.n, atk: b.atk } };
  });
}
/* ---------------- tipos de mapa ---------------- */
const THEMES = {
  pradera:  { name: 'PRADERA',  desc: 'Hierba, bosques y flores', sw: '#5ba53b', base: ['#7cc24c', '#5ba53b', '#3f862a'], blades: ['rgba(28,92,36,.45)', 'rgba(46,128,48,.42)', 'rgba(96,172,62,.40)', 'rgba(150,206,84,.36)', 'rgba(20,70,30,.35)'], bladeN: 5200, rip: 0,
    patch: ['rgba(120,98,60,.40)', 'rgba(40,60,30,.30)'], blotch: ['rgba(210,240,130,.10)', 'rgba(18,70,30,.12)'], tuft: ['#2c6a22', '#3d8a2e', '#69b647'], bush: ['#2f7a2a', '#3d9234', '#56ad43'], berry: '#d8403a', flowers: ['#f2d24a', '#f4f0e6', '#e6586a', '#b48ae6'], stem: '#2f7a2a', cap: '#c0462c', rock: ['#8d9088', '#b5b8b0'],
    bank: '#9e8456', water: ['#266996', '#3685b8', 'rgba(180,235,255,.35)'], plateau: '#79ad45', mini: '#5a9a34', mix: [0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 2, 0, 1, 3, 0] },
  desierto: { name: 'DESIERTO', desc: 'Dunas rojizas, cactus y palmeras', sw: '#d29a50', base: ['#e2b068', '#d29a50', '#b97d3a'], blades: ['rgba(170,110,50,.30)', 'rgba(206,150,78,.30)', 'rgba(236,196,120,.30)', 'rgba(250,225,160,.28)', 'rgba(140,86,40,.26)'], bladeN: 1500, rip: 300, ripC: ['rgba(255,226,150,.30)', 'rgba(130,70,28,.20)'],
    patch: ['rgba(120,70,30,.35)', 'rgba(250,230,170,.25)'], blotch: ['rgba(255,226,150,.14)', 'rgba(120,60,20,.14)'], tuft: ['#8a6a2c', '#a98a3c', '#c9ae5a'], bush: ['#7a6a34', '#9a8a4a', '#b8aa62'], berry: '#b8452c', flowers: ['#e9d3a0', '#d9774a', '#f0c060', '#e8b0c0'], stem: '#8a6a2c', cap: '#b88a54', rock: ['#a87a52', '#cfa070'],
    bank: '#c9a463', water: ['#1e7f8a', '#3aa6b0', 'rgba(210,250,250,.35)'], plateau: '#d6b274', mini: '#d2a060', mix: [5, 4, 6, 5, 5, 4, 5, 6, 5, 4, 5, 5, 6, 4, 5, 5] },
  arenoso:  { name: 'ARENOSO',  desc: 'Playa dorada con palmeras', sw: '#e6cd8c', base: ['#efdca4', '#e6cd8c', '#d4b872'], blades: ['rgba(190,160,90,.28)', 'rgba(214,190,120,.28)', 'rgba(150,170,80,.28)', 'rgba(240,226,170,.30)', 'rgba(120,140,60,.26)'], bladeN: 2400, rip: 220, ripC: ['rgba(255,250,214,.40)', 'rgba(170,134,70,.16)'],
    patch: ['rgba(150,120,60,.30)', 'rgba(255,248,210,.30)'], blotch: ['rgba(255,250,210,.16)', 'rgba(150,120,60,.10)'], tuft: ['#8a9a3a', '#a8b44e', '#c8d06a'], bush: ['#5a8a3a', '#74a44a', '#92bc60'], berry: '#d8603a', flowers: ['#f2d24a', '#ffffff', '#f08a6a', '#c8a0e8'], stem: '#7a9a3a', cap: '#d8a060', rock: ['#b0a284', '#d8ccae'],
    bank: '#d9c386', water: ['#2a8fb8', '#52b8d8', 'rgba(230,252,255,.45)'], plateau: '#d9c27c', mini: '#e2cd8a', mix: [4, 4, 4, 1, 4, 6, 4, 4, 4, 5, 4, 4, 1, 4, 6, 4] },
  nieve:    { name: 'NIEVE',    desc: 'Nieve, pinos helados y hielo', sw: '#dbe7f1', base: ['#eef4fa', '#dbe7f1', '#c5d6e6'], blades: ['rgba(120,150,180,.22)', 'rgba(150,180,205,.22)', 'rgba(255,255,255,.50)', 'rgba(90,120,150,.20)', 'rgba(200,220,235,.40)'], bladeN: 2000, rip: 120, ripC: ['rgba(255,255,255,.55)', 'rgba(110,140,180,.16)'],
    patch: ['rgba(110,130,150,.30)', 'rgba(255,255,255,.55)'], blotch: ['rgba(255,255,255,.24)', 'rgba(90,120,160,.14)'], tuft: ['#7a8a6a', '#98a888', '#b8c4a8'], bush: ['#4a6a58', '#668878', '#8aa898'], berry: '#c8403a', flowers: ['#cfe6ff', '#ffffff', '#9ec8ff', '#ffd0e0'], stem: '#7a8a6a', cap: '#a8b0c0', rock: ['#7a8494', '#a8b2c0'],
    bank: '#b8c6d4', water: ['#6fa6c6', '#a9d0e6', 'rgba(255,255,255,.55)'], plateau: '#e4eef6', mini: '#d4e2ee', mix: [7, 7, 7, 8, 7, 7, 8, 7, 7, 7, 7, 8, 7, 0, 7, 8] }
};
const MAP_KEYS = ['pradera', 'desierto', 'arenoso', 'nieve'];
let TH = THEMES.pradera;
const SURVIVE = 600;
const DIFF = {
  easy:   { name: 'FÁCIL',   wave: .6,  gap: 1.5, hp: .85, res: 1.5, cap: 24, desc: 'Los bots tardan más en atacar y sus unidades son más débiles · +50% de recursos iniciales' },
  normal: { name: 'NORMAL',  wave: 1,   gap: 1,   hp: 1,   res: 1,   cap: 36, desc: 'Bots que recolectan, construyen y atacan con lo que producen' },
  hard:   { name: 'DIFÍCIL', wave: 1.4, gap: .7,  hp: 1.2, res: .8,  cap: 48, desc: 'Los bots atacan antes y sus unidades son más fuertes · -20% de recursos iniciales' }
};
const isHorse = t => t === 'knight' || t === 'cavalry' || t === 'scout' || t === 'lancer' || t === 'cataphract';
const DEF = {
  villager:   { name: 'ALDEANO',            hp: 40,  sp: 52,  dmg: 4,  rng: 12,  cd: 1.0, cost: [50, 0],   time: 8,  sight: 140, arm: 0, parm: 0, role: 'Recolector y constructor', strong: 'recolecta y construye', weak: 'todo tipo de soldado' },
  sword:      { name: 'ESPADACHÍN',         hp: 80,  sp: 68,  dmg: 15, rng: 20,  cd: 0.9, cost: [60, 30],  time: 12, sight: 170, arm: 0, parm: 1, role: 'Espada', strong: 'lanceros y arqueros', weak: 'escudos y flechas' },
  spear:      { name: 'LANCERO',            hp: 70,  sp: 56,  dmg: 9,  rng: 20,  cd: 1.0, cost: [40, 20],  time: 10, sight: 170, arm: 1, parm: 1, role: 'Lanza', strong: 'jinetes (x1,8)', weak: 'espadachín y élite' },
  swordsman:  { name: 'SOLDADO DE ÉLITE',   hp: 100, sp: 60,  dmg: 11, rng: 20,  cd: 1.0, cost: [55, 25],  time: 12, sight: 175, arm: 3, parm: 4, age: 2, role: 'Espada + escudo', strong: 'lanceros y lanceros con escudo', weak: 'jinetes' },
  hoplite:    { name: 'LANCERO CON ESCUDO', hp: 95,  sp: 52,  dmg: 8,  rng: 20,  cd: 1.0, cost: [50, 30],  time: 12, sight: 175, arm: 3, parm: 6, age: 2, role: 'Lanza + escudo', strong: 'jinetes (x1,5) y flechas', weak: 'soldado de élite' },
  general:    { name: 'GENERAL',            hp: 170, sp: 58,  dmg: 18, rng: 22,  cd: 1.0, cost: [100, 90], time: 22, sight: 200, arm: 5, parm: 7, age: 3, role: 'Comandante de infantería', strong: 'infantería y arqueros', weak: 'jinetes pesados' },
  archer:     { name: 'ARQUERO',            hp: 45,  sp: 54,  dmg: 7,  rng: 120, cd: 1.4, ranged: true, cost: [40, 35], time: 11, sight: 200, arm: 0, parm: 0, role: 'Arco · rango I', strong: 'espadachín y lanceros', weak: 'jinetes' },
  archer2:    { name: 'ARQUERO VETERANO',   hp: 55,  sp: 54,  dmg: 8,  rng: 126, cd: 1.35, ranged: true, cost: [45, 42], time: 12, sight: 205, arm: 0, parm: 1, age: 2, role: 'Arco · rango II', strong: 'espadachín y lanceros', weak: 'jinetes' },
  archer3:    { name: 'ARQUERO DE ÉLITE',   hp: 65,  sp: 54,  dmg: 10, rng: 134, cd: 1.3, ranged: true, cost: [55, 55], time: 13, sight: 215, arm: 1, parm: 2, age: 2, role: 'Arco · rango III', strong: 'espadachín y lanceros', weak: 'jinetes' },
  archer4:    { name: 'ARQUERO MAESTRO',    hp: 80,  sp: 56,  dmg: 13, rng: 148, cd: 1.2, ranged: true, cost: [75, 80], time: 15, sight: 230, arm: 2, parm: 3, age: 3, role: 'Arco · rango IV', strong: 'todo tipo de infantería', weak: 'jinetes' },
  scout:      { name: 'JINETE',             hp: 85,  sp: 136, dmg: 8,  rng: 22,  cd: 0.9, cost: [50, 20],  meat: 10, time: 11, sight: 270, arm: 0, parm: 1, age: 2, role: 'Caballería ligera', strong: 'arqueros y aldeanos', weak: 'lanceros' },
  cavalry:    { name: 'CABALLERO',          hp: 155, sp: 108, dmg: 17, rng: 24,  cd: 1.0, cost: [75, 55],  meat: 20, time: 18, sight: 210, arm: 2, parm: 4, age: 2, role: 'Caballería', strong: 'arqueros y espadachines', weak: 'lanceros y escudos' },
  knight:     { name: 'CABALLERO DE ÉLITE', hp: 130, sp: 95,  dmg: 14, rng: 22,  cd: 1.1, cost: [70, 70],  meat: 30, time: 16, sight: 200, arm: 3, parm: 3, age: 2, role: 'Caballería pesada', strong: 'arqueros y espadachines', weak: 'lanceros y escudos' },
  lancer:     { name: 'CABALLERO CON LANZA', hp: 165, sp: 100, dmg: 15, rng: 28,  cd: 1.1, cost: [90, 70],  meat: 30, time: 20, sight: 210, arm: 3, parm: 5, age: 2, role: 'Caballería de carga', strong: 'arqueros y espadachines', weak: 'lanceros' },
  cataphract: { name: 'GENERAL DE CABALLERÍA', hp: 210, sp: 78, dmg: 20, rng: 26, cd: 1.2, cost: [110, 100], meat: 40, time: 24, sight: 210, arm: 5, parm: 8, age: 3, role: 'Comandante de caballería', strong: 'infantería y arqueros', weak: 'lanceros' },
  miller:     { name: 'MOLINERO',           hp: 45,  sp: 52,  dmg: 3,  rng: 12,  cd: 1.0, cost: [45, 0],   time: 9,  sight: 140, arm: 0, parm: 0, role: 'Granjero experto', strong: 'cultiva la granja al doble de ritmo', weak: 'todo tipo de soldado' },
  ram:        { name: 'ARIETE',       hp: 320, sp: 34, dmg: 6,  bdmg: 75,  rng: 18,  cd: 2.0, cost: [140, 40],  time: 20, sight: 150, arm: 5, parm: 9, age: 2, siege: true, role: 'Asedio · derriba muros y puertas', strong: 'muros, puertas y edificios', weak: 'espadas y caballería' },
  catapult:   { name: 'CATAPULTA',    hp: 130, sp: 30, dmg: 26, bdmg: 62,  rng: 240, cd: 4.2, ranged: true, cost: [150, 80],  time: 24, sight: 260, arm: 1, parm: 2, age: 2, siege: true, role: 'Asedio · lanza piedras (daño en área)', strong: 'edificios y grupos', weak: 'caballería' },
  trebuchet:  { name: 'TREBUCHET',    hp: 160, sp: 24, dmg: 34, bdmg: 130, rng: 320, cd: 7.0, ranged: true, cost: [230, 150], time: 34, sight: 330, arm: 1, parm: 2, age: 3, siege: true, role: 'Asedio pesado · alcance enorme', strong: 'castillos y torres', weak: 'caballería' }
};
const HORSES = ['knight', 'cavalry', 'scout', 'lancer', 'cataphract'], ARCHERS = ['archer', 'archer2', 'archer3', 'archer4'];
const SIEGE = ['ram', 'catapult', 'trebuchet'], isSiege = t => SIEGE.includes(t);
// Escala de dibujo de cada unidad (las máquinas de asedio se ven grandes e imponentes)
const USC = t => ZSC[t] ? ZSC[t] : t === 'catapult' ? 1.55 : t === 'trebuchet' ? 1.45 : t === 'ram' ? 1.85 : isHorse(t) ? 1.22 : 1.25;
const BONUS = { spear: { sword: .85 }, hoplite: { swordsman: .9 }, swordsman: { spear: 1.35, hoplite: 1.2 }, sword: { spear: 1.4, hoplite: .8, swordsman: .85 },
  general: { spear: 1.2, hoplite: 1.1, sword: 1.2, swordsman: 1.1 }, knight: { sword: 1.2, spear: .6, hoplite: .65, scout: 1.2 }, cavalry: { sword: 1.2, spear: .6, hoplite: .65, scout: 1.2 },
  scout: { villager: 1.4, spear: .6, hoplite: .6, swordsman: .8 }, lancer: { sword: 1.15, swordsman: 1.1, spear: .6, hoplite: .6 }, cataphract: { sword: 1.2, swordsman: 1.15, spear: .55, hoplite: .6 } };
for (const h of HORSES) { BONUS.spear[h] = h === 'cataphract' ? 1.6 : 1.8; BONUS.hoplite[h] = h === 'cataphract' ? 1.35 : 1.5; BONUS.swordsman[h] = .8; }
for (const a of ARCHERS) { BONUS[a] = { sword: 1.25, spear: 1.1 }; BONUS.sword[a] = 1.4 - ARCHERS.indexOf(a) * .08; BONUS.general[a] = 1.3; BONUS.scout[a] = 1.4; BONUS.lancer[a] = 1.3; BONUS.knight[a] = BONUS.cavalry[a] = BONUS.cataphract[a] = 1.3; }
const GARR = { wall: 3, gate: 3, tower: 3 };
const BUP = { atk: [[100, 50], [180, 110], [280, 200]], arm: [[100, 60], [180, 120], [280, 220]], rng: [[90, 70], [170, 130], [260, 210]], eco: [[120, 60], [200, 120], [300, 200]], sge: [[130, 90], [210, 150], [320, 240]] };
const UPN = { atk: 'Daño de armas', arm: 'Armadura', rng: 'Alcance de arqueros', eco: 'Recolección más rápida', sge: 'Daño de asedio' };
const isCiv = t => t === 'villager' || t === 'miller';
const BCOST = { farm: [60, 0, 0, 0], mill: [110, 0, 30, 0], cabin: [80, 0, 0, 0], store: [100, 0, 40, 0], tower: [60, 0, 100, 0], wall: [4, 0, 17, 0], gate: [80, 0, 60, 0], barracks: [150, 50, 0, 0], archery: [120, 80, 0, 0], stable: [180, 100, 60, 20], siege: [220, 140, 60, 0], smith: [130, 40, 40, 0], market: [150, 0, 50, 0] };
const TVAL = { wood: 1, meat: 1, stone: 1.5, gold: 2 };   // valor relativo para el mercado
const tradeGet = (f, t) => Math.floor(100 * TVAL[f] / TVAL[t] * .75);   // recibes por cada 100 que vendes (25% de comisión)
// Versión de madera (Edad I): empalizada, puerta y torre; la piedra se desbloquea en Edad II
const BCOSTW = { wall: [6, 0, 0, 0], gate: [100, 0, 0, 0], tower: [110, 0, 0, 0] };
const WHP = { wall: 240, gate: 360, tower: 340 };
const WOODABLE = ['wall', 'gate', 'tower'];
const bcost = (t, w) => (w && BCOSTW[t]) || BCOST[t];
const matWood = () => S.mat !== 'stone' || S.age < 2;      // material elegido en el menú de construcción
const BSTAT = {
  castle:   { role: 'Centro urbano', desc: 'Entrena aldeanos y lanceros · Punto de depósito', atk: 8, rng: 175 },
  cabin:    { role: 'Vivienda', desc: '+10 de población · Punto de depósito' },
  store:    { role: 'Almacén', desc: 'Punto de depósito de recursos' },
  farm:     { role: 'Granja', desc: 'Da carne sin parar · los aldeanos y molineros la cultivan' },
  mill:     { role: 'Molino', desc: 'Entrena molineros · Punto de depósito de carne de las granjas' },
  barracks: { role: 'Cuartel', desc: 'Entrena espadachín, lancero · hoplita y espadón' },
  archery:  { role: 'Arquería', desc: 'Entrena arqueros' },
  siege:    { role: 'Taller de asedio', desc: 'Entrena ariete, catapulta y trebuchet' },
  stable:   { role: 'Caballeriza', desc: 'Entrena caballería' },
  wall:     { role: 'Tramo de muro', desc: 'Detiene al enemigo · Guarnición de 2 arqueros' },
  gate:     { role: 'Puerta', desc: 'Dejan pasar a los tuyos · Guarnición de 2 arqueros' },
  tower:    { role: 'Torre defensiva', desc: 'Dispara flechas a los enemigos cercanos', atk: 10, rng: 195 }
};
const FORMS = [{ id: 'block', name: 'Cuadro' }, { id: 'line', name: 'Línea' }, { id: 'column', name: 'Columna' }, { id: 'wedge', name: 'Cuña' }, { id: 'circle', name: 'Círculo (arqueros al centro)' }, { id: 'spread', name: 'Dispersa (contra flechas)' }];
const RANKP = { ram: 6, catapult: 7, trebuchet: 7, hoplite: 0, swordsman: 1, spear: 2, sword: 3, knight: 4, cavalry: 4, scout: 4, lancer: 4, cataphract: 4, general: 0, archer: 5, archer2: 5, archer3: 5, archer4: 5, villager: 6, miller: 6 };
const BDEF = {
  castle:   { name: 'CENTRO URBANO', w: 100, h: 96, hp: 900, fd: 54 },
  cabin:    { name: 'CASA', w: 64, h: 56, hp: 300, fd: 36 },
  barracks: { name: 'CUARTEL', w: 100, h: 80, hp: 600, fd: 44 },
  archery:  { name: 'ARQUERÍA', w: 86, h: 84, hp: 520, fd: 44 },
  siege:    { name: 'TALLER DE ASEDIO', w: 112, h: 86, hp: 680, fd: 46 },
  stable:   { name: 'CABALLERÍA', w: 104, h: 82, hp: 650, fd: 44 },
  store:    { name: 'ALMACÉN', w: 56, h: 46, hp: 400, fd: 34 },
  farm:     { name: 'GRANJA', w: 76, h: 34, hp: 220, fd: 30 },
  mill:     { name: 'MOLINO', w: 56, h: 78, hp: 350, fd: 34 },
  tower:    { name: 'TORRE', w: 30, h: 80, hp: 550, fd: 26 },
  wall:     { name: 'MURO', w: 30, h: 34, hp: 420, fd: 12 },
  gate:     { name: 'PUERTA', w: 44, h: 50, hp: 600, fd: 14 },
  smith:    { name: 'HERRERÍA', w: 72, h: 66, hp: 480, fd: 38 },
  market:   { name: 'MERCADO', w: 100, h: 72, hp: 500, fd: 42 }
};
const C0 = { t: '#2f66d0', d: '#1f4a9c', a: '#5b92f0' };
const C1 = { t: '#cf3a3a', d: '#9a2626', a: '#f06a6a' };
const C2 = { t: '#e08a1e', d: '#a85f10', a: '#f4b04a' };
const PAL = [C0, C1, C2, { t: '#35a853', d: '#1f7a37', a: '#6fd688' }, { t: '#9b4fd0', d: '#6d2f9a', a: '#c48cf0' }, { t: '#1fb5c4', d: '#127c88', a: '#6fe0ea' }];
const COLOR_NAME = ['azul', 'rojo', 'naranja', 'verde', 'morado', 'celeste'];
const ROMP = { t: '#c8302a', d: '#8e1c1a', a: '#ff8a6a' };      // rojo romano
const isRoman = t => !!(typeof S !== 'undefined' && S && S.pl && S.pl[t] && S.pl[t].civ === 'romano');
const TC = t => (S && S.pl && S.pl[t] && S.pl[t].zombie) ? ZPAL : isRoman(t) ? ROMP : (PAL[t] || C0);
const CIVS = { lobo: { name: 'Lobos' }, romano: { name: 'Romanos' } };
const ROMAN_NAMES = { sword: 'LEGIONARIO', spear: 'LANZERO ROMANO', swordsman: 'PRETORIANO', hoplite: 'TRIARIO', general: 'CENTURIÓN', archer: 'ARQUERO ROMANO', archer2: 'ARQUERO VETERANO ROMANO',
  archer3: 'ARQUERO DE ÉLITE ROMANO', archer4: 'ARQUERO MAESTRO ROMANO', scout: 'JINETE ROMANO', cavalry: 'CABALLERO ROMANO', knight: 'EQUITE DE ÉLITE', lancer: 'EQUITE CON LANZA', cataphract: 'PREFECTO DE CABALLERÍA',
  villager: 'CIUDADANO', miller: 'MOLINERO', ram: 'ARIETE', catapult: 'ONAGRO', trebuchet: 'ONAGRO PESADO' };
const uName = (type, team) => (isRoman(team === undefined ? S.cur : team) && ROMAN_NAMES[type]) || DEF[type].name;
const foe = (a, b) => S.pl[a].ally !== S.pl[b].ally;
const SK = '#f1c89b';

let S = null, uid = 0;

