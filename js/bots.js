'use strict';
/* ---------------- IA de los bots ---------------- */
function botPay(B, d) {
  if (B.wood < d.cost[0] || B.gold < d.cost[1] || B.meat < (d.meat || 0)) return false;
  B.wood -= d.cost[0]; B.gold -= d.cost[1]; B.meat -= (d.meat || 0);
  return true;
}
const BOT_SPOTS = [[130, 20], [-130, 20], [0, 150], [150, 150], [-150, 150], [250, 110], [-250, 110], [0, -130], [180, -140], [-180, -140], [300, 220], [-300, 220], [80, 260], [-80, 260]];
function botBuild(B, type, castle, vils) {
  const wd = type === 'tower' && B.age < 2, c = bcost(type, wd);
  if (B.wood < c[0] || B.gold < c[1] || B.stone < c[2] || B.meat < c[3]) return false;
  const v = vils.find(e => !e.carry && !(e.ord && e.ord.t === 'build'));
  if (!v) return false;
  for (const [dx, dy] of BOT_SPOTS) {
    const x = castle.x + dx * B.side, y = castle.y + dy;
    if (!canPlace(type, x, y)) continue;
    B.wood -= c[0]; B.gold -= c[1]; B.stone -= c[2]; B.meat -= c[3];
    const nb = mkB(type, B.team, x, y, false); if (wd) makeWood(nb);
    S.blds.push(nb); v.ord = { t: 'build', b: nb };
    return true;
  }
  return false;
}
function botTrain(B, bld, type) {
  const d = DEF[type];
  if (B.age < (d.age || 1)) return false;
  if (!botPay(B, d)) return false;
  bld.q.push({ type, t: 0 });
  return true;
}
function runSingleBot(B, dt) {
  B.t -= dt; B.atk -= dt; if (B.t > 0) return; B.t = 2;
  const mine = S.units.filter(e => e.team === B.team && e.hp > 0);
  const myBlds = S.blds.filter(b => b.team === B.team && b.hp > 0);
  const castle = myBlds.find(b => b.type === 'castle');
  if (!castle) return;
  const vils = mine.filter(e => e.type === 'villager');
  const army = mine.filter(e => e.type !== 'villager');
  const queued = myBlds.reduce((n, b) => n + b.q.length, 0);
  const count = t => myBlds.filter(b => b.type === t).length;
  const ready = t => myBlds.find(b => b.type === t && b.built && b.q.length < 2);
  const cap = Math.min(POP_MAX, 20 + count('cabin') * 10), used = mine.length + queued;

  // Cuando ya tiene tropas, ahorra para pasar de edad
  const up = AGE_UP[B.age];
  const saving = !!up && S.time > 200 && vils.length >= 8 && army.length >= 7 && B.raids >= 1;
  if (saving && !(B.save > S.time)) {
    B.save = S.time + 30;
    const lack = [['tree', up.cost[0] - B.wood], ['mine', up.cost[1] - B.gold], ['stone', up.cost[2] - B.stone]].filter(q => q[1] > 0);
    if (lack.length) vils.filter(v => !(v.ord && v.ord.t === 'build')).forEach((v, i) => {
      const kind = lack[i % lack.length][0], r = nearestRes(v, kind, v.x);
      if (r) v.ord = { t: 'gather', r, kind };
    });
  }

  // Recolección
  for (const v of vils) if (!v.ord) {
    const kind = ['tree', 'mine', 'tree', 'animal', 'stone', 'tree', 'mine'][B.k++ % 7];
    const r = nearestRes(v, kind, v.x) || nearestRes(v, 'tree', v.x);
    if (r) v.ord = { t: 'gather', r, kind: r.rtype };
  }

  // Construcción: primero terminar lo empezado
  const pending = myBlds.find(b => !b.built);
  if (pending) {
    if (!vils.some(v => v.ord && v.ord.t === 'build' && v.ord.b === pending)) {
      const v = vils.find(e => !e.carry); if (v) v.ord = { t: 'build', b: pending };
    }
  } else if (used >= cap - 4 && count('cabin') < 4) botBuild(B, 'cabin', castle, vils);
  else if (!count('barracks')) botBuild(B, 'barracks', castle, vils);
  else if (vils.length >= 6 && count('farm') < 2) botBuild(B, 'farm', castle, vils);
  else if (B.age >= 2 && !count('archery')) botBuild(B, 'archery', castle, vils);
  else if (B.age >= 2 && !count('stable')) botBuild(B, 'stable', castle, vils);
  else if (B.age >= 2 && S.time > 240 && !count('siege')) botBuild(B, 'siege', castle, vils);
  else if (B.age >= 2 && S.time > 260 && !count('smith')) botBuild(B, 'smith', castle, vils);
  else if (B.age >= 2 && S.time > 420 && !count('market')) botBuild(B, 'market', castle, vils);
  else if (S.time > 150 && count('tower') < 2) botBuild(B, 'tower', castle, vils);

  // Herrería: mejora con lo que le sobra; mercado: cambia lo que le sobra por lo que le falta
  const sm = myBlds.find(b => b.type === 'smith' && b.built);
  if (sm && S.time > (B.upT || 0)) {
    B.upT = S.time + 20;
    const ks = ['atk', 'arm', 'rng', 'eco', 'sge'].filter(k => B.up[k] < Math.min(3, B.age) && (k !== 'sge' || army.some(e => isSiege(e.type)))).sort((a, b2) => B.up[a] - B.up[b2]);
    for (const k of ks) { const c = BUP[k][B.up[k]]; if (B.wood >= c[0] + 120 && B.gold >= c[1] + 60 && !(up && saving)) { researchUp(sm, k); break; } }
  }
  const mk = myBlds.find(b => b.type === 'market' && b.built);
  if (mk && S.time > (B.trT || 0)) {
    B.trT = S.time + 15;
    const R = ['wood', 'gold', 'stone', 'meat'].sort((a, b2) => B[b2] - B[a]);
    if (B[R[0]] >= 450 && B[R[3]] < 80) tradeRes(mk, R[0], R[3]);
  }

  // Avance de edad, pagando lo mismo que tú
  if (up && vils.length >= 8 && army.length >= 5 && B.wood >= up.cost[0] && B.gold >= up.cost[1] && B.stone >= up.cost[2]) {
    B.wood -= up.cost[0]; B.gold -= up.cost[1]; B.stone -= up.cost[2]; B.age++;
  }

  // Aldeanos y ejército, siempre con sus propios recursos
  let room = cap - used;
  const vq = castle.q.filter(q => q.type === 'villager').length;
  if (room > 0 && vils.length + vq < 10 && castle.q.length < 2 && botTrain(B, castle, 'villager')) room--;
  if (vils.length >= 6 && !saving) {
    const lines = [
      ['barracks', B.age >= 2 ? ['swordsman', 'hoplite', 'sword', 'spear'] : ['spear', 'sword', 'spear']],
      ['archery', B.age >= 3 ? ['archer3', 'archer4'] : ['archer', 'archer2']],
      ['stable', ['scout', 'cavalry', 'knight']],
      ['siege', B.age >= 3 ? ['catapult', 'trebuchet', 'ram'] : ['ram', 'catapult']]
    ];
    for (const [bt, types] of lines) {
      if (bt === 'siege' && army.filter(e => isSiege(e.type)).length >= 1 + B.raids) continue;
      const bl = ready(bt);
      if (bl && room > 0 && army.length + queued < 24 && botTrain(B, bl, types[B.n % types.length])) { room--; B.n++; }
    }
  }

  // Defensa de su base
  const intruder = S.units.find(e => foe(e.team, B.team) && e.hp > 0 && (Math.hypot(e.x - castle.x, e.y - castle.y) < 520 || myBlds.some(b => Math.hypot(e.x - b.x, e.y - b.y) < 260)));
  if (intruder) {
    for (const u of army) if (!u.ord || u.ord.auto) u.ord = { t: 'amove', x: intruder.x, y: intruder.y };
    B.atk = Math.max(B.atk, 20);      // si le atacan, pospone su propia ofensiva
    return;
  }

  // Reagrupa a los soldados sueltos lejos de casa cuando no hay ofensiva
  if (B.atk > 0) for (const u of army) if (!u.ord && Math.hypot(u.x - castle.x, u.y - castle.y) > 320) u.ord = { t: 'move', x: castle.x + 70 * B.side + rnd() * 40, y: castle.y + 40 + rnd() * 60 };
  // Ataque con las tropas que realmente ha entrenado
  const free = army.filter(e => !e.ord);
  const need = Math.min(16, 6 + B.raids * 3);
  if (B.atk <= 0 && free.length >= need) {
    // Los enemigos alternan entre tu castillo y el de tu aliado; el aliado ataca los castillos enemigos
    const targets = S.blds.filter(b => b.type === 'castle' && b.hp > 0 && foe(b.team, B.team))
      .sort((a, b) => Math.hypot(a.x - castle.x, a.y - castle.y) - Math.hypot(b.x - castle.x, b.y - castle.y));
    const tgt = targets[B.raids % targets.length];
    if (tgt) {
      const tgt2 = targets.length > 1 && free.length >= 14 ? targets[(B.raids + 1) % targets.length] : null;   // segundo frente
      const wallNear = (t) => S.blds.filter(b => b.hp > 0 && foe(b.team, B.team) && (b.type === 'wall' || b.type === 'gate' || b.type === 'tower') && Math.hypot(b.x - t.x, b.y - t.y) < 260)
        .sort((a, b2) => Math.hypot(a.x - castle.x, a.y - castle.y) - Math.hypot(b2.x - castle.x, b2.y - castle.y))[0];
      free.slice(0, free.length - 2).forEach((u, i) => {
        const t = tgt2 && i % 3 === 2 ? tgt2 : tgt;
        if (isSiege(u.type)) { const w = wallNear(t); u.ord = w ? { t: 'attack', e: w, back: null } : { t: 'amove', x: t.x + 60, y: t.y + 14 }; }
        else u.ord = { t: 'amove', x: t.x + 60 + (i % 4) * 12, y: t.y + 14 + Math.floor(i / 4) * 10 };
      });
      B.raids++; B.atk = Math.round(120 * DIFF[B.bd || S.diff].gap);
      if (!foe(B.team, S.me)) msg(B.name + ' sale a atacar');
      else if (!foe(tgt.team, S.me)) msg('¡' + B.name + (tgt.team === S.me ? ' marcha hacia tu castillo!' : ' ataca a ' + S.pl[tgt.team].name + '!'));
    }
  }
}
function botAI(dt) {
  if (!S.bots) return;
  for (const B of S.bots) runSingleBot(B, dt);
}
function cleanup() {
  if (S.zw) { let more; do { more = false; for (const e of S.units) if (e.hp <= 0 && !e.zd && isZombie(e.type)) { e.zd = true; zombieDeath(e); more = true; } } while (more); }   // efectos al morir los zombis
  for (const e of S.units) if (e.hp <= 0) S.corpses.push({ type: e.type, team: e.team, x: e.x, y: e.y, face: e.face, t: 0 });
  S.units = S.units.filter(e => e.hp > 0);
  for (const b of S.blds) if (b.hp <= 0) {
    for (let i = 0; i < 24; i++) S.fx.push({ x: b.x + rand(-b.w / 2, b.w / 2), y: b.y - rand(0, b.h), vx: rand(-40, 40), vy: rand(-70, -10), t: 0, life: rand(.5, 1.1), c: ['#b7bdcf', '#8a5a2b', '#555a66'][i % 3] });
    if (b.type === 'castle' && !S.pl[b.team].dead) {
      const o = S.pl[b.team]; o.dead = true;
      for (const u of S.units) if (u.team === b.team) u.hp = 0;
      for (const other of S.blds) if (other.team === b.team) other.hp = 0;
      msg(b.team === S.me ? 'Tu castillo ha caído' : '¡Cayó un castillo! ' + o.name + ' queda fuera de la partida');
    }
  }
  if (S.mode === 'play' && S.gm !== 'free') {
    const alive = new Set(S.pl.filter(o => !o.dead).map(o => o.ally)), mine = S.pl[S.me];
    if (S.online) {
      if (alive.size <= 1) { S.mode = 'over'; S.result = alive.has(mine.ally) ? 'win' : 'lose'; sfx(S.result); netResult(alive.size ? [...alive][0] : -1); }
      else if (mine.dead && !S.reveal) { S.reveal = true; msg(alive.has(mine.ally) ? 'Estás fuera: mira cómo pelea tu equipo' : 'Estás fuera de la partida'); }
    } else if (mine.dead) { S.mode = 'over'; S.result = 'lose'; sfx('lose'); }
    else if (S.gm === 'skirmish' && S.pl.every(o => o.dead || o.ally === mine.ally)) { S.mode = 'over'; S.result = 'win'; sfx('win'); }
  }
  S.blds = S.blds.filter(b => b.hp > 0);
  for (const r of S.res) if (r.amt <= 0 && r.respawnAt && S.time >= r.respawnAt) { r.amt = r.max; r.respawnAt = 0; r.x = r.homeX; r.y = r.homeY; r.roamX = r.x; r.roamY = r.y; r.dead = false; r.fall = 0; r.st = undefined; spark(r.x, r.y - 8, '#b8e58a', 8); }
  if (S.sel.some(e => e.hp <= 0 || e.amt === 0)) setSel(S.sel.filter(e => e.hp > 0 && S.blds.concat(S.units).includes(e)));
}
const CHEAT_HELP = 'recursos 5000 · madera/oro/piedra/comida 500 · infinito · edad · revelar';
const MAX_RES = 99999;
function cheat(text) {
  const [cmd, num] = text.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/\s+/);
  const n = num === undefined ? 1000 : Math.floor(Number(num));
  const KEY = { madera: 'wood', oro: 'gold', piedra: 'stone', comida: 'meat', carne: 'meat' };
  if (!cmd) return;
  if ((KEY[cmd] || cmd === 'recursos') && !(n > 0)) { msg('Escribe una cantidad, por ejemplo: ' + cmd + ' 500'); return; }
  if (KEY[cmd] || cmd === 'recursos') {
    for (const k of cmd === 'recursos' ? ['wood', 'gold', 'stone', 'meat'] : [KEY[cmd]]) S[k] = Math.min(MAX_RES, S[k] + n);
    msg('Truco: +' + n + ' de ' + cmd);
  } else if (cmd === 'infinito') { S.infinite = !S.infinite; msg('Recursos infinitos: ' + (S.infinite ? 'activados' : 'desactivados')); }
  else if (cmd === 'edad') { S.age = 3; msg('Truco: Edad III'); }
  else if (cmd === 'revelar') { S.reveal = !S.reveal; msg('Mapa revelado: ' + (S.reveal ? 'sí' : 'no')); }
  else msg(cmd === 'ayuda' ? CHEAT_HELP : 'Truco desconocido. Escribe: ayuda');
  if (S.msg === CHEAT_HELP) S.msgT = 8;
}
function tick(dt) {
  if (S.infinite) S.wood = S.gold = S.stone = S.meat = MAX_RES;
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
    p.y = p.sy + (ty - p.sy) * k - Math.sin(Math.PI * k) * (p.rock ? Math.min(110, p.dist * 0.5) : Math.min(38, p.dist * 0.22));
    if (p.t >= 1) {
      p.done = true; if (e.hp > 0) hurt(e, p.dmg, p.from, true);
      if (p.rock) {                                     // la piedra golpea en área
        const sd = DEF[p.from.type].dmg * .6;
        for (const o of S.units) if (o !== e && o.hp > 0 && foe(o.team, p.from.team) && Math.hypot(o.x - e.x, (o.y - e.y) * 1.3) < 28) hurt(o, sd, p.from, true);
        spark(e.x, e.y - 6, '#b8a98a', 8); sfx('boom', e.x, e.y);
      }
    }
  }
  S.projs = S.projs.filter(p => !p.done);
  for (const t of S.texts) t.t += dt; S.texts = S.texts.filter(t => t.t < 1.4);
  for (const f of S.fx) { f.t += dt; if (!f.mk) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 160 * dt; } }
  S.fx = S.fx.filter(f => f.t < f.life);
  for (const c of S.corpses) c.t += dt; S.corpses = S.corpses.filter(c => c.t < 6);
  for (const r of S.res) {
    r.shake = Math.max(0, r.shake - dt);
    if (r.rtype === 'animal' && r.amt > 0 && r.dead) { r.fall = Math.min(1, (r.fall || 0) + dt * 4); r.moving = false; }
    else if (r.rtype === 'animal' && r.amt > 0) {
      if (r.st === undefined) { r.st = 'idle'; r.roamT = rand(.5, 4); r.face = rnd() < .5 ? -1 : 1; r.hd = rand(0, 6.283); }
      if (r.hold > S.time) r.moving = false;
      else {
        r.roamT -= dt;
        if (r.st === 'idle') {
          r.moving = false;
          if (r.roamT <= 0) { r.st = 'walk'; r.roamT = rand(3, 7); r.hd += rand(-1.2, 1.2); }
        } else {
          r.hd += rand(-1, 1) * dt * 1.4;
          const vx = Math.cos(r.hd) * 11, vy = Math.sin(r.hd) * 11 * .45;
          const nx = r.x + vx * dt, ny = r.y + vy * dt;
          if (nx < 20 || nx > WORLD - 20 || isWater(nx, r.y) || cliffAt(nx, r.y)) r.hd = Math.PI - r.hd; else r.x = nx;
          if (ny < B0 + 4 || ny > B1 - 4 || isWater(r.x, ny) || cliffAt(r.x, ny)) r.hd = -r.hd; else r.y = ny;
          r.moving = true; if (Math.abs(vx) > 1) r.face = vx > 0 ? 1 : -1;
          if (r.roamT <= 0) { r.st = 'idle'; r.roamT = rand(2, 7); r.moving = false; }
        }
      }
    }
  }
  botAI(dt);
  missionTick();
  if (S.zw) zombieTick(dt);
  if (S.gm === 'survival' && S.mode === 'play' && S.time >= SURVIVE) { S.mode = 'over'; S.result = 'win'; sfx('win'); }
  S.msgT = Math.max(0, S.msgT - dt);
  cleanup();
  updateFog();
}

