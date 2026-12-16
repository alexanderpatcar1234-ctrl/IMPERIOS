'use strict';
/* ---------------- funciones de niebla de guerra ---------------- */
function fogStateAt(x, y) {
  if (!fogGrid) return 2;
  const c = clamp(Math.floor(x / FOG_TILE), 0, FOG_N - 1);
  const r = clamp(Math.floor(y / FOG_TILE), 0, FOG_N - 1);
  return fogGrid[r][c];
}
function updateFog() {
  if (!fogGrid) return;
  if (S.reveal) { for (const row of fogGrid) row.fill(2); return; }
  for (let r = 0; r < FOG_N; r++) {
    for (let c = 0; c < FOG_N; c++) {
      if (fogGrid[r][c] === 2) fogGrid[r][c] = 1;
    }
  }
  const reveal = (x, y, rad) => {
    const minC = Math.max(0, Math.floor((x - rad) / FOG_TILE));
    const maxC = Math.min(FOG_N - 1, Math.floor((x + rad) / FOG_TILE));
    const minR = Math.max(0, Math.floor((y - rad) / FOG_TILE));
    const maxR = Math.min(FOG_N - 1, Math.floor((y + rad) / FOG_TILE));
    const r2 = rad * rad;
    for (let r = minR; r <= maxR; r++) {
      const cy = (r + 0.5) * FOG_TILE - y;
      for (let c = minC; c <= maxC; c++) {
        const cx = (c + 0.5) * FOG_TILE - x;
        if (cx * cx + cy * cy <= r2) fogGrid[r][c] = 2;
      }
    }
  };
  for (const u of S.units) {
    if (!foe(u.team, S.me) && u.hp > 0) reveal(u.x, u.y, DEF[u.type].sight + 50);
  }
  for (const b of S.blds) {
    if (!foe(b.team, S.me) && b.hp > 0) reveal(b.x, b.y, b.type === 'castle' ? 360 : b.type === 'tower' ? 310 : 240);
  }
}

function mkUnit(type, team, x, y) {
  const d = DEF[type];
  return { kind: 'u', id: ++uid, type, team, x, y, hp: d.hp, maxhp: d.hp, face: x > WORLD / 2 ? -1 : 1, ord: null,
    cd: 0, anim: rnd() * 6, moving: false, atk: 0, carry: 0, carryT: null, selected: false, gt: 0, scan: 0, work: false };
}
function mkB(type, team, x, y, built) {
  const d = BDEF[type]; if (built === undefined) built = true;
  return { kind: 'b', id: ++uid, type, team, x, y, w: d.w, h: d.h, hp: built ? d.hp : d.hp * 0.1, maxhp: d.hp, built, prog: built ? 1 : 0,
    q: [], cd: 0, flash: 0, rally: null, selected: false, gar: [], open: 0 };
}
function spawn(type, team, x, y) { const e = mkUnit(type, team, x, y); S.units.push(e); return e; }

const SPOTS = {
  SW: { x: 430, y: WORLD - 430, cabin: [-120, 20], barr: [240, 0], res: [1, -1], side: 1 },
  NW: { x: 430, y: 430, cabin: [120, 20], barr: [240, 0], res: [1, 1], side: 1 },
  SE: { x: WORLD - 430, y: WORLD - 430, cabin: [120, 20], barr: [-240, 0], res: [-1, -1], side: -1 },
  NE: { x: WORLD - 430, y: 430, cabin: [-120, 20], barr: [-240, 0], res: [-1, 1], side: -1 },
  W: { x: 300, y: 1600, cabin: [-120, 20], barr: [30, 180], res: [1, -1], side: 1 },
  E: { x: WORLD - 300, y: 1600, cabin: [120, 20], barr: [-30, 180], res: [-1, -1], side: -1 }
};
const soloPlayers = () => [
  { spot: 'SW', ally: 0, name: 'Tú' },
  { spot: 'NE', ally: 1, name: 'El Barón Corvo', bot: { t: 3, k: 0, n: 0, atk: 240 } },
  { spot: 'NW', ally: 0, name: 'La Dama Sayra', bot: { t: 2, k: 4, n: 2, atk: 300 } },
  { spot: 'SE', ally: 1, name: 'El General Brunco', bot: { t: 4, k: 2, n: 1, atk: 285 } }
];
function newGame(mode, cfg) {
  if (typeof roadTiles !== "undefined") { roadTiles.clear(); roadSig = ""; fogDirty = true; miniSeed = ""; }
  uid = 0;
  const online = !!cfg && !cfg.local, setup = cfg || { seed: (Math.random() * 1e9) | 0, me: 0, players: buildSolo(), diff: CFG.diff, theme: CFG.map };
  lastSetup = online ? null : setup;
  TH = THEMES[setup.theme] || THEMES.pradera; grassPat = null; if (typeof groundTiles !== 'undefined') groundTiles.clear();
  rngState = setup.seed | 0;
  fogGrid = Array.from({ length: FOG_N }, () => Array(FOG_N).fill(0));

  S = { mode, units: [], blds: [], res: [], projs: [], texts: [], corpses: [], fx: [], time: 0,
    me: setup.me, cur: setup.me, pl: [], bots: [], online,
    sel: [], cam: 0, camY: 0, zoom: 1, walls: [],
    cmd: null, placing: null, msg: '', msgT: 0, wave: 0, nextWave: 0, alert: null, alertT: -99,
    drag: null, mute: S ? S.mute : false, result: null, menuT: 0 };
  // Los recursos, la edad y la formación son de quien está actuando
  for (const key of ['wood', 'gold', 'stone', 'meat', 'age', 'formation'])
    Object.defineProperty(S, key, { get() { return this.pl[this.cur][key]; }, set(v) { this.pl[this.cur][key] = v; } });
  S.gm = online ? 'skirmish' : CFG.gm; S.diff = setup.diff; S.theme = setup.theme || 'pradera';
  const D = DIFF[S.diff];
  setup.players.forEach((q, i) => {
    const sp = SPOTS[q.spot], rm = online || q.bot ? 1 : D.res * (S.gm === 'free' ? 3 : S.gm === 'zombies' ? 1.5 : 1);
    const pl = { id: i, team: i, ally: q.ally, name: q.name, dead: false, spot: sp, baseX: sp.x, baseY: sp.y, side: sp.side, formation: 'block', age: 1,
      wood: Math.round(300 * rm), gold: Math.round(180 * rm), stone: Math.round(120 * rm), meat: Math.round(80 * rm),
      bot: !!q.bot, civ: q.civ || 'lobo', hpMul: 1, t: 3, k: i, n: i, atk: 0, raids: 0, up: { atk: 0, arm: 0, rng: 0, eco: 0, sge: 0 } };
    if (q.bot) { Object.assign(pl, q.bot, { bot: true }); pl.bd = q.bd || S.diff; pl.atk = S.gm === 'free' ? 1e9 : q.bot.atk * DIFF[pl.bd].gap; S.bots.push(pl); }
    S.pl.push(pl);
  });
  // En un jugador la dificultad cambia la vida de los enemigos; en multijugador, la de los bots
  for (const pl of S.pl) if (online ? pl.bot : pl.ally !== S.pl[0].ally) pl.hpMul = DIFF[pl.bd || S.diff].hp;

  for (const pl of S.pl) {
    const sp = pl.spot;
    S.blds.push(mkB('castle', pl.team, sp.x, sp.y), mkB('cabin', pl.team, sp.x + sp.cabin[0], sp.y + sp.cabin[1]), mkB('barracks', pl.team, sp.x + sp.barr[0], sp.y + sp.barr[1]));
  }

  // Generación geográfica de recursos: bosques densos, canteras y manadas
  const addNode = (rtype, x, y, amount, scale) => {
    S.res.push({ kind: 'r', id: ++uid, rtype, x, y, homeX: x, homeY: y, amt: amount, max: amount, respawnAt: 0,
      s: scale || 1, shake: 0, roamT: rand(.5, 3), roamX: x, roamY: y, moving: false });
  };
  const occ = new Map(), ck = (x, y) => Math.floor(x / 50) + ',' + Math.floor(y / 50);
  const addFill = (rtype, x, y, amount, scale) => {
    addNode(rtype, x, y, amount, scale);
    const r = S.res[S.res.length - 1], k = ck(x, y); (occ.get(k) || occ.set(k, []).get(k)).push(r);
  };
  const blocked = (x, y) => {
    if (x < 60 || x > WORLD - 60 || y < B0 + 20 || y > B1 - 20) return true;
    if (cliffAt(x, y) || (plateauAt(x, y) && Math.abs(x - plateauAt(x, y).x) < RAMP_HALF + 10)) return true;
    if (Math.abs(x - riverCenterX(y)) < 110) return true; // No poner recursos dentro o pegados al río
    for (const b of S.blds) if (Math.abs(x - b.x) < b.w / 2 + 80 && Math.abs(y - b.y) < b.h + 70) return true;
    const cx = Math.floor(x / 50), cy = Math.floor(y / 50);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const list = occ.get((cx + i) + ',' + (cy + j)); if (!list) continue;
      for (const r of list) if (Math.hypot(r.x - x, r.y - y) < 32) return true;
    }
    return false;
  };

  // Recursos iniciales garantizados cerca de cada base
  const startRes = (cx, cy, dxSign, dySign) => {
    const put = (t, dx, dy, amt, sc) => {
      const rx = clamp(cx + dxSign * dx, 80, WORLD - 80), ry = clamp(cy + dySign * dy, B0 + 30, B1 - 30);
      if (!isWater(rx, ry) && !cliffAt(rx, ry) && !S.blds.some(b => Math.abs(rx - b.x) < b.w / 2 + 12 && Math.abs(ry - b.y) < 30)) addFill(t, rx, ry, amt, sc);
    };
    [[140, -60], [180, -30], [210, -70], [160, 40], [220, 20], [250, -20]].forEach(([dx, dy]) => put('tree', dx, dy, 65, rand(.95, 1.2)));
    put('mine', 280, -110, 1400); put('stone', 330, -70, 1200);
    put('animal', 190, 95, 50); put('animal', 235, 115, 50);
  };
  // Las 4 esquinas siempre tienen recursos; los puestos del medio solo si alguien los usa
  for (const name of ['SW', 'NW', 'SE', 'NE', 'W', 'E']) {
    const sp = SPOTS[name];
    if (name.length === 2 || S.pl.some(pl => pl.spot === sp)) startRes(sp.x, sp.y, sp.res[0], sp.res[1]);
  }

  // 10 Bosques densos repartidos por ambos lados del río
  const forestCenters = [
    [350, 1150], [950, 750], [1050, 1600], [950, 2450], [420, 2050],
    [2850, 1150], [2250, 750], [2150, 1600], [2250, 2450], [2780, 2050]
  ];
  for (const [fx, fy] of forestCenters) {
    for (let i = 0; i < 24; i++) {
      const ang = rand(0, TAU), dist = rand(15, 220);
      const x = fx + Math.cos(ang) * dist, y = fy + Math.sin(ang) * dist;
      if (!blocked(x, y)) addFill('tree', x, y, 60, rand(.9, 1.25));
    }
  }

  // Minerales al azar: cada partida reparte canteras de oro y piedra por el mapa (mitad oeste y reflejo en el este para que sea justo)
  const nCl = 5 + (rand(0, 3) | 0), clusters = [];
  for (let tries = 0; clusters.length < nCl && tries < 600; tries++) {
    const qx = rand(150, WORLD / 2 - 120), qy = rand(B0 + 120, B1 - 120);
    if (blocked(qx, qy) || S.pl.some(pl => Math.hypot(pl.baseX - qx, pl.baseY - qy) < 330) || clusters.some(q => Math.hypot(q[0] - qx, q[1] - qy) < 340)) continue;
    clusters.push([qx, qy]);
    const n = 3 + (rand(0, 3) | 0);
    for (let i = 0; i < n; i++) {
      const ang = rand(0, TAU), dist = rand(25, 95), x = qx + Math.cos(ang) * dist, y = qy + Math.sin(ang) * dist;
      const gold = i === 0 ? true : i === 1 ? false : rand(0, 1) < .5, amt = Math.round(gold ? rand(1000, 1400) : rand(900, 1200)), rt = gold ? 'mine' : 'stone';
      if (!blocked(x, y)) addFill(rt, x, y, amt);
      if (!blocked(WORLD - x, y)) addFill(rt, WORLD - x, y, amt);
    }
  }

  // Bosques densos: grupos de árboles repartidos al azar por el mapa, lejos de las bases
  for (let gv = 0, tries = 0, nG = 12 + (rand(0, 5) | 0); gv < nG && tries < 500; tries++) {
    const gx = rand(120, WORLD - 120), gy = rand(B0 + 60, B1 - 40);
    if (blocked(gx, gy) || S.pl.some(pl => Math.hypot(pl.baseX - gx, pl.baseY - gy) < 300)) continue;
    gv++; const n = 22 + (rand(0, 18) | 0), R0 = rand(70, 140);
    for (let i = 0; i < n; i++) { const an = rand(0, TAU), dd = Math.sqrt(rand(0, 1)) * R0, x = gx + Math.cos(an) * dd, y = gy + Math.sin(an) * dd * .7; if (!blocked(x, y)) addFill('tree', x, y, 55, rand(.95, 1.3)); }
  }
  // Oro en las mesetas pequeñas
  for (const p of PLATEAUS) if (p.rx < 170) for (const dx of [-82, 82]) if (!blocked(p.x + dx, p.y)) addFill('mine', p.x + dx, p.y, 1200);

  // Manadas de venados en claros de pradera
  const herdCenters = [
    [760, 1150], [780, 2050], [1250, 1150], [1250, 2050],
    [2440, 1150], [2420, 2050], [1950, 1150], [1950, 2050]
  ];
  for (const [hx, hy] of herdCenters) {
    for (let i = 0; i < 3; i++) {
      const x = hx + rand(-65, 65), y = hy + rand(-65, 65);
      if (!blocked(x, y)) addFill('animal', x, y, 50);
    }
  }

  // Árboles dispersos suaves para dar vida al paisaje
  for (let i = 0; i < 90; i++) {
    const x = rand(120, WORLD - 120), y = rand(B0 + 40, B1 - 40);
    if (!blocked(x, y)) addFill('tree', x, y, 55, rand(.85, 1.15));
  }

  // Todos empiezan igual: 3 aldeanos y 2 lanceros
  for (const pl of S.pl) {
    for (let i = 0; i < 3; i++) {
      const v = spawn('villager', pl.team, pl.baseX - 30 + i * 16, pl.baseY + 28);
      const kind = pl.bot ? ['tree', 'mine', 'animal'][i] : 'tree', t = nearestRes(v, kind, v.x);
      if (t) v.ord = { t: 'gather', r: t, kind };
    }
    for (let i = 0; i < 2; i++) spawn('spear', pl.team, pl.baseX + pl.side * (65 + i * 15), pl.baseY + 30);
  }
  for (const e of S.units) e.hp = e.maxhp = Math.round(e.maxhp * S.pl[e.team].hpMul);

  if (S.gm === 'zombies' && !online) zombieInit();
  const home = S.pl[S.me];
  S.cam = clamp(home.baseX - W * 0.45, 0, WORLD - W);
  S.camY = clampY(home.baseY - PANEL / 4);
  updateFog();
}

/* ---------------- utilidades de juego ---------------- */
function msg(s) { if (S.cur !== S.me) return; S.msg = s; S.msgT = 3; }
function researchUp(b, kind) {          // mejoras de daño y armadura (cuartel) y de alcance (arquería)
  const P = S.pl[b.team], ok = (b.type === 'barracks' && (kind === 'atk' || kind === 'arm')) || (b.type === 'archery' && kind === 'rng') || b.type === 'smith', me = b.team === S.cur;
  if (!ok || !b.built || !P || !P.up) return false;
  const lv = P.up[kind];
  if (lv >= 3) { if (me) msg('Esa mejora ya está al máximo'); return false; }
  if (lv >= P.age) { if (me) msg('Necesitas avanzar a la Edad ' + (lv + 1) + ' para el nivel ' + (lv + 1)); return false; }
  const c = BUP[kind][lv];
  if (P.wood < c[0] || P.gold < c[1]) { if (me) msg('Recursos insuficientes para la mejora'); return false; }
  P.wood -= c[0]; P.gold -= c[1]; P.up[kind] = lv + 1;
  if (me) { msg(UPN[kind] + ': nivel ' + (lv + 1)); sfx('done', b.x, b.y); }
  return true;
}
function tradeRes(b, f, t) {            // mercado: vende 100 de un recurso y recibe otro (con comisión)
  const P = S.pl[b.team], me = b.team === S.cur, K = ['wood', 'gold', 'stone', 'meat'];
  if (!P || b.type !== 'market' || !b.built || !K.includes(f) || !K.includes(t) || f === t) return false;
  if (P[f] < 100) { if (me) msg('Necesitas 100 de ese recurso para vender'); return false; }
  P[f] -= 100; P[t] += tradeGet(f, t); if (me && S.mission) S.mission.traded = 1;
  if (me) { msg('Cambiaste 100 ' + f + ' por ' + tradeGet(f, t) + ' ' + t); sfx('done', b.x, b.y); }
  return true;
}
const sgeMul = u => d_siege(u) ? 1 + .15 * ((S.pl[u.team].up && S.pl[u.team].up.sge) || 0) : 1;
const d_siege = u => !!DEF[u.type].siege;
function idleList() { return S.units.filter(e => e.team === S.me && e.hp > 0 && isCiv(e.type) && !e.ord && !e.gar); }
let idleI = 0;
function selectIdle() { const l = idleList(); if (!l.length) { msg('No hay aldeanos inactivos'); return; } const u = l[idleI++ % l.length]; setSel([u]); S.cam = clamp(u.x - vw() / 2, 0, WORLD - vw()); S.camY = camToY(u.y); sfx('click'); }
function setSel(list) { for (const e of S.sel) e.selected = false; S.sel = list; for (const e of list) e.selected = true; }
function pop() { let n = 0; for (const e of S.units) if (e.team === S.cur) n++; for (const b of S.blds) if (b.team === S.cur) n += b.q.length; return n; }
function popCap(){ return 20 + S.blds.filter(b=>b.team===0 && b.type==='cabin' && b.hp>0).length*10; }
function distTo(a, e) {
  if (e.type === 'wall' || e.type === 'gate') return Math.max(0, segClosest(a.x, a.y, e).d - e.thick / 2);
  if (e.kind === 'b') {
    const ex = Math.max(0, Math.abs(a.x - e.x) - e.w / 2);
    return ex + Math.max(0, Math.abs(a.y - (e.y + 6)) - 14) * 0.5;
  }
  return Math.hypot(e.x - a.x, (e.y - a.y) * 1.4);
}
function nearestRes(u, kind, nx) {
  let best = null, bd = 1e9;
  for (const r of S.res) {
    if (r.rtype !== kind || r.amt <= 0) continue;
    if (r.rtype === 'farm' && (r.team !== u.team || !r.bld || r.bld.hp <= 0)) continue;
    const d = Math.hypot(r.x - nx, r.y - u.y);
    if (d < bd && d < 1200) { bd = d; best = r; }
  }
  return best;
}
function nearestDrop(u) {
  let best = null, bd = 1e9;
  for (const b of S.blds) {
    if (b.team !== u.team || !b.built || b.hp <= 0) continue;
    if (b.type !== 'castle' && b.type !== 'cabin' && b.type !== 'store' && !(b.type === 'mill' && (u.carryT === 'farm' || u.carryT === 'animal'))) continue;
    const d = Math.hypot(b.x - u.x, b.y - u.y);
    if (d < bd) { bd = d; best = b; }
  }
  return best;
}
function findEnemy(u, range, unitsOnly) {
  let best = null, bd = range;
  if (DEF[u.type].siege && !unitsOnly) {          // el asedio va primero por edificios y muros
    for (const b of S.blds) { if (!foe(b.team, u.team) || b.hp <= 0) continue; const d = distTo(u, b); if (d < bd) { bd = d; best = b; } }
    if (best) return best;
  }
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
const SHW = .28, WALL_L = 26, WALL_T = 14, WALL_H = 32, GATE_L = 78;
function segClosest(px, py, w) {
  const dx = w.bx - w.ax, dy = w.by - w.ay, l2 = dx * dx + dy * dy || 1;
  const t = clamp(((px - w.ax) * dx + (py - w.ay) * dy) / l2, 0, 1), cx = w.ax + dx * t, cy = w.ay + dy * t;
  return { d: Math.hypot(px - cx, py - cy), cx, cy };
}
function makeWood(b) { b.wood = true; b.maxhp = WHP[b.type]; b.hp = b.built ? b.maxhp : b.maxhp * .1; return b; }
function wallPiece(type, x1, y1, x2, y2, wood) {
  const len = Math.hypot(x2 - x1, y2 - y1), b = mkB(type, S.cur, (x1 + x2) / 2, (y1 + y2) / 2, false);
  Object.assign(b, { ax: x1, ay: y1, bx: x2, by: y2, len, ang: Math.atan2(y2 - y1, x2 - x1), w: Math.abs(x2 - x1) + 14 + SHW * WALL_H, h: WALL_H + 8, thick: WALL_T });
  b.maxhp = type === 'gate' ? 600 : 420; b.hp = b.maxhp * .1; if (wood) makeWood(b); return b;
}
function wallBlock(u, x, y) {
  for (const w of S.walls) {
    if (w.type === 'gate' && !foe(u.team, w.team)) continue;
    if (!foe(u.team, w.team) && u.team !== w.team) continue;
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
  const goalX = tx, goalY = ty, goalStop = stop;
  // Si el destino está al otro lado del río, dirigir primero hacia el puente más cercano
  const rU = riverCenterX(u.y), rT = riverCenterX(ty);
  if ((u.x < rU - 70 && tx > rT + 70) || (u.x > rU + 70 && tx < rT - 70)) {
    const by = nearestBridgeY((u.y + ty) * 0.5);
    const bx = riverCenterX(by);
    if (Math.abs(u.y - by) > BRIDGE_HALF_H - 12 && Math.abs(u.x - bx) > 40) {
      tx = bx + (u.x < bx ? -82 : 82);
      ty = by;
      stop = 8;
    }
  }

  if (u.via && u.via.length) {
    if (Math.hypot(u.x - u.via[0].x, u.y - u.via[0].y) < 4) u.via.shift();
    if (u.via.length) { tx = u.via[0].x; ty = u.via[0].y; stop = 2; }
  }
  const via = u.via && u.via.length;
  const ramp = rampRoute(u, tx, ty);
  if (ramp) { tx = ramp.x; ty = ramp.y; stop = 2; }
  const dx = tx - u.x, dy = ty - u.y, d = Math.hypot(dx, dy);
  if (d <= stop) return !via && !ramp && Math.hypot(goalX - u.x, goalY - u.y) <= Math.max(goalStop, 8);
  const sp = Math.min(DEF[u.type].sp * (u.spm || 1), u.ord && u.ord.cap ? u.ord.cap : 1e9) * dt, k = Math.min(1, sp / d);
  let nx = u.x + dx * k, ny = u.y + dy * k;

  // Evitar entrar al agua profunda fuera de los puentes
  if (isWater(nx, ny) && !isWater(u.x, u.y)) {
    const by = nearestBridgeY(u.y);
    const dirY = by >= u.y ? 1 : -1;
    nx = u.x;
    ny = u.y + dirY * sp;
  }

  // Rodear el borde rocoso de las mesetas (solo se sube por las rampas)
  const cl = cliffAt(nx, ny) || (!plateauAt(u.x, u.y) && !plateauAt(goalX, goalY) && plateauAt(nx, ny));
  if (cl && !cliffAt(u.x, u.y)) {
    const gx = (u.x - cl.x) / (cl.rx * cl.rx), gy = (u.y - cl.y) / (cl.ry * cl.ry), gl = Math.hypot(gx, gy) || 1;
    let ax = -gy / gl, ay = gx / gl;
    // Mantiene el mismo sentido de rodeo mientras siga tocando la roca
    if (!(u.slideT > S.time)) u.slide = ax * dx + ay * dy < 0 ? -1 : 1;
    u.slideT = S.time + 1.5; ax *= u.slide; ay *= u.slide;
    const away = plateauAt(u.x, u.y) ? -1 : 1;
    nx = u.x + ax * sp; ny = u.y + ay * sp;
    const solid = () => cliffAt(nx, ny) || (away > 0 && !plateauAt(goalX, goalY) && plateauAt(nx, ny));
    for (let i = 0; i < 6 && solid(); i++) { nx += gx / gl * away; ny += gy / gl * away; }
    if (solid()) { nx = u.x; ny = u.y; }
  }

  if (S.walls.length && !(u.passT > S.time)) {
    const w = wallBlock(u, nx, ny);
    if (w && !wallBlock(u, u.x, u.y)) {
      const q = segClosest(u.x, u.y, w), nl = q.d || 1, nxn = (u.x - q.cx) / nl, nyn = (u.y - q.cy) / nl;
      let mvx = nx - u.x, mvy = ny - u.y; const dot = mvx * nxn + mvy * nyn;
      if (dot < 0) { mvx -= dot * nxn; mvy -= dot * nyn; }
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
const ladderPt = (b, z) => { const a = wallAng(b), sd = Math.cos(a) >= 0 ? 1 : -1, d = 11.5 + (7.6 - 11.5) * (z / WALL_H); return [b.x - Math.sin(a) * sd * d + SHW * z, b.y + Math.cos(a) * sd * d - z]; };   // escalera de mano de cada tramo
function leaveWall(u) { const b = u.gar; if (!b) return; u.gc = undefined; b.gar = (b.gar || []).filter(x => x !== u); u.gar = null; u.y = clamp(b.y + 16, B0, B1); }
function garrisonTick(u, dt) {
  const b = u.gar, d = DEF[u.type];
  if (!b || b.hp <= 0 || !b.built) { leaveWall(u); return; }
  const idx = Math.max(0, b.gar.indexOf(u));
  if (b.type === 'wall' || b.type === 'gate') {
    const sl = (idx - (b.gar.length - 1) / 2) * (b.type === 'gate' ? 15 : 8.5), sx = b.x + Math.cos(b.ang) * sl + SHW * WALL_H, sy = b.y + Math.sin(b.ang) * sl - WALL_H + 1;
    if (b.type === 'wall' && !b.wood && u.gc !== undefined && u.gc < 1.7) {          // se ve cómo sube por la escalera y se coloca en su sitio
      if (u.gc < 1) { u.gc += dt / 1.1; const p = ladderPt(b, Math.min(1, u.gc) * (WALL_H + 1)); u.x = p[0]; u.y = p[1]; }
      else { u.gc += dt; const t = clamp((u.gc - 1) / .7, 0, 1), p = ladderPt(b, WALL_H + 1); u.x = p[0] + (sx - p[0]) * t; u.y = p[1] + (sy - p[1]) * t; if (Math.abs(sx - p[0]) > .5) u.face = sx > p[0] ? 1 : -1; }
      u.moving = true; return;
    }
    u.gc = undefined; u.x = sx; u.y = sy;
  }
  else { u.x = b.x + .07 * 54 + (idx - (b.gar.length - 1) / 2) * 14; u.y = b.y - 54; }
  u.moving = false;
  const e = findEnemy(u, d.rng * 1.3, true);
  if (e) { u.face = e.x >= u.x ? 1 : -1; if (u.cd <= 0) { u.cd = d.cd; u.atk = 0.3; shoot(u, e, d.dmg * 1.15, u.x + u.face * 6, u.y - 13); } }
}
function doGarrison(u, o, dt) {
  const b = o.b; if (!b || b.hp <= 0 || !b.built) { u.ord = null; return; }
  const stw = b.type === 'wall' && !b.wood, lp = stw ? ladderPt(b, 0) : [b.x, b.y + 14];
  if (moveTo(u, lp[0], lp[1], dt, stw ? 3 : 6)) {
    b.gar = b.gar || [];
    if (b.gar.length < GARR[b.type]) { b.gar.push(u); u.gar = b; u.ord = null; u.gc = 0; sfx('click'); }
    else { msg('Guarnición completa'); u.ord = null; }
  }
}
function spark(x, y, col, n) {
  for (let i = 0; i < n; i++) S.fx.push({ x, y, vx: rand(-30, 30), vy: rand(-45, -5), t: 0, life: rand(.25, .5), c: col });
}
function hurt(e, amt, from, ranged) {
  if (e.hp <= 0) return;
  if (e.kind === 'u') {
    if (from && from.kind === 'u') { amt *= (BONUS[from.type] && BONUS[from.type][e.type]) || 1; if (!isCiv(from.type) && S.pl[from.team] && S.pl[from.team].up) amt *= 1 + .1 * S.pl[from.team].up.atk; }
    amt *= 1 - Math.min(.75, ((ranged ? DEF[e.type].parm : DEF[e.type].arm) || 0) * .06 + .05 * ((S.pl[e.team] && S.pl[e.team].up && S.pl[e.team].up.arm) || 0));
    if (e.gar) amt *= .5;
    amt = Math.max(1, amt);
  }
  e.hp -= amt; e.flash = 0.12;
  spark(e.x, e.kind === 'b' ? e.y - e.h * 0.4 : e.y - 10, e.kind === 'b' ? '#c9ccd6' : '#e23a3a', 3);
  if (e.team === S.me || (from && from.team === S.me)) S.combatT = S.time;
  const hx = e.x, hy = e.y;
  sfx(hitName(e, from, ranged), hx, hy);
  if (e.kind === 'u' && e.hp <= 0) sfx('die', hx, hy);
  if (e.team === S.cur && (!S.pingT || S.time - S.pingT > 2.5)) { S.pingT = S.time; S.pings = (S.pings || []).filter(p => S.time - p.t < 6); S.pings.push({ x: e.x, y: e.y, t: S.time }); }
  if (e.team === S.cur && S.time - S.alertT > 8) { S.alertT = S.time; S.alert = { x: e.x, y: e.y }; msg('¡Nos atacan! (barra espaciadora para ir)'); sfx('alert'); }
  if (e.kind === 'u' && !e.ord && from && from.hp > 0) e.ord = { t: 'attack', e: from, back: null, auto: true };
}
function shoot(from, e, dmg, sx, sy) {
  const tx = e.x, ty = e.kind === 'b' ? e.y - e.h * 0.4 : e.y - 10;
  const dist = Math.hypot(tx - sx, ty - sy);
  const rock = !!(from && from.kind === 'u' && DEF[from.type].siege), acid = !!(from && from.type === 'z_spitter');
  S.projs.push({ x: sx, y: sy, px: sx, py: sy, sx, sy, e, t: 0, dur: rock ? Math.max(.8, dist / 130) : Math.max(.25, dist / (acid ? 170 : 230)), dmg, from, dist, rock, acid });
  sfx(rock ? 'catapult' : acid ? 'zspit' : 'bow', sx, sy);
}

/* ---------------- órdenes ---------------- */
function pick(wx, wy) {
  if (S.forced !== undefined) return S.forced;
  const vis = fogStateAt(wx, wy);
  const us = S.units.filter(e => e.hp > 0 && (e.team === S.cur || (foe(e.team, S.cur) && vis === 2))).sort((a, b) => b.y - a.y);
  for (const e of us) {
    const hw = unitHW(e.type);
    if (Math.abs(wx - e.x) <= hw && wy >= e.y - unitTop(e.type) + 4 && wy <= e.y + 3) return e;
  }
  for (const b of S.blds) {
    if (foe(b.team, S.cur) && fogStateAt(b.x, b.y) === 0) continue;
    if (b.type === 'wall' || b.type === 'gate') { if (b.hp > 0 && segClosest(wx - SHW * WALL_H * .5, wy + WALL_H * .5, b).d < 9) return b; continue; }
    if (b.hp > 0 && (b.team === S.cur || foe(b.team, S.cur)) && Math.abs(wx - b.x) <= b.w / 2 && wy >= b.y - b.h && wy <= b.y + 4) return b;
  }
  if (vis > 0) {
    for (const r of S.res) {
      if (r.amt > 0 && r.rtype === 'tree' && Math.abs(wx - r.x) <= 10 && wy >= r.y - 44 && wy <= r.y + 3) return r;
      if (r.amt > 0 && (r.rtype === 'mine' || r.rtype === 'stone' || r.rtype === 'animal') && Math.abs(wx - r.x) <= 14 && wy >= r.y - 22 && wy <= r.y + 3) return r;
    }
  }
  return null;
}
function pickRes(wx, wy) {
  if (fogStateAt(wx, wy) === 0) return null;
  for (const r of S.res) {
    if (r.amt <= 0 || r.rtype === 'farm') continue;
    if (r.rtype === 'tree' ? (Math.abs(wx - r.x) <= 10 && wy >= r.y - 46 && wy <= r.y + 4) : (Math.abs(wx - r.x) <= 15 && wy >= r.y - 24 && wy <= r.y + 4)) return r;
  }
  return null;
}
const AURA = { tree: '70,224,74', animal: '255,59,48', mine: '255,211,74', stone: '205,222,255' };
// Cada hueco: [distancia hacia atrás (negativa), lado, fila]
function formSlots(n, form) {
  const out = [];
  if (form === 'circle') {
    for (let r = 0, left = n; left > 0; r++) {
      const R = r === 0 && n < 6 ? 0 : 20 + r * 20, cnt = R === 0 ? n : Math.min(left, Math.max(5, Math.floor(TAU * R / 20)));
      for (let j = 0; j < cnt; j++) out.push([Math.cos(j / cnt * TAU + r) * R, Math.sin(j / cnt * TAU + r) * R, R]);
      left -= cnt;
    }
    return out;
  }
  if (form === 'wedge') {
    for (let r = 0; out.length < n; r++) { const cnt = 2 * r + 1; for (let j = 0; j < cnt && out.length < n; j++) out.push([-r * 19, (j - (cnt - 1) / 2) * 19, r]); }
    return out;
  }
  const FS = form === 'spread' ? 34 : 20, LS = form === 'spread' ? 32 : 19;
  const L = form === 'line' ? Math.min(n, 9) : form === 'column' ? Math.min(n, 2) : form === 'spread' ? Math.max(1, Math.ceil(Math.sqrt(n))) : Math.max(1, Math.ceil(Math.sqrt(n * 1.3)));
  for (let i = 0; i < n; i++) { const rk = Math.floor(i / L), j = i % L, cnt = Math.min(L, n - rk * L); out.push([-rk * FS, (j - (cnt - 1) / 2) * LS, rk]); }
  return out;
}
const YST = 1.45;
function moveGroup(sel, wx, wy, type) {
  const n = sel.length, form = n > 1 ? (S.formation || 'block') : 'block';
  let cx = 0, cy = 0; sel.forEach(e => { cx += e.x; cy += e.y; }); cx /= n; cy /= n;
  // Dirección de marcha: la formación mira hacia donde van
  let fx = wx - cx, fy = wy - cy; const fl = Math.hypot(fx, fy);
  if (fl < 24) { fx = wx >= cx ? 1 : -1; fy = 0; } else { fx /= fl; fy /= fl; }
  const rx = -fy, ry = fx, kw = sel.some(e => isSiege(e.type)) ? 2.5 : sel.some(e => isHorse(e.type)) ? 1.65 : 1.25;   // caballos y máquinas necesitan más sitio
  const slots = formSlots(n, form).map(q => [q[0] * kw, q[1] * kw, q[2]]);
  const slow = n > 1 ? Math.min(...sel.map(e => DEF[e.type].sp)) : 0;      // el grupo avanza junto, a la velocidad del más lento
  const order = sel.slice().sort((a, b) => (RANKP[a.type] ?? 6) - (RANKP[b.type] ?? 6) || a.id - b.id);
  const put = (e, s) => {
    e.ord = { t: type, x: clamp(wx + fx * s[0] + rx * s[1], 20, WORLD - 20), y: clamp(wy + (fy * s[0] + ry * s[1]) * YST, B0, B1) };   // los soldados son más altos que anchos: se separan más en vertical
    if (slow) e.ord.cap = slow;
  };
  if (form === 'circle') {
    const inner = slots.slice().sort((a, b) => a[2] - b[2]), units = order.slice().reverse();   // arqueros y aldeanos adentro, infantería afuera
    units.forEach((e, i) => put(e, inner[i]));
  } else {
    const rows = {}; slots.forEach((s, i) => (rows[s[2]] = rows[s[2]] || []).push({ s, e: order[i] }));
    for (const k in rows) {                                // dentro de cada fila, cada quien toma el hueco más cercano a su lado actual
      const row = rows[k], es = row.map(q => q.e).sort((a, b) => ((a.x - cx) * rx + (a.y - cy) * ry) - ((b.x - cx) * rx + (b.y - cy) * ry));
      row.map(q => q.s).sort((a, b) => a[1] - b[1]).forEach((s, i) => put(es[i], s));
    }
  }
  S.fx.push({ mk: true, atk: type === 'amove', x: wx, y: clamp(wy, B0, B1), t: 0, life: type === 'amove' ? .8 : .6 });
  if (type === 'amove') sfx('atkcmd');
  if (sel.some(e => isHorse(e.type))) sfx('gallop');
}
function cmdSmart(wx, wy) {
  const sel = S.sel.filter(e => e.kind === 'u' && e.team === S.cur);
  if (!sel.length) {
    const b = S.sel[0];
    if (b && b.kind === 'b' && b.team === S.cur && ['castle', 'barracks', 'archery', 'stable', 'siege', 'mill'].includes(b.type)) {
      const t = pick(wx, wy);
      b.rally = { x: wx, y: clamp(wy, B0, B1), res: (t && t.kind === 'r') ? t : null };
      msg('Punto de reunión fijado'); S.fx.push({ mk: true, x: wx, y: clamp(wy, B0, B1), t: 0, life: .6 });
    }
    return;
  }
  const t = pick(wx, wy);
  if (t && t.kind === 'b' && t.team === S.cur && GARR[t.type] && t.built && sel.some(e => DEF[e.type].ranged && !DEF[e.type].siege)) {
    const arch = sel.filter(e => DEF[e.type].ranged && !DEF[e.type].siege), oth = sel.filter(e => !(DEF[e.type].ranged && !DEF[e.type].siege));
    for (const e of arch) e.ord = { t: 'garrison', b: t };
    if (oth.length) moveGroup(oth, t.x, t.y + 22, 'move');
    sfx('click'); return;
  }
  if (t && t.team !== undefined && foe(t.team, S.cur) && t.hp > 0) { for (const e of sel) e.ord = { t: 'attack', e: t, back: null }; S.fx.push({ mk: true, atk: true, tgt: t, x: t.x, y: t.y, t: 0, life: 1.2 }); sfx('atkcmd'); return; }
  if (t && t.kind === 'r') {
    for (const e of sel) {
      if (e.type === 'villager' || (e.type === 'miller' && t.rtype === 'farm')) e.ord = { t: 'gather', r: t, kind: t.rtype };
      else e.ord = { t: 'move', x: t.x, y: clamp(t.y + 6, B0, B1) };
    }
    sfx('click'); return;
  }
  if (t && t.kind === 'b' && t.type === 'farm' && t.team === S.cur && t.built) {
    const node = S.res.find(r => r.rtype === 'farm' && r.bld === t);
    if (node) { for (const e of sel) if (isCiv(e.type)) e.ord = { t: 'gather', r: node, kind: 'farm' }; sfx('click'); return; }
  }
  if (t && t.kind === 'b' && t.team === S.cur && !t.built) {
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
function snapWall(type, x, y) {
  if (type !== 'wall' && type !== 'gate') return [x, y];
  const d = BDEF[type]; let best = null, bd = 90;
  for (const b of S.blds) if (b.hp > 0 && b.team === S.cur && wallish(b.type) && Math.abs(b.y - y) < 40) {
    const tx = b.x + (x >= b.x ? 1 : -1) * (b.w + d.w) / 2, dd = Math.abs(tx - x) + Math.abs(b.y - y) * .5;
    if (dd < bd) { bd = dd; best = [tx, b.y]; }
  }
  return best || [x, y];
}
function wallPoint(wx, wy) {
  let best = null, bd = 16;
  for (const b of S.blds) if (b.hp > 0 && b.team === S.cur) {
    const pts = (b.type === 'wall' || b.type === 'gate') ? [[b.ax, b.ay], [b.bx, b.by]] : b.type === 'tower' ? [[b.x, b.y]] : [];
    for (const [px, py] of pts) { const d = Math.hypot(px - wx, py - wy); if (d < bd) { bd = d; best = [px, py]; } }
  }
  return best || [Math.round(wx / 8) * 8, Math.round(wy / 8) * 8];   // rejilla: los muros quedan alineados
}
function wallLine(a, bpt, shift) {
  const x1 = a[0], y1 = a[1], dx0 = bpt[0] - x1, dy0 = bpt[1] - y1, l0 = Math.hypot(dx0, dy0); if (l0 < 8) return [];
  let x2 = bpt[0], y2 = bpt[1];
  const onEnd = S.blds.some(w => w.hp > 0 && w.team === S.cur && (w.type === 'wall' || w.type === 'gate' || w.type === 'tower') && (Math.hypot((w.bx ?? w.x) - x2, (w.by ?? w.y) - y2) < 1 || Math.hypot((w.ax ?? w.x) - x2, (w.ay ?? w.y) - y2) < 1));
  if (!onEnd) {          // ajuste automático a líneas rectas y diagonales (0°, 45°, 90°...) y a tramos enteros
    let an = Math.atan2(dy0, dx0); const sn = Math.round(an / (Math.PI / 4)) * (Math.PI / 4);
    if (shift || Math.abs(an - sn) < .17) an = sn;
    const n0 = Math.max(1, Math.round(l0 / WALL_L)); x2 = x1 + Math.cos(an) * n0 * WALL_L; y2 = y1 + Math.sin(an) * n0 * WALL_L;
  }
  const len = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.round(len / WALL_L)), out = [];
  for (let i = 0; i < n; i++) out.push([x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, x1 + (x2 - x1) * (i + 1) / n, y1 + (y2 - y1) * (i + 1) / n]);
  return out;
}
function wallOk(p) {
  const cx = (p[0] + p[2]) / 2, cy = (p[1] + p[3]) / 2;
  if (cx < 60 || cx > WORLD - 60 || cy < B0 + 24 || cy > B1 - 4) return false;
  if (isWater(cx, cy) || cliffAt(cx, cy)) return false;
  for (const b of S.blds) { if (b.hp <= 0 || b.type === 'wall' || b.type === 'gate') continue; if (Math.abs(cx - b.x) < b.w * .45 + 6 && Math.abs(cy - b.y) < (b.fd || 22) / 2 + 6) return false; }
  for (const r of S.res) if (r.amt > 0 && Math.abs(cx - r.x) < 10 && Math.abs(cy - r.y) < 8) return false;
  return true;
}
function wallBuild(a, bpt, shift, wood) {
  const vs = S.sel.filter(e => e.kind === 'u' && e.type === 'villager');
  if (!vs.length) { S.placing = null; S.wallA = null; return null; }
  const pcs = wallLine(a, bpt, shift); if (!pcs.length) return null;
  if (!wood && S.age < 2) { msg('El muro de piedra se desbloquea en Edad II'); return null; }
  const c = bcost('wall', wood), made = []; let blocked = false, poor = false;
  for (const p of pcs) {
    if (!wallOk(p)) { blocked = true; break; }
    if (S.wood < c[0] || S.stone < c[2]) { poor = true; break; }
    S.wood -= c[0]; S.stone -= c[2];
    const w = wallPiece('wall', p[0], p[1], p[2], p[3], wood); S.blds.push(w); made.push(w);
  }
  if (!made.length) { msg(blocked ? 'No se puede construir ahí (agua u obstáculo)' : 'No tienes recursos suficientes'); return null; }
  vs.forEach((v, i) => v.ord = { t: 'build', b: made[Math.min(made.length - 1, Math.floor(i * made.length / vs.length))] });
  if (blocked) msg('Muro hasta el obstáculo'); else if (poor) msg('Se acabaron los recursos: muro incompleto');
  sfx('build');
  const l = made[made.length - 1]; return [l.bx, l.by];
}
function gateSpot(wx, wy) {            // la puerta grande ocupa tres tramos de muro: el más cercano y sus vecinos
  let tgt = null, bd = 24;
  for (const b of S.blds) if (b.type === 'wall' && b.team === S.cur && b.hp > 0) { const d = segClosest(wx, wy, b).d; if (d < bd) { bd = d; tgt = b; } }
  if (!tgt) return { cx: wx, cy: wy, ang: 0, rem: [], len: GATE_L };
  const dx = Math.cos(tgt.ang), dy = Math.sin(tgt.ang);
  const near = (from, lo, hi, sgn) => { let best = null, bdist = 1e9; for (const b of S.blds) if (b !== from && b !== tgt && b.type === 'wall' && b.team === tgt.team && b.hp > 0 && Math.abs(Math.sin(b.ang - tgt.ang)) < .2) {
    const dd = Math.hypot(b.x - from.x, b.y - from.y), side = (b.x - from.x) * dx + (b.y - from.y) * dy; if (dd > lo && dd < hi && side * sgn > 0 && dd < bdist) { bdist = dd; best = b; } } return best; };
  const L1 = near(tgt, 18, 36, -1), R1 = near(tgt, 18, 36, 1);
  let rem = [tgt];
  if (L1 && R1) rem = [L1, tgt, R1];
  else if (L1) { const L2 = near(L1, 18, 36, -1); rem = L2 ? [L2, L1, tgt] : [L1, tgt]; }
  else if (R1) { const R2 = near(R1, 18, 36, 1); rem = R2 ? [tgt, R1, R2] : [tgt, R1]; }
  const cx = rem.reduce((a2, b2) => a2 + b2.x, 0) / rem.length, cy = rem.reduce((a2, b2) => a2 + b2.y, 0) / rem.length;
  return { cx, cy, ang: tgt.ang, rem, len: rem.length * WALL_L };
}
function gatePlace(wx, wy, wood) {
  const vs = S.sel.filter(e => e.kind === 'u' && e.type === 'villager'), c = bcost('gate', wood);
  if (!vs.length) { S.placing = null; return; }
  const { cx, cy, ang, rem, len } = gateSpot(wx, wy), tx = Math.cos(ang) * len / 2, ty = Math.sin(ang) * len / 2;
  if (!wood && S.age < 2) { msg('La puerta de piedra se desbloquea en Edad II'); return; }
  if (!wallOk([cx - tx, cy - ty, cx + tx, cy + ty])) { msg('No se puede construir ahí (agua u obstáculo)'); return; }
  if (S.wood < c[0] || S.stone < c[2]) { msg('No tienes recursos suficientes'); return; }
  S.wood -= c[0]; S.stone -= c[2];
  if (rem.length) S.blds = S.blds.filter(b => !rem.includes(b));
  const g2 = wallPiece('gate', cx - tx, cy - ty, cx + tx, cy + ty, wood); S.blds.push(g2);
  vs.forEach(v => v.ord = { t: 'build', b: g2 });
  S.placing = null; sfx('build');
}
function canPlace(type, x, y) {
  const d = BDEF[type];
  if (x < 60 || x > WORLD - 60 || y < B0 + 24 || y > B1 - 4) return false;
  if (isWater(x, y) || isWater(x - d.w / 2, y) || isWater(x + d.w / 2, y)) return false;
  if (cliffAt(x, y) || cliffAt(x - d.w / 2, y) || cliffAt(x + d.w / 2, y)) return false;
  for (const b of S.blds) {
    if (b.hp <= 0) continue;
    const wl = wallish(type) && wallish(b.type);
    if (Math.abs(x - b.x) < (d.w + b.w) / 2 + (wl ? -3 : 4) && Math.abs(y - b.y) < (wl ? 10 : ((d.fd || 22) + ((BDEF[b.type] && BDEF[b.type].fd) || 22)) / 2)) return false;
  }
  for (const r of S.res) if (r.amt > 0 && Math.abs(x - r.x) < d.w / 2 + 8 && Math.abs(y - r.y) < 14) return false;
  return true;
}
function placeBuilding(wx, wy, wood) {
  const type = S.placing; wood = !!wood && type === 'tower'; const cost = bcost(type, wood);
  if (!cost) { S.placing = null; return; }
  const [x, y] = snapWall(type, clamp(wx, 60, WORLD - 60), clamp(wy, B0 + 24, B1 - 4));
  if (!canPlace(type, x, y)) { msg('No se puede construir ahí (agua u obstáculo)'); return; }
  if (S.wood < cost[0] || S.gold < cost[1] || S.stone < cost[2] || S.meat < cost[3]) { msg('No tienes recursos suficientes'); return; }
  const vs = S.sel.filter(e => e.kind === 'u' && e.type === 'villager');
  if (!vs.length) { S.placing = null; return; }
  if (['barracks', 'archery', 'stable', 'siege', 'smith', 'market'].includes(type) && S.age < 2) { msg('Necesitas avanzar a Edad II'); return; }
  if (type === 'tower' && !wood && S.age < 2) { msg('La torre de piedra se desbloquea en Edad II'); return; }
  S.wood -= cost[0]; S.gold -= cost[1]; S.stone -= cost[2]; S.meat -= cost[3];
  const b = mkB(type, S.cur, x, y, false); if (wood) makeWood(b); S.blds.push(b);
  for (const v of vs) v.ord = { t: 'build', b };
  if (type === 'wall' || type === 'gate') msg('Sigue colocando tramos · clic derecho o Esc para terminar'); else S.placing = null;
  sfx('build');
}
function validSpot(x, w, y = 254) {
  if (x < 60 || x > WORLD - 60 || isWater(x, y)) return false;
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
    if (!isCiv(u.type)) {
      u.scan -= dt;
      if (u.scan <= 0) { u.scan = .25 + rnd() * .1; const e = findEnemy(u, d.sight); if (e) u.ord = { t: 'attack', e, back: null, auto: true }; }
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
  if (u.blk > .7 && u.blkW && u.blkW.hp > 0) {
    if (foe(u.team, u.blkW.team)) { if (!(u.ord && u.ord.t === 'attack' && u.ord.e === u.blkW)) u.ord = { t: 'attack', e: u.blkW, back: u.ord && u.ord.t === 'attack' ? u.ord.back : u.ord, auto: true }; }
    else u.passT = S.time + 1.5;
    u.blk = 0;
  }
  u.anim += dt * (u.moving ? (isHorse(u.type) ? 14 : 11) : (u.work ? 9 : 0));
  u.x = clamp(u.x, 12, WORLD - 12); u.y = clamp(u.y, B0, B1);
}
function doAttack(u, o, dt) {
  const e = o.e;
  if (!e || e.hp <= 0) { u.ord = o.back || null; return; }
  const d = DEF[u.type], dist = distTo(u, e);
  if (o.auto && e.kind === 'b' && !d.siege) {
    o.chk = (o.chk || 0) - dt;
    if (o.chk <= 0) { o.chk = .5; const n = findEnemy(u, d.sight, true); if (n) { o.e = n; return; } }
  }
  const rng = (d.ranged && plateauAt(u.x, u.y) ? d.rng * HIGH_BONUS : d.rng) * (d.ranged && !d.siege && S.pl[u.team].up ? 1 + .07 * S.pl[u.team].up.rng : 1);
  if (dist > rng) {
    if (o.auto && dist > d.sight * 1.7) { u.ord = o.back || null; return; }
    if (e.type === 'wall' || e.type === 'gate') { const q = segClosest(u.x, u.y, e), nl = q.d || 1; moveTo(u, q.cx + (u.x - q.cx) / nl * 9, q.cy + (u.y - q.cy) / nl * 9, dt, 1); }
    else if (e.kind === 'b') {
      const tx = u.x < e.x ? e.x - e.w / 2 - d.rng * 0.4 : e.x + e.w / 2 + d.rng * 0.4;
      moveTo(u, tx, clamp(e.y + 14, B0, B1), dt, 1);
    } else moveTo(u, e.x, e.y, dt, d.rng * 0.6);
    return;
  }
  u.face = e.x >= u.x ? 1 : -1;
  if (u.cd <= 0) {
    u.cd = d.cd; u.atk = 0.3;
    if (d.ranged) shoot(u, e, e.kind === 'b' ? (d.bdmg || d.dmg * 0.5) * sgeMul(u) : d.dmg, u.x + u.face * (d.siege ? 10 : 6), u.y - (d.siege ? 22 : 13));
    else {
      const sw = swingName(u); if (sw && !d.siege) sfx(sw, u.x, u.y); hurt(e, e.kind === 'b' ? (d.bdmg || d.dmg * 1.3) * sgeMul(u) : d.dmg, u); if (d.siege) sfx('ram', e.x, e.y);
      if (d.aoe) {                                        // golpe en área (Bruto, Titán)
        for (const o of S.units) if (o !== e && o.hp > 0 && foe(o.team, u.team) && Math.hypot(o.x - e.x, (o.y - e.y) * 1.3) < d.aoe) hurt(o, d.dmg * .55, u, false);
        for (let i = 0; i < 8; i++) S.fx.push({ x: e.x + rand(-d.aoe / 2, d.aoe / 2), y: e.y - rand(0, 6), vx: rand(-45, 45), vy: rand(-50, -10), t: 0, life: rand(.3, .6), c: '#8a7a5a' });
      }
    }
  }
}
function doGather(u, o, dt) {
  let r = o.r;
  if (r && r.rtype === 'farm' && r.bld && r.bld.hp <= 0) r.amt = 0;
  const full = u.carry >= 10;
  if (full || ((!r || r.amt <= 0) && u.carry > 0)) {
    const b = nearestDrop(u);
    if (!b) return;
    if (moveTo(u, b.x + (u.x < b.x ? -6 : 6), clamp(b.y + 14, B0, B1), dt, 4)) {
      const P = S.pl[u.team];
      if (P) {
        if (u.carryT === 'mine') P.gold += u.carry; else if(u.carryT === 'stone') P.stone += u.carry; else if(u.carryT === 'animal' || u.carryT === 'farm') P.meat += u.carry; else P.wood += u.carry;
      }
      if (u.team === S.cur) S.texts.push({ x: b.x, y: b.y - b.h - 4, s: '+' + u.carry, icon: u.carryT, t: 0 });
      u.carry = 0;
      if (!r || r.amt <= 0) { const nr = nearestRes(u, o.kind, u.x); if (nr) o.r = nr; }
    }
    return;
  }
  if (!r || r.amt <= 0) {
    const nr = nearestRes(u, o.kind, r ? r.x : u.x);
    if (nr) o.r = nr;
    return;
  }
  const off = 9 + (u.id % 3) * 4, farm = r.rtype === 'farm', tx = farm ? r.x + 3 + ((u.id % 5) - 2) * 16 : r.x + (u.x < r.x ? -off : off), ty = clamp(farm ? r.y - ((u.id >> 1) % 3) * 5.5 : r.y + 3 + (u.id % 2) * 3, B0, B1);
  if (moveTo(u, tx, ty, dt, 6)) {
    u.face = r.x > u.x ? 1 : -1; u.work = true; u.gt += dt; if (r.rtype === 'animal') r.hold = S.time + .6;
    if (u.gt >= (farm ? 1.1 : r.rtype === 'animal' ? (r.dead ? 1.2 : 0.3) : (r.rtype === 'mine' || r.rtype === 'stone') ? 1.2 : 0.9)) {
      u.gt = 0;
      if (r.rtype === 'animal' && !r.dead) {
        r.dead = true; r.fall = 0; r.moving = false; r.shake = .2; sfx('hit_flesh', r.x, r.y);
        for (let bi = 0; bi < 8; bi++) S.fx.push({ x: r.x + rand(-7, 7), y: r.y - 8 + rand(-4, 3), vx: rand(-12, 12), vy: rand(-10, 5), t: 0, life: rand(.35, .7), c: '#a51f24' });
      } else {
        const eco = (S.pl[u.team].up && S.pl[u.team].up.eco) || 0, take = r.rtype === 'animal' ? Math.min(15, r.amt) : Math.min((farm && u.type === 'miller' ? 4 : 2) + (eco && rnd() < .17 * eco ? 1 : 0), r.amt); r.amt -= take;
        if (r.amt <= 0) r.respawnAt = S.time + 40;
        u.carry += take; u.carryT = r.rtype; r.shake = .2;
        sfx(r.rtype === 'tree' ? 'chop' : r.rtype === 'animal' ? 'hit_flesh' : farm ? 'click' : 'pick', r.x, r.y); spark(r.x, r.y - 8, farm ? '#e8d28a' : r.rtype === 'mine' ? '#ffd34a' : r.rtype === 'stone' ? '#b8bdc7' : r.rtype === 'animal' ? '#b64b35' : '#a8733a', 2);
      }
    }
  }
}
function nextWall(u, b) {
  let best = null, bd = 90;
  for (const w of S.blds) if ((w.type === 'wall' || w.type === 'gate') && w.team === u.team && !w.built && w.hp > 0) { const d = Math.hypot(w.x - b.x, w.y - b.y); if (d < bd) { bd = d; best = w; } }
  return best;
}
function doBuild(u, o, dt) {
  const b = o.b;
  if (!b || b.hp <= 0 || b.built) { u.ord = null; return; }
  const piece = b.type === 'wall' || b.type === 'gate';
  let tx, ty;
  if (piece) { const q = segClosest(u.x, u.y, b), nl = q.d || 1; tx = q.cx + (u.x - q.cx) / nl * 10; ty = q.cy + (u.y - q.cy) / nl * 10; }
  else { tx = b.x + (u.x < b.x ? -b.w / 2 - 4 : b.w / 2 + 4); ty = clamp(b.y + 14, B0, B1); }
  u.passT = S.time + .4; u.via = null;           // el constructor atraviesa los muros propios: nunca se queda dando vueltas
  const near = piece ? segClosest(u.x, u.y, b).d < b.thick / 2 + 18 : (Math.abs(u.x - b.x) < b.w / 2 + 18 && Math.abs(u.y - (b.y + 6)) < 30);
  if (near || moveTo(u, tx, ty, dt, 3)) {
    u.work = true; u.face = b.x > u.x ? 1 : -1;
    b.prog += dt / (b.type === 'wall' ? 3.2 : b.type === 'gate' ? 9 : 12);
    b.hp = Math.max(b.hp, b.maxhp * Math.max(.1, b.prog));
    if (Math.random() < dt * 3) sfx('build', b.x, b.y);
    if (b.prog >= 1) {
      b.built = true; b.hp = b.maxhp; sfx('done', b.x, b.y);
      if (b.type === 'farm') { const nd = { kind: 'r', id: ++uid, rtype: 'farm', x: b.x, y: b.y - 4, homeX: b.x, homeY: b.y, amt: 1e7, max: 1e7, respawnAt: 0, s: 1, shake: 0, roamT: 0, roamX: b.x, roamY: b.y, moving: false, team: b.team, bld: b }; S.res.push(nd); u.ord = { t: 'gather', r: nd, kind: 'farm' }; }
      if (piece) { const nx = nextWall(u, b); if (nx) u.ord = { t: 'build', b: nx }; } else if (b.team === S.cur) msg(BDEF[b.type].name + ' terminado');
    }
  }
}
const sepR = t => (isSiege(t) ? 10 : isHorse(t) ? 7.6 : 6.2) * USC(t);          // radio de cada unidad: nadie se pisa
function separate(dt) {
  const us = S.units, free = (u, x, y) => !isWater(x, y) && !cliffAt(x, y) && !(S.walls.length && wallBlock(u, x, y));
  for (let i = 0; i < us.length; i++) {
    const a = us[i]; if (a.hp <= 0 || a.gar || a.work) continue;
    const ra = sepR(a.type);
    for (let j = i + 1; j < us.length; j++) {
      const b = us[j]; if (b.hp <= 0 || b.gar || b.work) continue;
      const R = ra + sepR(b.type), dx = b.x - a.x; if (dx > R || dx < -R) continue;
      const dy = (b.y - a.y) * 1.3; if (dy > R || dy < -R) continue;
      const d2 = dx * dx + dy * dy; if (d2 >= R * R) continue;
      let nx, ny, d = Math.sqrt(d2);
      if (d < .05) { const an = rnd() * TAU; nx = Math.cos(an); ny = Math.sin(an); d = 0; } else { nx = dx / d; ny = dy / d; }
      const push = Math.min((R - d) * .5, 70 * dt), px = nx * push, py = ny * push / 1.3;
      if (free(a, a.x - px, a.y - py)) { a.x -= px; a.y -= py; }
      if (free(b, b.x + px, b.y + py)) { b.x += px; b.y += py; }
    }
  }
}
// Hueco libre en una rejilla ordenada: las tropas nuevas se alinean en filas en vez de amontonarse
function musterSlot(cx, cy, e) {
  for (let r = 0; r < 14; r++) for (let c = 0; c < 8; c++) {
    const x = clamp(cx + (c - 3.5) * 27 + (r & 1 ? 13 : 0), 20, WORLD - 20), y = clamp(cy + r * 22 * YST, B0, B1);
    if (!S.units.some(o => { if (o === e || o.hp <= 0 || o.team !== e.team || o.gar) return false; const ox = o.ord && o.ord.t === 'move' ? o.ord.x : o.x, oy = o.ord && o.ord.t === 'move' ? o.ord.y : o.y; return Math.hypot(ox - x, (oy - y) * 1.3) < 9; })) return { x, y };
  }
  return { x: cx, y: cy };
}
function updB(b, dt) {
  b.flash = Math.max(0, b.flash - dt);
  if (!b.built) return;
  if (b.type === 'gate') { const near = S.units.some(e => e.hp > 0 && !foe(e.team, b.team) && Math.hypot(e.x - b.x, (e.y - b.y) * 1.3) < 56); b.open = clamp((b.open || 0) + (near ? 3 : -3) * dt, 0, 1); }
  if (b.q.length) {
    const it = b.q[0]; it.t += dt;
    if (it.t >= DEF[it.type].time) {
      b.q.shift();
      const e = spawn(it.type, b.team, b.x + rand(-8, 8), clamp(b.y + 14 + rand(0, 8), B0, B1));
      e.hp = e.maxhp = Math.round(e.maxhp * S.pl[b.team].hpMul);
      if (b.rally) {
        if (b.rally.res && b.rally.res.amt > 0 && isCiv(e.type)) e.ord = { t: 'gather', r: b.rally.res, kind: b.rally.res.rtype };
        else { const m = musterSlot(b.rally.x, b.rally.y, e); e.ord = { t: 'move', x: m.x, y: m.y }; }
      } else if (!isCiv(e.type)) { const m = musterSlot(b.x, b.y + 38, e); e.ord = { t: 'move', x: m.x, y: m.y }; }
      if (b.team === S.cur) sfx('done', b.x, b.y);
    }
  }
  const sh = b.type === 'castle' ? { rng: 175, dmg: 8, cd: 1.1, oy: -50, sp: 22 } : b.type === 'tower' ? (b.wood ? { rng: 180, dmg: 8, cd: 1.3, oy: -52, sp: 0 } : { rng: 195, dmg: 10, cd: 1.3, oy: -60, sp: 0 }) : null;
  if (sh) {
    b.cd = (b.cd || 0) - dt;
    if (b.cd <= 0) {
      let best = null, bd = sh.rng * (plateauAt(b.x, b.y) ? HIGH_BONUS : 1);
      for (const e of S.units) {
        if (!foe(e.team, b.team) || e.hp <= 0) continue;
        const d = Math.hypot(e.x - b.x, (e.y - b.y) * 1.4); if (d < bd) { bd = d; best = e; }
      }
      if (best) { b.cd = sh.cd; shoot(b, best, sh.dmg, b.x + (sh.sp ? rand(-sh.sp, sh.sp) : 0), b.y + sh.oy); } else b.cd = .3;
    }
  }
}

