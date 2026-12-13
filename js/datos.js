'use strict';
/* ---------------- datos ---------------- */
const CFG = { gm: 'skirmish', diff: 'normal' };
const SURVIVE = 600;
const DIFF = {
  easy:   { name: 'FÁCIL',   wave: .6,  gap: 1.5, hp: .85, res: 1.5, cap: 24, desc: 'Los 2 bots tardan más en atacar y sus unidades son más débiles · +50% de recursos iniciales' },
  normal: { name: 'NORMAL',  wave: 1,   gap: 1,   hp: 1,   res: 1,   cap: 36, desc: 'Tú y un aliado contra 2 bots que recolectan, construyen y atacan con lo que producen' },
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
  ram:        { name: 'ARIETE',       hp: 320, sp: 34, dmg: 6,  bdmg: 75,  rng: 18,  cd: 2.0, cost: [140, 40],  time: 20, sight: 150, arm: 5, parm: 9, age: 2, siege: true, role: 'Asedio · derriba muros y puertas', strong: 'muros, puertas y edificios', weak: 'espadas y caballería' },
  catapult:   { name: 'CATAPULTA',    hp: 130, sp: 30, dmg: 26, bdmg: 62,  rng: 240, cd: 4.2, ranged: true, cost: [150, 80],  time: 24, sight: 260, arm: 1, parm: 2, age: 2, siege: true, role: 'Asedio · lanza piedras (daño en área)', strong: 'edificios y grupos', weak: 'caballería' },
  trebuchet:  { name: 'TREBUCHET',    hp: 160, sp: 24, dmg: 34, bdmg: 130, rng: 320, cd: 7.0, ranged: true, cost: [230, 150], time: 34, sight: 330, arm: 1, parm: 2, age: 3, siege: true, role: 'Asedio pesado · alcance enorme', strong: 'castillos y torres', weak: 'caballería' }
};
const HORSES = ['knight', 'cavalry', 'scout', 'lancer', 'cataphract'], ARCHERS = ['archer', 'archer2', 'archer3', 'archer4'];
const SIEGE = ['ram', 'catapult', 'trebuchet'], isSiege = t => SIEGE.includes(t);
// Escala de dibujo de cada unidad (las máquinas de asedio se ven grandes e imponentes)
const USC = t => t === 'catapult' ? 1.8 : t === 'trebuchet' ? 1.7 : t === 'ram' ? 1.45 : isHorse(t) ? 1.22 : 1.25;
const BONUS = { spear: { sword: .85 }, hoplite: { swordsman: .9 }, swordsman: { spear: 1.35, hoplite: 1.2 }, sword: { spear: 1.4, hoplite: .8, swordsman: .85 },
  general: { spear: 1.2, hoplite: 1.1, sword: 1.2, swordsman: 1.1 }, knight: { sword: 1.2, spear: .6, hoplite: .65, scout: 1.2 }, cavalry: { sword: 1.2, spear: .6, hoplite: .65, scout: 1.2 },
  scout: { villager: 1.4, spear: .6, hoplite: .6, swordsman: .8 }, lancer: { sword: 1.15, swordsman: 1.1, spear: .6, hoplite: .6 }, cataphract: { sword: 1.2, swordsman: 1.15, spear: .55, hoplite: .6 } };
for (const h of HORSES) { BONUS.spear[h] = h === 'cataphract' ? 1.6 : 1.8; BONUS.hoplite[h] = h === 'cataphract' ? 1.35 : 1.5; BONUS.swordsman[h] = .8; }
for (const a of ARCHERS) { BONUS[a] = { sword: 1.25, spear: 1.1 }; BONUS.sword[a] = 1.4 - ARCHERS.indexOf(a) * .08; BONUS.general[a] = 1.3; BONUS.scout[a] = 1.4; BONUS.lancer[a] = 1.3; BONUS.knight[a] = BONUS.cavalry[a] = BONUS.cataphract[a] = 1.3; }
const GARR = { wall: 3, gate: 3, tower: 3 };
const BCOST = { cabin: [80, 0, 0, 0], store: [100, 0, 40, 0], tower: [60, 0, 100, 0], wall: [4, 0, 17, 0], gate: [80, 0, 60, 0], barracks: [150, 50, 0, 0], archery: [120, 80, 0, 0], stable: [180, 100, 60, 20], siege: [220, 140, 60, 0] };
const BSTAT = {
  castle:   { role: 'Centro urbano', desc: 'Entrena aldeanos y lanceros · Punto de depósito', atk: 8, rng: 175 },
  cabin:    { role: 'Vivienda', desc: '+10 de población · Punto de depósito' },
  store:    { role: 'Almacén', desc: 'Punto de depósito de recursos' },
  barracks: { role: 'Cuartel', desc: 'Entrena espadachín, lancero · hoplita y espadón' },
  archery:  { role: 'Arquería', desc: 'Entrena arqueros' },
  siege:    { role: 'Taller de asedio', desc: 'Entrena ariete, catapulta y trebuchet' },
  stable:   { role: 'Caballeriza', desc: 'Entrena caballería' },
  wall:     { role: 'Tramo de muro', desc: 'Detiene al enemigo · Guarnición de 2 arqueros' },
  gate:     { role: 'Puerta', desc: 'Dejan pasar a los tuyos · Guarnición de 2 arqueros' },
  tower:    { role: 'Torre defensiva', desc: 'Dispara flechas a los enemigos cercanos', atk: 10, rng: 195 }
};
const FORMS = [{ id: 'block', name: 'Cuadro' }, { id: 'line', name: 'Línea' }, { id: 'column', name: 'Columna' }, { id: 'wedge', name: 'Cuña' }, { id: 'circle', name: 'Círculo (arqueros al centro)' }, { id: 'spread', name: 'Dispersa (contra flechas)' }];
const RANKP = { ram: 6, catapult: 7, trebuchet: 7, hoplite: 0, swordsman: 1, spear: 2, sword: 3, knight: 4, cavalry: 4, scout: 4, lancer: 4, cataphract: 4, general: 0, archer: 5, archer2: 5, archer3: 5, archer4: 5, villager: 6 };
const BDEF = {
  castle:   { name: 'CENTRO URBANO', w: 100, h: 96, hp: 900, fd: 54 },
  cabin:    { name: 'CASA', w: 64, h: 56, hp: 300, fd: 36 },
  barracks: { name: 'CUARTEL', w: 100, h: 80, hp: 600, fd: 44 },
  archery:  { name: 'ARQUERÍA', w: 86, h: 84, hp: 520, fd: 44 },
  siege:    { name: 'TALLER DE ASEDIO', w: 112, h: 86, hp: 680, fd: 46 },
  stable:   { name: 'CABALLERÍA', w: 104, h: 82, hp: 650, fd: 44 },
  store:    { name: 'ALMACÉN', w: 56, h: 46, hp: 400, fd: 34 },
  tower:    { name: 'TORRE', w: 30, h: 80, hp: 550, fd: 26 },
  wall:     { name: 'MURO', w: 30, h: 34, hp: 420, fd: 12 },
  gate:     { name: 'PUERTA', w: 44, h: 50, hp: 600, fd: 14 }
};
const C0 = { t: '#2f66d0', d: '#1f4a9c', a: '#5b92f0' };
const C1 = { t: '#cf3a3a', d: '#9a2626', a: '#f06a6a' };
const C2 = { t: '#e08a1e', d: '#a85f10', a: '#f4b04a' };
const PAL = [C0, C1, C2, { t: '#35a853', d: '#1f7a37', a: '#6fd688' }, { t: '#9b4fd0', d: '#6d2f9a', a: '#c48cf0' }, { t: '#1fb5c4', d: '#127c88', a: '#6fe0ea' }];
const COLOR_NAME = ['azul', 'rojo', 'naranja', 'verde', 'morado', 'celeste'];
const TC = t => PAL[t] || C0;
const foe = (a, b) => S.pl[a].ally !== S.pl[b].ally;
const SK = '#f1c89b';

let S = null, uid = 0;

