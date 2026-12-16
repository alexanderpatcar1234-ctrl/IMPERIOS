'use strict';
/* ============================================================
   PANTALLA "TIPO DE JUEGO": tarjetas de modo a la izquierda y una ilustración
   animada del modo elegido a la derecha (zombies contra tus soldados, etc.).
   Todo se dibuja con código sobre el canvas del menú (K), sin imágenes.
   ============================================================ */
const MP = { x: 452, y: 128, w: 776, h: 438 };
const MC = i => ({ x: 60, y: 146 + i * 100, w: 360, h: 88 });
const MODE_ART = {
  skirmish: { sky: ['#6fa8dc', '#bfe0f2', '#f6e8c0'], orb: '#fff4c0', glow: 'rgba(255,240,170,.28)', ground: ['#6a9a40', '#3f6a2a'], foe: 'red', alive: 9, foes: ['sword', 'spear', 'swordsman', 'knight', 'scout', 'spear', 'archer2'], charge: true, fog: .05, tags: ['COMBATE', 'CASTILLOS'] },
  survival: { sky: ['#2a2f5a', '#a85a5a', '#f2b070'], orb: '#ffd9a0', glow: 'rgba(255,170,90,.3)', ground: ['#5a5a30', '#2f3a20'], foe: 'red', alive: 8, foes: ['sword', 'spear', 'swordsman', 'spear', 'sword'], wall: true, waves: true, k: .8, fog: .07, tags: ['OLEADAS', 'MURALLA', 'RESISTE'] },
  zombies: { sky: ['#0a0818', '#33193a', '#7a3040'], orb: '#e8e4cc', glow: 'rgba(210,225,255,.22)', ground: ['#34402c', '#161c14'], foe: 'zombie', alive: 11, foes: ['zombie'], fog: .14, stars: true, tags: ['HORDAS', 'DEFENSA', 'NOCHE'] },
  free: { sky: ['#7cc2f0', '#cfeafa', '#f7f0d0'], orb: '#fffbe0', glow: 'rgba(255,255,200,.3)', ground: ['#74b246', '#4a8a2a'], foe: null, alive: 0, fog: .03, tags: ['SIN ATAQUES', 'CONSTRUYE'] }
};
const MODE_FOES = ['sword', 'spear', 'swordsman', 'spear', 'sword', 'swordsman', 'archer2'];

function drawZombie(c, x, y, sc, ph, v, dir, o) {          // zombi andrajoso; o = { atk, leap, bite, dead, flash, moving }
  o = o || {};
  const air = o.leap ? 1 : 0, ak = o.atk > 0 ? Math.sin(Math.min(1, o.atk / .3) * Math.PI) : 0, sw = air ? 1.3 : o.moving === false ? Math.sin(ph * .3) * .25 : Math.sin(ph);
  const sk = ['#86a872', '#7a9c68', '#93b27e', '#6f9460'][v & 3], sh = ['#5a4638', '#4a5a6a', '#6a3b3b', '#4b5a3a'][(v >> 2) & 3];
  c.save(); c.translate(x, y); c.scale(sc * dir, sc);
  if (o.dead) c.rotate(-o.dead * Math.PI / 2); else if (air) c.rotate(.5); else if (o.bite) c.rotate(.32);
  R(c, '#2e323c', 1 - sw * 2, -10, 3, 10); R(c, sk, 1 - sw * 2, -4, 3, 2.6); R(c, '#241c14', .6 - sw * 2, -1.6, 4.2, 1.6);
  R(c, '#3a3f4a', -3.2 + sw * 2, -10, 3, 10); R(c, '#8a2f2a', -3 + sw * 2, -6, 2, 1.4); R(c, '#241c14', -3.8 + sw * 2, -1.6, 4.2, 1.6);
  c.save(); c.translate(0, -10); c.rotate(.2 + sw * .03 + ak * .25);
  R(c, sh, -4, -14, 8, 14); R(c, 'rgba(0,0,0,.28)', 1.6, -14, 2.4, 14); R(c, 'rgba(255,255,255,.12)', -4, -14, 1.2, 14);
  P(c, sh, [-4, 0, -2.6, 2.4, -1, .4, .6, 2.8, 2.4, .2, 4, 2.2, 4, 0]);
  R(c, '#b9c79b', -1.6, -11, 3.6, 4.6); for (let i = 0; i < 3; i++) R(c, '#5a3a30', -1.6, -10.4 + i * 1.4, 3.6, .5);
  E(c, '#7a1f1f', -2.6, -4.4, 1.6, 1.1); E(c, '#7a1f1f', 2.4, -8.6, 1.1, 1.3);
  const h1 = -13.4 + sw * .9 - ak * 7 - air * 2.4, h2 = -8 - sw * .9 - ak * 5 - air * 5.4, hx = 10.6 + air * 1.8 + ak * 1.2;
  L(c, sk, 2.4, -12, hx, h1, 2.4); L(c, sk, 2.4, -9.2, hx - 1, h2, 2.2); L(c, 'rgba(0,0,0,.22)', 2.4, -11.4, hx - .2, h1 + .6, .8);
  E(c, sk, hx + .6, h1 - .2, 1.5, 1.3); E(c, sk, hx - .4, h2 + .1, 1.4, 1.2); R(c, '#4a5a3a', hx + 1, h1 - 1.2, 1.8, .6); R(c, '#4a5a3a', hx + 1, h1 + .4, 1.8, .6);
  R(c, '#6f8a60', -1, -15.4, 3.4, 2); E(c, sk, 1.6, -19, 3.6, 3.8); E(c, 'rgba(0,0,0,.2)', 2.8, -18.4, 2, 2.6);
  R(c, '#1a1a14', 1.4, -20.6, 1.8, 1.4); R(c, '#1a1a14', 3.4, -20.4, 1.6, 1.3); R(c, '#e8d34a', 1.8, -20.2, .8, .8); R(c, '#e8d34a', 3.8, -20.1, .7, .7);
  R(c, '#2a0a0a', 2, -17, 3, 1.8 + ak * 1.2 + air * .8); R(c, '#e8e2c8', 2.2, -17, .7, .7); R(c, '#e8e2c8', 3.6, -17, .7, .7);
  R(c, '#3a3028', -1.6, -22.4, 3, 1.2); R(c, '#3a3028', 3.4, -22.6, 1.4, 1.6); E(c, '#7a1f1f', -.6, -20.4, 1, 1.4);
  c.restore();
  if (o.flash > 0) E(c, 'rgba(255,255,255,' + Math.min(.6, o.flash * 4) + ')', 1, -14, 6.5, 14);
  c.restore();
}

/* ---------------- Simulación de combate de la ilustración ---------------- */
let SIM = null;
const mrnd = Math.random;
const SIM_SETS = {   // [tipo, x desde el borde del panel, y bajo el horizonte]
  zombies: [['archer2', 240, 40], ['archer2', 210, 80], ['archer2', 254, 120], ['spear', 322, 42], ['swordsman', 360, 70], ['spear', 334, 104], ['sword', 380, 140], ['general', 286, 148]],
  skirmish: [['archer2', 90, 48], ['archer2', 90, 98], ['archer2', 90, 148], ['spear', 200, 50], ['swordsman', 215, 96], ['spear', 200, 142], ['knight', 270, 70], ['scout', 270, 125]],
  survival: [['archer2', 250, 48], ['archer2', 250, 98], ['archer2', 250, 148], ['spear', 335, 52], ['swordsman', 345, 96], ['spear', 335, 140], ['sword', 300, 75], ['general', 300, 125]]
};
function simAg(side, type, x, y) {
  const z = type === 'zombie', mh = z ? 58 : type === 'ram' ? 760 : type === 'catapult' ? 130 : type === 'general' ? 150 : type === 'knight' ? 130 : 100, horse = type === 'knight' || type === 'scout';
  return { side, type, x, y, px: x, hx: x, hy: y, face: side ? -1 : 1, hp: mh, mh, spd: z ? 24 + mrnd() * 10 : type === 'ram' ? 46 : horse ? 78 : 44, arch: type.startsWith('archer'), z, lift: 0, safe: false, fixed: false, cd: .3 + mrnd() * 1.5, atk: 0, done: true, anim: mrnd() * 6, moving: false, dead: 0, knock: 0, flash: 0, leap: null, air: 0, bite: 0, v: (mrnd() * 16) | 0, tg: null, vx: 0 };
}
function simBand() { return [SIM.hy + 34, SIM.bot - 80]; }
function simSpawnFoe(i, type) {
  const A = MODE_ART[SIM.id], bd = simBand(), t0 = type || A.foes[(mrnd() * A.foes.length) | 0];
  const y = A.wall ? SIM.hy + 104 + mrnd() * 54 : bd[0] + mrnd() * (bd[1] - bd[0]), x = i === undefined ? MP.x + MP.w + 30 : MP.x + MP.w - 230 + i * 34 + mrnd() * 40, a = simAg(1, t0, x, y);
  if (a.arch) { a.x = a.px = a.hx = MP.x + 650 + mrnd() * 70; }
  SIM.ag.push(a); return a;
}
function simInit(id, hy, bot) {
  const A = MODE_ART[id], set = SIM_SETS[id] || SIM_SETS.zombies;
  SIM = { id, hy, bot, last: null, time: 0, ag: [], ar: [], st: [], ps: [], sl: [], q: [], spawn: 0, kills: 0, hits: 0, leaps: 0, shake: 0, ramT: 4, wave: 1 };
  SIM.bo = [];
  if (A.wall) {
    const WX = MP.x + 290; SIM.wx = WX; SIM.gy = hy + 136; SIM.gate = { hp: 240, max: 240, inv: 0, shake: 0, calm: 0, rebuild: false };
    const hold = a => { a.hold = true; SIM.ag.push(a); };
    [hy + 52, hy + 86, hy + 120, hy + 154].forEach(y => { hold(simAg(0, 'spear', WX - 40, y)); hold(simAg(0, 'hoplite', WX - 92, y)); });   // 1.ª fila lanceros, 2.ª escuderos
    [hy + 62, hy + 104, hy + 146].forEach(y => SIM.ag.push(simAg(0, 'archer2', WX - 146, y)));                                                    // detrás: arqueros
    for (const c of [[-212, hy + 80], [-212, hy + 128]]) { const a = simAg(0, 'catapult', WX + c[0], c[1]); a.safe = true; a.fixed = true; SIM.ag.push(a); }
    for (const dx of [14, 34, 54, 74]) { const a = simAg(0, 'archer2', WX + dx, hy - 42); a.scl = 1.5; a.safe = true; a.fixed = true; a.hx = a.x; a.hy = a.y; SIM.ag.push(a); }   // arqueros sobre el muro, de cuerpo entero
  } else set.forEach(m => SIM.ag.push(simAg(0, m[0], MP.x + m[1], hy + 34 + (m[2] - 40) / 108 * 118)));
  for (let i = 0; i < (A.alive || 0); i++) simSpawnFoe(i);
}
function simBlood(x, y, n, z) { for (let i = 0; i < n; i++) SIM.ps.push({ x, y, vx: (mrnd() - .5) * 120, vy: -40 - mrnd() * 90, life: .5 + mrnd() * .4, max: .9, col: z ? (mrnd() < .5 ? '#5a7a3a' : '#7a1f1f') : '#9a1f1f', sz: 1.6 + mrnd() * 1.6 }); }
function simDust(x, y, n) { for (let i = 0; i < (n || 10); i++) SIM.ps.push({ x, y, vx: (mrnd() - .5) * 90, vy: -10 - mrnd() * 30, life: .5, max: .5, col: 'rgba(170,160,140,.6)', sz: 3 + mrnd() * 3, grav: 20 }); }
function simHit(a, t, dmg) {
  if (t.hp <= 0) return; if (t.type === 'ram') dmg *= a.arch ? .3 : 1.7; t.hp -= dmg; t.flash = .16; SIM.hits++;
  if (t.type !== 'ram') t.x += a.face * (a.z ? 2 : 5);
  simBlood(t.x, t.y - 28, a.z ? 6 : 8, t.z);
  if (!a.z && !a.arch) SIM.sl.push({ x: a.x + a.face * 26, y: a.y - 30, face: a.face, t: 0 });
  if (t.hp <= 0) { t.dead = .001; t.anim = 0; if (t.z) SIM.kills++; simBlood(t.x, t.y - 20, 10, t.z); }
}
function simShoot(a, t) { const T = .75, ex = t.x + t.vx * T, ey = t.y - 30; SIM.ar.push({ x0: a.x + a.face * 16, y0: a.y - (a.lift || 0) - 44, x1: ex, y1: ey, t: 0, T, tg: t, gy: t.y }); }
function simLeap(a, dt) {
  const L = a.leap; L.t += dt; const u = Math.min(1, L.t / .55); a.x = L.sx + (L.tx - L.sx) * u; a.y = L.sy + (L.ty - L.sy) * u; a.air = Math.sin(u * Math.PI) * 48; a.face = L.tx < L.sx ? -1 : 1; a.moving = true; a.anim += dt * 9;
  if (u >= 1) {
    a.leap = null; a.air = 0; const t = L.tg;
    if (t.hp > 0 && t.knock <= 0 && Math.hypot(t.x - a.x, (t.y - a.y) * 1.6) < 52) { t.knock = 1.7; a.bite = 1.7; a.cd = .25; a.tg = t; simHit(a, t, 12); simDust(a.x, a.y); a.face = t.x < a.x ? -1 : 1; }
    else a.cd = 1.4;
  }
}
function simUpdate(dt, hy, bot) {
  const ag = SIM.ag, A = MODE_ART[SIM.id], bd0 = simBand(), clampY = y => Math.max(bd0[0], Math.min(bd0[1], y)), WX = SIM.wx, GY = SIM.gy;
  SIM.time += dt; SIM.shake = Math.max(0, SIM.shake - dt);
  if (A.waves) SIM.wave = 1 + Math.floor(SIM.time / 24);
  const calm = A.waves && (SIM.time % 24) > 17, want = calm ? 0 : A.waves ? Math.min(9, 4 + SIM.wave) : (A.alive || 0);
  let alive1 = 0, ram = null; for (const a of ag) if (a.side === 1 && a.hp > 0) { if (a.type === 'ram') ram = a; else alive1++; }
  SIM.spawn -= dt; if (alive1 < want && SIM.spawn <= 0) { simSpawnFoe(); SIM.spawn = A.waves ? .6 + mrnd() * .8 : .7 + mrnd() * 1.1; }
  if (A.wall) { SIM.ramT -= dt; if (!ram && SIM.ramT <= 0) { const r = simSpawnFoe(undefined, 'ram'); r.y = GY; SIM.ramT = 16; } }
  for (let i = SIM.q.length - 1; i >= 0; i--) { const q = SIM.q[i]; q.t -= dt; if (q.t <= 0) { const a = simAg(0, q.type, A.wall ? MP.x + 70 : A.charge ? MP.x + 12 : MP.x + 105, A.wall ? hy + 60 + mrnd() * 90 : A.charge ? bd0[0] + mrnd() * (bd0[1] - bd0[0]) : hy + 80 + mrnd() * 60); if (A.wall)  a.hx = q.hx; a.hy = q.hy; a.hold = q.hold; ag.push(a); SIM.q.splice(i, 1); } }
  const G = SIM.gate, TW = 84, breach = G && G.hp <= 0;
  if (G) {
    G.shake = Math.max(0, G.shake - dt); G.inv = Math.max(0, (G.inv || 0) - dt);
    const enemies = ag.filter(o => o.side === 1 && o.hp > 0 && o.type !== 'ram' && o.x < MP.x + MP.w).length > 1;
    if (G.hp <= 0) { G.down = (G.down || 0) + dt; G.calm = enemies ? 0 : G.calm + dt; if (G.calm > 2.4 || G.down > 15) { G.rebuild = true; G.hp = .01; G.calm = 0; G.down = 0; } }
    else if (G.hp < G.max && (G.rebuild || !enemies)) { G.hp = Math.min(G.max, G.hp + (G.rebuild ? 48 : 4) * dt); if (G.hp >= G.max) { G.rebuild = false; G.inv = 3; } }
    if (G.rebuild) for (const a of ag) if (!a.fixed && a.x > WX - 12 && a.x < WX + TW + 18) a.x = a.x < WX + TW / 2 ? WX - 14 : WX + TW + 20;
  }
  const breakGate = () => { for (let i = 0; i < 18; i++) SIM.ps.push({ x: WX + TW + 4, y: GY - 10 - mrnd() * 30, vx: 30 + mrnd() * 120, vy: -50 - mrnd() * 120, life: .9, max: .9, col: i % 3 ? '#7a5230' : '#8a857a', sz: 2 + mrnd() * 3 }); simDust(WX + TW + 6, GY, 18); };
  const hitGate = (n) => { if (G.hp <= 0 || G.inv > 0 || G.rebuild) return; G.hp = Math.max(0, G.hp - n); G.shake = .2; if (G.hp <= 0) breakGate(); };
  const walk = (a, tx, ty, sp) => {
    const dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy) || 1; let nx = a.x + dx / d * sp * dt, ny = clampY(a.y + dy / d * sp * dt * .85);
    if (WX && !a.fixed) { const L = WX - 10, Rr = WX + TW + 16, ok = breach && Math.abs(ny - GY) <= 26; if (!ok) { if (a.x <= L + 2) nx = Math.min(nx, L); else if (a.x >= Rr - 2) nx = Math.max(nx, Rr); else nx = a.x < WX + TW / 2 ? L : Rr; } }
    a.x = nx; a.y = ny; a.face = dx < 0 ? -1 : 1; a.moving = true;
  };
  for (const a of ag) {
    if (dt > 0) a.vx = (a.x - a.px) / dt; a.px = a.x;
    a.flash = Math.max(0, a.flash - dt); a.atk = Math.max(0, a.atk - dt); a.cd -= dt; a.moving = false; a.anim += dt * 1.2;
    if (a.hp <= 0) { a.dead += dt; continue; }
    if (a.knock > 0) { a.knock -= dt; continue; }
    if (a.leap) { simLeap(a, dt); continue; }
    if (a.type === 'ram') {                                    // el ariete se coloca frente a la puerta y la golpea hasta romperla
      const rx = WX + TW + 52;
      if (breach) { if (a.x > WX + TW + 30) walk(a, WX + TW + 30, GY, a.spd); continue; }
      if (a.x > rx + 2) walk(a, rx, GY + 2, a.spd);
      else { a.face = -1; if (a.cd <= 0) { a.atk = .3; a.done = false; a.cd = 1.7; } if (a.atk > 0 && a.atk <= .15 && !a.done) { a.done = true; simDust(WX + TW + 8, GY - 4, 12); hitGate(28); } }
      continue;
    }
    if (a.type === 'catapult') {                               // las catapultas lanzan rocas por encima de la muralla
      let ct = null, cb = 1e9; for (const o of ag) if (o.side === 1 && o.hp > 0 && o.x > WX + 70 && o.x < MP.x + MP.w - 10) { const d = Math.hypot(o.x - a.x, (o.y - a.y) * 1.6); if (d < cb) { cb = d; ct = o; } }
      a.face = 1; if (ct && a.cd <= 0) { a.atk = .4; a.done = false; a.cd = 4 + mrnd() * 1.2; a.tg = ct; }
      if (a.atk > 0 && a.atk <= .2 && !a.done && a.tg && a.tg.hp > 0) { a.done = true; SIM.bo.push({ x0: a.x + 22, y0: a.y - 34, x1: a.tg.x + a.tg.vx * 1.2, y1: a.tg.y, t: 0, T: 1.2 }); }
      continue;
    }
    let tg = null, bd = 1e9;
    for (const o of ag) if (o.side !== a.side && o.hp > 0 && o.x < MP.x + MP.w - 8 && !(a.side === 1 && (o.safe || (WX && !breach && o.x < WX + TW + 4)))) { const d = Math.hypot(o.x - a.x, (o.y - a.y) * 1.6); if (d < bd) { bd = d; tg = o; } }
    const home = Math.hypot(a.x - a.hx, a.y - a.hy);
    if (!tg && a.side === 0) a.hp = Math.min(a.mh, a.hp + 5 * dt);
    if (a.arch) {
      if (tg && bd < 480) { a.face = tg.x < a.x ? -1 : 1; if (a.cd <= 0) { a.atk = .3; a.done = false; a.cd = 1.5 + mrnd() * .8; a.tg = tg; } }
      else if (home > 6) walk(a, a.hx, a.hy, 44);
      if (a.atk > 0 && a.atk <= .15 && !a.done && a.tg && a.tg.hp > 0) { a.done = true; simShoot(a, a.tg); }
      continue;
    }
    if (a.hold && !breach) { if (home > 6) walk(a, a.hx, a.hy, 44); continue; }                       // la infantería espera a que se rompa el muro
    const chase = tg && (a.side === 1 || A.charge || (bd < (a.hold ? 360 : 300) && home < (a.hold ? 380 : 330))), reach = a.z ? 22 : 28;
    if (chase) {
      if (a.z && !a.bite && a.cd <= 0 && bd > 52 && bd < 125 && mrnd() < dt * 2.2 && tg.knock <= 0) { a.leap = { sx: a.x, sy: a.y, tx: tg.x + (a.x > tg.x ? 20 : -20), ty: tg.y, t: 0, tg }; SIM.leaps++; a.tg = tg; continue; }
      if (a.bite > 0) { a.bite -= dt; const bt = a.tg && a.tg.hp > 0 ? a.tg : tg; if (a.cd <= 0) { a.cd = .55; a.atk = .3; a.done = true; simHit(a, bt, 8); } continue; }
      if (bd > reach) walk(a, tg.x, tg.y, a.spd);
      else {
        a.face = tg.x < a.x ? -1 : 1;
        if (a.cd <= 0) { a.atk = .3; a.done = false; a.cd = a.z ? 1.05 : .8; a.tg = tg; }
        if (a.atk > 0 && a.atk <= .15 && !a.done) { a.done = true; const t2 = a.tg && a.tg.hp > 0 ? a.tg : tg; if (Math.hypot(t2.x - a.x, (t2.y - a.y) * 1.6) < reach + 14) simHit(a, t2, a.z ? 9 : a.type === 'general' ? 30 : a.type === 'knight' ? 24 : 17 + mrnd() * 9); }
      }
    } else if (a.side === 0) { if (home > 6) walk(a, a.hx, a.hy, 44); }
    else if (WX) {
      const gx = WX + TW + 38 + (a.v % 4) * 9, gy2 = GY + ((a.v % 5) - 2) * 11;
      if (breach) walk(a, WX - 60, GY, a.spd);
      else if (Math.hypot(a.x - gx, a.y - gy2) > 8) walk(a, gx, gy2, a.spd);
      else { a.face = -1; if (a.cd <= 0) { a.atk = .3; a.done = false; a.cd = .9; } if (a.atk > 0 && a.atk <= .15 && !a.done) { a.done = true; simDust(WX + TW + 8, a.y - 10, 4); hitGate(1.6); } }
    }
    else walk(a, a.x - 60, a.y, a.spd * .6);
  }
  for (let i = ag.length - 1; i >= 0; i--) { const a = ag[i]; if (a.hp <= 0 && a.dead > (a.side ? 4.6 : 4)) { if (a.side === 0) SIM.q.push({ type: a.type, hx: a.hx, hy: a.hy, hold: a.hold, t: 1 }); else if (a.type === 'ram') SIM.ramT = 12; ag.splice(i, 1); } }
  for (let i = SIM.ar.length - 1; i >= 0; i--) {
    const r = SIM.ar[i]; r.t += dt; if (r.t < r.T) continue;
    const t = r.tg; if (t.hp > 0 && Math.hypot(t.x - r.x1, (t.y - 30) - r.y1) < 30) { simHit({ face: r.x1 > r.x0 ? 1 : -1, arch: true }, t, 21); if (t.type !== 'ram') t.x += (r.x1 > r.x0 ? 3 : -3); } else SIM.st.push({ x: r.x1, y: Math.max(r.y1 + 26, r.gy), ang: Math.atan2(30, r.x1 - r.x0), life: 1.6 });
    SIM.ar.splice(i, 1);
  }
  for (let i = SIM.bo.length - 1; i >= 0; i--) {
    const b = SIM.bo[i]; b.t += dt; if (b.t < b.T) continue;
    for (const o of ag) if (o.side === 1 && o.hp > 0 && Math.hypot(o.x - b.x1, (o.y - b.y1) * 1.6) < 54) { simHit({ face: 1, arch: true }, o, 42); if (o.hp > 0 && o.type !== 'ram') o.knock = .9; }
    simDust(b.x1, b.y1, 16); for (let k = 0; k < 7; k++) SIM.ps.push({ x: b.x1, y: b.y1 - 4, vx: (mrnd() - .5) * 140, vy: -60 - mrnd() * 90, life: .7, max: .7, col: '#6a645c', sz: 2 + mrnd() * 3 });
    SIM.bo.splice(i, 1);
  }
  for (let i = SIM.st.length - 1; i >= 0; i--) { SIM.st[i].life -= dt; if (SIM.st[i].life <= 0) SIM.st.splice(i, 1); }
  for (let i = SIM.ps.length - 1; i >= 0; i--) { const p = SIM.ps[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.grav === undefined ? 260 : p.grav) * dt; if (p.life <= 0) SIM.ps.splice(i, 1); }
  for (let i = SIM.sl.length - 1; i >= 0; i--) { SIM.sl[i].t += dt; if (SIM.sl[i].t > .2) SIM.sl.splice(i, 1); }
}
function drawRampart() {          // muralla de frente: cuerpo de piedra, adarve con almenas atrás (los arqueros se ven enteros) y portón que se rompe
  const WX = SIM.wx, hy = SIM.hy, G = SIM.gate, W = 84, yt = hy - 48, yb = hy + 160, fr = Math.max(0, G.hp / G.max), cx = WX + W / 2;
  const R2 = (c, x, y, w, h) => { K.fillStyle = c; K.fillRect(x, y, w, h); };
  let gr = K.createLinearGradient(WX, 0, WX + W, 0); gr.addColorStop(0, '#77746f'); gr.addColorStop(.35, '#a8a49a'); gr.addColorStop(1, '#8d8a82'); R2(gr, WX, yt, W, yb - yt);
  K.strokeStyle = 'rgba(40,36,32,.38)'; K.lineWidth = 1;
  for (let y = yt + 12, r = 0; y < yb; y += 12, r++) { K.beginPath(); K.moveTo(WX, y); K.lineTo(WX + W, y); K.stroke(); for (let x = WX + ((r & 1) ? 12 : 4); x < WX + W; x += 22) { K.beginPath(); K.moveTo(x, y); K.lineTo(x, y + 12); K.stroke(); } }
  R2('rgba(255,255,255,.14)', WX, yt, 5, yb - yt); R2('rgba(0,0,0,.22)', WX + W - 9, yt, 9, yb - yt); R2('rgba(0,0,0,.25)', WX, yb - 14, W, 14);
  for (const y of [hy + 20, hy + 78]) { K.fillStyle = '#16120e'; K.fillRect(WX + 16, y, 3, 14); K.fillRect(WX + W - 19, y, 3, 14); }                     // saeteras
  for (let x = WX - 2; x < WX + W; x += 22) { R2('#bdb8ae', x, yt - 20, 14, 18); R2('rgba(255,255,255,.35)', x, yt - 20, 14, 3); R2('rgba(0,0,0,.3)', x + 10, yt - 20, 4, 18); }   // almenas (detrás de los arqueros)
  R2('#cfcac0', WX - 6, yt - 3, W + 12, 9); R2('rgba(0,0,0,.35)', WX - 6, yt + 6, W + 12, 3); R2('rgba(255,255,255,.4)', WX - 6, yt - 3, W + 12, 2);   // paseo superior
  const gw = 46, gh = 74, gx = cx - gw / 2, sx = G.shake > 0 ? Math.sin(G.shake * 80) * 1.8 : 0;
  R2('#d2cdc2', gx - 8, yb - gh - 12, gw + 16, gh + 12); R2('#e0dbd0', gx - 8, yb - gh - 12, gw + 16, 6);                                           // marco de piedra
  if (G.hp > 0 && fr > .35) {
    K.save(); K.translate(sx, 0); R2('#0d0906', gx, yb - gh, gw, gh); K.fillStyle = '#0d0906'; K.beginPath(); K.arc(cx, yb - gh, gw / 2, Math.PI, 0); K.fill();
    for (const [x0, x1] of [[gx + 2, cx - 1], [cx + 1, gx + gw - 2]]) {
      K.fillStyle = '#7a5230'; K.fillRect(x0, yb - gh + 2, x1 - x0, gh - 2); K.beginPath(); K.arc((x0 + x1) / 2, yb - gh + 2, (x1 - x0) / 2, Math.PI, 0); K.fill();
      K.strokeStyle = 'rgba(30,18,8,.55)'; K.lineWidth = 1; for (let x = x0 + 4; x < x1; x += 5) { K.beginPath(); K.moveTo(x, yb - gh); K.lineTo(x, yb); K.stroke(); }
      for (const z of [16, 50]) R2('#3a3a44', x0, yb - z - 3, x1 - x0, 5);
    }
    K.fillStyle = '#d9b05a'; K.beginPath(); K.arc(cx - 6, yb - 34, 3, 0, 7); K.arc(cx + 6, yb - 34, 3, 0, 7); K.fill();
    if (fr < .75) { K.strokeStyle = 'rgba(20,10,4,.85)'; K.lineWidth = 1.5; for (let i = 0; i < (fr < .5 ? 5 : 3); i++) { let x = gx + 6 + i * 8, y = yb - 12 - i * 9; K.beginPath(); K.moveTo(x, y); for (let k = 1; k < 5; k++) { x += (k % 2 ? 4 : -3); y -= 8; K.lineTo(x, y); } K.stroke(); } }
    K.restore();
  } else {                                                           // portón destrozado: hueco oscuro y escombros
    K.fillStyle = '#0d0906'; K.beginPath(); K.moveTo(gx - 6, yb); K.lineTo(gx - 2, yb - gh + 8); K.quadraticCurveTo(cx, yb - gh - 14, gx + gw + 2, yb - gh + 8); K.lineTo(gx + gw + 6, yb); K.closePath(); K.fill();
    for (let i = 0; i < 14; i++) { const x = gx - 14 + H3(i, 3, 7) * (gw + 28), y = yb - 2 - H3(i, 5, 7) * 14; K.fillStyle = i % 3 ? '#8a857a' : '#5a554c'; K.beginPath(); K.moveTo(x, y); K.lineTo(x + 9, y - 4); K.lineTo(x + 13, y + 3); K.lineTo(x + 3, y + 6); K.closePath(); K.fill(); }
    for (let i = 0; i < 4; i++) { K.strokeStyle = '#7a5230'; K.lineWidth = 2.4; K.beginPath(); K.moveTo(gx + 4 + i * 12, yb - 3 - (i % 2) * 5); K.lineTo(gx + 16 + i * 12, yb - 9 - (i % 2) * 4); K.stroke(); }
  }
  P2 = [[cx - 9, yb - gh - 34], [cx + 9, yb - gh - 34], [cx + 9, yb - gh - 12], [cx - 9, yb - gh - 12]]; K.fillStyle = '#3a58b8'; K.beginPath(); P2.forEach((q, i) => i ? K.lineTo(q[0], q[1]) : K.moveTo(q[0], q[1])); K.closePath(); K.fill(); K.fillStyle = '#6a88e8'; K.fillRect(cx - 9, yb - gh - 34, 4, 22);
}
var P2;
function simDraw(sc) {
  if (SIM.wx) drawRampart();
  const items = SIM.ag.map(a => ({ y: a.y, a }));
  items.sort((p, q) => p.y - q.y);
  for (const it of items) {
    if (it.f) { it.f(); continue; }
    const a = it.a, s = a.scl || sc(a.y), yy = a.y - a.air - a.lift, fade = a.hp <= 0 && a.dead > 3.2 ? Math.max(0, 1 - (a.dead - 3.2) / 1.3) : 1, ease = a.hp <= 0 ? Math.min(1, a.dead / .4) : a.knock > 0 ? (a.knock > 1.4 ? (1.7 - a.knock) / .3 : a.knock < .3 ? a.knock / .3 : 1) : 0;
    K.globalAlpha = fade; E(K, 'rgba(0,0,0,.32)', a.x, a.y - a.lift + 1, 11 * s / 2.2, 3.2 * s / 2.2);
    if (a.z) drawZombie(K, a.x, yy, s * (.94 + ((a.v * 7) % 5) * .04), a.anim * 2.8, a.v, a.face, { atk: a.atk, leap: !!a.leap, bite: a.bite > 0, dead: a.hp <= 0 ? ease : 0, flash: a.flash, moving: a.moving });
    else {
      const e = { type: a.type, team: a.side ? 1 : (S.me || 0), face: a.face, anim: a.anim * (a.moving ? 7 : 1), moving: a.moving, atk: a.atk > 0 ? a.atk : 0, carry: 0, work: false };
      const sz = a.type === 'ram' ? s * .32 : a.type === 'catapult' ? s * .36 : s;
      if (ease > 0) { K.save(); K.translate(a.x, a.y); K.rotate(-a.face * Math.PI / 2 * ease); drawUnit(K, e, 0, 0, sz, false); K.restore(); }
      else drawUnit(K, e, a.x, yy, sz, false);
      if (a.flash > 0) E(K, 'rgba(255,255,255,' + Math.min(.5, a.flash * 3) + ')', a.x, a.y - 30, 9, 22);
    }
    K.globalAlpha = 1;
  }
  for (const b of SIM.bo) {
    const u = b.t / b.T, x = b.x0 + (b.x1 - b.x0) * u, y = b.y0 + (b.y1 - b.y0) * u - Math.sin(u * Math.PI) * 120;
    E(K, 'rgba(0,0,0,.3)', b.x0 + (b.x1 - b.x0) * u, b.y0 + 34 + (b.y1 - b.y0 - 34) * u, 7, 2.4); K.fillStyle = '#4a463f'; K.beginPath(); K.arc(x, y, 7, 0, 7); K.fill(); K.fillStyle = '#8a857a'; K.beginPath(); K.arc(x - 2, y - 2, 3, 0, 7); K.fill();
  }
  for (const r of SIM.st) { K.globalAlpha = Math.min(1, r.life); K.strokeStyle = '#f4ead2'; K.lineWidth = 2; K.beginPath(); K.moveTo(r.x, r.y); K.lineTo(r.x - Math.cos(r.ang) * 12, r.y - Math.sin(r.ang) * 12 - 6); K.stroke(); K.globalAlpha = 1; }
  for (const r of SIM.ar) {
    const u = r.t / r.T, x = r.x0 + (r.x1 - r.x0) * u, y = r.y0 + (r.y1 - r.y0) * u - Math.sin(u * Math.PI) * 70, vx = r.x1 - r.x0, vy = (r.y1 - r.y0) - Math.cos(u * Math.PI) * Math.PI * 70, an = Math.atan2(vy, vx);
    K.strokeStyle = '#f4ead2'; K.lineWidth = 2; K.beginPath(); K.moveTo(x, y); K.lineTo(x - Math.cos(an) * 15, y - Math.sin(an) * 15); K.stroke(); K.strokeStyle = '#aab3c2'; K.lineWidth = 3; K.beginPath(); K.moveTo(x, y); K.lineTo(x + Math.cos(an) * 3, y + Math.sin(an) * 3); K.stroke();
  }
  for (const f of SIM.sl) { const k = f.t / .2; K.strokeStyle = 'rgba(255,255,255,' + (1 - k) + ')'; K.lineWidth = 4 - 3 * k; K.beginPath(); K.arc(f.x - f.face * 18, f.y + 6, 24, f.face > 0 ? -1.1 + k * .5 : Math.PI + .6 - k * .5, f.face > 0 ? .2 + k * .5 : Math.PI + 1.9 - k * .5, f.face < 0); K.stroke(); }
  for (const p of SIM.ps) { K.globalAlpha = Math.max(0, Math.min(1, p.life / (p.max * .6))); K.fillStyle = p.col; K.fillRect(p.x, p.y, p.sz, p.sz); K.globalAlpha = 1; }
}
/* ---------------- Modo práctica: aldeanos construyendo edificios ---------------- */
const BUILD_CYCLE = ['cabin', 'farm', 'store', 'tower', 'barracks', 'mill', 'archery', 'stable'];
function freeInit(hy, bot) {
  const sites = [[MP.x + 190, hy + 78], [MP.x + 420, hy + 128], [MP.x + 650, hy + 84]].map((p, i) => ({ x: p[0], y: p[1], n: i * 2, type: BUILD_CYCLE[i * 2], prog: 0, done: 0 }));
  const vs = []; for (let i = 0; i < 6; i++) vs.push({ id: i, site: i % 3, x: MP.x + 120 + i * 30, y: hy + 150 + (i % 2) * 14, st: 'toSite', t: 0, face: 1, anim: i, moving: false, carry: 0 });
  SIM = { id: 'free', hy, bot, last: null, time: 0, sites, vs, ps: [] };
}
function freeUpdate(dt) {
  SIM.time += dt; const sp = (x, y, n, col) => { for (let i = 0; i < n; i++) SIM.ps.push({ x, y, vx: (mrnd() - .5) * 80, vy: -30 - mrnd() * 60, life: .6, max: .6, col, sz: 2 + mrnd() * 2, grav: 120 }); };
  for (const v of SIM.vs) {
    const st = SIM.sites[v.site], pile = [MP.x + 70, SIM.hy + 160]; v.moving = false; v.anim += dt;
    const go = (tx, ty, sp2) => { const dx = tx - v.x, dy = ty - v.y, d = Math.hypot(dx, dy); if (d < 3) return true; v.x += dx / d * sp2 * dt; v.y += dy / d * sp2 * dt; v.face = dx < 0 ? -1 : 1; v.moving = true; v.anim += dt * 7; return false; };
    const slot = [st.x - 52 + (v.id % 3) * 52, st.y + 14 + ((v.id >> 1) % 2) * 12];
    if (st.done > 0) { v.st = 'toSite'; continue; }
    if (v.st === 'toSite') { if (go(slot[0], slot[1], 52)) { v.st = 'build'; v.t = 3.5 + mrnd() * 2; } }
    else if (v.st === 'build') { v.face = st.x > v.x ? 1 : -1; v.t -= dt; v.anim += dt * 4; st.prog += dt * .052; if (mrnd() < dt * 5) sp(v.x + v.face * 10, v.y - 18, 2, '#e8d9a0'); if (v.t <= 0) v.st = 'toPile'; }
    else if (v.st === 'toPile') { if (go(pile[0], pile[1], 56)) { v.st = 'back'; v.carry = 1; } }
    else if (v.st === 'back') { if (go(slot[0], slot[1], 46)) { v.carry = 0; st.prog += .04; v.st = 'build'; v.t = 3 + mrnd() * 2; } }
  }
  for (const st of SIM.sites) {
    if (st.done > 0) { st.done -= dt; if (st.done <= 0) { st.n++; st.type = BUILD_CYCLE[st.n % BUILD_CYCLE.length]; st.prog = 0; } continue; }
    if (st.prog >= 1) { st.prog = 1; st.done = 3.8; for (let i = 0; i < 26; i++) SIM.ps.push({ x: st.x + (mrnd() - .5) * 90, y: st.y - mrnd() * 30, vx: (mrnd() - .5) * 120, vy: -60 - mrnd() * 90, life: .9, max: .9, col: mrnd() < .5 ? '#ffe27a' : '#fff', sz: 2 + mrnd() * 2, grav: 160 }); }
  }
  for (let i = SIM.ps.length - 1; i >= 0; i--) { const p = SIM.ps[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.grav === undefined ? 260 : p.grav) * dt; if (p.life <= 0) SIM.ps.splice(i, 1); }
}
function freeDraw(sc) {
  const items = [], ok = S.pl && S.pl[S.me || 0];
  if (ok) for (const st of SIM.sites) items.push({ y: st.y, f: () => {
    const b = { type: st.type, team: S.me || 0, built: st.done > 0, prog: Math.min(1, st.prog), x: 0, y: 0, hp: 1, flash: 0, w: BDEF[st.type].w, h: BDEF[st.type].h }, k = 1.7;
    K.save(); K.translate(st.x, st.y); K.scale(k, k);
    if (st.done > 0) { drawBldSprite(K, b, 0, 0, 1); const gl = Math.min(1, st.done / 3.8); K.globalAlpha = gl * .25; K.fillStyle = '#ffe27a'; K.beginPath(); K.ellipse(0, -20, 46, 34, 0, 0, 7); K.fill(); K.globalAlpha = 1; } else drawBldConstruct(K, b, 0);
    K.restore();
    if (st.done <= 0) { K.fillStyle = '#080a14'; K.fillRect(st.x - 31, st.y + 5, 62, 7); K.fillStyle = '#e6c14a'; K.fillRect(st.x - 29, st.y + 7, 58 * Math.min(1, st.prog), 3); }
  } });
  for (const v of SIM.vs) items.push({ y: v.y, f: () => { const s = sc(v.y); E(K, 'rgba(0,0,0,.3)', v.x, v.y + 1, 11 * s / 2.2, 3.2 * s / 2.2);
    drawUnit(K, { type: 'villager', team: S.me || 0, face: v.face, anim: v.anim, moving: v.moving, atk: 0, carry: v.carry ? 10 : 0, carryT: 'tree', work: v.st === 'build', ord: { t: 'build' } }, v.x, v.y, s, false); } });
  items.push({ y: SIM.hy + 168, f: () => { for (let i = 0; i < 6; i++) { const x = MP.x + 50 + (i % 3) * 22, y = SIM.hy + 164 - ((i / 3) | 0) * 9; K.fillStyle = '#4a2f16'; K.fillRect(x - 11, y - 4, 22, 8); K.fillStyle = '#c9a469'; K.beginPath(); K.ellipse(x + 11, y, 3, 4, 0, 0, 7); K.fill(); } } });
  items.sort((p, q) => p.y - q.y).forEach(it => it.f());
  for (const p of SIM.ps) { K.globalAlpha = Math.max(0, Math.min(1, p.life / (p.max * .6))); K.fillStyle = p.col; K.fillRect(p.x, p.y, p.sz, p.sz); K.globalAlpha = 1; }
}
function modeIcon(id, cx, cy) {                           // iconos sencillos de cada modo para las tarjetas
  K.save(); K.translate(cx, cy);
  K.fillStyle = '#10142a'; K.beginPath(); K.arc(0, 0, 30, 0, 7); K.fill(); K.strokeStyle = '#c9a24a'; K.lineWidth = 3; K.stroke();
  K.lineCap = 'round';
  if (id === 'skirmish') { K.strokeStyle = '#e6ebf4'; K.lineWidth = 4; K.beginPath(); K.moveTo(-14, -14); K.lineTo(14, 14); K.moveTo(14, -14); K.lineTo(-14, 14); K.stroke(); K.strokeStyle = '#c9a24a'; K.lineWidth = 4; K.beginPath(); K.moveTo(-18, 8); K.lineTo(-8, 18); K.moveTo(18, 8); K.lineTo(8, 18); K.stroke(); }
  else if (id === 'survival') { K.fillStyle = '#c9ced9'; K.beginPath(); K.moveTo(-14, -16); K.lineTo(14, -16); K.lineTo(14, 2); K.quadraticCurveTo(14, 14, 0, 20); K.quadraticCurveTo(-14, 14, -14, 2); K.closePath(); K.fill(); K.fillStyle = '#3552a8'; K.fillRect(-14, -16, 14, 18); K.strokeStyle = '#e6c14a'; K.lineWidth = 2; K.stroke(); }
  else if (id === 'zombies') { K.fillStyle = '#9ec48a'; K.beginPath(); K.arc(0, -3, 16, 0, 7); K.fill(); K.fillRect(-9, 6, 18, 11); K.fillStyle = '#10142a'; K.beginPath(); K.arc(-6, -4, 4.4, 0, 7); K.arc(6, -4, 4.4, 0, 7); K.fill(); K.fillStyle = '#e8d34a'; K.fillRect(-7, -5, 2.4, 2.4); K.fillRect(5, -5, 2.4, 2.4); K.fillStyle = '#10142a'; for (let i = -2; i <= 2; i++) K.fillRect(i * 3.4 - 1, 8, 2, 8); K.fillRect(-1, 1, 2, 4); }
  else { K.fillStyle = '#d8c9a0'; K.fillRect(-14, -2, 28, 18); K.fillStyle = '#b8452e'; K.beginPath(); K.moveTo(-19, -1); K.lineTo(0, -18); K.lineTo(19, -1); K.closePath(); K.fill(); K.fillStyle = '#5a3b1c'; K.fillRect(-4, 6, 8, 10); K.fillStyle = '#e8c26a'; K.fillRect(-12, 3, 6, 6); }
  K.restore();
}
function drawModeArt(id, t) {
  const A = MODE_ART[id] || MODE_ART.skirmish, hy = MP.y + 200, bot = MP.y + MP.h;
  K.save(); K.beginPath(); K.rect(MP.x, MP.y, MP.w, MP.h); K.clip();
  let gr = K.createLinearGradient(0, MP.y, 0, hy); A.sky.forEach((c2, i) => gr.addColorStop(i / (A.sky.length - 1), c2)); K.fillStyle = gr; K.fillRect(MP.x, MP.y, MP.w, hy - MP.y + 2);
  if (A.stars) for (let i = 0; i < 46; i++) { K.fillStyle = 'rgba(255,255,240,' + (.35 + .5 * Math.abs(Math.sin(t * 1.3 + i))) + ')'; K.fillRect(MP.x + H3(i, 1, 4) * MP.w, MP.y + H3(i, 2, 4) * 150, 2, 2); }
  const ox = MP.x + 610, oy = MP.y + 78; K.fillStyle = A.glow; K.beginPath(); K.arc(ox, oy, 84, 0, 7); K.fill(); K.beginPath(); K.arc(ox, oy, 58, 0, 7); K.fill();
  K.fillStyle = A.orb; K.beginPath(); K.arc(ox, oy, 34, 0, 7); K.fill(); if (A.stars) { K.fillStyle = 'rgba(150,150,140,.35)'; for (const q of [[-10, -8, 7], [9, 6, 9], [-4, 14, 5]]) { K.beginPath(); K.arc(ox + q[0], oy + q[1], q[2] * .6, 0, 7); K.fill(); } }
  K.fillStyle = A.stars ? 'rgba(20,10,30,.55)' : 'rgba(255,255,255,.35)'; for (let i = 0; i < 4; i++) { const cx = MP.x + ((i * 230 + t * 6) % (MP.w + 200)) - 100, cy = MP.y + 40 + i * 34; K.beginPath(); K.ellipse(cx, cy, 90, 13, 0, 0, 7); K.ellipse(cx + 40, cy - 6, 60, 12, 0, 0, 7); K.fill(); }
  K.fillStyle = A.stars ? '#150f22' : 'rgba(70,100,80,.55)'; K.beginPath(); K.moveTo(MP.x, hy); for (let x = 0; x <= MP.w; x += 24) K.lineTo(MP.x + x, hy - 34 - Math.sin(x * .011) * 20 - Math.sin(x * .031) * 8); K.lineTo(MP.x + MP.w, hy); K.fill();
  if (A.stars) { K.strokeStyle = '#0c0816'; K.lineWidth = 3; for (const tx of [250, 360, 560, 690]) { const bx = MP.x + tx, by = hy - 4; K.beginPath(); K.moveTo(bx, by); K.lineTo(bx + 2, by - 50); K.moveTo(bx + 1, by - 26); K.lineTo(bx + 16, by - 44); K.moveTo(bx + 1, by - 34); K.lineTo(bx - 14, by - 52); K.stroke(); } }
  K.fillStyle = A.stars ? '#0b0a18' : '#4d5a6e'; const cx0 = MP.x + 30;                       // castillo lejano con ventanas encendidas
  K.fillRect(cx0, hy - 78, 34, 80); K.fillRect(cx0 + 46, hy - 58, 56, 60); K.fillRect(cx0 + 112, hy - 94, 32, 96);
  for (const tx of [cx0 - 2, cx0 + 110]) { K.beginPath(); K.moveTo(tx, hy - (tx === cx0 - 2 ? 78 : 94)); K.lineTo(tx + 19, hy - (tx === cx0 - 2 ? 108 : 124)); K.lineTo(tx + 38, hy - (tx === cx0 - 2 ? 78 : 94)); K.fill(); }
  K.fillStyle = A.stars ? '#e8b44a' : '#f6e6a0'; for (const q of [[10, -56], [10, -36], [60, -40], [80, -26], [122, -70], [122, -48]]) K.fillRect(cx0 + q[0], hy + q[1], 8, 10);
  gr = K.createLinearGradient(0, hy, 0, bot); gr.addColorStop(0, A.ground[0]); gr.addColorStop(1, A.ground[1]); K.fillStyle = gr; K.fillRect(MP.x, hy, MP.w, bot - hy);
  for (let i = 0; i < 70; i++) { K.fillStyle = H3(i, 5, 9) > .5 ? 'rgba(0,0,0,.14)' : 'rgba(255,255,255,.06)'; K.fillRect(MP.x + H3(i, 1, 9) * MP.w, hy + 6 + H3(i, 2, 9) * (bot - hy), 3 + H3(i, 3, 9) * 8, 1.6); }
  const sc = y => (1.9 + (y - hy) / (bot - hy) * 1.15) * (A.k || 1);
  if (!SIM || SIM.id !== id) { if (id === 'free') freeInit(hy, bot); else simInit(id, hy, bot); }
  const dt = SIM.last == null ? 0 : Math.min(.05, Math.max(0, t - SIM.last)); SIM.last = t;
  if (id === 'free') { freeUpdate(dt); freeDraw(sc); } else { simUpdate(dt, hy, bot); simDraw(sc); }
  if (A.waves) { txt('OLEADA ' + SIM.wave, MP.x + 20, MP.y + 36, 26, '#ffe27a', 'left'); txt('Arqueros en el adarve, catapultas y la puerta', MP.x + 20, MP.y + 58, 15, '#f4ead2', 'left', false); }
  if (A.charge) for (const [fx, col] of [[MP.x + 40, '#3a58b8'], [MP.x + MP.w - 40, '#b83a3a']]) { K.strokeStyle = '#4a2f16'; K.lineWidth = 3; K.beginPath(); K.moveTo(fx, hy + 160); K.lineTo(fx, hy + 90); K.stroke(); K.fillStyle = col; K.beginPath(); const w2 = Math.sin(t * 3 + fx) * 3; K.moveTo(fx, hy + 90); K.lineTo(fx + (fx < MP.x + 300 ? 30 : -30), hy + 96 + w2); K.lineTo(fx, hy + 112); K.fill(); }
  for (const tx of [MP.x + 420, MP.x + 360]) { const ty = hy + 118, fl = 6 + Math.sin(t * 17 + tx) * 1.6; K.fillStyle = '#4a2f16'; K.fillRect(tx - 2, ty - 40, 4, 40); K.fillStyle = 'rgba(255,170,60,.22)'; K.beginPath(); K.arc(tx, ty - 46, 38, 0, 7); K.fill(); K.fillStyle = '#ff9a2a'; K.beginPath(); K.ellipse(tx, ty - 47, fl * .8, fl * 1.4, 0, 0, 7); K.fill(); K.fillStyle = '#ffe27a'; K.beginPath(); K.ellipse(tx, ty - 45, fl * .4, fl * .8, 0, 0, 7); K.fill(); }
  for (let i = 0; i < 4; i++) { K.fillStyle = 'rgba(210,220,235,' + A.fog + ')'; K.beginPath(); K.ellipse(MP.x + ((i * 260 + t * 14) % (MP.w + 300)) - 150, hy + 40 + i * 52, 200, 20, 0, 0, 7); K.fill(); }
  if (A.stars) for (let i = 0; i < 22; i++) { K.fillStyle = 'rgba(255,170,70,' + (.3 + .5 * H3(i, 9, 9)) + ')'; K.fillRect(MP.x + (H3(i, 1, 8) * MP.w + t * 8) % MP.w, MP.y + ((H3(i, 2, 8) * 360 - t * 22) % 360 + 360) % 360 + 60, 2, 2); }
  const vg = K.createRadialGradient(MP.x + MP.w / 2, MP.y + MP.h / 2, 120, MP.x + MP.w / 2, MP.y + MP.h / 2, 480); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); K.fillStyle = vg; K.fillRect(MP.x, MP.y, MP.w, MP.h);
  const g2 = GM.find(m => m.id === id) || GM[0], bg = K.createLinearGradient(0, bot - 92, 0, bot); bg.addColorStop(0, 'rgba(6,8,18,0)'); bg.addColorStop(.35, 'rgba(6,8,18,.82)'); bg.addColorStop(1, 'rgba(6,8,18,.95)'); K.fillStyle = bg; K.fillRect(MP.x, bot - 92, MP.w, 92);
  txt(g2.name, MP.x + 22, bot - 42, 36, '#ffe27a', 'left'); txt(g2.d.join(' '), MP.x + 22, bot - 14, 17, '#f4ead2', 'left', false);
  A.tags.forEach((tg, i) => { const w = 14 + tg.length * 9.6, x = MP.x + MP.w - 16 - A.tags.slice(i).reduce((s, q) => s + 14 + q.length * 9.6 + 8, 0) + 8; K.fillStyle = id === 'zombies' ? '#5a1f26' : '#1d2a5a'; K.fillRect(x, bot - 48, w, 26); K.strokeStyle = '#c9a24a'; K.lineWidth = 1.5; K.strokeRect(x + .5, bot - 47.5, w - 1, 25); txt(tg, x + w / 2, bot - 29, 14, '#ffe27a', 'center', false); });
  K.restore();
  K.fillStyle = '#080a14'; K.fillRect(MP.x - 5, MP.y - 5, MP.w + 10, 5); K.fillRect(MP.x - 5, MP.y + MP.h, MP.w + 10, 5); K.fillRect(MP.x - 5, MP.y, 5, MP.h); K.fillRect(MP.x + MP.w, MP.y, 5, MP.h);
  K.strokeStyle = '#c9a24a'; K.lineWidth = 3; K.strokeRect(MP.x - 1.5, MP.y - 1.5, MP.w + 3, MP.h + 3);
  for (const q of [[MP.x, MP.y], [MP.x + MP.w, MP.y], [MP.x, MP.y + MP.h], [MP.x + MP.w, MP.y + MP.h]]) { K.fillStyle = '#e0bc5a'; K.beginPath(); K.arc(q[0], q[1], 6, 0, 7); K.fill(); K.fillStyle = '#080a14'; K.beginPath(); K.arc(q[0], q[1], 2.4, 0, 7); K.fill(); }
}
function drawModesScreen() {
  txt('ELIGE TU TIPO DE JUEGO', 640, 74, 46, '#f4ead2', 'center'); txt('Cada modo cambia la forma de ganar la partida', 640, 106, 20, '#ffe27a', 'center');
  GM.forEach((g2, i) => {
    const r = MC(i), sel = CFG.gm === g2.id, hov = inR(r.x, r.y, r.w, r.h); if (hov) menuHover = true;
    K.fillStyle = '#080a14'; K.fillRect(r.x - 3, r.y - 3, r.w + 6, r.h + 6);
    const gr = K.createLinearGradient(r.x, 0, r.x + r.w, 0); gr.addColorStop(0, sel ? '#3a5aa8' : hov ? '#2b3560' : '#1d2342'); gr.addColorStop(1, sel ? '#243e7c' : '#161b34'); K.fillStyle = gr; K.fillRect(r.x, r.y, r.w, r.h);
    K.fillStyle = 'rgba(255,255,255,.12)'; K.fillRect(r.x, r.y, r.w, 3);
    if (sel) { K.strokeStyle = '#ffd34a'; K.lineWidth = 3; K.strokeRect(r.x + 1.5, r.y + 1.5, r.w - 3, r.h - 3); K.fillStyle = '#ffd34a'; K.beginPath(); K.moveTo(r.x + r.w + 4, r.y + r.h / 2 - 12); K.lineTo(r.x + r.w + 18, r.y + r.h / 2); K.lineTo(r.x + r.w + 4, r.y + r.h / 2 + 12); K.fill(); }
    modeIcon(g2.id, r.x + 48, r.y + r.h / 2);
    txt(g2.name, r.x + 94, r.y + 38, 25, sel ? '#ffe27a' : '#f4ead2', 'left'); txt(g2.d[0], r.x + 94, r.y + 60, 14, '#cfc3a6', 'left', false); txt(g2.d[1], r.x + 94, r.y + 78, 14, '#cfc3a6', 'left', false);
  });
  drawModeArt(CFG.gm, S.time);
  menuBtn('CONTINUAR', 1022, 594, 206, 54, { gold: true, size: 24 });
  txt('1-' + GM.length + ': elegir · Enter: continuar · Esc: volver', 640, 706, 15, '#cfc3a6', 'center', false);
}
function modesClick() {
  GM.forEach((g2, i) => { const r = MC(i); if (inR(r.x, r.y, r.w, r.h)) { if (CFG.gm !== g2.id) sfx('click'); CFG.gm = g2.id; } });
  if (inR(1022, 594, 206, 54)) toMenu('play');
}
