'use strict';
/* ====================== MODO ZOMBIES: supervivencia por oleadas ======================
   Cada oleada es más fuerte que la anterior. Con las oleadas llegan tipos de zombi cada vez más raros.
   Este archivo tiene los datos de los zombies, el control de oleadas y sus habilidades especiales. */
const ZPAL = { t: '#78b24c', d: '#3f7a2c', a: '#b2e67e' };
const isZombie = t => typeof t === 'string' && t.charCodeAt(0) === 122 && t.charCodeAt(1) === 95;   // 'z_...'
const ZPREP = 100;                                   // segundos de preparación antes de la primera oleada
const ZGAP = n => Math.max(48, 78 - n * 2.4);        // segundos hasta la siguiente oleada (se acorta poco a poco)
const ZDIFF = { easy: { cnt: .75, hp: .8 }, normal: { cnt: 1, hp: 1 }, hard: { cnt: 1.35, hp: 1.25 } };
const ZSC = { z_walk: 1.25, z_runner: 1.2, z_crawler: 1.15, z_armored: 1.36, z_spitter: 1.28, z_bloater: 1.5, z_brute: 1.85, z_screamer: 1.3, z_titan: 2.7 };
const ZDEF = {
  z_walk:     { name: 'ZOMBIE',            hp: 55,   sp: 36, dmg: 9,  rng: 18, cd: 1.1,  sight: 170, arm: 0, parm: 0, role: 'No muerto común', strong: 'aldeanos', weak: 'cualquier soldado' },
  z_runner:   { name: 'CORREDOR',         hp: 38,   sp: 96, dmg: 7,  rng: 18, cd: .7,   sight: 220, arm: 0, parm: 0, role: 'Rápido y frágil', strong: 'arqueros', weak: 'lanceros' },
  z_crawler:  { name: 'REPTADOR',         hp: 28,   sp: 74, dmg: 6,  rng: 16, cd: .6,   sight: 170, arm: 0, parm: 0, role: 'Se arrastra en enjambres', strong: 'aldeanos', weak: 'cualquier soldado' },
  z_armored:  { name: 'ACORAZADO',        hp: 130,  sp: 30, dmg: 12, rng: 20, cd: 1.3,  sight: 170, arm: 6, parm: 9, role: 'Casi inmune a las flechas', strong: 'arqueros', weak: 'espadas y asedio' },
  z_spitter:  { name: 'ESCUPIDOR',        hp: 46,   sp: 40, dmg: 10, rng: 115, cd: 1.7, ranged: true, bdmg: 6, sight: 210, arm: 0, parm: 0, role: 'Escupe ácido a distancia', strong: 'infantería', weak: 'jinetes' },
  z_bloater:  { name: 'HINCHADO',         hp: 95,   sp: 28, dmg: 6,  rng: 20, cd: 1.4,  sight: 160, arm: 0, parm: 0, role: 'Explota al morir', strong: 'grupos apretados', weak: 'arqueros a distancia' },
  z_brute:    { name: 'BRUTO',            hp: 330,  sp: 30, dmg: 28, rng: 24, cd: 1.6,  bdmg: 48, aoe: 30, sight: 170, arm: 3, parm: 3, role: 'Golpe en área', strong: 'edificios', weak: 'unidades rápidas' },
  z_screamer: { name: 'CHILLÓN',          hp: 100,  sp: 44, dmg: 4,  rng: 18, cd: 1.2,  sight: 190, arm: 0, parm: 0, role: 'Acelera y llama a más zombies', strong: 'otros zombies', weak: 'asesinarlo rápido' },
  z_titan:    { name: 'TITÁN PÚTRIDO',    hp: 1250, sp: 26, dmg: 60, rng: 34, cd: 2.2,  bdmg: 120, aoe: 52, sight: 230, arm: 4, parm: 5, role: 'Jefe de oleada', strong: 'todo lo que pisa', weak: 'mucho daño concentrado' }
};
Object.assign(DEF, ZDEF);
const ZTOP = { z_walk: 33, z_runner: 30, z_crawler: 15, z_armored: 36, z_spitter: 33, z_bloater: 34, z_brute: 38, z_screamer: 36, z_titan: 40 }, ZHW = { z_walk: 7, z_runner: 7, z_crawler: 9, z_armored: 8, z_spitter: 7, z_bloater: 10, z_brute: 11, z_screamer: 8, z_titan: 13 };
const ZCOST = { z_walk: 1, z_runner: 1.6, z_crawler: .8, z_armored: 3.2, z_spitter: 2.6, z_bloater: 3.4, z_brute: 7, z_screamer: 9, z_titan: 40 };
const ZFROM = { z_walk: 1, z_runner: 2, z_crawler: 3, z_armored: 4, z_spitter: 5, z_bloater: 6, z_brute: 7, z_screamer: 8 };        // primera oleada en la que aparece cada tipo
const ZWT = { z_walk: 10, z_runner: 4, z_crawler: 5, z_armored: 2.6, z_spitter: 2.2, z_bloater: 1.8, z_brute: 1.1, z_screamer: .45 };   // peso de aparición: los raros salen poco
const ZRARE = { z_armored: 1, z_spitter: 1, z_bloater: 1, z_brute: 1, z_screamer: 1 };

function zombieInit() {                                // crea el "jugador" de los no muertos (sin castillo ni economía)
  const zi = S.pl.length, h = S.pl[0];
  S.pl.push({ id: zi, team: zi, ally: 99, name: 'Los No Muertos', dead: false, zombie: true, bot: false, hpMul: 1, age: 1, wood: 0, gold: 0, stone: 0, meat: 0, formation: 'block',
    spot: h.spot, baseX: h.baseX, baseY: h.baseY, side: 1, t: 3, k: 0, n: 0, atk: 0, raids: 0, up: { atk: 0, arm: 0, rng: 0 } });
  S.zt = zi;
  let best = 0; try { best = +localStorage.getItem('caw-zbest') || 0; } catch (e) {}
  msg('Los muertos despiertan: prepara tus defensas, la primera oleada llega en ' + fmtTime(ZPREP));
  S.zw = { n: 0, at: ZPREP, alive: 0, kills: 0, cleared: true, spawned: false, banner: null, bannerT: 0, best, idleT: 0, shout: 0, summoned: 0, groups: 0 };
}
function zombieCastles() { return S.blds.filter(b => b.type === 'castle' && b.hp > 0 && !foe(b.team, S.me)); }
function zombieSpawnPoint(avoid) {                     // punto del borde del mapa lo más lejos posible de tus castillos
  let best = null, bd = -1;
  for (let i = 0; i < 50; i++) {
    const side = (rnd() * 4) | 0;
    const x = side === 0 ? rand(80, 220) : side === 1 ? WORLD - rand(80, 220) : rand(320, WORLD - 320);
    const y = side === 2 ? B0 + rand(40, 130) : side === 3 ? B1 - rand(40, 130) : rand(B0 + 50, B1 - 50);
    if (isWater(x, y) || cliffAt(x, y)) continue;
    const d = avoid.length ? Math.min(...avoid.map(a => Math.hypot(a.x - x, a.y - y))) : 1e4;
    if (d > bd) { bd = d; best = { x, y }; }
    if (d > 1300) break;
  }
  return best || { x: 140, y: B0 + 80 };
}
function zombieTarget() {                              // a dónde marchan: uno de tus castillos
  const cs = zombieCastles(); if (!cs.length) return null;
  return cs[(rnd() * cs.length) | 0];
}
function zombieMakeList(n) {                           // qué zombies trae la oleada n (presupuesto creciente)
  const D = ZDIFF[S.diff] || ZDIFF.normal, list = [];
  const bosses = n % 5 === 0 ? Math.min(3, n / 5) : 0;
  let budget = (4 + n * 2.7 + n * n * .19) * D.cnt - bosses * 18;
  for (const t of Object.keys(ZFROM)) if (ZFROM[t] === n && t !== 'z_walk') { list.push(t); budget -= ZCOST[t]; }   // el tipo nuevo del cartel aparece seguro
  const avail = Object.keys(ZFROM).filter(t => ZFROM[t] <= n);
  const wts = avail.map(t => ZWT[t] * (ZRARE[t] ? 1 + (n - ZFROM[t]) * .07 : 1));
  let guard = 0;
  while (budget > .9 && list.length < 130 && guard++ < 500) {
    let r = rnd() * wts.reduce((a, b) => a + b, 0), k = 0; while (k < wts.length - 1 && (r -= wts[k]) > 0) k++;
    const t = avail[k]; if (ZCOST[t] > budget + 2.2) continue;
    list.push(t); budget -= ZCOST[t];
  }
  for (let i = 0; i < bosses; i++) list.push('z_titan');
  return list;
}
function zombieSpawn(type, x, y, n) {
  const D = ZDIFF[S.diff] || ZDIFF.normal, u = spawn(type, S.zt, x, y);
  u.maxhp = u.hp = Math.round(DEF[type].hp * D.hp * (1 + n * .055));
  u.spm = u.spm0 = .88 + rnd() * .26; u.anim = rnd() * 6; u.zq = 0;
  return u;
}
function zombieSpawnWave(n) {
  const Z = S.zw, list = zombieMakeList(n), cs = zombieCastles(), avoid = cs.length ? cs : [{ x: S.pl[S.me].baseX, y: S.pl[S.me].baseY }];
  const groups = Math.min(3, 1 + Math.floor(n / 4)), pts = [];
  for (let g = 0; g < groups; g++) pts.push(zombieSpawnPoint(avoid.concat(pts)));
  const tgt = zombieTarget();
  list.forEach((t, i) => {
    const p = pts[i % groups], x = clamp(p.x + rand(-70, 70), 40, WORLD - 40), y = clamp(p.y + rand(-55, 55), B0 + 10, B1 - 10), u = zombieSpawn(t, x, y, n);
    if (tgt) u.ord = { t: 'amove', x: tgt.x + rand(-70, 70), y: tgt.y + rand(20, 80) };
  });
  const fresh = Object.keys(ZFROM).filter(t => ZFROM[t] === n), titans = list.filter(t => t === 'z_titan').length;
  Z.banner = { big: 'OLEADA ' + n, small: list.length + ' zombies' + (groups > 1 ? ' por ' + groups + ' flancos' : '') + (titans ? ' · ¡TITÁN PÚTRIDO!' : '') + (fresh.length ? ' · Nuevo: ' + fresh.map(t => DEF[t].name).join(', ') : '') };
  Z.bannerT = 0; Z.spawned = true; Z.cleared = false; Z.total = list.length; Z.groups = groups;
  for (const p of pts) { S.pings = (S.pings || []).filter(q => S.time - q.t < 6); S.pings.push({ x: p.x, y: p.y, t: S.time }); }
  msg('¡Oleada ' + n + ' en camino! Mira el minimapa'); sfx('zhorn');
}
function zombieDeath(e) {                              // efectos al morir: recompensa, explosión del Hinchado
  const Z = S.zw; if (!Z) return;
  Z.kills++;
  const gain = Math.max(1, Math.round(ZCOST[e.type] * 2.2));
  if (S.pl[S.me] && !S.pl[S.me].dead) { S.pl[S.me].gold += gain; if (fogStateAt(e.x, e.y) > 0) S.texts.push({ x: e.x, y: e.y - 24, s: '+' + gain, icon: 'mine', t: 0 }); }
  sfx('zgroan', e.x, e.y);
  if (e.type === 'z_bloater') {
    for (let i = 0; i < 26; i++) S.fx.push({ x: e.x + rand(-6, 6), y: e.y - rand(2, 16), vx: rand(-70, 70), vy: rand(-90, -10), t: 0, life: rand(.5, 1), c: ['#7ccf3a', '#4f9a28', '#b7f56a'][i % 3] });
    sfx('boom', e.x, e.y);
    for (const o of S.units) if (o !== e && o.hp > 0 && Math.hypot(o.x - e.x, (o.y - e.y) * 1.25) < 46) hurt(o, o.team === S.zt ? 22 : 42, e, false);
    for (const b of S.blds) if (b.hp > 0 && Math.abs(b.x - e.x) < b.w / 2 + 30 && Math.abs(b.y - e.y) < 40) hurt(b, 30, e, false);
  } else if (e.type === 'z_titan') { msg('¡El Titán Pútrido ha caído!'); sfx('boom', e.x, e.y); for (let i = 0; i < 30; i++) S.fx.push({ x: e.x + rand(-20, 20), y: e.y - rand(0, 40), vx: rand(-60, 60), vy: rand(-80, -10), t: 0, life: rand(.6, 1.2), c: ['#7ccf3a', '#3f7a2c', '#a8a08a'][i % 3] }); }
}
function zombieTick(dt) {
  const Z = S.zw; if (!Z || S.mode !== 'play') return;
  Z.bannerT += dt;
  let alive = 0; const screamers = [];
  for (const u of S.units) if (u.team === S.zt && u.hp > 0) { alive++; if (u.type === 'z_screamer') screamers.push(u); }
  Z.alive = alive;
  if (S.time >= Z.at && alive < 170) { Z.n++; zombieSpawnWave(Z.n); Z.at = S.time + ZGAP(Z.n); }
  else if (S.time >= Z.at) Z.at = S.time + 5;           // demasiados zombies vivos: se retrasa un poco
  if (Z.spawned && !Z.cleared && alive === 0) {          // oleada superada
    Z.cleared = true; const P = S.pl[S.me], b = 30 + Z.n * 12;
    if (P && !P.dead) { P.wood += b; P.gold += b; P.stone += Math.round(b * .6); P.meat += Math.round(b * .8); }
    msg('¡Oleada ' + Z.n + ' superada! Recompensa +' + b + ' de recursos'); sfx('done');
    if (Z.n > Z.best) { Z.best = Z.n; try { localStorage.setItem('caw-zbest', String(Z.n)); } catch (e) {} }
  }
  // los zombies nunca se quedan quietos: sin orden, marchan a lo más cercano que sea tuyo
  Z.idleT -= dt;
  if (Z.idleT <= 0) {
    Z.idleT = 2.5;
    for (const u of S.units) if (u.team === S.zt && u.hp > 0 && !u.ord) {
      let best = null, bd = 1e9;
      for (const b of S.blds) if (b.hp > 0 && foe(b.team, S.zt)) { const d = Math.hypot(b.x - u.x, b.y - u.y); if (d < bd) { bd = d; best = b; } }
      if (!best) for (const o of S.units) if (o.hp > 0 && foe(o.team, S.zt)) { const d = Math.hypot(o.x - u.x, o.y - u.y); if (d < bd) { bd = d; best = o; } }
      if (best) u.ord = { t: 'amove', x: best.x + rand(-40, 40), y: best.y + rand(10, 50) };
    }
  }
  // Chillón: grito que acelera a los zombies cercanos y llama refuerzos
  for (const u of S.units) if (u.team === S.zt && u.hp > 0) u.spm = u.spm0 || 1;
  for (const s of screamers) {
    for (const u of S.units) if (u.team === S.zt && u.hp > 0 && u !== s && Math.hypot(u.x - s.x, u.y - s.y) < 150) u.spm = (u.spm0 || 1) * 1.32;
    s.shout = (s.shout || 4 + rnd() * 4) - dt;
    if (s.shout <= 0 && fogStateAt(s.x, s.y) > 0) { S.fx.push({ mk: true, zs: true, x: s.x, y: s.y, t: 0, life: 1.1 }); sfx('zscream', s.x, s.y); }
    if (s.shout <= 0) {
      s.shout = 11 + rnd() * 4;
      if (Z.summoned < 14) for (let i = 0; i < 3; i++) { const u = zombieSpawn('z_walk', s.x + rand(-26, 26), s.y + rand(-14, 14), Math.max(1, Z.n - 2)); if (s.ord) u.ord = { t: 'amove', x: s.ord.x || s.x, y: s.ord.y || s.y }; Z.summoned++; }
    }
  }
}
function zombieSummary() { const Z = S.zw; return Z ? Math.max(0, Z.cleared ? Z.n : Z.n - 1) : 0; }
