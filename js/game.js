(() => {
'use strict';
/* ============================================================
   REINO DE LOBOS  -  RTS lateral de mapa ancho
   El mundo se dibuja a 640x360 y se escala (look pixel-art).
   La interfaz se dibuja aparte a 1280x720.
   ============================================================ */
const cv = document.getElementById('game'), ui = document.getElementById('ui'), wrap = document.getElementById('wrap');
const g = cv.getContext('2d'), K = ui.getContext('2d');
const W = 640, H = 360, UW = 1280, UH = 720;
cv.width = W * 2; cv.height = H * 2; cv.style.imageRendering = 'auto';     // mundo a 1280x720 (HD)
g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
const WORLD = 11000;           // mapa ampliado (≈ 13,75 pantallas)
const UP = 300;                // altura extra del mapa por arriba (aliado superior)
const B0 = 24 - UP, B1 = 326;  // límites verticales del mundo (ahora con zona alta)
const BASE0 = 24;              // borde superior de la franja original (aparición enemiga)
const CAMY_MIN = B0 - 24;      // cámara vertical: 0 = vista original
const GRASS_TOP = 0, CLIFF = 330, PANEL = 610;
const POP_MAX = 50;

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const rand = (a, b) => a + Math.random() * (b - a);
const hash = n => { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };

let scl = 1;
function fit() {
  let w = innerWidth, h = innerHeight, cw = w, ch = w * 9 / 16;
  if (ch > h) { ch = h; cw = h * 16 / 9; }
  wrap.style.width = cw + 'px'; wrap.style.height = ch + 'px'; scl = cw / UW;
}
addEventListener('resize', fit); fit();

/* ---------------- sonido ---------------- */
let AC = null;
function audio() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
  if (AC && AC.state === 'suspended') AC.resume();
}
function tone(f, d, type, v, slide) {
  if (!AC || (S && S.mute)) return;
  try {
    const o = AC.createOscillator(), gn = AC.createGain();
    o.type = type || 'square'; o.frequency.value = f;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), AC.currentTime + d);
    gn.gain.value = v || 0.05;
    gn.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + d);
    o.connect(gn); gn.connect(AC.destination); o.start(); o.stop(AC.currentTime + d);
  } catch (e) {}
}
const sfxLast = {};
function sfx(n) {
  const now = performance.now();
  if (sfxLast[n] && now - sfxLast[n] < 70) return; sfxLast[n] = now;
  switch (n) {
    case 'chop': tone(170, .06, 'square', .035, -70); break;
    case 'hit': tone(130, .08, 'sawtooth', .04, -60); break;
    case 'arrow': tone(900, .12, 'sine', .025, -550); break;
    case 'click': tone(440, .05, 'triangle', .04); break;
    case 'build': tone(95, .06, 'square', .04); break;
    case 'done': tone(520, .1, 'triangle', .06); setTimeout(() => tone(780, .14, 'triangle', .06), 100); break;
    case 'win': [520, 660, 780, 1040].forEach((f, i) => setTimeout(() => tone(f, .25, 'triangle', .07), i * 160)); break;
    case 'lose': [330, 260, 200, 140].forEach((f, i) => setTimeout(() => tone(f, .3, 'sawtooth', .05), i * 220)); break;
    case 'alert': tone(300, .2, 'sawtooth', .05, 120); break;
  }
}

/* ---------------- datos ---------------- */
const CFG = { gm: 'skirmish', diff: 'normal' };          // elecciones del menú
const SURVIVE = 600;                                     // segundos a resistir en el modo Supervivencia
const DIFF = {
  easy:   { name: 'FÁCIL',   wave: .6,  gap: 1.5, hp: .85, res: 1.5, cap: 24, desc: 'Oleadas pequeñas y lentas · enemigos más débiles · +50% de recursos iniciales' },
  normal: { name: 'NORMAL',  wave: 1,   gap: 1,   hp: 1,   res: 1,   cap: 36, desc: 'La experiencia equilibrada del juego' },
  hard:   { name: 'DIFÍCIL', wave: 1.4, gap: .7,  hp: 1.2, res: .8,  cap: 48, desc: 'Oleadas grandes y rápidas · enemigos más fuertes · -20% de recursos iniciales' }
};
const isHorse = t => t === 'knight' || t === 'cavalry' || t === 'scout' || t === 'lancer' || t === 'cataphract';
const DEF = {
  villager:   { name: 'ALDEANO',            hp: 40,  sp: 50,  dmg: 4,  rng: 12,  cd: 1.0, cost: [50, 0],   time: 8,  sight: 90,  arm: 0, parm: 0, role: 'Recolector y constructor', strong: 'recolecta y construye', weak: 'todo tipo de soldado' },
  sword:      { name: 'ESPADACHÍN',         hp: 80,  sp: 66,  dmg: 15, rng: 20,  cd: 0.9, cost: [60, 30],  time: 12, sight: 130, arm: 0, parm: 1, role: 'Espada', strong: 'lanceros y arqueros', weak: 'escudos y flechas' },
  spear:      { name: 'LANCERO',            hp: 70,  sp: 54,  dmg: 9,  rng: 20,  cd: 1.0, cost: [40, 20],  time: 10, sight: 130, arm: 1, parm: 1, role: 'Lanza', strong: 'jinetes (x1,8)', weak: 'espadachín y élite' },
  swordsman:  { name: 'SOLDADO DE ÉLITE',   hp: 100, sp: 58,  dmg: 11, rng: 20,  cd: 1.0, cost: [55, 25],  time: 12, sight: 130, arm: 3, parm: 4, age: 2, role: 'Espada + escudo', strong: 'lanceros y lanceros con escudo', weak: 'jinetes' },
  hoplite:    { name: 'LANCERO CON ESCUDO', hp: 95,  sp: 50,  dmg: 8,  rng: 20,  cd: 1.0, cost: [50, 30],  time: 12, sight: 130, arm: 3, parm: 6, age: 2, role: 'Lanza + escudo', strong: 'jinetes (x1,5) y flechas', weak: 'soldado de élite' },
  general:    { name: 'GENERAL',            hp: 170, sp: 56,  dmg: 18, rng: 22,  cd: 1.0, cost: [100, 90], time: 22, sight: 150, arm: 5, parm: 7, age: 3, role: 'Comandante de infantería', strong: 'infantería y arqueros', weak: 'jinetes pesados' },
  archer:     { name: 'ARQUERO',            hp: 45,  sp: 52,  dmg: 7,  rng: 120, cd: 1.4, ranged: true, cost: [40, 35], time: 11, sight: 150, arm: 0, parm: 0, role: 'Arco · rango I', strong: 'espadachín y lanceros', weak: 'jinetes' },
  archer2:    { name: 'ARQUERO VETERANO',   hp: 55,  sp: 52,  dmg: 8,  rng: 126, cd: 1.35, ranged: true, cost: [45, 42], time: 12, sight: 152, arm: 0, parm: 1, age: 2, role: 'Arco · rango II', strong: 'espadachín y lanceros', weak: 'jinetes' },
  archer3:    { name: 'ARQUERO DE ÉLITE',   hp: 65,  sp: 52,  dmg: 10, rng: 134, cd: 1.3, ranged: true, cost: [55, 55], time: 13, sight: 155, arm: 1, parm: 2, age: 2, role: 'Arco · rango III', strong: 'espadachín y lanceros', weak: 'jinetes' },
  archer4:    { name: 'ARQUERO MAESTRO',    hp: 80,  sp: 54,  dmg: 13, rng: 148, cd: 1.2, ranged: true, cost: [75, 80], time: 15, sight: 160, arm: 2, parm: 3, age: 3, role: 'Arco · rango IV', strong: 'todo tipo de infantería', weak: 'jinetes' },
  scout:      { name: 'JINETE',             hp: 85,  sp: 132, dmg: 8,  rng: 22,  cd: 0.9, cost: [50, 20],  meat: 10, time: 11, sight: 190, arm: 0, parm: 1, age: 2, role: 'Caballería ligera', strong: 'arqueros y aldeanos', weak: 'lanceros' },
  cavalry:    { name: 'CABALLERO',          hp: 155, sp: 105, dmg: 17, rng: 24,  cd: 1.0, cost: [75, 55],  meat: 20, time: 18, sight: 150, arm: 2, parm: 4, age: 2, role: 'Caballería', strong: 'arqueros y espadachines', weak: 'lanceros y escudos' },
  knight:     { name: 'CABALLERO DE ÉLITE', hp: 130, sp: 92,  dmg: 14, rng: 22,  cd: 1.1, cost: [70, 70],  meat: 30, time: 16, sight: 140, arm: 3, parm: 3, age: 2, role: 'Caballería pesada', strong: 'arqueros y espadachines', weak: 'lanceros y escudos' },
  lancer:     { name: 'CABALLERO CON LANZA', hp: 165, sp: 98, dmg: 15, rng: 28,  cd: 1.1, cost: [90, 70],  meat: 30, time: 20, sight: 150, arm: 3, parm: 5, age: 2, role: 'Caballería de carga', strong: 'arqueros y espadachines', weak: 'lanceros' },
  cataphract: { name: 'GENERAL DE CABALLERÍA', hp: 210, sp: 76, dmg: 20, rng: 26, cd: 1.2, cost: [110, 100], meat: 40, time: 24, sight: 140, arm: 5, parm: 8, age: 3, role: 'Comandante de caballería', strong: 'infantería y arqueros', weak: 'lanceros' }
};
// multiplicadores de daño cuerpo a cuerpo / a distancia según atacante -> defensor
const HORSES = ['knight', 'cavalry', 'scout', 'lancer', 'cataphract'], ARCHERS = ['archer', 'archer2', 'archer3', 'archer4'];
const BONUS = { spear: { sword: .85 }, hoplite: { swordsman: .9 }, swordsman: { spear: 1.35, hoplite: 1.2 }, sword: { spear: 1.4, hoplite: .8, swordsman: .85 },
  general: { spear: 1.2, hoplite: 1.1, sword: 1.2, swordsman: 1.1 }, knight: { sword: 1.2, spear: .6, hoplite: .65, scout: 1.2 }, cavalry: { sword: 1.2, spear: .6, hoplite: .65, scout: 1.2 },
  scout: { villager: 1.4, spear: .6, hoplite: .6, swordsman: .8 }, lancer: { sword: 1.15, swordsman: 1.1, spear: .6, hoplite: .6 }, cataphract: { sword: 1.2, swordsman: 1.15, spear: .55, hoplite: .6 } };
for (const h of HORSES) { BONUS.spear[h] = h === 'cataphract' ? 1.6 : 1.8; BONUS.hoplite[h] = h === 'cataphract' ? 1.35 : 1.5; BONUS.swordsman[h] = .8; }
for (const a of ARCHERS) { BONUS[a] = { sword: 1.25, spear: 1.1 }; BONUS.sword[a] = 1.4 - ARCHERS.indexOf(a) * .08; BONUS.general[a] = 1.3; BONUS.scout[a] = 1.4; BONUS.lancer[a] = 1.3; BONUS.knight[a] = BONUS.cavalry[a] = BONUS.cataphract[a] = 1.3; }
const GARR = { wall: 2, gate: 2, tower: 2 };            // arqueros que caben en cada estructura
const BCOST = { cabin: [80, 0, 0, 0], store: [100, 0, 40, 0], tower: [60, 0, 100, 0], wall: [4, 0, 17, 0], gate: [80, 0, 60, 0], barracks: [150, 50, 0, 0], archery: [120, 80, 0, 0], stable: [180, 100, 60, 20] };
const BSTAT = {
  castle:   { role: 'Centro urbano', desc: 'Entrena aldeanos y lanceros · Punto de depósito', atk: 8, rng: 175 },
  cabin:    { role: 'Vivienda', desc: '+10 de población · Punto de depósito' },
  store:    { role: 'Almacén', desc: 'Punto de depósito de recursos' },
  barracks: { role: 'Cuartel', desc: 'Entrena espadachín, lancero · hoplita y espadón' },
  archery:  { role: 'Arquería', desc: 'Entrena arqueros' },
  stable:   { role: 'Caballeriza', desc: 'Entrena caballería' },
  wall:     { role: 'Tramo de muro', desc: 'Detiene al enemigo · Guarnición de 2 arqueros' },
  gate:     { role: 'Puerta', desc: 'Dejan pasar a los tuyos · Guarnición de 2 arqueros' },
  tower:    { role: 'Torre defensiva', desc: 'Dispara flechas a los enemigos cercanos', atk: 10, rng: 195 }
};
const FORMS = [{ id: 'block', name: 'Cuadro' }, { id: 'line', name: 'Línea' }, { id: 'column', name: 'Columna' }, { id: 'wedge', name: 'Cuña' }];
const RANKP = { hoplite: 0, swordsman: 1, spear: 2, sword: 3, knight: 4, cavalry: 4, scout: 4, lancer: 4, cataphract: 4, general: 0, archer: 5, archer2: 5, archer3: 5, archer4: 5, villager: 6 };   // quién va al frente
const BDEF = {
  castle:   { name: 'CENTRO URBANO', w: 100, h: 96, hp: 900, fd: 54 },
  cabin:    { name: 'CASA', w: 64, h: 56, hp: 300, fd: 36 },
  barracks: { name: 'CUARTEL', w: 100, h: 80, hp: 600, fd: 44 },
  archery:  { name: 'ARQUERÍA', w: 86, h: 84, hp: 520, fd: 44 },
  stable:   { name: 'CABALLERÍA', w: 104, h: 82, hp: 650, fd: 44 },
  store:    { name: 'ALMACÉN', w: 56, h: 46, hp: 400, fd: 34 },
  tower:    { name: 'TORRE', w: 30, h: 80, hp: 550, fd: 26 },
  wall:     { name: 'MURO', w: 30, h: 34, hp: 420, fd: 12 },
  gate:     { name: 'PUERTA', w: 44, h: 50, hp: 600, fd: 14 }
};
const C0 = { t: '#2f66d0', d: '#1f4a9c', a: '#5b92f0' };
const C1 = { t: '#cf3a3a', d: '#9a2626', a: '#f06a6a' };
const C2 = { t: '#e08a1e', d: '#a85f10', a: '#f4b04a' };   // aliado bot (naranja)
const TC = t => t === 0 ? C0 : t === 1 ? C1 : C2;
const foe = (a, b) => (a === 1) !== (b === 1);          // el equipo 1 es el enemigo de 0 y 2
const SK = '#f1c89b';

let S = null, uid = 0;

function mkUnit(type, team, x, y) {
  const d = DEF[type];
  return { kind: 'u', id: ++uid, type, team, x, y, hp: d.hp, maxhp: d.hp, face: team === 1 ? -1 : 1, ord: null,
    cd: 0, anim: Math.random() * 6, moving: false, atk: 0, carry: 0, carryT: null, selected: false, gt: 0, scan: 0, work: false };
}
function mkB(type, team, x, y, built) {
  const d = BDEF[type]; if (built === undefined) built = true;
  return { kind: 'b', type, team, x, y, w: d.w, h: d.h, hp: built ? d.hp : d.hp * 0.1, maxhp: d.hp, built, prog: built ? 1 : 0,
    q: [], cd: 0, flash: 0, rally: null, selected: false, gar: [], open: 0 };
}
function spawn(type, team, x, y) { const e = mkUnit(type, team, x, y); S.units.push(e); return e; }

function newGame(mode) {
  uid = 0;
  S = { mode, units: [], blds: [], res: [], projs: [], texts: [], corpses: [], fx: [], time: 0, wood: 300, gold: 180, stone: 120, meat: 80, age: 1,
    sel: [], cam: 0, camY: 0, zoom: 1, formation: 'block', walls: [], bot: { wood: 250, gold: 120, stone: 60, meat: 60, t: 4, k: 0, atk: 120 }, cmd: null, placing: null, msg: '', msgT: 0, wave: 0, nextWave: 80, alert: null, alertT: -99,
    drag: null, mute: S ? S.mute : false, result: null, menuT: 0 };
  const D = DIFF[CFG.diff], rm = D.res * (CFG.gm === 'free' ? 3 : 1);
  S.gm = CFG.gm; S.diff = CFG.diff;
  for (const k of ['wood', 'gold', 'stone', 'meat']) S[k] = Math.round(S[k] * rm);
  S.nextWave = Math.round(80 * D.gap);
  if (CFG.gm !== 'skirmish') S.bot.atk = 1e9;               // el bot solo ataca en Escaramuza
  // edificios
  const pc = mkB('castle', 0, 330, 260), pc2 = mkB('castle', 2, 330, 76 - UP), ec2 = mkB('castle', 1, WORLD - 330, 76 - UP), ec = mkB('castle', 1, WORLD - 330, 260);
  S.blds.push(pc, pc2, ec2, ec,
    mkB('cabin', 0, 220, 274), mkB('cabin', 2, 440, 88 - UP), mkB('barracks', 0, 650, 260),
    mkB('cabin', 1, WORLD - 220, 274), mkB('cabin', 1, WORLD - 440, 88 - UP), mkB('barracks', 1, WORLD - 650, 260));
  // Recursos esparcidos y mezclados por todo el mapa: árboles, oro, piedra y venados.
  const addNode = (rtype, x, y, amount, scale) => {
    S.res.push({ kind: 'r', rtype, x, y, homeX: x, homeY: y, amt: amount, max: amount, respawnAt: 0,
      s: scale || 1, shake: 0, roamT: rand(.5, 3), roamX: x, roamY: y, moving: false });
  };
  const occ = new Map(), ck = (x, y) => Math.floor(x / 40) + ',' + Math.floor(y / 40);
  const addFill = (rtype, x, y, amount, scale) => {
    addNode(rtype, x, y, amount, scale);
    const r = S.res[S.res.length - 1], k = ck(x, y); (occ.get(k) || occ.set(k, []).get(k)).push(r);
  };
  const blocked = (x, y) => {
    if (x < 40 || x > WORLD - 40) return true;
    for (const b of S.blds) if (Math.abs(x - b.x) < b.w / 2 + 55 && y > b.y - b.h - 25 && y < b.y + 40) return true;
    if (y > 196 && y < 302 && x > 1500 && x < WORLD - 1500) return true;          // carril libre hacia el enemigo
    if (y > 236 && y < 276 && (x <= 1500 || x >= WORLD - 1500)) return true;        // franja de construcción
    const cx = Math.floor(x / 40), cy = Math.floor(y / 40);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const list = occ.get((cx + i) + ',' + (cy + j)); if (!list) continue;
      for (const r of list) if (Math.abs(r.x - x) < 30 && Math.abs(r.y - y) < 20) return true;
    }
    return false;
  };
  // Recursos iniciales de cada base, separados entre sí.
  const startRes = (cx, cy, dir) => {
    const put = (t, dx, dy, amt, sc) => addFill(t, cx + dir * dx, clamp(cy + dy, B0 + 6, B1 - 6), amt, sc);
    [[150, 14], [430, -30], [560, 24], [700, -20], [820, 16]].forEach(([dx, dy]) => put('tree', dx, dy, 55, rand(.95, 1.15)));
    put('animal', 270, -30, 45); put('animal', 1000, 0, 45);
    put('mine', 370, -8, 1300); put('stone', 480, 10, 1100);
    put('mine', 900, 20, 1000); put('stone', 1080, -24, 900);
  };
  startRes(330, 260, 1); startRes(330, 76 - UP, 1); startRes(WORLD - 330, 260, -1); startRes(WORLD - 330, 76 - UP, -1);
  // Oro y piedra: un nodo por celda, mezclados, repartidos por igual.
  const minList = S.res.filter(r => r.rtype === 'mine' || r.rtype === 'stone');
  for (let gx = 40; gx < WORLD - 120; gx += 190) for (let gy = B0 + 8; gy < B1 - 20; gy += 115) {
    if (Math.random() > .85) continue;
    const x = gx + rand(0, 160), y = gy + rand(0, 95), gold = Math.random() < .5;
    if (blocked(x, y) || minList.some(m => Math.hypot(m.x - x, m.y - y) < 175)) continue;   // nunca pegados entre sí
    addFill(gold ? 'mine' : 'stone', x, y, Math.round(gold ? rand(900, 1300) : rand(700, 1100)));
    minList.push(S.res[S.res.length - 1]);
  }
  // Venados sueltos por todo el mapa.
  for (let gx = 60; gx < WORLD - 200; gx += 260) for (let gy = B0 + 10; gy < B1 - 20; gy += 150) {
    if (Math.random() > .8) continue;
    const x = gx + rand(0, 220), y = gy + rand(0, 120);
    if (!blocked(x, y)) addFill('animal', x, y, 45);
  }
  // Árboles repartidos de forma pareja.
  for (let gx = 30; gx < WORLD - 80; gx += 60) for (let gy = B0 + 6; gy < B1 - 8; gy += 52) {
    if (Math.random() > .4) continue;
    const x = gx + rand(0, 50), y = gy + rand(0, 44);
    if (!blocked(x, y)) addFill('tree', x, y, 55, rand(.88, 1.18));
  }
  // unidades iniciales
  for (let i = 0; i < 3; i++) {
    const v = spawn('villager', 0, 230 + i * 12, 254 - i * 4);
    const t = nearestRes(v, 'tree', v.x); if (t) v.ord = { t: 'gather', r: t, kind: 'tree' };
  }
  spawn('spear', 0, 380, 238); spawn('spear', 0, 392, 250);
  // Aldea aliada superior: bot inicial con aldeanos recolectando automáticamente.
  for (let i = 0; i < 4; i++) {
    const v = spawn('villager', 2, 245 + i * 13, 100 - UP + (i % 2) * 8);
    const kinds = ['tree', 'mine', 'stone', 'animal'];
    const t = nearestRes(v, kinds[i], v.x);
    if (t) v.ord = { t: 'gather', r: t, kind: kinds[i] };
  }
  spawn('spear', 2, 380, 94 - UP); spawn('spear', 2, 392, 106 - UP);
  for (let i = 0; i < 3; i++) spawn('spear', 1, WORLD - 400 + i * 12, 232 + i * 14);
  for(let i=0;i<2;i++) spawn('villager',1,WORLD-990-i*12,260);
  spawn('spear',1,WORLD-1100,250);
  for (let i = 0; i < 2; i++) spawn('archer', 1, WORLD - 440 - i * 10, 240 + i * 16);
  S.cam = 0;
  for (const e of S.units) if (e.team === 1) e.hp = e.maxhp = Math.round(e.maxhp * D.hp);
}

/* ---------------- utilidades de juego ---------------- */
function msg(s) { S.msg = s; S.msgT = 3; }
function setSel(list) { for (const e of S.sel) e.selected = false; S.sel = list; for (const e of list) e.selected = true; }
function pop() { let n = 0; for (const e of S.units) if (e.team === 0) n++; for (const b of S.blds) if (b.team === 0) n += b.q.length; return n; }
function popCap(){ return 20 + S.blds.filter(b=>b.team===0 && b.type==='cabin' && b.hp>0).length*10; }
function distTo(a, e) {
  if (e.type === 'wall' || e.type === 'gate') return Math.max(0, segClosest(a.x, a.y, e).d - e.thick / 2);
  if (e.kind === 'b') {
    const ex = Math.max(0, Math.abs(a.x - e.x) - e.w / 2);
    return ex + Math.max(0, Math.abs(a.y - (e.y + 6)) - 14) * 0.5;
  }
  return Math.hypot(e.x - a.x, (e.y - a.y) * 1.6);
}
function nearestRes(u, kind, nx) {
  let best = null, bd = 1e9;
  for (const r of S.res) {
    if (r.rtype !== kind || r.amt <= 0) continue;
    const d = Math.abs(r.x - nx) + Math.abs(r.y - u.y) * 0.5;
    if (d < bd && d < 700) { bd = d; best = r; }
  }
  return best;
}
function nearestDrop(u) {
  let best = null, bd = 1e9;
  for (const b of S.blds) {
    if (b.team !== u.team || !b.built || b.hp <= 0) continue;
    if (b.type !== 'castle' && b.type !== 'cabin' && b.type !== 'store') continue;
    const d = Math.hypot(b.x - u.x, (b.y - u.y) * 1.3);
    if (d < bd) { bd = d; best = b; }
  }
  return best;
}
function findEnemy(u, range, unitsOnly) {
  let best = null, bd = range;
  for (const e of S.units) {
    if (!foe(e.team, u.team) || e.hp <= 0) continue;
    const d = distTo(u, e); if (d < bd) { bd = d; best = e; }
  }
  if (best || unitsOnly || u.type === 'villager') return best;
  for (const b of S.blds) {
    if (!foe(b.team, u.team) || b.hp <= 0) continue;
    const d = distTo(u, b); if (d < bd) { bd = d; best = b; }
  }
  return best;
}
const SHW = .28, WALL_L = 26, WALL_T = 10, WALL_H = 28, GATE_L = 44;
function segClosest(px, py, w) {
  const dx = w.bx - w.ax, dy = w.by - w.ay, l2 = dx * dx + dy * dy || 1;
  const t = clamp(((px - w.ax) * dx + (py - w.ay) * dy) / l2, 0, 1), cx = w.ax + dx * t, cy = w.ay + dy * t;
  return { d: Math.hypot(px - cx, py - cy), cx, cy };
}
function wallPiece(type, x1, y1, x2, y2) {
  const len = Math.hypot(x2 - x1, y2 - y1), b = mkB(type, 0, (x1 + x2) / 2, (y1 + y2) / 2, false);
  Object.assign(b, { ax: x1, ay: y1, bx: x2, by: y2, len, ang: Math.atan2(y2 - y1, x2 - x1), w: Math.abs(x2 - x1) + 14 + SHW * WALL_H, h: WALL_H + 8, thick: WALL_T });
  b.maxhp = type === 'gate' ? 600 : 420; b.hp = b.maxhp * .1; return b;
}
function wallBlock(u, x, y) {
  for (const w of S.walls) {
    if (w.type === 'gate' && !foe(u.team, w.team)) continue;            // la puerta deja pasar a los aliados
    if (!foe(u.team, w.team) && u.team !== w.team) continue;             // los aliados de otro equipo atraviesan
    if (Math.abs(x - w.x) > w.len / 2 + 8 || Math.abs(y - w.y) > w.len / 2 + 8) continue;
    if (segClosest(x, y, w).d < w.thick / 2 + 3) return w;
  }
  return null;
}
function nearestGate(u, w) {
  let best = null, bd = 900;
  for (const g2 of S.walls) if (g2.type === 'gate' && g2.team === u.team && Math.hypot(g2.x - w.x, g2.y - w.y) < 700 && Math.hypot(g2.x - u.x, g2.y - u.y) < bd) { bd = Math.hypot(g2.x - u.x, g2.y - u.y); best = g2; }
  return best;
}
function moveTo(u, tx, ty, dt, stop) {
  if (u.via && u.via.length) {                                          // rodeo hacia una puerta propia
    if (Math.hypot(u.x - u.via[0].x, u.y - u.via[0].y) < 4) u.via.shift();
    if (u.via.length) { tx = u.via[0].x; ty = u.via[0].y; stop = 2; }
  }
  const via = u.via && u.via.length;
  const dx = tx - u.x, dy = ty - u.y, d = Math.hypot(dx, dy);
  if (d <= stop) return !via;
  const sp = DEF[u.type].sp * dt, k = Math.min(1, sp / d);
  let nx = u.x + dx * k, ny = u.y + dy * k;
  if (S.walls.length && !(u.passT > S.time)) {
    const w = wallBlock(u, nx, ny);
    if (w && !wallBlock(u, u.x, u.y)) {                                // los muros frenan; el que ya está dentro puede salir
      const q = segClosest(u.x, u.y, w), nl = q.d || 1, nxn = (u.x - q.cx) / nl, nyn = (u.y - q.cy) / nl;
      let mvx = nx - u.x, mvy = ny - u.y; const dot = mvx * nxn + mvy * nyn;
      if (dot < 0) { mvx -= dot * nxn; mvy -= dot * nyn; }              // desliza a lo largo del muro
      if (!wallBlock(u, u.x + mvx, u.y + mvy)) { nx = u.x + mvx; ny = u.y + mvy; } else { nx = u.x; ny = u.y; }
      u.blkW = w; u.blk = (u.blk || 0) + dt;
      if (!foe(u.team, w.team) && !via) {
        const gt = nearestGate(u, w);
        if (gt) { const gx = Math.cos(gt.ang + Math.PI / 2), gy = Math.sin(gt.ang + Math.PI / 2), side = ((u.x - gt.x) * gx + (u.y - gt.y) * gy) >= 0 ? 1 : -1;
          u.via = [{ x: gt.x + gx * side * 30, y: gt.y + gy * side * 30 }, { x: gt.x - gx * side * 30, y: gt.y - gy * side * 30 }]; u.blk = 0; }
      }
    } else u.blk = Math.max(0, (u.blk || 0) - dt);
  }
  u.x = nx; u.y = ny;
  if (Math.abs(dx) > 0.4) u.face = dx > 0 ? 1 : -1;
  u.moving = true;
  return false;
}
function leaveWall(u) { const b = u.gar; if (!b) return; b.gar = (b.gar || []).filter(x => x !== u); u.gar = null; u.y = clamp(b.y + 16, B0, B1); }
function garrisonTick(u, dt) {
  const b = u.gar, d = DEF[u.type];
  if (!b || b.hp <= 0 || !b.built) { leaveWall(u); return; }
  const idx = Math.max(0, b.gar.indexOf(u)), step = b.type === 'tower' ? 18 : 17;
  if (b.type === 'wall' || b.type === 'gate') { const sl = (idx - (b.gar.length - 1) / 2) * 12; u.x = b.x + Math.cos(b.ang) * sl + SHW * WALL_H; u.y = b.y + Math.sin(b.ang) * sl - WALL_H + 1; }
  else { u.x = b.x + .07 * 54 + (idx - (b.gar.length - 1) / 2) * 14; u.y = b.y - 54; }
  u.moving = false;
  const e = findEnemy(u, d.rng * 1.3, true);
  if (e) { u.face = e.x >= u.x ? 1 : -1; if (u.cd <= 0) { u.cd = d.cd; u.atk = 0.3; shoot(u, e, d.dmg * 1.15, u.x + u.face * 6, u.y - 13); } }
}
function doGarrison(u, o, dt) {
  const b = o.b; if (!b || b.hp <= 0 || !b.built) { u.ord = null; return; }
  if (moveTo(u, b.x, b.y + 14, dt, 6)) {
    b.gar = b.gar || [];
    if (b.gar.length < GARR[b.type]) { b.gar.push(u); u.gar = b; u.ord = null; sfx('click'); }
    else { msg('Guarnición completa'); u.ord = null; }
  }
}
function spark(x, y, col, n) {
  for (let i = 0; i < n; i++) S.fx.push({ x, y, vx: rand(-30, 30), vy: rand(-45, -5), t: 0, life: rand(.25, .5), c: col });
}
function hurt(e, amt, from, ranged) {
  if (e.hp <= 0) return;
  if (e.kind === 'u') {                    // ventajas entre tipos y armadura (cuerpo a cuerpo o antiflechas)
    if (from && from.kind === 'u') amt *= (BONUS[from.type] && BONUS[from.type][e.type]) || 1;
    amt *= 1 - Math.min(.7, ((ranged ? DEF[e.type].parm : DEF[e.type].arm) || 0) * .06);
    if (e.gar) amt *= .5;                   // los arqueros en el muro tienen cobertura
    amt = Math.max(1, amt);
  }
  e.hp -= amt; e.flash = 0.12;
  spark(e.x, e.kind === 'b' ? e.y - e.h * 0.4 : e.y - 10, e.kind === 'b' ? '#c9ccd6' : '#e23a3a', 3);
  sfx('hit');
  if (e.team === 0 && S.time - S.alertT > 8) { S.alertT = S.time; S.alert = { x: e.x, y: e.y }; msg('¡Nos atacan! (barra espaciadora para ir)'); sfx('alert'); }
  if (e.kind === 'u' && !e.ord && from && from.hp > 0) e.ord = { t: 'attack', e: from, back: null, auto: true };
}
function shoot(from, e, dmg, sx, sy) {
  const tx = e.x, ty = e.kind === 'b' ? e.y - e.h * 0.4 : e.y - 10;
  const dist = Math.hypot(tx - sx, ty - sy);
  S.projs.push({ x: sx, y: sy, px: sx, py: sy, sx, sy, e, t: 0, dur: Math.max(.25, dist / 230), dmg, from, dist });
  sfx('arrow');
}

/* ---------------- órdenes ---------------- */
function pick(wx, wy) {
  const us = S.units.filter(e => e.hp > 0 && e.team !== 2).sort((a, b) => b.y - a.y);
  for (const e of us) {
    const hw = unitHW(e.type);
    if (Math.abs(wx - e.x) <= hw && wy >= e.y - unitTop(e.type) + 4 && wy <= e.y + 3) return e;
  }
  for (const b of S.blds) {
    if (b.type === 'wall' || b.type === 'gate') { if (b.hp > 0 && segClosest(wx - SHW * WALL_H * .5, wy + WALL_H * .5, b).d < 9) return b; continue; }
    if (b.hp > 0 && b.team !== 2 && Math.abs(wx - b.x) <= b.w / 2 && wy >= b.y - b.h && wy <= b.y + 4) return b;
  }
  for (const r of S.res) {
    if (r.amt > 0 && r.rtype === 'tree' && Math.abs(wx - r.x) <= 8 && wy >= r.y - 34 && wy <= r.y + 3) return r;
    if (r.amt > 0 && (r.rtype === 'mine' || r.rtype === 'stone' || r.rtype === 'animal') && Math.abs(wx - r.x) <= 14 && wy >= r.y - 22 && wy <= r.y + 3) return r;
  }
  return null;
}
function pickRes(wx, wy) {
  for (const r of S.res) {
    if (r.amt <= 0) continue;
    if (r.rtype === 'tree' ? (Math.abs(wx - r.x) <= 9 && wy >= r.y - 36 && wy <= r.y + 4) : (Math.abs(wx - r.x) <= 15 && wy >= r.y - 24 && wy <= r.y + 4)) return r;
  }
  return null;
}
const AURA = { tree: '70,224,74', animal: '255,59,48', mine: '255,211,74', stone: '205,222,255' };   // verde, rojo, oro, plata
function formSlots(n, form) {          // (adelante, lateral) en píxeles; adelante negativo = hacia atrás
  const out = [], FS = 12, LS = 10;
  if (form === 'wedge') {
    for (let r = 0; out.length < n; r++) { const cnt = 2 * r + 1; for (let j = 0; j < cnt && out.length < n; j++) out.push([-r * FS, (j - (cnt - 1) / 2) * LS]); }
  } else {
    const L = form === 'line' ? Math.min(n, 9) : form === 'column' ? Math.min(n, 2) : Math.max(1, Math.ceil(Math.sqrt(n * 1.3)));
    for (let i = 0; i < n; i++) { const rk = Math.floor(i / L), j = i % L, cnt = Math.min(L, n - rk * L); out.push([-rk * FS, (j - (cnt - 1) / 2) * LS]); }
  }
  return out;
}
function moveGroup(sel, wx, wy, type) {
  const n = sel.length, form = n > 1 ? (S.formation || 'block') : 'block';
  let cx = 0; sel.forEach(e => cx += e.x); cx /= n;
  const dir = wx >= cx ? 1 : -1, slots = formSlots(n, form);
  sel.slice().sort((a, b) => (RANKP[a.type] ?? 6) - (RANKP[b.type] ?? 6) || a.y - b.y).forEach((e, i) => {   // escudos al frente, arqueros detrás
    e.ord = { t: type, x: clamp(wx + slots[i][0] * dir, 10, WORLD - 10), y: clamp(wy + slots[i][1], B0, B1) };
  });
  S.fx.push({ mk: true, x: wx, y: clamp(wy, B0, B1), t: 0, life: .6 });
}
function cmdSmart(wx, wy) {
  const sel = S.sel.filter(e => e.kind === 'u' && e.team === 0);
  if (!sel.length) {
    const b = S.sel[0];
    if (b && b.kind === 'b' && b.team === 0 && (b.type === 'castle' || b.type === 'barracks')) {
      const t = pick(wx, wy);
      b.rally = { x: wx, y: clamp(wy, B0, B1), res: (t && t.kind === 'r') ? t : null };
      msg('Punto de reunión fijado');
    }
    return;
  }
  const t = pick(wx, wy);
  if (t && t.kind === 'b' && t.team === 0 && GARR[t.type] && t.built && sel.some(e => DEF[e.type].ranged)) {      // arqueros al muro, torre o puerta
    const arch = sel.filter(e => DEF[e.type].ranged), oth = sel.filter(e => !DEF[e.type].ranged);
    for (const e of arch) e.ord = { t: 'garrison', b: t };
    if (oth.length) moveGroup(oth, t.x, t.y + 22, 'move');
    sfx('click'); return;
  }
  if (t && t.team === 1 && t.hp > 0) { for (const e of sel) e.ord = { t: 'attack', e: t, back: null }; sfx('click'); return; }
  if (t && t.kind === 'r') {
    for (const e of sel) {
      if (e.type === 'villager') e.ord = { t: 'gather', r: t, kind: t.rtype };
      else e.ord = { t: 'move', x: t.x, y: clamp(t.y + 6, B0, B1) };
    }
    sfx('click'); return;
  }
  if (t && t.kind === 'b' && t.team === 0 && !t.built) {
    for (const e of sel) if (e.type === 'villager') e.ord = { t: 'build', b: t };
    return;
  }
  moveGroup(sel, wx, wy, 'move');
}
const AGE_UP = { 1: { cost: [250, 180, 120], msg: '¡Edad II! Arquería, caballería y unidades veteranas' }, 2: { cost: [600, 450, 300], msg: '¡Edad III! Generales y unidades de élite' } };
function ageBtn() {
  const a = AGE_UP[S.age], c = a.cost;
  return { k: 'e', ic: 'castle', lb: 'Mejorar a Edad ' + ['II', 'III'][S.age - 1] + ' · ' + c[0] + ' madera, ' + c[1] + ' oro, ' + c[2] + ' piedra', fn: () => {
    if (S.wood < c[0] || S.gold < c[1] || S.stone < c[2]) { msg('Faltan recursos para avanzar de edad'); return; }
    S.wood -= c[0]; S.gold -= c[1]; S.stone -= c[2]; S.age++; msg(a.msg); sfx('done');
  } };
}
function train(b, type) {
  const d = DEF[type];
  if (!b.built) return;
  if (S.age < (d.age || 1)) { msg('Requiere Edad ' + ['I', 'II', 'III'][(d.age || 1) - 1]); return; }
  if (S.wood < d.cost[0] || S.gold < d.cost[1] || S.meat < (d.meat || 0)) { msg('Recursos insuficientes'); return; }
  if (pop() >= Math.min(POP_MAX, popCap())) { msg('Población al máximo (' + Math.min(POP_MAX,popCap()) + ')'); return; }
  if (b.q.length >= 5) { msg('Cola llena'); return; }
  S.wood -= d.cost[0]; S.gold -= d.cost[1]; S.meat -= (d.meat || 0); b.q.push({ type, t: 0 }); sfx('click');
}
const wallish = t => t === 'wall' || t === 'gate' || t === 'tower';
function snapWall(type, x, y) {          // muros y puertas se pegan a otros muros, puertas o torres propios
  if (type !== 'wall' && type !== 'gate') return [x, y];
  const d = BDEF[type]; let best = null, bd = 90;
  for (const b of S.blds) if (b.hp > 0 && b.team === 0 && wallish(b.type) && Math.abs(b.y - y) < 40) {
    const tx = b.x + (x >= b.x ? 1 : -1) * (b.w + d.w) / 2, dd = Math.abs(tx - x) + Math.abs(b.y - y) * .5;
    if (dd < bd) { bd = dd; best = [tx, b.y]; }
  }
  return best || [x, y];
}
function wallPoint(wx, wy) {            // encaja el punto a extremos de tramos, puertas o torres propios
  let best = null, bd = 16;
  for (const b of S.blds) if (b.hp > 0 && b.team === 0) {
    const pts = (b.type === 'wall' || b.type === 'gate') ? [[b.ax, b.ay], [b.bx, b.by]] : b.type === 'tower' ? [[b.x, b.y]] : [];
    for (const [px, py] of pts) { const d = Math.hypot(px - wx, py - wy); if (d < bd) { bd = d; best = [px, py]; } }
  }
  return best || [wx, wy];
}
function wallLine(a, bpt, shift) {        // tramos entre dos puntos, en cualquier dirección (Mayús: ángulos de 45°)
  let [x1, y1] = a, [x2, y2] = bpt;
  if (shift) { const l = Math.hypot(x2 - x1, y2 - y1), an = Math.round(Math.atan2(y2 - y1, x2 - x1) / (Math.PI / 4)) * (Math.PI / 4); x2 = x1 + Math.cos(an) * l; y2 = y1 + Math.sin(an) * l; }
  const len = Math.hypot(x2 - x1, y2 - y1); if (len < 8) return [];
  const n = Math.max(1, Math.round(len / WALL_L)), out = [];
  for (let i = 0; i < n; i++) out.push([x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, x1 + (x2 - x1) * (i + 1) / n, y1 + (y2 - y1) * (i + 1) / n]);
  return out;
}
function wallOk(p) {
  const cx = (p[0] + p[2]) / 2, cy = (p[1] + p[3]) / 2;
  if (cx < 60 || cx > WORLD - 60 || cy < B0 + 24 || cy > B1 - 4) return false;
  for (const b of S.blds) { if (b.hp <= 0 || b.type === 'wall' || b.type === 'gate') continue; if (Math.abs(cx - b.x) < b.w * .45 + 6 && Math.abs(cy - b.y) < (b.fd || 22) / 2 + 6) return false; }
  for (const r of S.res) if (r.amt > 0 && Math.abs(cx - r.x) < 10 && Math.abs(cy - r.y) < 8) return false;
  return true;
}
function wallBuild(a, bpt, shift) {
  const vs = S.sel.filter(e => e.kind === 'u' && e.type === 'villager');
  if (!vs.length) { S.placing = null; S.wallA = null; return null; }
  const pcs = wallLine(a, bpt, shift); if (!pcs.length) return null;
  const c = BCOST.wall, made = []; let blocked = false, poor = false;
  for (const p of pcs) {
    if (!wallOk(p)) { blocked = true; break; }
    if (S.wood < c[0] || S.stone < c[2]) { poor = true; break; }
    S.wood -= c[0]; S.stone -= c[2];
    const w = wallPiece('wall', p[0], p[1], p[2], p[3]); S.blds.push(w); made.push(w);
  }
  if (!made.length) { msg(blocked ? 'No se puede construir ahí (hay algo en medio)' : 'No tienes recursos suficientes'); return null; }
  vs.forEach((v, i) => v.ord = { t: 'build', b: made[Math.min(made.length - 1, Math.floor(i * made.length / vs.length))] });
  if (blocked) msg('Muro hasta el obstáculo'); else if (poor) msg('Se acabaron los recursos: muro incompleto');
  sfx('build');
  const l = made[made.length - 1]; return [l.bx, l.by];
}
function gatePlace(wx, wy) {
  const vs = S.sel.filter(e => e.kind === 'u' && e.type === 'villager'), c = BCOST.gate;
  if (!vs.length) { S.placing = null; return; }
  let tgt = null, bd = 24;
  for (const b of S.blds) if (b.type === 'wall' && b.team === 0 && b.hp > 0) { const d = segClosest(wx, wy, b).d; if (d < bd) { bd = d; tgt = b; } }
  const ang = tgt ? tgt.ang : 0, cx = tgt ? tgt.x : wx, cy = tgt ? tgt.y : wy, tx = Math.cos(ang) * GATE_L / 2, ty = Math.sin(ang) * GATE_L / 2;
  if (!wallOk([cx - tx, cy - ty, cx + tx, cy + ty])) { msg('No se puede construir ahí (hay algo en medio)'); return; }
  if (S.wood < c[0] || S.stone < c[2]) { msg('No tienes recursos suficientes'); return; }
  S.wood -= c[0]; S.stone -= c[2];
  if (tgt) S.blds = S.blds.filter(b => b !== tgt);                    // la puerta sustituye al tramo
  const g2 = wallPiece('gate', cx - tx, cy - ty, cx + tx, cy + ty); S.blds.push(g2);
  vs.forEach(v => v.ord = { t: 'build', b: g2 });
  S.placing = null; sfx('build');
}
function canPlace(type, x, y) {
  const d = BDEF[type];
  if (x < 60 || x > WORLD - 60 || y < B0 + 24 || y > B1 - 4) return false;
  for (const b of S.blds) {
    if (b.hp <= 0) continue;
    const wl = wallish(type) && wallish(b.type);
    if (Math.abs(x - b.x) < (d.w + b.w) / 2 + (wl ? -3 : 4) && Math.abs(y - b.y) < (wl ? 10 : ((d.fd || 22) + ((BDEF[b.type] && BDEF[b.type].fd) || 22)) / 2)) return false;
  }
  for (const r of S.res) if (r.amt > 0 && Math.abs(x - r.x) < d.w / 2 + 8 && Math.abs(y - r.y) < 14) return false;
  return true;
}
function placeBuilding(wx, wy) {
  const type = S.placing, cost = BCOST[type];
  if (!cost) { S.placing = null; return; }
  const [x, y] = snapWall(type, clamp(wx, 60, WORLD - 60), clamp(wy, B0 + 24, B1 - 4));
  if (!canPlace(type, x, y)) { msg('No se puede construir ahí (hay algo en medio)'); return; }
  if (S.wood < cost[0] || S.gold < cost[1] || S.stone < cost[2] || S.meat < cost[3]) { msg('No tienes recursos suficientes'); return; }
  const vs = S.sel.filter(e => e.kind === 'u' && e.type === 'villager');
  if (!vs.length) { S.placing = null; return; }
  if (['barracks', 'archery', 'stable'].includes(type) && S.age < 2) { msg('Necesitas avanzar a Edad II'); return; }
  S.wood -= cost[0]; S.gold -= cost[1]; S.stone -= cost[2]; S.meat -= cost[3];
  const b = mkB(type, 0, x, y, false); S.blds.push(b);
  for (const v of vs) v.ord = { t: 'build', b };
  if (type === 'wall' || type === 'gate') msg('Sigue colocando tramos · clic derecho o Esc para terminar'); else S.placing = null;
  sfx('build');
}
function validSpot(x, w, y = 254) {
  if (x < 60 || x > WORLD - 60) return false;
  return !S.blds.some(b => Math.abs(b.y - y) < 60 && Math.abs(x - b.x) < (w + b.w) / 2 + 4);
}

/* ---------------- lógica de unidades ---------------- */
function updUnit(u, dt) {
  const d = DEF[u.type];
  u.cd = Math.max(0, u.cd - dt); u.atk = Math.max(0, u.atk - dt); u.moving = false; u.work = false;
  if (u.ord !== u.lastOrd) { u.lastOrd = u.ord; u.via = null; }
  if (u.gar) { if (u.ord) leaveWall(u); else { garrisonTick(u, dt); return; } }
  const o = u.ord;
  if (!o) {
    if (u.type !== 'villager') {
      u.scan -= dt;
      if (u.scan <= 0) { u.scan = .25 + Math.random() * .1; const e = findEnemy(u, d.sight); if (e) u.ord = { t: 'attack', e, back: null, auto: true }; }
    }
  } else if (o.t === 'move') {
    if (moveTo(u, o.x, o.y, dt, 2)) u.ord = null;
  } else if (o.t === 'amove') {
    u.scan -= dt;
    let found = null;
    if (u.scan <= 0) { u.scan = .2; found = findEnemy(u, d.sight); }
    if (found) u.ord = { t: 'attack', e: found, back: o, auto: true };
    else if (moveTo(u, o.x, o.y, dt, 6)) u.ord = null;
  } else if (o.t === 'attack') doAttack(u, o, dt);
  else if (o.t === 'gather') doGather(u, o, dt);
  else if (o.t === 'build') doBuild(u, o, dt);
  else if (o.t === 'garrison') doGarrison(u, o, dt);
  if (u.blk > .7 && u.blkW && u.blkW.hp > 0) {                          // atascado contra un muro
    if (foe(u.team, u.blkW.team)) { if (!(u.ord && u.ord.t === 'attack' && u.ord.e === u.blkW)) u.ord = { t: 'attack', e: u.blkW, back: u.ord && u.ord.t === 'attack' ? u.ord.back : u.ord, auto: true }; }
    else u.passT = S.time + 1.5;                                          // sin puerta: lo cruzan tras un instante
    u.blk = 0;
  }
  u.anim += dt * (u.moving ? (isHorse(u.type) ? 14 : 11) : (u.work ? 9 : 0));
  u.x = clamp(u.x, 8, WORLD - 8); u.y = clamp(u.y, B0, B1);
}
function doAttack(u, o, dt) {
  const e = o.e;
  if (!e || e.hp <= 0) { u.ord = o.back || null; return; }
  const d = DEF[u.type], dist = distTo(u, e);
  if (o.auto && e.kind === 'b') {
    o.chk = (o.chk || 0) - dt;
    if (o.chk <= 0) { o.chk = .5; const n = findEnemy(u, d.sight, true); if (n) { o.e = n; return; } }
  }
  if (dist > d.rng) {
    if (o.auto && dist > d.sight * 1.7) { u.ord = o.back || null; return; }
    if (e.type === 'wall' || e.type === 'gate') { const q = segClosest(u.x, u.y, e), nl = q.d || 1; moveTo(u, q.cx + (u.x - q.cx) / nl * 9, q.cy + (u.y - q.cy) / nl * 9, dt, 1); }   // ataca desde su lado
    else if (e.kind === 'b') {
      const tx = u.x < e.x ? e.x - e.w / 2 - d.rng * 0.4 : e.x + e.w / 2 + d.rng * 0.4;
      moveTo(u, tx, clamp(e.y + 14, B0, B1), dt, 1);
    } else moveTo(u, e.x, e.y, dt, d.rng * 0.6);
    return;
  }
  u.face = e.x >= u.x ? 1 : -1;
  if (u.cd <= 0) {
    u.cd = d.cd; u.atk = 0.3;
    if (d.ranged) shoot(u, e, e.kind === 'b' ? d.dmg * 0.5 : d.dmg, u.x + u.face * 6, u.y - 13);
    else hurt(e, e.kind === 'b' ? d.dmg * 1.3 : d.dmg, u);
  }
}
function doGather(u, o, dt) {
  let r = o.r;
  const full = u.carry >= 10;
  if (full || ((!r || r.amt <= 0) && u.carry > 0)) {
    const b = nearestDrop(u);
    if (!b) return;
    if (moveTo(u, b.x + (u.x < b.x ? -6 : 6), clamp(b.y + 14, B0, B1), dt, 4)) {
      if (u.team !== 1) {
        const P = u.team === 2 ? S.bot : S;   // el bot usa su propia economía
        if (u.carryT === 'mine') P.gold += u.carry; else if(u.carryT === 'stone') P.stone += u.carry; else if(u.carryT === 'animal') P.meat += u.carry; else P.wood += u.carry;
        if (u.team === 0) S.texts.push({ x: b.x, y: b.y - b.h - 4, s: '+' + u.carry, icon: u.carryT, t: 0 });
      }
      u.carry = 0;
      if (!r || r.amt <= 0) { const nr = nearestRes(u, o.kind, u.x); if (nr) o.r = nr; }
    }
    return;
  }
  if (!r || r.amt <= 0) {
    const nr = nearestRes(u, o.kind, r ? r.x : u.x);
    if (nr) o.r = nr; // Si no hay otro nodo, conserva la orden y espera su regeneración.
    return;
  }
  const off = 9 + (u.id % 3) * 4, tx = r.x + (u.x < r.x ? -off : off), ty = clamp(r.y + 3 + (u.id % 2) * 3, B0, B1);
  if (moveTo(u, tx, ty, dt, 6)) {
    u.face = r.x > u.x ? 1 : -1; u.work = true; u.gt += dt; if (r.rtype === 'animal') r.hold = S.time + .6;
    if (u.gt >= (r.rtype === 'animal' ? (r.dead ? 1.2 : 0.3) : (r.rtype === 'mine' || r.rtype === 'stone') ? 1.2 : 0.9)) {
      u.gt = 0;
      if (r.rtype === 'animal' && !r.dead) {          // golpe mortal: el venado cae al suelo y queda como cadáver
        r.dead = true; r.fall = 0; r.moving = false; r.shake = .2; sfx('hit');
        for (let bi = 0; bi < 8; bi++) S.fx.push({ x: r.x + rand(-7, 7), y: r.y - 8 + rand(-4, 3), vx: rand(-12, 12), vy: rand(-10, 5), t: 0, life: rand(.35, .7), c: '#a51f24' });
      } else {
        const take = r.rtype === 'animal' ? Math.min(15, r.amt) : Math.min(2, r.amt); r.amt -= take;   // carne: 15 por viaje (3 viajes)
        if (r.amt <= 0) r.respawnAt = S.time + 40;
        u.carry += take; u.carryT = r.rtype; r.shake = .2;
        sfx('chop'); spark(r.x, r.y - 8, r.rtype === 'mine' ? '#ffd34a' : r.rtype === 'stone' ? '#b8bdc7' : r.rtype === 'animal' ? '#b64b35' : '#a8733a', 2);
      }
    }
  }
}
function nextWall(u, b) {
  let best = null, bd = 90;
  for (const w of S.blds) if ((w.type === 'wall' || w.type === 'gate') && w.team === 0 && !w.built && w.hp > 0) { const d = Math.hypot(w.x - b.x, w.y - b.y); if (d < bd) { bd = d; best = w; } }
  return best;
}
function doBuild(u, o, dt) {
  const b = o.b;
  if (!b || b.hp <= 0 || b.built) { u.ord = null; return; }
  const piece = b.type === 'wall' || b.type === 'gate';
  let tx, ty;
  if (piece) { const q = segClosest(u.x, u.y, b), nl = q.d || 1; tx = q.cx + (u.x - q.cx) / nl * 10; ty = q.cy + (u.y - q.cy) / nl * 10; }
  else { tx = b.x + (u.x < b.x ? -b.w / 2 - 4 : b.w / 2 + 4); ty = clamp(b.y + 14, B0, B1); }
  if (moveTo(u, tx, ty, dt, 3)) {
    u.work = true; u.face = b.x > u.x ? 1 : -1;
    b.prog += dt / (b.type === 'wall' ? 3.2 : b.type === 'gate' ? 9 : 12);
    b.hp = Math.max(b.hp, b.maxhp * Math.max(.1, b.prog));
    if (Math.random() < dt * 3) sfx('build');
    if (b.prog >= 1) {
      b.built = true; b.hp = b.maxhp; sfx('done');
      if (piece) { const nx = nextWall(u, b); if (nx) u.ord = { t: 'build', b: nx }; } else msg(BDEF[b.type].name + ' terminado');
    }
  }
}
function separate(dt) {
  const us = S.units;
  for (let i = 0; i < us.length; i++) {
    const a = us[i];
    for (let j = i + 1; j < us.length; j++) {
      const b = us[j];
      const dx = b.x - a.x; if (dx > 7 || dx < -7) continue;
      const dy = b.y - a.y; if (dy > 4 || dy < -4) continue;
      if (a.work || b.work || a.gar || b.gar) continue;
      const px = (dx === 0 ? (Math.random() - .5) : Math.sign(dx)) * 26 * dt, py = (dy === 0 ? (Math.random() - .5) : Math.sign(dy)) * 16 * dt;
      a.x -= px; b.x += px; a.y -= py; b.y += py;
    }
  }
}
function updB(b, dt) {
  b.flash = Math.max(0, b.flash - dt);
  if (!b.built) return;
  if (b.type === 'gate') { const near = S.units.some(e => e.hp > 0 && !foe(e.team, b.team) && Math.hypot(e.x - b.x, (e.y - b.y) * 1.3) < 40); b.open = clamp((b.open || 0) + (near ? 3 : -3) * dt, 0, 1); }
  if (b.team !== 1 && b.q.length) {
    const it = b.q[0]; it.t += dt;
    if (it.t >= DEF[it.type].time) {
      b.q.shift();
      const e = spawn(it.type, b.team, b.x + rand(-8, 8), clamp(b.y + 14 + rand(0, 8), B0, B1));
      if (b.rally) {
        if (b.rally.res && b.rally.res.amt > 0 && e.type === 'villager') e.ord = { t: 'gather', r: b.rally.res, kind: b.rally.res.rtype };
        else e.ord = { t: 'move', x: b.rally.x, y: b.rally.y };
      }
      if (b.team === 0) sfx('done');
    }
  }
  const sh = b.type === 'castle' ? { rng: 175, dmg: 8, cd: 1.1, oy: -50, sp: 22 } : b.type === 'tower' ? { rng: 195, dmg: 10, cd: 1.3, oy: -60, sp: 0 } : null;
  if (sh) {
    b.cd = (b.cd || 0) - dt;
    if (b.cd <= 0) {
      let best = null, bd = sh.rng;
      for (const e of S.units) {
        if (!foe(e.team, b.team) || e.hp <= 0) continue;
        const d = Math.hypot(e.x - b.x, (e.y - b.y) * 1.4); if (d < bd) { bd = d; best = e; }
      }
      if (best) { b.cd = sh.cd; shoot(b, best, sh.dmg, b.x + (sh.sp ? rand(-sh.sp, sh.sp) : 0), b.y + sh.oy); } else b.cd = .3;
    }
  }
}
/* ---------------- IA del aliado (bot, equipo 2) ---------------- */
function botPay(d) { const B = S.bot; if (B.wood < d.cost[0] || B.gold < d.cost[1]) return false; B.wood -= d.cost[0]; B.gold -= d.cost[1]; return true; }
function botAI(dt) {
  const B = S.bot; if (!B) return;
  B.t -= dt; B.atk -= dt; if (B.t > 0) return; B.t = 2.5;
  const castle = S.blds.find(b => b.team === 2 && b.type === 'castle' && b.built && b.hp > 0);
  if (!castle) return;
  const mine = S.units.filter(e => e.team === 2 && e.hp > 0);
  const vils = mine.filter(e => e.type === 'villager'), army = mine.filter(e => e.type !== 'villager');
  const queued = S.blds.reduce((n, b) => n + (b.team === 2 ? b.q.length : 0), 0);
  const houses = S.blds.filter(b => b.team === 2 && b.type === 'cabin' && b.hp > 0);
  const cap = Math.min(POP_MAX, 20 + houses.length * 10), used = mine.length + queued;
  // aldeanos ociosos: recolectan madera, oro, carne o piedra
  for (const v of vils) if (!v.ord) {
    const kind = ['tree', 'tree', 'mine', 'animal', 'tree', 'stone'][B.k++ % 6];
    const r = nearestRes(v, kind, v.x) || nearestRes(v, 'tree', v.x);
    if (r) v.ord = { t: 'gather', r, kind: r.rtype };
  }
  // casas cuando se acerca al límite de población
  if (used >= cap - 4 && houses.length < 4 && B.wood >= 80 && !S.blds.some(b => b.team === 2 && !b.built)) {
    for (const x of [220, 150, 90]) if (validSpot(x, BDEF.cabin.w, castle.y + 14)) {
      const v = vils.filter(e => !e.carry).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
      if (!v) break;
      B.wood -= 80; const nb = mkB('cabin', 2, x, castle.y + 14, false); S.blds.push(nb); v.ord = { t: 'build', b: nb }; break;
    }
  }
  // torres de defensa cerca de su castillo
  if (S.blds.filter(b => b.team === 2 && b.type === 'tower').length < 2 && B.wood >= 60 && B.stone >= 100 && !S.blds.some(b => b.team === 2 && !b.built)) {
    const v = vils.filter(e => !e.carry)[0];
    for (const [x, y] of [[castle.x + 230, castle.y + 8], [castle.x - 190, castle.y + 8]]) if (v && canPlace('tower', x, y)) {
      B.wood -= 60; B.stone -= 100; const nb = mkB('tower', 2, x, y, false); S.blds.push(nb); v.ord = { t: 'build', b: nb }; break;
    }
  }
  // entrenamiento con su propia economía
  const qv = castle.q.filter(q => q.type === 'villager').length;
  if (used < cap && castle.q.length < 3) {
    if (vils.length + qv < 8) { if (botPay(DEF.villager)) castle.q.push({ type: 'villager', t: 0 }); }
    else if (army.length + (castle.q.length - qv) < 14) { const bt = ['spear', 'hoplite', 'swordsman', 'sword'][(B.n = (B.n || 0) + 1) % 4]; if (botPay(DEF[bt])) castle.q.push({ type: bt, t: 0 }); else B.n--; }
  }
  // ataque periódico al enemigo cuando reúne suficiente ejército
  if (army.length >= 10 && B.atk <= 0) {
    const tgt = S.blds.find(b => b.team === 1 && b.type === 'castle');
    if (tgt) { for (const u of army) u.ord = { t: 'amove', x: tgt.x - 120, y: tgt.y + 14 }; B.atk = 150; }
  }
}
function waveSpawn() {
  const n = ++S.wave;
  const css = S.blds.filter(b => b.team === 1 && b.type === 'castle' && b.hp > 0);
  if (!css.length) return;
  const cs = css[n % css.length];        // las oleadas salen alternando entre las dos bases enemigas
  const D = DIFF[S.diff];
  if (S.units.filter(e => e.team === 1).length > D.cap) return;
  const list = [];
  for (let i = 0; i < Math.max(1, Math.round((2 + Math.floor(n * 0.6)) * D.wave)); i++) list.push('spear');
  for (let i = 0; i < Math.round(((n > 1 ? 1 : 0) + Math.floor(n * 0.5)) * D.wave); i++) list.push('archer');
  if (n >= 3) for (let i = 0; i < Math.round(Math.floor((n - 1) / 3) * D.wave); i++) list.push("knight");
  if (n >= 2) for (let i = 0; i < Math.round(Math.floor(n * 0.3) * D.wave); i++) list.push(i % 2 ? 'swordsman' : 'hoplite');
  if (n >= 3) for (let i = 0; i < Math.round(Math.floor((n - 1) * 0.3) * D.wave); i++) list.push('sword');
  if (n >= 3) for (let i = 0; i < Math.round(Math.floor(n * 0.25) * D.wave); i++) list.push(i % 2 ? 'lancer' : 'scout');
  if (n >= 8) for (let i = 0; i < Math.round(Math.floor((n - 6) / 3) * D.wave); i++) list.push('cataphract');
  const target = S.blds.find(b => b.team === 0 && b.type === 'castle');
  list.slice(0, Math.max(2, Math.round(16 * D.wave))).forEach(type => {
    const e = spawn(type, 1, cs.x - 36 + rand(-8, 8), clamp(cs.y + 14 + rand(-10, 30), B0, B1));
    e.hp = e.maxhp = Math.round(e.maxhp * D.hp);
    e.ord = { t: 'amove', x: target ? target.x + 70 : 400, y: rand(220, 300) };
  });
  msg('¡Una oleada enemiga avanza desde el este!');
}
function cleanup() {
  for (const e of S.units) if (e.hp <= 0) S.corpses.push({ type: e.type, team: e.team, x: e.x, y: e.y, face: e.face, t: 0 });
  S.units = S.units.filter(e => e.hp > 0);
  for (const b of S.blds) if (b.hp <= 0) {
    for (let i = 0; i < 24; i++) S.fx.push({ x: b.x + rand(-b.w / 2, b.w / 2), y: b.y - rand(0, b.h), vx: rand(-40, 40), vy: rand(-70, -10), t: 0, life: rand(.5, 1.1), c: ['#b7bdcf', '#8a5a2b', '#555a66'][i % 3] });
    if (b.type === 'castle' && b.team !== 2 && S.mode === 'play' && S.gm !== 'free') {
      // pierdes si cae tu castillo; ganas cuando caen todos los castillos enemigos
      if (b.team === 0 || (S.gm === 'skirmish' && !S.blds.some(o => o !== b && o.team === 1 && o.type === 'castle' && o.hp > 0))) {
        S.mode = 'over'; S.result = b.team === 0 ? 'lose' : 'win'; sfx(S.result);
      }
    }
  }
  S.blds = S.blds.filter(b => b.hp > 0);
  // Los nodos agotados permanecen en su sitio y renacen a los 40 segundos.
  for (const r of S.res) if (r.amt <= 0 && r.respawnAt && S.time >= r.respawnAt) { r.amt = r.max; r.respawnAt = 0; r.x = r.homeX; r.y = r.homeY; r.roamX = r.x; r.roamY = r.y; r.dead = false; r.fall = 0; r.st = undefined; spark(r.x, r.y - 8, '#b8e58a', 8); }
  if (S.sel.some(e => e.hp <= 0 || e.amt === 0)) setSel(S.sel.filter(e => e.hp > 0 && S.blds.concat(S.units).includes(e)));
}
function tick(dt) {
  S.walls = S.blds.filter(b => (b.type === 'wall' || b.type === 'gate') && b.built && b.hp > 0);
  S.time += dt;
  for (const e of S.units) updUnit(e, dt);
  separate(dt);
  for (const b of S.blds) updB(b, dt);
  for (const p of S.projs) {
    p.t += dt / p.dur;
    const e = p.e;
    const tx = e.x, ty = e.kind === 'b' ? e.y - e.h * 0.4 : e.y - 10, k = Math.min(1, p.t);
    p.px = p.x; p.py = p.y;
    p.x = p.sx + (tx - p.sx) * k;
    p.y = p.sy + (ty - p.sy) * k - Math.sin(Math.PI * k) * Math.min(38, p.dist * 0.22);
    if (p.t >= 1) { p.done = true; if (e.hp > 0) hurt(e, p.dmg, p.from, true); }
  }
  S.projs = S.projs.filter(p => !p.done);
  for (const t of S.texts) t.t += dt; S.texts = S.texts.filter(t => t.t < 1.4);
  for (const f of S.fx) { f.t += dt; if (!f.mk) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 160 * dt; } }
  S.fx = S.fx.filter(f => f.t < f.life);
  for (const c of S.corpses) c.t += dt; S.corpses = S.corpses.filter(c => c.t < 6);
  for (const r of S.res) {
    r.shake = Math.max(0, r.shake - dt);
    if (r.rtype === 'animal' && r.amt > 0 && r.dead) { r.fall = Math.min(1, (r.fall || 0) + dt * 4); r.moving = false; }   // cadáver
    else if (r.rtype === 'animal' && r.amt > 0) {
      if (r.st === undefined) { r.st = 'idle'; r.roamT = rand(.5, 4); r.face = Math.random() < .5 ? -1 : 1; r.hd = rand(0, 6.283); }
      if (r.hold > S.time) r.moving = false;          // quieto mientras lo cazan
      else {
        r.roamT -= dt;
        if (r.st === 'idle') {                        // pasta un rato
          r.moving = false;
          if (r.roamT <= 0) { r.st = 'walk'; r.roamT = rand(3, 7); r.hd += rand(-1.2, 1.2); }
        } else {                                      // camina con rumbo que gira suavemente
          r.hd += rand(-1, 1) * dt * 1.4;
          const vx = Math.cos(r.hd) * 11, vy = Math.sin(r.hd) * 11 * .45;
          const nx = r.x + vx * dt, ny = r.y + vy * dt;
          if (nx < 20 || nx > WORLD - 20) r.hd = Math.PI - r.hd; else r.x = nx;
          if (ny < B0 + 4 || ny > B1 - 4) r.hd = -r.hd; else r.y = ny;
          r.moving = true; if (Math.abs(vx) > 1) r.face = vx > 0 ? 1 : -1;
          if (r.roamT <= 0) { r.st = 'idle'; r.roamT = rand(2, 7); r.moving = false; }
        }
      }
    }
  }
  botAI(dt);
  if (S.gm === 'survival' && S.mode === 'play' && S.time >= SURVIVE) { S.mode = 'over'; S.result = 'win'; sfx('win'); }
  S.nextWave -= dt;
  if (S.nextWave <= 0 && S.gm !== 'free') { waveSpawn(); S.nextWave = Math.max(24, 55 - S.wave * 2.5) * DIFF[S.diff].gap; }
  S.msgT = Math.max(0, S.msgT - dt);
  cleanup();
}

/* ---------------- dibujo: primitivas ---------------- */
const rq = v => Math.round(v * 3) / 3;
function R(c, col, x, y, w, h) { c.fillStyle = col; c.fillRect(rq(x), rq(y), Math.max(1, rq(w)), Math.max(1, rq(h))); }
function L(c, col, x1, y1, x2, y2, w) { c.strokeStyle = col; c.lineWidth = w || 1; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
function E(c, col, x, y, rx, ry) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); }
function P(c, col, p) { c.fillStyle = col; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); }

/* ---------------- dibujo: unidades ---------------- */
let BAKING = false;
const SPS = 3, TAU = Math.PI * 2, sprCache = new Map();
const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const SHD = (() => { const c = mkCanvas(64, 64), x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 1, 32, 32, 31);
  gr.addColorStop(0, 'rgba(0,0,0,.6)'); gr.addColorStop(.55, 'rgba(0,0,0,.28)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return c; })();
function softShadow(c, x, y, rx, ry, a) { c.globalAlpha = a; c.drawImage(SHD, x - rx, y - ry, rx * 2, ry * 2); c.globalAlpha = 1; }
// Dibuja con el origen (0,0) en el suelo, recorta el sobrante y añade luz (arriba-izquierda), contorno oscuro y sombra.
function bake(key, ox, oy, w, h, drawFn, shadow) {
  let sp = sprCache.get(key); if (sp) return sp;
  const big = mkCanvas(w * SPS, h * SPS), bc = big.getContext('2d');
  bc.scale(SPS, SPS); bc.translate(ox, oy);
  BAKING = true; try { drawFn(bc); } finally { BAKING = false; }
  const W0 = big.width, H0 = big.height, d = bc.getImageData(0, 0, W0, H0).data;
  let x0 = W0, x1 = -1, y0 = H0, y1 = -1;
  for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) if (d[(y * W0 + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) { x0 = y0 = 0; x1 = y1 = 1; }
  const pad = 4, cw = x1 - x0 + 1 + pad * 2, ch = y1 - y0 + 1 + pad * 2, cvs = mkCanvas(cw, ch), c = cvs.getContext('2d');
  c.drawImage(big, x0 - pad, y0 - pad, cw, ch, 0, 0, cw, ch);
  c.globalCompositeOperation = 'source-atop';                                   // iluminación
  let lg = c.createLinearGradient(pad, 0, cw - pad, 0); lg.addColorStop(0, 'rgba(255,244,214,.22)'); lg.addColorStop(.5, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(18,22,70,.28)');
  c.fillStyle = lg; c.fillRect(0, 0, cw, ch);
  lg = c.createLinearGradient(0, pad, 0, ch - pad); lg.addColorStop(0, 'rgba(255,255,255,.16)'); lg.addColorStop(.5, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(0,0,0,.24)');
  c.fillStyle = lg; c.fillRect(0, 0, cw, ch); c.globalCompositeOperation = 'source-over';
  const sil = mkCanvas(cw, ch), sc2 = sil.getContext('2d'); sc2.drawImage(cvs, 0, 0); sc2.globalCompositeOperation = 'source-in'; sc2.fillStyle = '#1b120a'; sc2.fillRect(0, 0, cw, ch);
  const out = mkCanvas(cw, ch), o = out.getContext('2d'), r = 1.7;               // contorno
  for (let a = 0; a < 8; a++) o.drawImage(sil, Math.cos(a * Math.PI / 4) * r, Math.sin(a * Math.PI / 4) * r);
  o.drawImage(cvs, 0, 0);
  sp = { cv: out, ox: (ox * SPS - (x0 - pad)) / SPS, oy: (oy * SPS - (y0 - pad)) / SPS };
  if (shadow) { const sh = mkCanvas(cw, ch), s3 = sh.getContext('2d'); try { s3.filter = 'blur(2px)'; } catch (e) {} s3.drawImage(sil, 0, 0); s3.filter = 'none'; sp.sh = sh; }
  sprCache.set(key, sp); return sp;
}
function castShadow(c, sp, x, y, a) {          // sombra proyectada hacia la derecha (luz desde arriba-izquierda)
  c.save(); c.translate(x, y); c.transform(1, 0, -0.55, -0.26, 0, 0); c.globalAlpha = a;
  c.drawImage(sp.sh, -sp.ox, -sp.oy, sp.cv.width / SPS, sp.cv.height / SPS); c.restore();
}
function unitSprite(e) {
  const mv = !!e.moving, wk = !!e.work, hz = isHorse(e.type);
  const aq = (mv || wk) ? Math.floor(((((e.anim || 0) % TAU) + TAU) % TAU) / TAU * 8) : -1;
  const atkq = e.atk > 0 ? 1 + Math.min(2, Math.floor(e.atk / 0.1)) : 0;
  const key = 'u|' + e.type + '|' + e.team + '|' + aq + '|' + atkq + '|' + (e.carry > 0 ? (e.carryT || 1) : 0) + '|' + (wk ? 1 : 0) + '|' + (mv ? 1 : 0);
  return bake(key, hz ? 70 : 45, hz ? 80 : 60, hz ? 160 : 110, hz ? 100 : 90, c => {
    drawUnitRaw(c, { type: e.type, team: e.team, atk: atkq ? [0, .05, .15, .25][atkq] : 0, carry: e.carry > 0 ? e.carry : 0, carryT: e.carryT, work: wk, moving: mv, anim: aq >= 0 ? (aq + .5) / 8 * TAU : 0, face: 1 });
  });
}
function bldSprite(b) {
  const d = BDEF[b.type], bigC = b.type === 'castle', open = b.type === 'gate' ? Math.round((b.open || 0) * 4) / 4 : 0;
  const w = bigC ? 260 : d.w + 120, h = bigC ? 210 : d.h + 90;
  return bake('b|' + b.type + '|' + b.team + '|' + (bigC ? S.age : 0) + '|' + open, w / 2, h - 16, w, h,
    c => drawBld(c, { type: b.type, team: b.team, built: true, flash: 0, open, w: d.w, h: d.h, prog: 1 }, 0, 0), true);
}
function treeSprite(r) { return bake('t|' + Math.round(r.s * 10), 40, 78, 80, 100, c => drawTree(c, 0, 0, r.s, 0), true); }
function mineSprite(r) { return bake('m|' + r.rtype, 40, 52, 80, 70, c => drawMine(c, 0, 0, r.rtype), true); }
function animalSprite() { return bake('a|alive', 40, 48, 80, 70, c => drawAnimal(c, 0, 0, 1, false, 0)); }
function drawBldSprite(c, b, sx, sy, sc) {
  if (b.type === 'wall' || b.type === 'gate') { if (b.len) { drawWallPiece(c, b, sx, sy === undefined ? b.y : sy); return; } }
  const art = bldArt(b);
  if (art) { sc = sc || 1; if (sy === undefined) sy = b.y; c.drawImage(art.cv, sx - art.ax * art.s * sc, sy - art.ay * art.s * sc, art.w * art.s * sc, art.h * art.s * sc); return; }
  drawBldProc(c, b, sx, sy, sc);
}
function drawBldProc(c, b, sx, sy, sc) {
  sc = sc || 1; if (sy === undefined) sy = b.y;
  const sp = bldSprite(b); c.drawImage(sp.cv, sx - sp.ox * sc, sy - sp.oy * sc, sp.cv.width / SPS * sc, sp.cv.height / SPS * sc);
}
const ART_SPR = {}; let artReady = false;
const TEAMHUE = [null, 356, 28];                     // el equipo 0 conserva el azul del diseño; 1 rojo; 2 naranja
function recolorCanvas(cv, toHue, satMul) {
  const c = cv.getContext('2d'), id = c.getImageData(0, 0, cv.width, cv.height), d = id.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 8) continue;
    const r = d[i] / 255, g2 = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, g2, b), mn = Math.min(r, g2, b), df = mx - mn;
    if (df < .14 || mx < .1 || b < r || b < g2) continue;
    let h = ((r - g2) / df + 4) * 60; if (h < 190 || h > 265) continue;
    const s = Math.min(1, (df / mx) * satMul), v = mx, nh = (((toHue + (h - 228) * .4) % 360) + 360) % 360;
    const cc = v * s, hp = nh / 60, x = cc * (1 - Math.abs(hp % 2 - 1)); let rr = 0, gg = 0, bb = 0;
    if (hp < 1) { rr = cc; gg = x; } else if (hp < 2) { rr = x; gg = cc; } else if (hp < 3) { gg = cc; bb = x; } else if (hp < 4) { gg = x; bb = cc; } else if (hp < 5) { rr = x; bb = cc; } else { rr = cc; bb = x; }
    const m = v - cc; d[i] = (rr + m) * 255; d[i + 1] = (gg + m) * 255; d[i + 2] = (bb + m) * 255;
  }
  c.putImageData(id, 0, 0);
}
function loadArt() {
  const A = window.ART; if (!A) return;
  const keys = Object.keys(A.data); let left = keys.length;
  keys.forEach(k => {
    const im = new Image();
    im.onload = () => {
      const m = A.meta[k];
      ART_SPR[k] = [0, 1, 2].map(t => { const cvs = mkCanvas(im.width, im.height); cvs.getContext('2d').drawImage(im, 0, 0);
        if (TEAMHUE[t] !== null) { try { recolorCanvas(cvs, TEAMHUE[t], t === 2 ? 1.05 : 1); } catch (e) {} }
        return { cv: cvs, w: m.w, h: m.h, ax: m.ax, ay: m.ay, s: m.s }; });
      if (--left === 0) artReady = true;
    };
    im.onerror = () => { left--; };
    im.src = A.data[k];
  });
}
const UART = { villager: 'v_idle', sword: 'sword', spear: 'spear', swordsman: 'swordsman', hoplite: 'hoplite', general: 'general', archer: 'archer', archer2: 'archer2', archer3: 'archer3', archer4: 'archer4', scout: 'scout', cavalry: 'cavalry', knight: 'knight', lancer: 'lancer', cataphract: 'cataphract' };
function unitArt(type, key) { const a = ART_SPR[key || UART[type]]; return a || null; }
function unitTop(type) { const a = artReady && unitArt(type); return a ? a[0].ay * a[0].s + 3 : (isHorse(type) ? 43 : 35); }
function unitHW(type) { const a = artReady && unitArt(type); return a ? Math.max(7, a[0].w * a[0].s * .3) : (isHorse(type) ? 11 : 7); }
function deathKey(t) { return t === 'villager' ? 'v_death' : ARCHERS.includes(t) ? 'archer_death' : isHorse(t) ? 'cav_death' : t + '_death'; }
function drawUnit(c, e, x, y, sc, ring, noShadow) {
  if (!artReady || !unitArt(e.type)) { drawUnitProc(c, e, x, y, sc, ring, noShadow); return; }
  sc = sc || 1; const t = e.type, mv = !!e.moving, an = e.anim || 0, atk = e.atk > 0 ? Math.sin(clamp(e.atk / .3, 0, 1) * Math.PI) : 0, hz = isHorse(t);
  let key = UART[t], bob = 0, rot = 0, lunge = 0, sy = 1;
  if (t === 'villager') {
    const o = e.ord;
    if (mv) { key = (e.carry > 0 && e.carryT === 'tree') ? 'v_carry' : 'v_walk'; bob = Math.abs(Math.sin(an)) * 1.4; rot = Math.sin(an) * .04; }
    else if (e.work && o && o.t === 'build') { key = 'v_build'; rot = Math.sin(an * 3) * .04; }
    else if (e.work && o && o.t === 'gather') { key = o.kind === 'tree' ? 'v_chop' : 'v_gather'; rot = Math.sin(an * 3) * (o.kind === 'tree' ? .07 : .04); }
    else sy = 1 + Math.sin(an * .5) * .008;
  } else if (mv) { bob = Math.abs(Math.sin(hz ? an * 1.6 : an)) * (hz ? 1.9 : 1.5); rot = Math.sin(an) * (hz ? .04 : .06); }
  else sy = 1 + Math.sin(an * .5) * .01;
  if (atk) { lunge = DEF[t].ranged ? -atk * 2 : atk * (hz ? 8 : 6); rot += (DEF[t].ranged ? -1 : 1) * atk * .1; }
  const a = ART_SPR[key] || ART_SPR[UART[t]], sp = a[e.team] || a[0];
  if (c === g && !noShadow) softShadow(c, x + 2, y + .5, hz ? 13 : 8, 3.4, .5);
  if (ring) { c.save(); c.translate(x, y); c.scale(sc, sc); c.fillStyle = 'rgba(90,255,60,.30)'; c.beginPath(); c.ellipse(0, 0, hz ? 15 : 10, 3.8, 0, 0, TAU); c.fill(); c.strokeStyle = '#8dff58'; c.lineWidth = 1.2; c.stroke(); c.restore(); }
  c.save(); c.translate(x, y - bob * sc); if (e.face < 0) c.scale(-1, 1); c.translate(lunge * sc, 0); c.rotate(rot); c.scale(1, sy);
  c.drawImage(sp.cv, -sp.ax * sp.s * sc, -sp.ay * sp.s * sc, sp.w * sp.s * sc, sp.h * sp.s * sc); c.restore();
}
function drawCorpseArt(c, k, x, y) {
  const a = ART_SPR[deathKey(k.type)], sp = a[k.team] || a[0], al = clamp(1 - (k.t - 4) / 2, 0, 1) * clamp(k.t * 6, 0, 1);
  c.save(); c.globalAlpha = al; c.translate(x, y); if (k.face < 0) c.scale(-1, 1);
  c.drawImage(sp.cv, -sp.ax * sp.s, -sp.ay * sp.s, sp.w * sp.s, sp.h * sp.s); c.restore();
}
function bldArtKey(b) {
  if (b.type === 'castle') return 'cu' + Math.min(3, S.age);
  if (b.type === 'cabin') return 'house' + Math.min(3, S.age);
  return (b.type === 'barracks' || b.type === 'stable' || b.type === 'archery') ? b.type : null;
}
function bldArt(b) { if (!artReady) return null; const k = bldArtKey(b), a = k && ART_SPR[k]; return a ? (a[b.team] || a[0]) : null; }
function bldShadow(c, b, sx) {
  if (b.type === 'wall' || b.type === 'gate') { castShadow(c, wallSprite(b), sx, b.y, .3); return; }
  const sp = bldArt(b);
  if (!sp) { castShadow(c, bldSprite(b), sx, b.y, .30); return; }
  if (!sp.sh) { const sh = mkCanvas(sp.w, sp.h), s3 = sh.getContext('2d'); try { s3.filter = 'blur(1.5px)'; } catch (e) {} s3.drawImage(sp.cv, 0, 0); s3.filter = 'none'; s3.globalCompositeOperation = 'source-in'; s3.fillStyle = '#10140a'; s3.fillRect(0, 0, sp.w, sp.h); sp.sh = sh; }
  c.save(); c.translate(sx, b.y); c.transform(1, 0, -0.5, -0.24, 0, 0); c.globalAlpha = .32;
  c.drawImage(sp.sh, -sp.ax * sp.s, -sp.ay * sp.s, sp.w * sp.s, sp.h * sp.s); c.restore();
}
function drawBldConstruct(c, b, sx) {                  // se levanta de abajo arriba con un andamio
  if (b.type === 'wall' || b.type === 'gate') { const pr = clamp(b.prog || 0, 0, 1); c.save(); c.globalAlpha = .4 + .5 * pr; drawWallPiece(c, b, sx, b.y); c.restore(); R(c, '#111', sx - 10, b.y + 5, 20, 3); R(c, '#e6c14a', sx - 9, b.y + 5.5, 18 * pr, 2); return; }
  const sp = bldArt(b);
  if (!sp) { drawBld(c, b, sx); return; }
  const w = sp.w * sp.s, h = sp.h * sp.s, top = b.y - sp.ay * sp.s, prog = clamp(b.prog || 0, 0, 1);
  c.save(); c.beginPath(); c.rect(sx - w, top + h * (1 - prog), w * 2, h); c.clip(); c.globalAlpha = .55 + .4 * prog;
  c.drawImage(sp.cv, sx - sp.ax * sp.s, top, w, h); c.restore();
  const ph = Math.max(10, h * prog * .9);
  L(c, '#8b6a3a', sx - w * .38, b.y, sx - w * .38, b.y - ph, 1.4); L(c, '#8b6a3a', sx + w * .38, b.y, sx + w * .38, b.y - ph, 1.4);
  L(c, '#a8844a', sx - w * .38, b.y - ph, sx + w * .38, b.y - ph, 1.2); L(c, '#a8844a', sx - w * .38, b.y - ph * .5, sx + w * .38, b.y - ph * .5, 1);
  R(c, '#111', sx - 18, b.y + 5, 36, 5); R(c, '#e6c14a', sx - 17, b.y + 6, 34 * prog, 3);
}
function drawBldFit(c, b, cx, cy, maxW, maxH) {         // dibuja un edificio centrado y ajustado a una caja (retrato, iconos)
  if (b.type === 'wall' || b.type === 'gate') { const w2 = b.len ? b : { type: b.type, team: b.team, ang: 0, len: b.type === 'gate' ? GATE_L : 44, open: 0 }, sp2 = wallSprite(w2), ww = sp2.cv.width / SPS, hh = sp2.cv.height / SPS, k = Math.min(maxW / ww, maxH / hh); c.drawImage(sp2.cv, cx - ww * k / 2, cy - hh * k / 2, ww * k, hh * k); return; }
  const sp = bldArt(b);
  if (sp) { const w = sp.w * sp.s, h = sp.h * sp.s, k = Math.min(maxW / w, maxH / h); c.drawImage(sp.cv, cx - w * k / 2, cy - h * k / 2, w * k, h * k); return; }
  const d = BDEF[b.type], k = Math.min(maxW / (d.w + 20), maxH / (d.h + 20));
  drawBldProc(c, Object.assign({}, b, { y: 0, built: true, flash: 0, open: 0 }), cx, cy + d.h * k / 2, k);
}
function drawUnitProc(c, e, x, y, sc, ring, noShadow) {
  sc = sc || 1;
  if (c === g && !noShadow) softShadow(c, x + 2, y + .5, isHorse(e.type) ? 13 : 7.5, 3.2, .5);
  if (ring) { c.save(); c.translate(x, y); c.scale(sc, sc); c.fillStyle = 'rgba(90,255,60,.30)'; c.beginPath(); c.ellipse(0, 0, isHorse(e.type) ? 14 : 10, 3.8, 0, 0, TAU); c.fill(); c.strokeStyle = '#8dff58'; c.lineWidth = 1.2; c.stroke(); c.restore(); }
  const sp = unitSprite(e);
  c.save(); c.translate(x, y); if (e.face < 0) c.scale(-1, 1);
  c.drawImage(sp.cv, -sp.ox * sc, -sp.oy * sc, sp.cv.width / SPS * sc, sp.cv.height / SPS * sc); c.restore();
}
function drawUnitRaw(c, e) {
  const T = TC(e.team), mv = e.moving, sw = mv ? Math.sin(e.anim) * 3 : 0, bob = mv ? Math.abs(Math.sin(e.anim)) * 1.2 : 0;
  if (isHorse(e.type)) drawKnight(c, e, T, sw, bob); else drawHuman(c, e, T, sw, bob);
}
function drawUnitOld(c, e, x, y, sc, ring) {
  c.save(); c.translate(Math.round(x), Math.round(y));
  if (ring) {
    c.fillStyle = 'rgba(90,255,60,.35)'; c.beginPath(); c.ellipse(0, 0, isHorse(e.type) ? 13 : 9, 3.4, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#7dff4a'; c.lineWidth = 1; c.stroke();
  }
  c.scale(sc * (e.face < 0 ? -1 : 1), sc);
  const T = TC(e.team), mv = e.moving, sw = mv ? Math.sin(e.anim) * 3 : 0, bob = mv ? Math.abs(Math.sin(e.anim)) * 1.2 : 0;
  E(c, 'rgba(0,0,0,.28)', 0, 0, isHorse(e.type) ? 12 : 6, 2);
  if (isHorse(e.type)) drawKnight(c, e, T, sw, bob); else drawHuman(c, e, T, sw, bob);
  c.restore();
}
function drawHuman(c, e, T, sw, bob) {
  const t = e.type, atk = e.atk > 0 ? Math.sin(clamp(e.atk / 0.3, 0, 1) * Math.PI) : 0;
  R(c, '#3d2b1b', -3 + sw, -8, 3, 7); R(c, '#2a1c10', -3 + sw, -2, 3, 2);
  L(c, T.d, -2, -15 - bob, -4 - sw * .3, -9 - bob, 2);
  const body = t === 'villager' ? '#c2a064' : t === 'archer' ? '#5b8a3c' : t === 'swordsman' ? '#8f9bb0' : t === 'sword' ? '#a07850' : '#9aa5b6';
  R(c, body, -4, -17 - bob, 8, 9); R(c, 'rgba(0,0,0,.18)', -4, -12 - bob, 8, 4);
  if (t === 'villager') { R(c, T.t, -4, -17 - bob, 8, 2); R(c, '#6b4a2a', -4, -10 - bob, 8, 2); R(c, T.t, 2, -10 - bob, 2, 3); }      // bufanda y cinturón del equipo
  else if (t === 'archer' || t === 'sword') { L(c, T.t, -4, -17 - bob, 4, -9 - bob, 1.6); R(c, '#4a3220', -4, -10 - bob, 8, 2); }                       // correa del equipo
  else { R(c, T.t, -2, -17 - bob, 5, 9); R(c, T.d, -2, -17 - bob, 5, 1); R(c, '#4a3a2a', -4, -10 - bob, 8, 2); }                      // sobretúnica del equipo
  if (t === 'archer') { R(c, '#6b4a2a', -6, -17 - bob, 2, 7); L(c, '#e8d9b0', -5, -17 - bob, -5, -19 - bob, 1); }
  if (t === 'villager' && e.carry > 0) {
    if (e.carryT === 'mine') { E(c, '#a68a4a', -6, -12 - bob, 3.5, 3.5); R(c, '#ffd34a', -7, -14 - bob, 2, 2); }
    else { R(c, '#8a5a2b', -8, -16 - bob, 4, 3); R(c, '#a8733a', -8, -13 - bob, 4, 3); R(c, '#8a5a2b', -8, -10 - bob, 4, 3); }
  }
  R(c, '#4a3322', 1 - sw, -8, 3, 7); R(c, '#2a1c10', 1 - sw, -2, 3, 2);
  E(c, SK, 0.5, -21.5 - bob, 3.4, 3.4); R(c, '#222', 2.2, -22 - bob, 1, 1);
  c.fillStyle = '#b8c0cc';
  if (t === 'spear' || t === 'hoplite') {
    c.beginPath(); c.arc(0.5, -22 - bob, 3.8, Math.PI, 0); c.fill(); R(c, '#eef1f6', -3, -23.5 - bob, 7, 1.5); R(c, T.a, 0, -27.5 - bob, 2, 2);
    const th = atk * 7, x0 = -3 + th, y0 = -5 - bob, x1 = 15 + th, y1 = (atk > 0 ? -12 : -20) - bob;
    L(c, '#c9a469', x0, y0, x1, y1, 1.4);
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
    P(c, '#e3e8f0', [x1 + ux * 5, y1 + uy * 5, x1 - uy * 1.6, y1 + ux * 1.6, x1 + uy * 1.6, y1 - ux * 1.6]);
    L(c, T.t, 2, -15 - bob, 5 + th * .6, -10 - bob, 2); R(c, SK, 4 + th * .6, -11 - bob, 2, 2);
    if (t === 'hoplite') { E(c, '#2a1c10', -5, -13 - bob, 4.8, 5.8); E(c, T.t, -5, -13 - bob, 4, 5); E(c, '#d8c9a0', -5, -13 - bob, 1.6, 1.8); R(c, T.a, -1, -30 - bob, 3, 3); }   // escudo y cresta
  } else if (t === 'archer') {
    c.fillStyle = '#3f7a3a'; c.beginPath(); c.arc(0.5, -22 - bob, 3.9, Math.PI, 0); c.fill(); R(c, '#2d5a2a', -3.5, -22 - bob, 2, 4);
    const pull = atk > 0 ? 1 : 0, bx = 6 - pull, by = -13 - bob;
    c.strokeStyle = '#7a4a22'; c.lineWidth = 1.3; c.beginPath(); c.arc(bx, by, 7, -1.15, 1.15); c.stroke();
    const tx = bx + 7 * Math.cos(-1.15), ty = by + 7 * Math.sin(-1.15), bx2 = bx + 7 * Math.cos(1.15), by2 = by + 7 * Math.sin(1.15);
    const hx = pull ? 1 : bx + 7 * Math.cos(0);
    L(c, '#eee', tx, ty, hx - (pull ? 0 : 7), by, .7); L(c, '#eee', hx - (pull ? 0 : 7), by, bx2, by2, .7);
    if (pull) { L(c, '#e8d9b0', 1, by, 13, by, 1); R(c, '#dfe5ee', 13, by - 1, 2, 2); }
    L(c, T.t, 2, -15 - bob, 6, -13 - bob, 2);
  } else if (t === 'sword') {
    c.fillStyle = '#4a3322'; c.beginPath(); c.arc(0.5, -22 - bob, 3.8, Math.PI, 0); c.fill(); R(c, T.t, -3, -23 - bob, 7, 1.5);      // pelo y cinta del equipo
    const sa = atk * 10, sx0 = 4 + sa * .5, sy0 = -13 - bob;
    L(c, '#f4f7fb', sx0, sy0, sx0 + 13 + sa, sy0 - (atk > 0 ? 7 : 15), 2); R(c, '#c9a469', sx0 - 2, sy0 - 1, 5, 2);                // espada larga
    L(c, T.t, 2, -15 - bob, 5 + sa * .5, -13 - bob, 2);
  } else if (t === 'swordsman') {
    c.fillStyle = '#aab3c2'; c.beginPath(); c.arc(0.5, -22 - bob, 3.9, Math.PI, 0); c.fill();                       // yelmo
    R(c, '#8d96a6', -3.5, -22 - bob, 8, 1.4); R(c, '#8d96a6', 3, -22 - bob, 1.2, 3); R(c, T.a, -0.5, -27 - bob, 2.5, 2);
    const sw2 = atk * 9, sx0 = 4 + sw2 * .5, sy0 = -13 - bob;
    L(c, '#f1f4f8', sx0, sy0, sx0 + 9 + sw2, sy0 - (atk > 0 ? 8 : 12), 1.6); R(c, '#7a4a22', sx0 - 1, sy0, 3, 2);      // espada
    L(c, T.t, 2, -15 - bob, 5 + sw2 * .5, -13 - bob, 2);
    E(c, '#2a1c10', -5, -13 - bob, 4.4, 5.2); E(c, T.t, -5, -13 - bob, 3.6, 4.4); E(c, T.a, -5, -13 - bob, 1.4, 1.6);   // escudo
  } else {
    E(c, '#d8b259', 0.5, -24 - bob, 5.5, 1.4); c.fillStyle = '#c79e45'; c.beginPath(); c.arc(0.5, -24.5 - bob, 3, Math.PI, 0); c.fill();
    const a = -1.1 + ((e.work || atk > 0) ? Math.sin(e.anim * 1.1) * 1.1 : 0);
    const hx = 4, hy = -12 - bob, tx = hx + Math.cos(a) * 8, ty = hy + Math.sin(a) * 8;
    L(c, T.t, 2, -15 - bob, hx, hy, 2); L(c, '#7a4a22', hx, hy, tx, ty, 1.3); R(c, '#9aa3af', tx - 1.5, ty - 1.5, 3, 3);
  }
}
function drawKnight(c, e, T, sw, bob) {
  const t = e.type, atk = e.atk > 0 ? Math.sin(clamp(e.atk / 0.3, 0, 1) * Math.PI) : 0;
  const cav = t === 'cavalry', sc = t === 'scout', ha = t === 'horsearcher', ct = t === 'cataphract';
  const hc = ct ? '#7b6a55' : cav ? '#d6d0c2' : sc ? '#c9a26a' : ha ? '#6a4326' : '#7a4a24', hd = ct ? '#4e4234' : cav ? '#9b9482' : sc ? '#8f6a3c' : ha ? '#442a15' : '#5a3418';
  R(c, hd, -12, -14 - bob, 3, 7);
  R(c, hd, -9 + sw, -7, 2.5, 7); R(c, hd, -6 - sw, -7, 2.5, 7);
  R(c, hc, -10, -15 - bob, 18, 8); R(c, T.t, -4, -16 - bob, 6, 2);
  if (cav || ha) { R(c, T.t, -10, -15 - bob, 18, 4); R(c, T.d, -10, -11 - bob, 18, 1); R(c, T.a, 4, -15 - bob, 2, 4); }          // manta del equipo
  if (ct) {                                                                                                                      // barda de placas
    R(c, '#aab3c2', -10, -16 - bob, 18, 9); R(c, '#8d96a6', -10, -10 - bob, 18, 2); R(c, T.t, -10, -16 - bob, 18, 3); R(c, T.d, -10, -13 - bob, 18, 1);
    for (let i = 0; i < 4; i++) R(c, '#6e7689', -8 + i * 5, -12 - bob, 1, 4);
  }
  R(c, hd, 4 + sw, -7, 2.5, 7); R(c, hd, 7 - sw, -7, 2.5, 7);
  const hh = ct ? '#aab3c2' : hc;
  P(c, hh, [6, -15 - bob, 10, -24 - bob, 13, -22 - bob, 9, -14 - bob]); R(c, hh, 10, -25 - bob, 6, 3.5); R(c, '#222', 13.5, -24.5 - bob, 1, 1); R(c, hd, 8, -27 - bob, 2, 3);
  if (ct) R(c, T.a, 12, -29 - bob, 2, 4);
  R(c, ct ? '#d3d8e6' : sc ? '#a07850' : ha ? '#5b8a3c' : '#9aa5b6', -3, -25 - bob, 6, 9); R(c, T.t, -3, -19 - bob, 6, 2);
  if (cav) R(c, T.t, -3, -25 - bob, 6, 6); if (ct) R(c, T.t, -3, -25 - bob, 6, 4);
  E(c, SK, 0, -28.5 - bob, 3, 3);
  if (sc) { E(c, '#d8b259', 0, -30.5 - bob, 5.2, 1.3); R(c, T.t, -3, -29.5 - bob, 6, 1.4); }
  else if (ha) { c.fillStyle = '#4f7a3a'; c.beginPath(); c.arc(0, -29 - bob, 3.6, Math.PI, 0); c.fill(); }
  else { c.fillStyle = ct ? '#e0e5ef' : '#b8c0cc'; c.beginPath(); c.arc(0, -29 - bob, 3.5, Math.PI, 0); c.fill(); R(c, T.a, -1, (ct ? -38 : -34) - bob, 2, ct ? 5 : 3); if (cav) R(c, T.a, -1, -37 - bob, 2, 3); }
  const th = atk * 8;
  if (ha) {                                                                                                                      // arco corto
    c.strokeStyle = '#7a4a22'; c.lineWidth = 1.6; c.beginPath(); c.arc(9, -22 - bob, 7, -1.2, 1.2); c.stroke();
    L(c, '#eee', 9 + 7 * Math.cos(-1.2), -22 - bob + 7 * Math.sin(-1.2), 6 - atk * 3, -22 - bob, .8); L(c, '#e3e8f0', 6 - atk * 3, -22 - bob, 17, -22 - bob, .9);
  } else {
    const lx = ct ? 34 : cav ? 30 : sc ? 20 : 22;
    L(c, '#c9a469', -6 + th, -20 - bob, lx + th, -26 - bob, sc ? 1 : 1.4);
    P(c, '#e3e8f0', [lx + th, -27.2 - bob, lx + 6 + th, -26 - bob, lx + th, -24.8 - bob]);
    if (!sc) P(c, T.a, [lx - 4 + th, -26 - bob, lx - 4 + th, -22 - bob, lx - 9 - (ct ? 2 : 0) + th, -24 - bob]);
    if (!cav && !sc && !ct) { E(c, T.t, -1, -20 - bob, 3, 4.5); c.strokeStyle = '#1a1a1a'; c.lineWidth = .6; c.beginPath(); c.ellipse(-1, -20 - bob, 3, 4.5, 0, 0, Math.PI * 2); c.stroke(); }
  }
}

/* ---------------- dibujo: edificios y recursos ---------------- */
function bricks(c, x, y, w, h, base, line) {
  R(c, base, x, y, w, h);
  for (let yy = y + 2; yy < y + h; yy += 5) {
    R(c, line, x, yy, w, 1);
    for (let xx = x + (((yy - y) / 5 | 0) & 1) * 4; xx < x + w; xx += 8) R(c, line, xx, yy, 1, 5);
  }
}
function drawCastle(c, b) {
  const T = TC(b.team), stone = '#b7bdcf', dk = '#8d94aa', lt = '#d3d8e6';
  E(c, 'rgba(0,0,0,.25)', 0, 1, 56, 4);
  // torre izquierda
  bricks(c, -48, -70, 26, 70, stone, dk); R(c, lt, -48, -70, 26, 2); R(c, dk, -24, -70, 2, 70);
  // muralla
  bricks(c, -22, -40, 70, 40, stone, dk); R(c, lt, -22, -40, 70, 2);
  for (let x = -22; x < 48; x += 10) { R(c, stone, x, -46, 6, 6); R(c, dk, x, -46, 6, 1); R(c, dk, x + 5, -45, 1, 5); }
  // soldados en la muralla
  for (let i = 0; i < 3; i++) {
    const sx = -17 + i * 22; R(c, T.t, sx - 2, -49, 5, 4); E(c, SK, sx + 0.5, -51, 2, 2);
    c.fillStyle = '#b8c0cc'; c.beginPath(); c.arc(sx + .5, -51.3, 2.3, Math.PI, 0); c.fill();
  }
  // escudos
  for (let i = 0; i < 3; i++) {
    const sx = -6 + i * 18;
    L(c, '#caa56a', sx - 8, -26, sx + 8, -38, 1); L(c, '#caa56a', sx - 8, -38, sx + 8, -26, 1);
    E(c, '#2a1c10', sx, -32, 5.5, 5.5); E(c, T.t, sx, -32, 4.6, 4.6); E(c, T.d, sx, -32, 2, 2);
  }
  // puerta
  c.fillStyle = '#6c7388'; c.beginPath(); c.rect(17, -23, 22, 23); c.arc(28, -23, 11, Math.PI, 0); c.fill();
  c.fillStyle = '#8a6a3a'; c.beginPath(); c.rect(19, -22, 18, 22); c.arc(28, -22, 9, Math.PI, 0); c.fill();
  for (let x = 20; x < 37; x += 4) R(c, '#5c4524', x, -30, 1, 30);
  R(c, '#3b2c14', 19, -12, 18, 1);
  // torre pequeña derecha
  bricks(c, 40, -58, 18, 58, stone, dk); R(c, lt, 40, -58, 18, 2);
  P(c, T.t, [44, -58, 62, -58, 53, -74]); P(c, '#d2a36a', [38, -58, 58, -58, 48, -78]); P(c, '#b88548', [48, -78, 58, -58, 48, -58]);
  // torre grande: tejados
  P(c, T.t, [-38, -70, -8, -70, -22, -92]); L(c, T.d, -22, -92, -22, -98, 1);
  P(c, '#d2a36a', [-52, -70, -18, -70, -35, -95]); P(c, '#b88548', [-35, -95, -18, -70, -35, -70]);
  for (let i = 0; i < 5; i++) L(c, '#9a6e38', -35, -95, -50 + i * 8.5, -70, .7);
  L(c, '#6b4a2a', -35, -95, -35, -101, 1); P(c, T.a, [-35, -101, -29, -99, -35, -97]);
  // ventana, tronera cruzada, estandarte
  R(c, '#1c1c28', -41, -58, 5, 9); c.fillStyle = '#1c1c28'; c.beginPath(); c.arc(-38.5, -58, 2.5, Math.PI, 0); c.fill();
  R(c, '#1c1c28', -36, -34, 2, 14); R(c, '#1c1c28', -40, -29, 10, 2);
  R(c, T.t, -45, -50, 8, 17); P(c, T.t, [-45, -33, -41, -37, -37, -33]); R(c, T.d, -45, -50, 8, 1);
  // barril
  R(c, '#6b4a2a', -17, -9, 8, 9); R(c, '#2a1c10', -17, -7, 8, 1); R(c, '#2a1c10', -17, -3, 8, 1);
}
function drawStarterCastle(c,b){ const T=TC(b.team); E(c,'rgba(0,0,0,.22)',0,1,34,3); bricks(c,-30,-36,60,36,'#aeb5c4','#858da0'); R(c,'#d2d8e4',-30,-36,60,2); for(let x=-27;x<28;x+=12)R(c,'#c2c9d8',x,-41,7,5); R(c,'#5b3c22',-7,-21,14,21); c.beginPath();c.arc(0,-21,7,Math.PI,0);c.fillStyle='#6f4a27';c.fill(); R(c,T.t,-25,-30,7,12); R(c,T.d,-25,-30,7,2); R(c,'#252735',18,-29,5,8); }
function flag(c, x, y, h, T) { L(c, '#6b4a2a', x, y, x, y - h, 1.2); P(c, T.t, [x, y - h, x + 10, y - h + 3, x, y - h + 7]); R(c, T.d, x, y - h, 1, 7); }
function drawCabin(c, b) {          // casa: techo de paja, chimenea con humo, flores
  const T = TC(b ? b.team : 0), tm = S ? S.time : 0;
  E(c, 'rgba(0,0,0,.25)', 0, 1, 27, 3);
  R(c, '#8f8a82', -18, -5, 36, 5);
  R(c, '#c9a36a', -17, -17, 34, 13);
  for (let y = -16; y < -4; y += 3) R(c, '#a07a45', -17, y, 34, 1);
  R(c, '#5b3a1c', -17, -17, 2, 13); R(c, '#5b3a1c', 15, -17, 2, 13);
  R(c, '#3b2814', -4, -13, 8, 13); R(c, '#6b4a2a', -4, -13, 8, 1); R(c, '#d9b05a', 2, -7, 1, 1);
  R(c, '#2a1c10', 9, -13, 6, 6); R(c, '#8fc4e8', 10, -12, 4, 4); L(c, '#2a1c10', 12, -12, 12, -8, .6);
  R(c, '#6b4a2a', 8, -7, 8, 2); E(c, '#e6586a', 10, -9, 1.2, 1.2); E(c, '#f2d24a', 13, -9, 1.2, 1.2);
  R(c, '#7a7f8a', -12, -38, 6, 11); R(c, '#555a66', -13, -39, 8, 2);
  if (!BAKING) E(c, 'rgba(235,235,235,.5)', -9 + Math.sin(tm * 1.3) * 1.5, -43 - (tm * 6 % 8), 2.6, 2);
  P(c, '#d6b25e', [-23, -16, 23, -16, 14, -31, -14, -31]);
  for (let i = 0; i < 9; i++) L(c, '#b08c3c', -21 + i * 5.2, -16, -13 + i * 3.3, -30, 1);
  R(c, T.t, -23, -17, 46, 2);
  flag(c, 4, -31, 9, T);
  for (let i = 0; i < 4; i++) { const x = 21 + (i % 2) * 4, y = -2 - Math.floor(i / 2) * 4; E(c, '#7a4a20', x, y, 2.3, 2.3); E(c, '#d9b27a', x, y, 1.6, 1.6); }
}
function drawBarracks(c, b) {       // cuartel: base de piedra, tejado de teja roja, armero y banderas
  const T = TC(b ? b.team : 0);
  E(c, 'rgba(0,0,0,.26)', 0, 1, 36, 3);
  bricks(c, -27, -14, 54, 14, '#9a9fae', '#7d8294');
  R(c, '#d8cba3', -27, -32, 54, 18);
  R(c, '#5a3b1c', -27, -32, 54, 2); R(c, '#5a3b1c', -27, -15, 54, 2);
  for (let x = -27; x <= 25; x += 13.5) R(c, '#5a3b1c', x, -32, 2, 18);
  R(c, '#2b1d10', -6, -22, 12, 22); R(c, '#6b4a2a', -6, -22, 12, 1);
  L(c, '#e9eef5', -21, -29, -12, -19, 1.4); L(c, '#e9eef5', -12, -29, -21, -19, 1.4); E(c, T.t, -16.5, -24, 3, 3);
  for (let i = 0; i < 3; i++) { const x = 14 + i * 3.4; L(c, '#c9a469', x, -2, x + 2, -27, 1); P(c, '#e3e8f0', [x + 2, -30, x + .6, -26, x + 3.4, -26]); }
  P(c, '#8a3b2a', [-33, -32, 33, -32, 22, -50, -22, -50]);
  for (let y = -48; y < -32; y += 4) R(c, '#6a2a1c', -28 + (y + 48) * -.3, y, 56 + (y + 48) * .6 - 4, 1);
  R(c, T.t, -33, -33, 66, 2);
  flag(c, -24, -48, 14, T); flag(c, 24, -48, 14, T);
}
function drawUtilityBuilding(c, b) {
  const T = TC(b ? b.team : 0);
  E(c, 'rgba(0,0,0,.22)', 0, 1, 31, 3);
  if (b.type === 'store') {         // almacén: madera, toldo del equipo, cajas y sacos
    R(c, '#9a6b3d', -23, -24, 46, 24); for (let y = -22; y < -2; y += 4) R(c, '#7a5230', -23, y, 46, 1);
    R(c, '#3b2814', -7, -17, 14, 17); R(c, '#6b4a2a', -7, -17, 14, 1); L(c, '#2a1c10', 0, -17, 0, 0, 1);
    P(c, '#5e3a18', [-27, -24, 27, -24, 20, -35, -20, -35]); R(c, T.t, -27, -25, 54, 2);
    R(c, '#b8864e', -29, -9, 9, 9); L(c, '#7a5230', -29, -9, -20, 0, 1); R(c, '#b8864e', -28, -17, 7, 8); L(c, '#7a5230', -28, -17, -21, -9, 1);
    E(c, '#d8c9a0', 21, -5, 5, 5); E(c, '#d8c9a0', 27, -4, 4, 4); R(c, '#6b4a2a', 16, -11, 6, 7); R(c, '#2a1c10', 16, -9, 6, 1);
    flag(c, 18, -34, 9, T);
  } else if (b.type === 'archery') { // arquería: techo verde, diana, arco
    R(c, '#d8c59a', -25, -28, 50, 28); R(c, '#70451f', -25, -28, 50, 2);
    for (let x = -25; x <= 23; x += 12.5) R(c, '#70451f', x, -28, 2, 28);
    P(c, '#4f7a32', [-30, -28, 30, -28, 19, -46, -19, -46]);
    for (let y = -44; y < -28; y += 4) R(c, '#3d6226', -26 + (y + 44) * -.25, y, 52 + (y + 44) * .5 - 4, 1);
    R(c, T.t, -30, -29, 60, 2);
    R(c, '#4d321c', -4, -18, 9, 18);
    L(c, '#6b4a2a', -17, -9, -17, 0, 1.6); E(c, '#f4ecd0', -17, -15, 6.5, 6.5); E(c, '#d33a2e', -17, -15, 4.6, 4.6); E(c, '#f4ecd0', -17, -15, 3, 3); E(c, '#d33a2e', -17, -15, 1.4, 1.4);
    c.strokeStyle = '#7a4a22'; c.lineWidth = 1.6; c.beginPath(); c.arc(15, -14, 8, -1.2, 1.2); c.stroke(); L(c, '#eee', 15 + 8 * Math.cos(-1.2), -14 + 8 * Math.sin(-1.2), 15 + 8 * Math.cos(1.2), -14 + 8 * Math.sin(1.2), .8);
    flag(c, 22, -44, 11, T);
  } else if (b.type === 'stable') {  // caballeriza: techo pardo, portón doble, cabeza de caballo, heno y valla
    R(c, '#b58a56', -30, -28, 60, 28); for (let x = -28; x < 30; x += 5) R(c, '#94693a', x, -28, 1, 28);
    P(c, '#70452b', [-34, -28, 34, -28, 22, -48, -22, -48]); R(c, T.t, -34, -29, 68, 2);
    R(c, '#3b2512', -10, -22, 20, 22); R(c, '#8b5a2b', -10, -22, 10, 22); L(c, '#2a1c10', 0, -22, 0, 0, 1); L(c, '#e0c28b', -10, -22, 10, 0, .8); L(c, '#e0c28b', 10, -22, -10, 0, .8);
    P(c, '#efe6d6', [-4, -28, -1, -41, 3, -38, 6, -33, 3, -32, 2, -28]); R(c, '#222', 2, -37, 1, 1); R(c, '#9b9482', -2, -41, 2, 3);
    R(c, '#d9b94a', 16, -13, 12, 11); L(c, '#b0912c', 17, -10, 27, -10, 1); L(c, '#b0912c', 17, -6, 27, -6, 1);
    for (let i = 0; i < 3; i++) R(c, '#5a3b1c', -30 + i * 4, -9, 1.5, 9); R(c, '#5a3b1c', -30, -8, 10, 1.5);
    flag(c, -26, -46, 12, T);
  } else drawBarracks(c, b);
}
function drawWall(c, b) {          // muro de piedra con camino de ronda y almenas
  const T = TC(b ? b.team : 0);
  E(c, 'rgba(0,0,0,.22)', 0, 1, 33, 3);
  bricks(c, -30, -25, 60, 25, '#aab1c0', '#7f879a');
  R(c, '#c9cfdc', -30, -28, 60, 4); R(c, '#8d95a8', -30, -25, 60, 1);
  for (let x = -30; x < 30; x += 12) { R(c, '#aab1c0', x, -35, 7, 7); R(c, '#cfd5e2', x, -35, 7, 1); R(c, '#7f879a', x + 6, -35, 1, 7); }
  R(c, T.t, -30, -20, 60, 2); R(c, T.d, -30, -18, 60, 1);
}
function drawGate(c, b) {          // puerta: arco con hojas de madera que se abren al pasar los aliados
  const T = TC(b ? b.team : 0), o = b ? (b.open || 0) : 0;
  E(c, 'rgba(0,0,0,.22)', 0, 1, 33, 3);
  bricks(c, -30, -28, 60, 28, '#aab1c0', '#7f879a');
  c.fillStyle = '#1b130c'; c.beginPath(); c.moveTo(-13, 0); c.lineTo(-13, -14); c.arc(0, -14, 13, Math.PI, 0); c.lineTo(13, 0); c.closePath(); c.fill();
  const lw = 13 * (1 - o * .85);
  R(c, '#6b4a2a', -13, -16, lw, 16); R(c, '#6b4a2a', 13 - lw, -16, lw, 16); R(c, '#8a6a3a', -13, -16, lw, 2); R(c, '#8a6a3a', 13 - lw, -16, lw, 2);
  L(c, '#3b2814', -13 + lw, -16, -13 + lw, 0, 1); L(c, '#3b2814', 13 - lw, -16, 13 - lw, 0, 1);
  if (o < .6) { R(c, '#2a2f3a', -9, -9, 2, 2); R(c, '#2a2f3a', 7, -9, 2, 2); }
  R(c, '#c9cfdc', -30, -31, 60, 4); R(c, T.t, -30, -26, 60, 2);
  for (let x = -30; x < 30; x += 12) { R(c, '#aab1c0', x, -38, 7, 7); R(c, '#cfd5e2', x, -38, 7, 1); }
  flag(c, 0, -38, 10, T);
}
function shadeHex(hex, f) {
  const n = parseInt(hex.slice(1), 16), r = n >> 16, g2 = (n >> 8) & 255, b = n & 255;
  const k = v => Math.max(0, Math.min(255, Math.round(f <= 1 ? v * f : v + (255 - v) * (f - 1))));
  return 'rgb(' + k(r) + ',' + k(g2) + ',' + k(b) + ')';
}
let CURSH = SHW;
const P3 = (x, y, z) => [x + CURSH * z, y - z];
function quad3(c, pts, fill, stroke) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = .6; c.stroke(); } }
function drawBox(c, x, y, ang, L, T, z0, z1, base, o) {        // caja en perspectiva oblicua con luz a la izquierda
  o = o || {};
  const tx = Math.cos(ang), ty = Math.sin(ang), nx = -ty, ny = tx;
  const cor = [[-L / 2, -T / 2], [L / 2, -T / 2], [L / 2, T / 2], [-L / 2, T / 2]].map(([u, v]) => [x + tx * u + nx * v, y + ty * u + ny * v]);
  const faces = [[0, 1, -nx, -ny], [1, 2, tx, ty], [2, 3, nx, ny], [3, 0, -tx, -ty]];
  for (const f of faces) {
    const ox = f[2], oy = f[3]; if (-CURSH * ox + oy <= .001) continue;
    const a = cor[f[0]], b = cor[f[1]], sh = .86 + .22 * (-ox) - .05 * oy;
    quad3(c, [P3(a[0], a[1], z0), P3(b[0], b[1], z0), P3(b[0], b[1], z1), P3(a[0], a[1], z1)], shadeHex(base, sh), 'rgba(45,32,20,.5)');
    if (o.brick) {
      const el = Math.hypot(b[0] - a[0], b[1] - a[1]); let r = 0;
      for (let z = z0 + 5; z < z1 - 1; z += 5, r++) {
        const p1 = P3(a[0], a[1], z), p2 = P3(b[0], b[1], z); c.strokeStyle = 'rgba(70,52,34,.32)'; c.lineWidth = .5; c.beginPath(); c.moveTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); c.stroke();
        for (let u = (r % 2) * 4.5 + 4.5; u < el - 1; u += 9) { const t = u / el, qx = a[0] + (b[0] - a[0]) * t, qy = a[1] + (b[1] - a[1]) * t, s1 = P3(qx, qy, z - 5), s2 = P3(qx, qy, z); c.beginPath(); c.moveTo(s1[0], s1[1]); c.lineTo(s2[0], s2[1]); c.stroke(); }
      }
    }
    if (o.band) { const bz0 = o.band.z0, bz1 = o.band.z1; quad3(c, [P3(a[0], a[1], bz0), P3(b[0], b[1], bz0), P3(b[0], b[1], bz1), P3(a[0], a[1], bz1)], shadeHex(o.band.col, sh + .05), 'rgba(20,20,40,.4)'); }
  }
  quad3(c, cor.map(p => P3(p[0], p[1], z1)), shadeHex(base, 1.16), 'rgba(45,32,20,.5)');
}
function drawWallRaw(c, type, team, ang, len, open) {
  const T = TC(team), tx = Math.cos(ang), ty = Math.sin(ang), H = WALL_H, th = WALL_T, ST = '#cdbb9c', ST2 = '#b6a483', GOLD = '#d4a843';
  const band = { col: T.t, z0: 8, z1: 11 };
  if (type === 'wall') {
    drawBox(c, 0, 0, ang, len, th, 0, H, ST, { brick: true, band });
    for (const u of [-len / 2, len / 2]) { drawBox(c, tx * u, ty * u, ang, 9, th + 3, 0, H + 4, ST, { brick: true }); drawBox(c, tx * u, ty * u, ang, 11, th + 5, H + 4, H + 7, ST2); }
    for (let u = -len / 2 + 7; u <= len / 2 - 5; u += 10) drawBox(c, tx * u, ty * u, ang, 5.5, th * .62, H, H + 6, ST2);
  } else {
    const hl = len / 2, pu = hl - 7;
    const gx = -ty, gy = tx, dz = 18 * (1 - open * .92);
    quad3(c, [P3(tx * -(hl - 14), ty * -(hl - 14), 0), P3(tx * (hl - 14), ty * (hl - 14), 0), P3(tx * (hl - 14), ty * (hl - 14), 19), P3(tx * -(hl - 14), ty * -(hl - 14), 19)], '#241a10');   // interior oscuro
    drawBox(c, 0, 0, ang, len - 26, th + 2, 19, H + 4, ST, { brick: true, band: { col: T.t, z0: 22, z1: 25 } });                                                                                // dintel
    if (dz > 1) { const a = P3(tx * -(hl - 14), ty * -(hl - 14), 0), b = P3(tx * (hl - 14), ty * (hl - 14), 0), a2 = P3(tx * -(hl - 14), ty * -(hl - 14), dz), b2 = P3(tx * (hl - 14), ty * (hl - 14), dz);
      quad3(c, [a, b, b2, a2], '#7b5a34', 'rgba(35,24,12,.7)');
      for (let k = 1; k < 5; k++) { const t = k / 5, p1 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], p2 = [a2[0] + (b2[0] - a2[0]) * t, a2[1] + (b2[1] - a2[1]) * t]; c.strokeStyle = 'rgba(40,26,12,.55)'; c.lineWidth = .6; c.beginPath(); c.moveTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); c.stroke(); }
      const m1 = P3(tx * -(hl - 14), ty * -(hl - 14), dz * .55), m2 = P3(tx * (hl - 14), ty * (hl - 14), dz * .55); c.strokeStyle = '#3a3a44'; c.lineWidth = 1; c.beginPath(); c.moveTo(m1[0], m1[1]); c.lineTo(m2[0], m2[1]); c.stroke(); }
    for (const sg of [-1, 1]) { const u = sg * pu; drawBox(c, tx * u, ty * u, ang, 14, th + 6, 0, H + 11, ST, { brick: true, band }); drawBox(c, tx * u, ty * u, ang, 16, th + 8, H + 11, H + 15, ST2);
      for (const du of [-4.5, 4.5]) drawBox(c, tx * (u + du), ty * (u + du), ang, 4.5, 4.5, H + 15, H + 20, ST2); }
    for (let u = -hl + 18; u <= hl - 17; u += 9) drawBox(c, tx * u, ty * u, ang, 5, th * .6, H + 4, H + 9, ST2);
    const fl = P3(0, 0, H + 11); c.strokeStyle = '#6b4a2a'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(fl[0] + SHW * 0, fl[1]); c.lineTo(fl[0], fl[1] - 12); c.stroke(); quad3(c, [[fl[0], fl[1] - 12], [fl[0] + 9, fl[1] - 9], [fl[0], fl[1] - 5]], T.t);
  }
}
function wallAng(b) { return ((Math.round((((b.ang * 180 / Math.PI) % 360) + 360) % 360 / 2) * 2) % 180) * Math.PI / 180; }
function wallSprite(b) {
  const ang = wallAng(b), len = Math.round(b.len), open = b.type === 'gate' ? Math.round((b.open || 0) * 4) / 4 : 0;
  const w = Math.abs(len * Math.cos(ang)) + 90, h = Math.abs(len * Math.sin(ang)) + WALL_H + 70;
  return bake('wl|' + b.type + '|' + b.team + '|' + Math.round(ang * 57.3) + '|' + len + '|' + open, w / 2, h - 34, w, h, c => drawWallRaw(c, b.type, b.team, ang, len, open), true);
}
function drawWallPiece(c, b, sx, sy) { const sp = wallSprite(b); c.drawImage(sp.cv, sx - sp.ox, sy - sp.oy, sp.cv.width / SPS, sp.cv.height / SPS); }
function drawWallPreview(cam) {
  const wx = clamp(sx2w(mx), 60, WORLD - 60), wy = clamp(sy2w(my), B0 + 24, B1 - 4);
  g.save();
  if (S.placing === 'gate') {
    let tgt = null, bd = 24; for (const b of S.blds) if (b.type === 'wall' && b.team === 0 && b.hp > 0) { const d = segClosest(wx, wy, b).d; if (d < bd) { bd = d; tgt = b; } }
    const ang = tgt ? tgt.ang : 0, cx = tgt ? tgt.x : wx, cy = tgt ? tgt.y : wy, tx = Math.cos(ang) * GATE_L / 2, ty = Math.sin(ang) * GATE_L / 2, ok = wallOk([cx - tx, cy - ty, cx + tx, cy + ty]);
    g.globalAlpha = .75; drawWallPiece(g, { type: 'gate', team: 0, ang, len: GATE_L, open: 0 }, cx - cam, cy);
    g.globalAlpha = .9; E(g, ok ? '#40ff40' : '#ff3030', cx - cam, cy + 1, 22, 4);
  } else {
    const [px, py] = wallPoint(wx, wy), a = S.wallA;
    if (!a) { g.globalAlpha = .9; E(g, '#40ff40', px - cam, py + 1, 8, 3); }
    else {
      const pcs = wallLine(a, [px, py], keys['shift']); let n = 0;
      for (const p of pcs) { const ok = wallOk(p); n++; g.globalAlpha = ok ? .65 : .4; drawWallPiece(g, { type: 'wall', team: 0, ang: Math.atan2(p[3] - p[1], p[2] - p[0]), len: Math.hypot(p[2] - p[0], p[3] - p[1]), open: 0 }, (p[0] + p[2]) / 2 - cam, (p[1] + p[3]) / 2); g.globalAlpha = .85; E(g, ok ? '#40ff40' : '#ff3030', (p[0] + p[2]) / 2 - cam, (p[1] + p[3]) / 2 + 1, 4, 2); }
      S.wallInfo = n + ' tramos · ' + n * BCOST.wall[0] + ' madera, ' + n * BCOST.wall[2] + ' piedra';
    }
  }
  g.restore();
}
function drawTower(c, b) {          // torre: piedra clara, balcón con almenas y techo piramidal azul con remate dorado
  CURSH = .07; try { drawTower2(c, b); } finally { CURSH = SHW; }
}
function drawTower2(c, b) {
  const T = TC(b ? b.team : 0), ST = '#cdbb9c', ST2 = '#b6a483';
  drawBox(c, 0, 0, 0, 24, 24, 0, 46, ST, { brick: true, band: { col: T.t, z0: 28, z1: 32 } });
  quad3(c, [P3(-4, 12, 0), P3(4, 12, 0), P3(4, 12, 12), P3(-4, 12, 12)], '#3a2a1a'); quad3(c, [P3(-2, 12, 34), P3(2, 12, 34), P3(2, 12, 42), P3(-2, 12, 42)], '#2a2018'); quad3(c, [P3(-2, 12, 17), P3(2, 12, 17), P3(2, 12, 24), P3(-2, 12, 24)], '#2a2018');
  drawBox(c, 0, 0, 0, 30, 30, 46, 52, ST2);
  for (const [u, v] of [[-11, 13], [0, 13], [11, 13], [-13, 0], [-13, -11], [11, -13]]) drawBox(c, u, v, 0, 5, 5, 52, 57, ST2);
  const ap = P3(0, 0, 82), bz = 57, hw = 14;
  quad3(c, [P3(-hw, hw, bz), P3(hw, hw, bz), ap], '#3652a8', '#d4a843'); quad3(c, [P3(-hw, -hw, bz), P3(-hw, hw, bz), ap], '#4b6cc8', '#d4a843');
  for (let k = 1; k < 4; k++) { const t = k / 4, a1 = P3(-hw, hw, bz), b1 = P3(hw, hw, bz); c.strokeStyle = 'rgba(15,25,70,.45)'; c.lineWidth = .6; c.beginPath(); c.moveTo(a1[0] + (ap[0] - a1[0]) * t, a1[1] + (ap[1] - a1[1]) * t); c.lineTo(b1[0] + (ap[0] - b1[0]) * t, b1[1] + (ap[1] - b1[1]) * t); c.stroke(); }
  c.fillStyle = '#d4a843'; c.beginPath(); c.arc(ap[0], ap[1], 1.6, 0, TAU); c.fill();
  c.strokeStyle = '#6b4a2a'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(ap[0], ap[1]); c.lineTo(ap[0], ap[1] - 13); c.stroke(); quad3(c, [[ap[0], ap[1] - 13], [ap[0] + 9, ap[1] - 10], [ap[0], ap[1] - 6]], T.t);
}
function drawStore(c, b) {          // almacén de madera con tejado azul, franja del equipo y cajas
  CURSH = .1; try { drawStore2(c, b); } finally { CURSH = SHW; }
}
function drawStore2(c, b) {
  const T = TC(b ? b.team : 0), WD = '#b8925e';
  drawBox(c, 0, 0, 0, 46, 28, 0, 20, WD, { band: { col: T.t, z0: 14, z1: 17 } });
  for (let u = -21; u <= 21; u += 5) { const a = P3(u, 14, 0), z = P3(u, 14, 20); c.strokeStyle = 'rgba(70,45,20,.35)'; c.lineWidth = .5; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(z[0], z[1]); c.stroke(); }
  quad3(c, [P3(-8, 14, 0), P3(8, 14, 0), P3(8, 14, 13), P3(-8, 14, 13)], '#5a3d22', 'rgba(30,18,8,.7)'); const m1 = P3(0, 14, 0), m2 = P3(0, 14, 13); c.strokeStyle = 'rgba(20,12,4,.8)'; c.lineWidth = .8; c.beginPath(); c.moveTo(m1[0], m1[1]); c.lineTo(m2[0], m2[1]); c.stroke();
  quad3(c, [P3(-24, 15, 18), P3(24, 15, 18), P3(24, 0, 34), P3(-24, 0, 34)], '#3e5fb3', '#d4a843');
  for (let k = 1; k < 5; k++) { const t = k / 5, a1 = P3(-24, 15, 18), a2 = P3(-24, 0, 34), b1 = P3(24, 15, 18), b2 = P3(24, 0, 34); c.strokeStyle = 'rgba(15,25,70,.4)'; c.lineWidth = .6; c.beginPath(); c.moveTo(a1[0] + (a2[0] - a1[0]) * t, a1[1] + (a2[1] - a1[1]) * t); c.lineTo(b1[0] + (b2[0] - b1[0]) * t, b1[1] + (b2[1] - b1[1]) * t); c.stroke(); }
  quad3(c, [P3(-24, -15, 18), P3(-24, 15, 18), P3(-24, 0, 34)], '#c9a979', 'rgba(60,40,20,.6)');
  drawBox(c, 31, 11, 0, 9, 9, 0, 8, '#c9a066'); drawBox(c, 29, -2, 0, 8, 8, 0, 6, '#b88d55'); c.fillStyle = '#d9c9a0'; c.beginPath(); c.ellipse(-31, 12, 5, 4.5, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(70,50,20,.6)'; c.lineWidth = .6; c.stroke();
}
function drawTowerOld(c, b) {         // torre: piedra, almenas, arquero y bandera del equipo
  const T = TC(b ? b.team : 0);
  E(c, 'rgba(0,0,0,.26)', 0, 1, 22, 3);
  bricks(c, -12, -46, 24, 46, '#aeb5c4', '#858da0'); R(c, '#d3d8e6', -12, -46, 2, 46); R(c, '#7d8398', 10, -46, 2, 46);
  R(c, '#1c1c28', -2, -35, 4, 9); R(c, '#1c1c28', -2, -20, 4, 8);
  R(c, '#4a3220', -4, -12, 8, 12); R(c, '#6b4a2a', -4, -12, 8, 1);
  R(c, '#9aa1b3', -16, -53, 32, 7); for (let x = -16; x < 16; x += 8) R(c, '#aeb5c4', x, -59, 5, 6);
  R(c, T.t, -16, -49, 32, 2);
  R(c, T.t, -2, -63, 5, 5); E(c, SK, 0.5, -65, 2.2, 2.2); c.fillStyle = '#b8c0cc'; c.beginPath(); c.arc(0.5, -65.3, 2.5, Math.PI, 0); c.fill();
  L(c, '#6b4a2a', 12, -59, 12, -73, 1.2); P(c, T.t, [12, -73, 21, -70, 12, -66]);
}
function drawBld(c, b, sx, sy, sc) {
  if (sy === undefined) sy = b.y; if (!sc) sc = 1;
  c.save(); c.translate(Math.round(sx), Math.round(sy)); c.scale(sc, sc);
  if (b.team === 1 && b.type === 'castle') c.scale(-1, 1);
  if (!b.built) c.globalAlpha = .6;
  if (b.type === 'castle') { if(S.age===1) drawStarterCastle(c,b); else drawCastle(c,b); } else if (b.type === 'cabin') drawCabin(c, b); else if (b.type === 'tower') drawTower(c, b); else if (b.type === 'store') drawStore(c, b); else if (b.type === 'wall') drawWall(c, b); else if (b.type === 'gate') drawGate(c, b); else drawUtilityBuilding(c,b);
  if (b.flash > 0) { c.globalAlpha = .3; R(c, '#fff', -b.w / 2, -b.h, b.w, b.h); }
  c.restore();
  if (!b.built && sc === 1) {
    c.save(); c.translate(Math.round(sx), Math.round(sy)); c.strokeStyle = '#6b4a2a'; c.lineWidth = 1;
    for (let i = -2; i <= 2; i++) L(c, '#6b4a2a', i * 9, 0, i * 9, -b.h, 1);
    L(c, '#6b4a2a', -b.w / 2, -b.h / 2, b.w / 2, -b.h / 2, 1);
    R(c, '#222', -14, -b.h - 8, 28, 3); R(c, '#e6c14a', -14, -b.h - 8, 28 * b.prog, 3);
    c.restore();
  }
}
function drawTree(c, x, y, s, sh) {
  x = Math.round(x); y = Math.round(y);
  E(c, 'rgba(0,0,0,.25)', x, y, 9 * s, 2.5 * s);
  R(c, '#5b3a1d', x - 1.5, y - 6 * s, 3, 6 * s);
  const cols = ['#1f5a2c', '#2a7536', '#37893f', '#47a14a'], cl = ['#2a7536', '#37893f', '#47a14a', '#62b85a'];
  for (let i = 0; i < 4; i++) {
    const w = (19 - i * 4) * s, yb = y - (5 + i * 8) * s, yt = y - (15 + i * 8) * s, off = sh ? Math.sin(sh * 60) * 1.4 : 0;
    P(c, cols[i], [x - w / 2, yb, x + w / 2, yb, x + off, yt]);
    P(c, cl[i], [x, yb, x + w / 2, yb, x + off, yt]);
  }
}
function drawAnimal(c,x,y,face,dead,fall){ c.save(); c.translate(x,y);
  if(dead){ const k=Math.min(1,fall||0); c.fillStyle='rgba(120,20,20,.55)'; c.beginPath(); c.ellipse(1,1,13*Math.min(1,k*2)+1,3.5,0,0,7); c.fill(); c.translate(0,-8+4*k); c.rotate(Math.PI*k*(face<0?-1:1)); c.translate(0,8); }
  if(face<0)c.scale(-1,1); c.fillStyle='#8b5632'; c.fillRect(-9,-12,18,9); c.fillRect(5,-17,6,8); c.fillStyle='#3d281c'; c.fillRect(-7,-4,3,8); c.fillRect(4,-4,3,8); c.strokeStyle='#e8d7b0'; c.lineWidth=2; c.beginPath(); c.moveTo(7,-17); c.lineTo(10,-23); c.moveTo(10,-17); c.lineTo(14,-22); c.stroke(); c.restore(); }
function drawMine(c, x, y, type) {
  x = Math.round(x); y = Math.round(y);
  const stoneOnly = type === 'stone';
  E(c, 'rgba(0,0,0,.28)', x, y, 17, 3);
  P(c, '#6e7280', [x - 15, y, x - 11, y - 12, x - 3, y - 20, x + 6, y - 15, x + 14, y - 9, x + 16, y]);
  P(c, '#8c8f98', [x - 11, y - 12, x - 3, y - 20, x + 2, y - 8, x - 6, y - 2]);
  P(c, '#a3a7b1', [x - 3, y - 20, x + 6, y - 15, x + 2, y - 8]);
  R(c, '#2a1c10', x - 4, y - 7, 8, 7);
  if(!stoneOnly){ const gs = [[-11, -6], [8, -5], [11, -10], [-7, -13], [3, -14]]; for (const q of gs) { R(c, '#ffd34a', x + q[0], y + q[1], 2, 2); R(c, '#fff3b0', x + q[0], y + q[1], 1, 1); }} else { R(c,'#d8e0eb',-999,-999,1,1); R(c,'#d8e0eb',x-4,y-13,4,3); R(c,'#eef2f8',x+5,y-10,3,3); }
}

/* ---------------- dibujo: escenario ---------------- */
function ridge(cam, par, base, amp, col, f1) {
  g.fillStyle = col;
  for (let sx = 0; sx < W; sx += 2) {
    const wx = sx + cam * par;
    const h = base + amp * (0.5 * Math.sin(wx * f1) + 0.3 * Math.sin(wx * f1 * 2.3 + 1.3) + 0.2 * Math.sin(wx * f1 * 5.1 + 2.1));
    g.fillRect(sx, GRASS_TOP - h, 2, h + 2);
  }
}
function firLine(cam, par, sp, hmin, hvar, col1, col2, yb) {
  const i0 = Math.floor(cam * par / sp) - 1, n = Math.ceil(W / sp) + 3;
  for (let i = i0; i < i0 + n; i++) {
    const sx = i * sp - cam * par + hash(i * 3.1) * 4, h = hmin + hash(i) * hvar, w = h * 0.42;
    P(g, col1, [sx - w, yb, sx + w, yb, sx, yb - h]);
    P(g, col2, [sx, yb, sx + w, yb, sx, yb - h]);
  }
}
let skyG = null, grassG = null;
function drawBG(cam, camY, VW, VH) {
  const grd = g.createLinearGradient(0, 0, 0, VH); grd.addColorStop(0, '#7cc24c'); grd.addColorStop(.55, '#5ba53b'); grd.addColorStop(1, '#3f862a');
  g.fillStyle = grd; g.fillRect(0, 0, VW, VH);
  const bx = Math.floor(cam / 260) - 1, by = Math.floor(camY / 180) - 1;       // manchas amplias de luz y sombra
  for (let i = 0; i < Math.ceil(VW / 260) + 3; i++) for (let j = 0; j < Math.ceil(VH / 180) + 3; j++) {
    const cx = bx + i, cy = by + j, hh = hash(cx * 7.31 + cy * 13.7);
    const x = cx * 260 - cam + hash(cx * 3.1 + cy) * 200, y = cy * 180 - camY + hash(cy * 5.3 + cx) * 140, r = 70 + hash(cx + cy * 9.1) * 110;
    g.fillStyle = hh > .5 ? 'rgba(210,240,130,.10)' : 'rgba(18,70,30,.12)'; g.beginPath(); g.ellipse(x, y, r, r * .45, 0, 0, TAU); g.fill();
  }
  const fx = Math.floor(cam / 30) - 1, fy = Math.floor(camY / 34) - 1;          // matas, flores y piedrecitas
  for (let i = 0; i < Math.ceil(VW / 30) + 3; i++) for (let j = 0; j < Math.ceil(VH / 34) + 3; j++) {
    const cx = fx + i, cy = fy + j, k = cx * 1.37 + cy * 9.13, hh = hash(k);
    if (hh < .35) continue;
    const x = cx * 30 - cam + hash(k + 1) * 26, y = cy * 34 - camY + hash(k + 2) * 30;
    if (hh > .96) { E(g, 'rgba(0,0,0,.18)', x + 1, y + 1, 3.2, 1.2); E(g, '#8d9088', x, y, 3, 1.8); E(g, '#b5b8b0', x - .6, y - .6, 1.6, .9); }
    else if (hh > .9) { const col = ['#f2d24a', '#f4f0e6', '#e6586a', '#b48ae6'][Math.floor(hash(k + 3) * 4)]; L(g, '#2f7a2a', x, y, x, y - 3, .8); E(g, col, x, y - 3.4, 1.2, 1.2); }
    else { L(g, '#2c6a22', x, y, x - 1.8, y - 4, .9); L(g, '#3d8a2e', x, y, x + .2, y - 5, .9); L(g, '#69b647', x + .8, y, x + 2.4, y - 3.6, .9); }
  }
}
function postFX() {                                    // luz cálida desde arriba-izquierda y viñeta
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const w = cv.width, h = cv.height;
  let gr = g.createRadialGradient(w * .5, h * .46, h * .35, w * .5, h * .5, h * .95); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(8,16,6,.40)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  gr = g.createLinearGradient(0, 0, w * .7, h); gr.addColorStop(0, 'rgba(255,240,190,.12)'); gr.addColorStop(.5, 'rgba(255,240,190,0)'); gr.addColorStop(1, 'rgba(20,30,70,.10)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h); g.restore();
}
function drawWorld() {
  const z = S.zoom, VW = W / z, VH = H / z, cam = Math.round(S.cam), camY = Math.round(S.camY);
  g.save(); g.scale(2 * z, 2 * z);
  drawBG(cam, camY, VW, VH);
  g.save(); g.translate(0, -camY);
  // marcadores y cadáveres (suelo)
  for (const f of S.fx) if (f.mk) {
    const k = f.t / f.life; g.strokeStyle = 'rgba(120,255,80,' + (1 - k) + ')'; g.lineWidth = 1;
    g.beginPath(); g.ellipse(f.x - cam, f.y, 10 - 6 * k, 3.5 - 2 * k, 0, 0, Math.PI * 2); g.stroke();
  }
  for (const k of S.corpses) {
    if (artReady && ART_SPR[deathKey(k.type)]) { drawCorpseArt(g, k, k.x - cam, k.y); continue; }
    g.save(); g.globalAlpha = clamp(1 - (k.t - 4) / 2, 0, 1);
    g.translate(Math.round(k.x - cam), Math.round(k.y)); g.rotate(-Math.min(1, k.t * 4) * (Math.PI / 2) * (k.face < 0 ? -1 : 1));
    drawUnit(g, { type: k.type, team: k.team, face: k.face, anim: 0, moving: false, atk: 0, carry: 0, work: false }, 0, 0, 1, false, true);
    g.restore();
  }
  const items = [];
  for (const r of S.res) if (r.amt > 0 && r.x > cam - 40 && r.x < cam + VW + 40 && r.y > camY - 20 && r.y < camY + VH + 60) items.push(r);
  for (const b of S.blds) if (b.x + b.w > cam - 90 && b.x - b.w < cam + VW + 90 && b.y + 40 > camY && b.y - b.h - 10 < camY + VH) items.push(b);
  for (const e of S.units) if (e.x > cam - 30 && e.x < cam + VW + 30 && e.y > camY - 20 && e.y < camY + VH + 60) items.push(e);
  items.sort((a, b) => a.y - b.y);
  for (const it of items) {                                           // pasada 1: sombras
    const sx = it.x - cam;
    if (it.kind === 'u') { if (!it.gar) softShadow(g, sx + 2, it.y + .5, isHorse(it.type) ? 13 : 7.5, 3.2, .5); }
    else if (it.kind === 'b') { if (it.built) bldShadow(g, it, sx); else softShadow(g, sx, it.y, it.w / 2, 4, .3); }
    else if (it.rtype === 'tree') castShadow(g, treeSprite(it), sx, it.y, .28);
    else if (it.rtype === 'animal') softShadow(g, sx + 2, it.y + .5, 9, 3, .45);
    else castShadow(g, mineSprite(it), sx, it.y, .30);
  }
  for (const it of items) {                                           // pasada 2: objetos
    const sx = it.x - cam;
    if (it.kind === 'u') drawUnit(g, it, sx, it.y, 1, it.selected, true);
    else if (it.kind === 'b') {
      if (it.selected) { g.strokeStyle = '#7dff4a'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(sx, it.y + 2, it.w / 2 + 6, 5, 0, 0, TAU); g.stroke(); }
      if (it.built) {
        drawBldSprite(g, it, sx, it.y);
        if (it.type === 'cabin' && !artReady) { const tm = S.time; E(g, 'rgba(235,235,235,.5)', sx - 9 + Math.sin(tm * 1.3) * 1.5, it.y - 43 - (tm * 6 % 8), 2.6, 2); }
        if (it.flash > 0) { g.save(); g.globalAlpha = Math.min(.5, it.flash * 2); g.globalCompositeOperation = 'lighter'; drawBldSprite(g, it, sx, it.y); g.restore(); }
      } else drawBldConstruct(g, it, sx);
    } else if (it.rtype === 'tree') {
      const sp = treeSprite(it); g.save(); g.translate(sx, it.y); if (it.shake) g.transform(1, 0, Math.sin(it.shake * 60) * .05, 1, 0, 0);
      g.drawImage(sp.cv, -sp.ox, -sp.oy, sp.cv.width / SPS, sp.cv.height / SPS); g.restore();
    } else if (it.rtype === 'animal') {
      if (it.dead) drawAnimal(g, sx, it.y, it.face, it.dead, it.fall);
      else { const sp = animalSprite(); g.save(); g.translate(sx, it.y); if (it.face < 0) g.scale(-1, 1); g.drawImage(sp.cv, -sp.ox, -sp.oy, sp.cv.width / SPS, sp.cv.height / SPS); g.restore(); }
    } else { const sp = mineSprite(it); g.drawImage(sp.cv, sx - sp.ox, it.y - sp.oy, sp.cv.width / SPS, sp.cv.height / SPS); }
  }
  // aura de recurso: bajo el puntero con un aldeano seleccionado, y en lo que ya están trabajando
  if (S.sel.some(e => e.kind === 'u' && e.type === 'villager')) {
    const aura = (r, a) => {
      const sx = r.x - cam, col = AURA[r.rtype], tree = r.rtype === 'tree';
      const cy = tree ? r.y - 16 : r.y - 9, rx = tree ? 15 : 17, ry = tree ? 25 : 14, pulse = .75 + .25 * Math.sin(S.time * 8);
      g.fillStyle = 'rgba(' + col + ',' + (.22 * a * pulse) + ')'; g.beginPath(); g.ellipse(sx, cy, rx, ry, 0, 0, 7); g.fill();
      g.strokeStyle = 'rgba(' + col + ',' + (.95 * a) + ')'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(sx, cy, rx, ry, 0, 0, 7); g.stroke();
    };
    const marks = new Set();
    for (const e of S.sel) if (e.kind === 'u' && e.ord && e.ord.t === 'gather' && e.ord.r && e.ord.r.amt > 0) marks.add(e.ord.r);
    marks.forEach(r => aura(r, .55));
    if (mx >= 0 && my < PANEL && !inMini(mx, my)) { const hov = pickRes(sx2w(mx), sy2w(my)); if (hov) aura(hov, 1); }
  }
  // barras de vida
  for (const it of items) {
    if (it.kind === 'r') continue;
    if (!(it.selected || it.hp < it.maxhp)) continue;
    const sx = it.x - cam, w = it.kind === 'b' ? 40 : 14, top = it.kind === 'b' ? it.y - it.h - 6 : it.y - unitTop(it.type);
    R(g, '#111', sx - w / 2 - 1, top - 1, w + 2, 4); R(g, it.team === 0 ? '#52d23a' : it.team === 2 ? '#f0a830' : '#e04040', sx - w / 2, top, w * clamp(it.hp / it.maxhp, 0, 1), 2);
  }
  // flechas
  for (const p of S.projs) {
    const x = p.x - cam, dx = p.x - p.px, dy = p.y - p.py, l = Math.hypot(dx, dy) || 1;
    L(g, '#efe2b8', x - dx / l * 5, p.y - dy / l * 5, x, p.y, 1); R(g, '#555', x, p.y, 1, 1);
  }
  // partículas
  for (const f of S.fx) if (!f.mk) { g.globalAlpha = clamp(1 - f.t / f.life, 0, 1); R(g, f.c, f.x - cam, f.y, 2, 2); g.globalAlpha = 1; }
  // textos flotantes
  g.font = 'bold 9px Georgia, serif'; g.textBaseline = 'alphabetic';
  for (const t of S.texts) {
    const x = Math.round(t.x - cam), y = Math.round(t.y - t.t * 18); g.globalAlpha = clamp(1.4 - t.t, 0, 1);
    g.lineWidth = 2; g.strokeStyle = '#1a1a1a'; g.fillStyle = '#fff'; g.strokeText(t.s, x - 14, y); g.fillText(t.s, x - 14, y);
    if (t.icon === 'mine') { E(g, '#ffd34a', x + 6, y - 3, 3.5, 3.5); E(g, '#fff3b0', x + 5, y - 4, 1, 1); }
    else { R(g, '#5e3a18', x + 2, y - 6, 9, 5); R(g, '#d9b27a', x + 9, y - 6, 2, 5); R(g, '#8a5a2b', x + 2, y - 5, 7, 1); }
    g.globalAlpha = 1;
  }
  // vista previa de construcción: sigue al puntero en cualquier punto del mapa
  if (S.placing === 'wall' || S.placing === 'gate') { if (mx >= 0 && my < PANEL) drawWallPreview(cam); }
  else if (S.placing && BDEF[S.placing] && mx >= 0 && my < PANEL) {
    const d = BDEF[S.placing], [wx, wy] = snapWall(S.placing, clamp(sx2w(mx), 60, WORLD - 60), clamp(sy2w(my), B0 + 24, B1 - 4)), ok = canPlace(S.placing, wx, wy);
    g.save(); g.globalAlpha = .7; drawBldSprite(g, { type: S.placing, team: 0, built: true, flash: 0, w: d.w, h: d.h, prog: 1 }, wx - cam, wy);
    g.globalAlpha = .3; R(g, ok ? '#40ff40' : '#ff3030', wx - cam - d.w / 2, wy - d.h, d.w, d.h); g.restore();
  }
  g.restore(); g.restore();
  postFX();
}

/* ---------------- interfaz ---------------- */
let mx = -1, my = -1;
const MM = { x: 1058, y: 624, w: 206, h: 80 };
function txt(s, x, y, size, col, align, stroke) {
  K.font = 'bold ' + size + 'px Georgia, serif'; K.textAlign = align || 'left'; K.textBaseline = 'alphabetic';
  if (stroke !== false) { K.lineWidth = Math.max(2, size / 5); K.strokeStyle = stroke || '#1a0f08'; K.lineJoin = 'round'; K.strokeText(s, x, y); }
  K.fillStyle = col || '#fff'; K.fillText(s, x, y);
}
function frame(x, y, w, h) {               // marco azul marino con borde y remaches dorados
  const gr = K.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#2d3558'); gr.addColorStop(1, '#161b32');
  K.fillStyle = '#0b0e1a'; K.fillRect(x - 3, y - 3, w + 6, h + 6);
  K.fillStyle = '#c9a24a'; K.fillRect(x - 2, y - 2, w + 4, h + 4);
  K.fillStyle = '#0b0e1a'; K.fillRect(x - 1, y - 1, w + 2, h + 2);
  K.fillStyle = gr; K.fillRect(x, y, w, h);
  K.fillStyle = 'rgba(255,255,255,.10)'; K.fillRect(x, y, w, 3);
  K.fillStyle = '#e0bc5a'; for (const p of [[x - 4, y - 4], [x + w - 4, y - 4], [x - 4, y + h - 4], [x + w - 4, y + h - 4]]) { K.beginPath(); K.arc(p[0] + 4, p[1] + 4, 4.5, 0, 7); K.fill(); K.fillStyle = '#8a6a22'; K.beginPath(); K.arc(p[0] + 4, p[1] + 4, 2, 0, 7); K.fill(); K.fillStyle = '#e0bc5a'; }
}
function fmtTime(t) { t = Math.floor(t); return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); }
function iconRes(kind, x, y) {
  if (kind === 'wood') { K.fillStyle = '#5e3a18'; K.fillRect(x - 12, y - 8, 24, 14); K.fillStyle = '#d9b27a'; K.beginPath(); K.ellipse(x + 11, y - 1, 4, 7, 0, 0, 7); K.fill(); K.fillStyle = '#8a5a2b'; K.fillRect(x - 12, y - 4, 22, 2); }
  else if (kind === 'gold') { K.fillStyle = '#b8860b'; K.beginPath(); K.arc(x, y, 10, 0, 7); K.fill(); K.fillStyle = '#ffd34a'; K.beginPath(); K.arc(x, y, 8, 0, 7); K.fill(); K.fillStyle = '#fff3b0'; K.fillRect(x - 4, y - 5, 3, 3); }
  else if (kind === 'stone') { K.fillStyle = '#6e7280'; K.beginPath(); K.moveTo(x - 12, y + 8); K.lineTo(x - 8, y - 4); K.lineTo(x, y - 10); K.lineTo(x + 10, y - 3); K.lineTo(x + 12, y + 8); K.fill(); K.fillStyle = '#9aa0ad'; K.beginPath(); K.moveTo(x - 8, y - 4); K.lineTo(x, y - 10); K.lineTo(x + 3, y + 2); K.lineTo(x - 5, y + 8); K.fill(); K.fillStyle = '#d3d8e2'; K.fillRect(x - 4, y - 5, 3, 2); }
  else if (kind === 'meat') { K.fillStyle = '#f1e6cf'; K.fillRect(x + 4, y + 1, 9, 4); K.beginPath(); K.arc(x + 14, y, 3, 0, 7); K.arc(x + 14, y + 5, 3, 0, 7); K.fill(); K.fillStyle = '#a8452d'; K.beginPath(); K.ellipse(x - 2, y - 1, 10, 8, -.3, 0, 7); K.fill(); K.fillStyle = '#d9704c'; K.beginPath(); K.ellipse(x - 4, y - 4, 5, 3, -.3, 0, 7); K.fill(); }
  else { K.fillStyle = '#e8c9a0'; K.beginPath(); K.arc(x, y - 5, 5, 0, 7); K.fill(); K.fillStyle = '#2f66d0'; K.fillRect(x - 7, y, 14, 10); }
}
function buttons() {
  const bs = [], s = S.sel;
  if (!s.length) return bs;
  const f = s[0];
  if (f.kind === 'u' && f.team === 0) {
    bs.push({ k: 'z', ic: 'move', lb: 'Mover (luego clic en el mapa)', fn: () => { S.cmd = 'move'; } });
    bs.push({ k: 'x', ic: 'atk', lb: 'Atacar: avanzar y combatir', fn: () => { S.cmd = 'amove'; } });
    bs.push({ k: 'c', ic: 'stop', lb: 'Detener', fn: () => { for (const e of s) if (e.kind === 'u') e.ord = null; S.cmd = null; } });
    if (s.some(e => e.type === 'villager')) {
      const place = (type, key, label, row) => ({ k: key, ic: type, row, lb: label, fn: () => {
        const c = BCOST[type];
        if (S.wood < c[0] || S.gold < c[1] || S.stone < c[2] || S.meat < c[3]) { msg('Recursos insuficientes para construir'); return; }
        if (['barracks', 'archery', 'stable'].includes(type) && S.age < 2) { msg('Necesitas avanzar a Edad II'); return; }
        S.placing = type; S.cmd = null; S.wallA = null; msg(type === 'wall' ? 'Muro: clic en el inicio y clic o arrastra al final' : 'Coloca ' + BDEF[type].name + ' donde quieras (verde = válido)');
      }});
      bs.push(place('cabin', 'v', 'Casa · 80 madera', 0));
      bs.push(place('store', 'k', 'Almacén · 100 madera, 40 piedra', 0));
      bs.push(place('tower', 't', 'Torre · 60 madera, 100 piedra', 0));
      bs.push(place('wall', 'n', 'Muro · clic o arrastra · 17 piedra por tramo', 1)); bs.push(place('gate', 'l', 'Puerta · 80 madera, 60 piedra', 1));
      if (S.age >= 2) {
        bs.push(place('barracks', 'f', 'Cuartel · 150 madera, 50 oro', 1));
        bs.push(place('archery', 'g', 'Arquería · 120 madera, 80 oro', 1));
        bs.push(place('stable', 'j', 'Caballeriza · 180 madera, 100 oro, 60 piedra, 20 carne', 1));
      }
    }
    if (s.filter(e => e.kind === 'u' && e.type !== 'villager').length > 1) {       // formaciones para ejércitos
      FORMS.forEach((fm, i) => bs.push({ k: i === 0 ? 'b' : '', ic: 'fm_' + fm.id, row: 1, active: S.formation === fm.id, lb: 'Formación: ' + fm.name + (i === 0 ? ' (B: cambiar)' : ''), fn: () => { S.formation = fm.id; msg('Formación: ' + fm.name); } }));
    }
  } else if (f.kind === 'b' && f.team === 0 && f.built) {
    const tr = (k, type) => ({ k, ic: type, lb: DEF[type].name[0] + DEF[type].name.slice(1).toLowerCase() + ' · Madera ' + DEF[type].cost[0] + (DEF[type].cost[1] ? ' · Oro ' + DEF[type].cost[1] : '') + (DEF[type].meat ? ' · Carne ' + DEF[type].meat : ''), fn: () => train(f, type) });
    if (f.type === 'castle') { bs.push(tr('q', 'villager')); bs.push(tr('r', 'spear')); if (S.age < 3) bs.push(ageBtn()); }
    if (f.type === 'barracks') { bs.push(tr('q', 'sword')); bs.push(tr('r', 'spear')); bs.push(tr('e', 'swordsman')); bs.push(tr('t', 'hoplite')); bs.push(tr('y', 'general')); }
    if (f.type === 'archery') { bs.push(tr('q', 'archer')); bs.push(tr('r', 'archer2')); bs.push(tr('e', 'archer3')); bs.push(tr('t', 'archer4')); } if (f.type === 'stable') { bs.push(tr('q', 'scout')); bs.push(tr('r', 'cavalry')); bs.push(tr('e', 'knight')); bs.push(tr('t', 'lancer')); bs.push(tr('y', 'cataphract')); }
    if (GARR[f.type] && (f.gar || []).length) bs.push({ k: 'x', ic: 'move', lb: 'Desalojar guarnición', fn: () => { for (const u of (f.gar || []).slice()) leaveWall(u); } });
  }
  const rc = [0, 0];
  bs.forEach(b => { const row = b.row || 0; b.cx = 684 + rc[row]++ * 54; b.cy = row ? 690 : 640; });
  return bs;
}
function drawIcon(ic, cx, cy) {
  K.save(); K.translate(cx, cy);
  if (ic === 'move') { K.rotate(-.5); K.fillStyle = '#2e7d1e'; K.fillRect(-16, -5, 22, 10); K.beginPath(); K.moveTo(4, -15); K.lineTo(20, 0); K.lineTo(4, 15); K.fill(); K.fillStyle = '#58c63a'; K.fillRect(-16, -5, 22, 5); K.beginPath(); K.moveTo(4, -15); K.lineTo(20, 0); K.lineTo(4, 0); K.fill(); }
  else if (ic === 'atk') { K.rotate(.7); K.fillStyle = '#e6ebf4'; K.fillRect(-3, -22, 6, 30); K.beginPath(); K.moveTo(-3, -22); K.lineTo(0, -29); K.lineTo(3, -22); K.fill(); K.fillStyle = '#9aa4b4'; K.fillRect(0, -22, 3, 30); K.fillStyle = '#5a3b1c'; K.fillRect(-10, 8, 20, 4); K.fillRect(-2, 12, 4, 9); }
  else if (ic === 'stop') { K.fillStyle = '#d42a2a'; K.beginPath(); K.arc(0, 0, 21, 0, 7); K.fill(); K.fillStyle = '#fff'; K.fillRect(-13, -4, 26, 8); K.strokeStyle = '#8a1010'; K.lineWidth = 2; K.beginPath(); K.arc(0, 0, 21, 0, 7); K.stroke(); }
  else if (ic === 'castle') drawBldFit(K, { type: 'castle', team: 0 }, 0, 0, 56, 56);
  else if (BDEF[ic]) drawBldFit(K, { type: ic, team: 0, built: true, flash: 0, open: 0, w: BDEF[ic].w, h: BDEF[ic].h }, 0, 0, 56, 56);
  else if (ic.startsWith('fm_')) {
    const id = ic.slice(3), P2 = { line: [[0, -20], [0, -10], [0, 0], [0, 10], [0, 20]], column: [[-18, -5], [-18, 5], [-6, -5], [-6, 5], [6, -5], [6, 5], [18, -5], [18, 5]],
      block: [[-10, -10], [0, -10], [10, -10], [-10, 0], [0, 0], [10, 0], [-10, 10], [0, 10], [10, 10]], wedge: [[14, 0], [4, -8], [4, 8], [-6, -16], [-6, 0], [-6, 16]] }[id];
    K.fillStyle = '#f4ead2'; K.strokeStyle = '#2a1c10'; K.lineWidth = 2;
    for (const [dx, dy] of P2) { K.beginPath(); K.arc(dx, dy, 4.2, 0, 7); K.fill(); K.stroke(); }
    K.fillStyle = '#ffd34a'; K.beginPath(); K.moveTo(22, 0); K.lineTo(15, -5); K.lineTo(15, 5); K.fill();
  }
  else { drawUnit(K, { type: ic, team: 0, face: 1, anim: 0, moving: false, atk: 0, carry: 0, work: false }, 0, 27, 54 / unitTop(ic), false); }
  K.restore();
}
function roundBtn(b, hover, ok) {
  const { cx, cy } = b, r = 22;
  const gr = K.createLinearGradient(cx, cy - r, cx, cy + r); gr.addColorStop(0, '#f0d27a'); gr.addColorStop(1, '#8a6a22');
  K.fillStyle = b.active ? '#ffd34a' : '#0b0e1a'; K.beginPath(); K.arc(cx, cy, r + 3, 0, 7); K.fill();
  K.fillStyle = gr; K.beginPath(); K.arc(cx, cy, r, 0, 7); K.fill();
  K.fillStyle = b.active ? '#c28a2a' : hover ? '#3d4c88' : '#27305a'; K.beginPath(); K.arc(cx, cy, r - 4, 0, 7); K.fill();
  K.save(); K.beginPath(); K.arc(cx, cy, r - 4, 0, 7); K.clip(); K.translate(cx, cy); K.scale(.62, .62); drawIcon(b.ic, 0, 0); K.restore();
  if (!ok) { K.fillStyle = 'rgba(0,0,0,.55)'; K.beginPath(); K.arc(cx, cy, r - 3, 0, 7); K.fill(); }
  if (b.k) { K.fillStyle = '#1a0f08'; K.beginPath(); K.arc(cx - r + 3, cy - r + 3, 8, 0, 7); K.fill(); txt(b.k.toUpperCase(), cx - r + 3, cy - r + 8, 12, '#fff', 'center', false); }
}
function plate(x, y, w, h) {        // recuadro azul marino con borde dorado
  K.fillStyle = '#080a14'; K.fillRect(x - 2, y - 2, w + 4, h + 4);
  const gr = K.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#2a3152'); gr.addColorStop(1, '#141830');
  K.fillStyle = gr; K.fillRect(x, y, w, h);
  K.strokeStyle = '#c9a24a'; K.lineWidth = 2; K.strokeRect(x + 1, y + 1, w - 2, h - 2);
  K.fillStyle = 'rgba(255,255,255,.07)'; K.fillRect(x + 3, y + 3, w - 6, 3);
}
function portrait(f) {
  const cx = 60, cy = 664, r = 38;
  K.fillStyle = '#1a0f08'; K.beginPath(); K.arc(cx, cy, r + 4, 0, 7); K.fill();
  const gr = K.createLinearGradient(cx, cy - r, cx, cy + r); gr.addColorStop(0, '#d0d6e2'); gr.addColorStop(1, '#6a7486');
  K.fillStyle = gr; K.beginPath(); K.arc(cx, cy, r, 0, 7); K.fill();
  K.save(); K.beginPath(); K.arc(cx, cy, r - 6, 0, 7); K.clip();
  const bg = K.createLinearGradient(0, cy - r, 0, cy + r); bg.addColorStop(0, '#5a3a1c'); bg.addColorStop(1, '#2a180a'); K.fillStyle = bg; K.fillRect(cx - r, cy - r, r * 2, r * 2);
  if (f.kind === 'u') drawUnit(K, Object.assign({}, f, { moving: false, atk: 0, work: false, face: 1, ord: null }), cx, cy + 56, 124 / unitTop(f.type), false);
  else drawBldFit(K, f, cx, cy + 2, 64, 62);
  K.restore();
}
function drawUI() {
  K.clearRect(0, 0, UW, UH);
  if (S.mode === 'menu') return drawMenu();
  // barra superior
  K.fillStyle = '#c0282d'; K.fillRect(0, 0, 132, 48); K.fillStyle = '#7a1218'; K.fillRect(0, 44, 132, 4); K.fillStyle = 'rgba(255,255,255,.2)'; K.fillRect(0, 0, 132, 3);
  txt('MENÚ', 66, 33, 24, '#fff', 'center');
  frame(144, 6, 810, 46);
  [['wood', S.wood, '#fff'], ['gold', S.gold, '#ffe27a'], ['stone', S.stone, '#dfe5ee'], ['meat', S.meat, '#ffc0a0']].forEach((sl, i) => {
    const x = 168 + i * 112; iconRes(sl[0], x, 29); txt(String(Math.floor(sl[1])), x + 24, 38, 23, sl[2]);
    K.fillStyle = 'rgba(0,0,0,.35)'; K.fillRect(x + 88, 15, 2, 28);
  });
  iconRes('pop', 616, 29); txt(pop() + '/' + Math.min(POP_MAX, popCap()), 640, 38, 23, '#fff'); K.fillStyle = 'rgba(0,0,0,.35)'; K.fillRect(716, 15, 2, 28);
  txt('Edad ' + ['I', 'II', 'III'][S.age - 1], 730, 38, 21, '#f4ead2'); K.fillStyle = 'rgba(0,0,0,.35)'; K.fillRect(830, 15, 2, 28);
  txt(fmtTime(S.time), 892, 40, 28, '#fff', 'center');
  // aviso de oleada
  if (S.mode === 'play') {
    const wv = 'Oleada ' + (S.wave + 1) + ' en ' + Math.max(0, Math.ceil(S.nextWave)) + 's';
    if (S.gm === 'free') txt('Modo práctica · ' + DIFF[S.diff].name, 1264, 34, 20, '#d9f2c4', 'right');
    else if (S.gm === 'survival') txt('Sobrevive ' + fmtTime(Math.max(0, SURVIVE - S.time)) + ' · ' + wv, 1268, 34, 18, '#ffd1d1', 'right');
    else txt(wv, 1268, 34, 20, '#ffd1d1', 'right');
  }
  // mensaje
  if (S.msgT > 0) { K.globalAlpha = clamp(S.msgT, 0, 1); txt(S.msg, 640, 110, 26, '#fff', 'center'); K.globalAlpha = 1; }
  // panel inferior
  const pg = K.createLinearGradient(0, PANEL - 6, 0, UH); pg.addColorStop(0, 'rgba(12,7,3,.0)'); pg.addColorStop(.12, 'rgba(10,13,28,.94)'); pg.addColorStop(1, '#05060e');
  K.fillStyle = pg; K.fillRect(0, PANEL - 6, UW, UH - PANEL + 6);
  K.fillStyle = '#10142a'; K.fillRect(0, PANEL, UW, 4); K.fillStyle = '#c9a24a'; K.fillRect(0, PANEL + 4, UW, 2);
  plate(8, 614, 326, 100); plate(1050, 614, 222, 100);
  const f = S.sel[0];
  if (f) {
    plate(342, 614, 304, 100); plate(654, 614, 388, 100);
    portrait(f);
    const isU = f.kind === 'u', D0 = isU ? DEF[f.type] : null, B0s = isU ? null : BSTAT[f.type] || {};
    { const nm = (isU ? D0.name : BDEF[f.type].name) + (S.sel.length > 1 ? '  ×' + S.sel.length : ''); let fs = 22; K.font = 'bold ' + fs + 'px Georgia'; while (fs > 13 && K.measureText(nm).width > 212) { fs--; K.font = 'bold ' + fs + 'px Georgia'; } txt(nm, 112, 642, fs, '#f4ead2'); }
    K.fillStyle = '#111'; K.fillRect(112, 650, 214, 15); K.fillStyle = f.team === 0 ? '#52d23a' : '#e04040'; K.fillRect(114, 652, 210 * clamp(f.hp / f.maxhp, 0, 1), 11);
    txt(Math.ceil(f.hp) + ' / ' + f.maxhp, 219, 663, 12, '#fff', 'center');
    const mil = S.sel.filter(e => e.kind === 'u' && e.type !== 'villager').length;
    txt(mil > 1 ? 'Formación: ' + FORMS.find(x => x.id === S.formation).name : (isU ? D0.role : B0s.role || 'Edificio'), 112, 686, 15, '#ffe27a', 'left', false);
    let sub = '';
    if (S.sel.length > 1) { const cn = {}; for (const e of S.sel) if (e.kind === 'u') cn[e.type] = (cn[e.type] || 0) + 1; sub = Object.keys(cn).map(t => cn[t] + ' ' + DEF[t].name.toLowerCase()).join(', '); }
    else if (f.kind === 'b' && !f.built) sub = 'En construcción ' + Math.floor(f.prog * 100) + '%';
    else if (f.kind === 'b' && f.q.length) sub = 'Entrenando: ' + DEF[f.q[0].type].name.toLowerCase() + ' (' + f.q.length + ')';
    else if (f.kind === 'b' && GARR[f.type]) sub = 'Guarnición ' + (f.gar || []).length + '/' + GARR[f.type] + ' · clic dcho. con arqueros';
    else if (f.kind === 'b' && f.team === 0 && (f.type === 'castle' || f.type === 'barracks')) sub = 'Clic derecho: punto de reunión';
    K.font = 'bold 14px Georgia'; while (sub.length > 4 && K.measureText(sub).width > 214) sub = sub.slice(0, -2) + '…';
    if (f.kind === 'b' && f.q.length && f.built) { K.fillStyle = '#111'; K.fillRect(112, 692, 214, 6); K.fillStyle = '#e6c14a'; K.fillRect(113, 693, 212 * clamp(f.q[0].t / DEF[f.q[0].type].time, 0, 1), 4); }
    txt(sub, 112, 708, 14, '#cfc3a6', 'left', false);
    // tarjeta de estadísticas
    const st = (label, val, x, y) => { txt(label, x, y, 13, '#e0b855', 'left', false); txt(String(val), x, y + 16, 17, '#fff', 'left', false); };
    if (isU) {
      st('Ataque', D0.dmg, 358, 634); st('Armadura', D0.arm, 456, 634); st('Antiarco', D0.parm, 554, 634);
      st('Velocidad', D0.sp, 358, 664); st('Alcance', D0.rng >= 40 ? D0.rng : 'cuerpo', 456, 664); st('Visión', D0.sight, 554, 664);
      txt('Fuerte: ' + D0.strong, 358, 698, 13, '#9be07a', 'left', false);
      txt('Débil: ' + D0.weak, 358, 711, 13, '#f08a7a', 'left', false);
    } else {
      if (B0s.atk) { st('Ataque', B0s.atk, 358, 634); st('Alcance', B0s.rng, 456, 634); }
      st('Vida', f.maxhp, B0s.atk ? 554 : 358, 634);
      (B0s.desc || '').split(' · ').forEach((l, i) => txt(l, 358, 696 + i * 15, 14, '#e8dcc0', 'left', false));
    }
    const bs = buttons(); let tip = null;
    for (const b of bs) {
      const hov = Math.hypot(mx - b.cx, my - b.cy) < 24;
      const cost = b.ic in DEF ? DEF[b.ic].cost : (BCOST[b.ic] || [0, 0]);
      const ok = S.wood >= cost[0] && S.gold >= cost[1] && S.stone >= (cost[2] || 0) && (!(b.ic in DEF) || (S.meat >= (DEF[b.ic].meat || 0) && S.age >= (DEF[b.ic].age || 1)));
      roundBtn(b, hov, ok); if (hov) tip = b;
    }
    if (tip) { K.font = 'bold 18px Georgia'; const w = K.measureText(tip.lb).width + 24; const tx = Math.min(tip.cx - 30, UW - w - 6); K.fillStyle = 'rgba(14,18,38,.96)'; K.fillRect(tx, 574, w, 30); K.strokeStyle = '#c9a24a'; K.lineWidth = 1.5; K.strokeRect(tx, 574, w, 30); txt(tip.lb, tx + 12, 596, 18, '#f4ead2', 'left', false); }
  } else txt('Clic para seleccionar · arrastra para elegir varias unidades', 24, 668, 18, '#cfc3a6', 'left', false);
  drawMini();
  if (S.placing === 'wall') txt(S.wallA ? (S.wallInfo || '') + ' · clic: continuar · Mayús: 45° · clic derecho: terminar' : 'Muro: clic en el inicio, luego clic o arrastra · Mayús: ángulos de 45°', 640, 90, 21, '#ffe27a', 'center');
  else if (S.placing === 'gate') txt('Puerta: clic sobre un muro para convertirlo en puerta (o en un lugar libre)', 640, 90, 21, '#ffe27a', 'center');
  else if (S.placing) txt('Clic: colocar '+(BDEF[S.placing]?.name||'edificio')+' · Esc: cancelar', 640, 90, 22, '#ffe27a', 'center');
  if (S.cmd) txt(S.cmd === 'move' ? 'Mover: clic en el destino' : 'Atacar: clic en el destino', 640, 90, 22, '#ffe27a', 'center');
  // selección en arrastre
  if (S.drag && S.drag.on) { K.strokeStyle = '#7dff4a'; K.lineWidth = 2; K.strokeRect(S.drag.x, S.drag.y, mx - S.drag.x, my - S.drag.y); K.fillStyle = 'rgba(125,255,74,.12)'; K.fillRect(S.drag.x, S.drag.y, mx - S.drag.x, my - S.drag.y); }
  if (S.mode === 'pause') overlay('PAUSA', DIFF[S.diff].name + ' · ' + GM.find(g2 => g2.id === S.gm).name, ['Continuar', 'Reiniciar partida', 'Menú principal']);
  if (S.mode === 'over') overlay(S.result === 'win' ? '¡VICTORIA!' : 'DERROTA', (S.result === 'win' ? (S.gm === 'survival' ? 'Resististe el asedio' : 'Los castillos enemigos han caído') : 'Tu castillo fue destruido') + ' · Tiempo ' + fmtTime(S.time), ['Jugar de nuevo', 'Menú principal']);
}
function drawMini() {
  const m = MM;
  K.fillStyle = '#1a0f08'; K.fillRect(m.x - 4, m.y - 4, m.w + 8, m.h + 8);
  const gr = K.createLinearGradient(0, m.y, 0, m.y + m.h); gr.addColorStop(0, '#6aae3c'); gr.addColorStop(1, '#3f8a22'); K.fillStyle = gr; K.fillRect(m.x, m.y, m.w, m.h);
  const sx = m.w / WORLD, py = y => m.y + 8 + clamp((y - B0) / (B1 - B0), 0, 1) * (m.h - 18);
  for (const r of S.res) { if(r.amt<=0) continue; K.fillStyle = r.rtype === 'mine' ? '#ffd34a' : r.rtype === 'stone' ? '#c4cbd5' : r.rtype === 'animal' ? '#b64b35' : '#1f5a2c'; K.fillRect(m.x + r.x * sx, py(r.y), r.rtype === 'mine' ? 4 : 2, r.rtype === 'mine' ? 4 : 3); }
  for (const b of S.blds) { K.fillStyle = b.team === 0 ? '#4a86ff' : b.team === 2 ? '#ffb03a' : '#ff4a4a'; const w = b.type === 'castle' ? 9 : 5; K.fillRect(m.x + b.x * sx - w / 2, py(b.y) - w / 2, w, w); }
  for (const e of S.units) { K.fillStyle = e.team === 0 ? '#9cc4ff' : e.team === 2 ? '#ffd08a' : '#ff9c9c'; K.fillRect(m.x + e.x * sx, py(e.y), 2, 2); }
  if (S.alert && S.time - S.alertT < 6) { K.strokeStyle = '#fff'; K.lineWidth = 2; K.beginPath(); K.arc(m.x + S.alert.x * sx, py(S.alert.y), 5 + (S.time * 12) % 6, 0, 7); K.stroke(); }
  K.strokeStyle = '#fff'; K.lineWidth = 2; K.strokeRect(m.x + S.cam * sx, py(S.camY), vw() * sx, py(S.camY + PANEL / 2 / S.zoom) - py(S.camY));
}
const OVY = i => 372 + i * 76;
function overlay(title, sub, btns) {
  K.fillStyle = 'rgba(0,0,0,.6)'; K.fillRect(0, 0, UW, UH);
  frame(390, 170, 500, 176 + btns.length * 76);
  txt(title, 640, 270, 64, '#fff', 'center'); txt(sub, 640, 316, 20, '#f4ead2', 'center');
  btns.forEach((b, i) => bigBtn(b, 640, OVY(i)));
}
function overlayHit(n) { for (let i = 0; i < n; i++) if (Math.abs(mx - 640) < 124 && Math.abs(my - OVY(i)) < 32) return i; return -1; }
function bigBtn(label, cx, cy) {
  const hov = Math.abs(mx - cx) < 120 && Math.abs(my - cy) < 28;
  K.fillStyle = '#080a14'; K.fillRect(cx - 124, cy - 32, 248, 64);
  K.fillStyle = '#c9a24a'; K.fillRect(cx - 122, cy - 30, 244, 60);
  const gr = K.createLinearGradient(0, cy - 28, 0, cy + 28); gr.addColorStop(0, hov ? '#4a68c4' : '#3552a8'); gr.addColorStop(1, hov ? '#2c4690' : '#1f3678');
  K.fillStyle = gr; K.fillRect(cx - 119, cy - 27, 238, 54); K.fillStyle = 'rgba(255,255,255,.2)'; K.fillRect(cx - 119, cy - 27, 238, 4);
  txt(label, cx, cy + 9, 28, '#fff', 'center');
}
const GM = [
  { id: 'skirmish', name: 'ESCARAMUZA',    d: ['Destruye todos los castillos', 'enemigos y resiste sus oleadas.'] },
  { id: 'survival', name: 'SUPERVIVENCIA', d: ['Aguanta 10:00 minutos de', 'oleadas sin perder tu castillo.'] },
  { id: 'free',     name: 'PRÁCTICA',      d: ['Sin oleadas ni derrota.', 'Construye y explora (x3 recursos).'] }
];
const DKEYS = ['easy', 'normal', 'hard'];
const MN = { cx: i => 130 + i * 350, cy: 222, cw: 320, ch: 130, dx: i => 280 + i * 250, dy: 408, dw: 220, dh: 56, playY: 585, hx: 540, hy: 640, hw: 200, hh: 40 };
const inR = (x, y, w, h) => mx >= x && mx <= x + w && my >= y && my <= y + h;
function menuClick() {
  if (S.help) { S.help = false; return; }
  for (let i = 0; i < GM.length; i++) if (inR(MN.cx(i), MN.cy, MN.cw, MN.ch)) { CFG.gm = GM[i].id; sfx('click'); return; }
  for (let i = 0; i < 3; i++) if (inR(MN.dx(i), MN.dy, MN.dw, MN.dh)) { CFG.diff = DKEYS[i]; sfx('click'); return; }
  if (inR(MN.hx, MN.hy, MN.hw, MN.hh)) { S.help = true; sfx('click'); return; }
  if (Math.abs(mx - 640) < 124 && Math.abs(my - MN.playY) < 32) { restart(); sfx('click'); }
}
function drawMenu() {
  K.fillStyle = 'rgba(0,0,0,.5)'; K.fillRect(0, 0, UW, UH);
  txt('REINO DE LOBOS', 640, 112, 78, '#f4ead2', 'center');
  txt('Estrategia en tiempo real · mapa gigante', 640, 150, 22, '#ffe27a', 'center');
  txt('MODO DE JUEGO', 640, 204, 20, '#ffe27a', 'center');
  GM.forEach((g2, i) => {
    const x = MN.cx(i), y = MN.cy, sel = CFG.gm === g2.id, hov = !S.help && inR(x, y, MN.cw, MN.ch);
    K.fillStyle = '#080a14'; K.fillRect(x - 4, y - 4, MN.cw + 8, MN.ch + 8);
    K.fillStyle = sel ? '#34508f' : hov ? '#2b3560' : '#1d2342'; K.fillRect(x, y, MN.cw, MN.ch);
    K.fillStyle = 'rgba(255,255,255,.12)'; K.fillRect(x, y, MN.cw, 4);
    if (sel) { K.strokeStyle = '#ffd34a'; K.lineWidth = 3; K.strokeRect(x + 1.5, y + 1.5, MN.cw - 3, MN.ch - 3); }
    txt(g2.name, x + MN.cw / 2, y + 44, 28, sel ? '#ffe27a' : '#f4ead2', 'center');
    g2.d.forEach((l, k) => txt(l, x + MN.cw / 2, y + 82 + k * 26, 18, '#e8dcc0', 'center', false));
  });
  txt('DIFICULTAD', 640, 394, 20, '#ffe27a', 'center');
  DKEYS.forEach((k, i) => {
    const x = MN.dx(i), y = MN.dy, sel = CFG.diff === k, hov = !S.help && inR(x, y, MN.dw, MN.dh);
    K.fillStyle = '#080a14'; K.fillRect(x - 4, y - 4, MN.dw + 8, MN.dh + 8);
    K.fillStyle = sel ? (k === 'hard' ? '#a8322c' : k === 'easy' ? '#3f7a3a' : '#b07a1e') : hov ? '#2b3560' : '#1d2342'; K.fillRect(x, y, MN.dw, MN.dh);
    K.fillStyle = 'rgba(255,255,255,.14)'; K.fillRect(x, y, MN.dw, 4);
    if (sel) { K.strokeStyle = '#ffd34a'; K.lineWidth = 3; K.strokeRect(x + 1.5, y + 1.5, MN.dw - 3, MN.dh - 3); }
    txt(DIFF[k].name, x + MN.dw / 2, y + 37, 26, sel ? '#fff' : '#d8ccae', 'center');
  });
  txt(DIFF[CFG.diff].desc, 640, 500, 19, '#f4ead2', 'center', false);
  bigBtn('JUGAR', 640, MN.playY);
  const hh = !S.help && inR(MN.hx, MN.hy, MN.hw, MN.hh);
  K.fillStyle = '#080a14'; K.fillRect(MN.hx - 3, MN.hy - 3, MN.hw + 6, MN.hh + 6); K.fillStyle = hh ? '#2b3560' : '#1d2342'; K.fillRect(MN.hx, MN.hy, MN.hw, MN.hh);
  txt('CONTROLES', MN.hx + MN.hw / 2, MN.hy + 28, 20, '#f4ead2', 'center', false);
  txt('Enter: jugar · 1-3: modo · M: silenciar · Esc: pausa', 640, 705, 16, '#cfc3a6', 'center', false);
  if (S.help) {
    K.fillStyle = 'rgba(0,0,0,.7)'; K.fillRect(0, 0, UW, UH); frame(280, 90, 720, 540);
    txt('CONTROLES', 640, 150, 40, '#ffe27a', 'center');
    ['Clic izquierdo: seleccionar · arrastrar: selección múltiple', 'Clic derecho: mover, atacar, recolectar o construir',
     'W/A/S/D o flechas: mover la cámara · rueda: acercar/alejar', 'Z mover · X atacar · C detener · V casa · K almacén · T torre',
     'Q/R/E/T: entrenar · E: subir de edad (castillo) · B: formación', 'F cuartel · G arquería · J caballeriza (Edad II) · N muro · L puerta',
     'H: ir a tu castillo · Espacio: ir al último ataque', 'Esc o P: pausa · M: silenciar',
     'Con un aldeano seleccionado, los recursos se resaltan con un aura al apuntarlos.'
    ].forEach((l, i) => txt(l, 640, 205 + i * 44, 19, '#f4ead2', 'center', '#2d1a0b'));
    txt('Clic para cerrar', 640, 600, 18, '#cfc3a6', 'center', false);
  }
}

/* ---------------- entrada ---------------- */
const keys = {};
const vw = () => W / S.zoom, vh = () => H / S.zoom;          // área de mundo visible
const camYMin = () => B0 - 30 / S.zoom;                    // el borde superior del terreno queda bajo la barra superior
const camYMax = () => B1 + 14 - PANEL / 2 / S.zoom;        // el borde inferior queda sobre el panel de abajo
const clampY = v => { const lo = camYMin(), hi = camYMax(); return hi < lo ? (lo + hi) / 2 : clamp(v, lo, hi); };
function clampCam() { S.cam = clamp(S.cam, 0, WORLD - vw()); S.camY = clampY(S.camY); }
function sx2w(x) { return x / 2 / S.zoom + S.cam; }
function sy2w(y) { return y / 2 / S.zoom + S.camY; }
function wpos() { return { x: sx2w(mx), y: sy2w(my) }; }
function camToY(y) { return clampY(y - vh() * .42); }
function miniToWorldY(y) { return B0 + clamp((y - MM.y - 8) / (MM.h - 18), 0, 1) * (B1 - B0); }
function inMini(x, y) { return x >= MM.x && x <= MM.x + MM.w && y >= MM.y - 6 && y <= MM.y + MM.h + 6; }
function miniToWorld(x) { return (x - MM.x) / MM.w * WORLD; }
function mpos(ev) { const r = ui.getBoundingClientRect(); mx = (ev.clientX - r.left) * UW / r.width; my = (ev.clientY - r.top) * UH / r.height; }
function restart() { const m = S.mute; newGame('play'); S.mute = m; }
function goMenu() { const m = S.mute; newGame('menu'); S.mute = m; }
ui.addEventListener('contextmenu', ev => ev.preventDefault());
ui.addEventListener('wheel', ev => {
  if (!S || S.mode !== 'play') return;
  ev.preventDefault(); mpos(ev);
  const wx = sx2w(mx), wy = sy2w(my);                       // zoom centrado en el puntero
  S.zoom = clamp(S.zoom * (ev.deltaY < 0 ? 1.12 : 1 / 1.12), 0.5, 2);
  S.cam = wx - mx / 2 / S.zoom; S.camY = wy - my / 2 / S.zoom; clampCam();
}, { passive: false });
ui.addEventListener('mouseleave', () => { mx = -1; my = -1; });
ui.addEventListener('mousemove', ev => {
  mpos(ev);
  if (S.drag && S.drag.mini && (ev.buttons & 1)) { S.cam = clamp(miniToWorld(mx) - vw() / 2, 0, WORLD - vw()); S.camY = camToY(miniToWorldY(my)); }
  if (S.drag && !S.drag.mini && !S.drag.on && Math.hypot(mx - S.drag.x, my - S.drag.y) > 8) S.drag.on = true;
});
ui.addEventListener('mousedown', ev => {
  audio(); mpos(ev);
  if (S.mode === 'menu') { if (ev.button === 0) menuClick(); return; }
  if (S.mode === 'over') { const i = overlayHit(2); if (i === 0) restart(); else if (i === 1) goMenu(); return; }
  if (S.mode === 'pause') { const i = overlayHit(3); if (i === 0) S.mode = 'play'; else if (i === 1) restart(); else if (i === 2) goMenu(); return; }
  if (ev.button === 2) {
    if (S.placing || S.cmd) { S.placing = null; S.cmd = null; S.wallA = null; return; }
    if (inMini(mx, my)) { const wx = miniToWorld(mx); cmdSmart(wx, miniToWorldY(my)); return; }
    if (my < PANEL) { const p = wpos(); cmdSmart(p.x, p.y); }
    return;
  }
  if (ev.button !== 0) return;
  if (mx < 132 && my < 48) { S.mode = 'pause'; return; }
  if (inMini(mx, my)) { S.cam = clamp(miniToWorld(mx) - vw() / 2, 0, WORLD - vw()); S.camY = camToY(miniToWorldY(my)); S.drag = { mini: true }; return; }
  if (my >= PANEL) {
    for (const b of buttons()) if (Math.hypot(mx - b.cx, my - b.cy) < 24) { b.fn(); sfx('click'); return; }
    return;
  }
  if (S.placing === 'wall') {
    const [px, py] = wallPoint(sx2w(mx), sy2w(my));
    if (!S.wallA) { S.wallA = [px, py]; S.wallDown = { x: mx, y: my }; }
    else { const e = wallBuild(S.wallA, [px, py], keys['shift']); if (e) S.wallA = e; }
    return;
  }
  if (S.placing === 'gate') { gatePlace(sx2w(mx), sy2w(my)); return; }
  if (S.placing) { placeBuilding(sx2w(mx), sy2w(my)); return; }
  if (S.cmd) {
    const sel = S.sel.filter(e => e.kind === 'u' && e.team === 0), p = wpos();
    if (sel.length) moveGroup(sel, p.x, p.y, S.cmd);
    S.cmd = null; return;
  }
  S.drag = { x: mx, y: my, on: false, shift: ev.shiftKey };
});
addEventListener('mouseup', ev => {            // arrastrar para trazar un muro
  if (!S || S.placing !== 'wall' || !S.wallDown || ev.button !== 0) return;
  const d = S.wallDown; S.wallDown = null;
  if (Math.hypot(mx - d.x, my - d.y) > 14 && S.wallA) { const [px, py] = wallPoint(sx2w(mx), sy2w(my)); const e = wallBuild(S.wallA, [px, py], keys['shift']); if (e) S.wallA = e; }
});
addEventListener('mouseup', ev => {
  if (!S || !S.drag) return;
  const d = S.drag; S.drag = null;
  if (d.mini || ev.button !== 0 || S.mode !== 'play') return;
  if (d.on) {
    const x1 = sx2w(Math.min(d.x, mx)), x2 = sx2w(Math.max(d.x, mx)), y1 = sy2w(Math.min(d.y, my)), y2 = sy2w(Math.max(d.y, my));
    let list = S.units.filter(e => e.team === 0 && e.hp > 0 && e.x >= x1 && e.x <= x2 && e.y - 10 >= y1 - 12 && e.y - 10 <= y2 + 4);
    if (d.shift) list = S.sel.filter(e => e.kind === 'u').concat(list.filter(e => !S.sel.includes(e)));
    if (list.length) setSel(list);
  } else {
    const p = { x: sx2w(d.x), y: sy2w(d.y) }, t = pick(p.x, p.y);
    if (t && t.kind !== 'r') {
      if (d.shift && t.kind === 'u' && t.team === 0) setSel(S.sel.includes(t) ? S.sel.filter(e => e !== t) : S.sel.filter(e => e.kind === 'u').concat([t]));
      else setSel([t]);
      sfx('click');
    } else if (!t) setSel([]);
  }
});
addEventListener('keydown', ev => {
  audio(); const k = ev.key.toLowerCase(); keys[k] = true;
  if (k === 'm') { S.mute = !S.mute; return; }
  if (S.mode === 'menu') { if (S.help) { if (k === 'escape') S.help = false; return; } if (k === 'enter') restart(); else if (k >= '1' && k <= '3') CFG.gm = GM[+k - 1].id; return; }
  if (S.mode === 'over') { if (k === 'enter') restart(); return; }
  if (k === 'escape' || k === 'p') {
    if (S.placing || S.cmd) { S.placing = null; S.cmd = null; S.wallA = null; } else S.mode = S.mode === 'pause' ? 'play' : 'pause';
    return;
  }
  if (S.mode !== 'play') return;
  if (k === ' ') { if (S.alert) { S.cam = clamp(S.alert.x - vw() / 2, 0, WORLD - vw()); S.camY = camToY(S.alert.y); } ev.preventDefault(); return; }
  if (k === 'h') { const c = S.blds.find(b => b.team === 0 && b.type === 'castle'); if (c) { S.cam = clamp(c.x - vw() / 2, 0, WORLD - vw()); S.camY = camToY(c.y); } return; }
  if (k === 'b' && S.sel.filter(e => e.kind === 'u' && e.type !== 'villager').length > 1) { const i = FORMS.findIndex(x => x.id === S.formation); S.formation = FORMS[(i + 1) % FORMS.length].id; msg('Formación: ' + FORMS.find(x => x.id === S.formation).name); return; }
  for (const b of buttons()) if (b.k === k) { b.fn(); sfx('click'); return; }
});
addEventListener('keyup', ev => { keys[ev.key.toLowerCase()] = false; });

/* ---------------- bucle ---------------- */
let last = 0;
function frameLoop(ts) {
  requestAnimationFrame(frameLoop);                 // siempre se reprograma: un error de dibujo ya no congela el juego
  try { frameStep(ts); } catch (err) { if (!frameLoop.err) { frameLoop.err = true; console.error(err); } }
}
function frameStep(ts) {
  const dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
  if (S.mode === 'play') {
    tick(dt);
    let v = 0;
    if (keys['arrowleft'] || keys['a']) v -= 1; if (keys['arrowright'] || keys['d']) v += 1;
    if (mx >= 0 && mx < 20 && my > 60 && my < PANEL && !(S.drag && S.drag.on)) v -= 1;
    if (mx > UW - 20 && my > 60 && my < PANEL && !(S.drag && S.drag.on)) v += 1;
    let vy = 0; if (keys['arrowup'] || keys['w']) vy -= 1; if (keys['arrowdown'] || keys['s']) vy += 1;
    if (!(S.drag && S.drag.on) && mx >= 0) { if (my > 52 && my < 64) vy -= 1; if (my > PANEL - 12 && my < PANEL) vy += 1; }   // bordes superior e inferior
    S.cam += v * 420 * dt / S.zoom; S.camY += vy * 420 * dt / S.zoom; clampCam();
  } else if (S.mode === 'menu') {
    S.menuT += dt; S.cam = (Math.sin(S.menuT * 0.12) * 0.5 + 0.5) * (WORLD - W);
    S.time += dt;
  }
  drawWorld(); drawUI();
  const wrapCur = S.placing || S.cmd ? 'crosshair' : 'default';
  if (wrap.style.cursor !== wrapCur) wrap.style.cursor = wrapCur;
}
loadArt();
S = null; newGame('menu');
requestAnimationFrame(frameLoop);
})();
