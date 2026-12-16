'use strict';
/* ---------------- historia ---------------- */
const STORY = [
  { title: 'La corona vacía', cast: [['swordsman', 0]], castle: true,
    text: 'Durante cien años, el rey Aldren, llamado el Gran Lobo, mantuvo en paz el valle del Río de Plata. Pero una noche de invierno murió sin dejar heredero, y su corona quedó vacía.' },
  { title: 'Los dos traidores', cast: [['swordsman', 1], ['cataphract', 1]],
    text: 'El Barón Corvo, desde las tierras del noreste, y el General Brunco, desde el sureste, juraron repartirse el reino. Sus aldeas arden en forjas: cada día arman más soldados.' },
  { title: 'La última alianza', cast: [['swordsman', 0], ['swordsman', 2]],
    text: 'Tú eres el último capitán de la Casa del Lobo Azul. Solo la Dama Sayra, de la Casa del Sol, al noroeste, ha respondido a tu llamado. Juntos son la última esperanza del valle.' },
  { title: 'Tu misión', cast: [['spear', 0], ['sword', 0], ['archer', 0]],
    text: 'Reúne madera, oro y piedra. Explora entre la niebla, toma las mesetas, cruza los puentes del río y derriba los dos castillos enemigos. ¡Que aúlle el Lobo!' }
];
const CPS = 45;                       // letras por segundo del texto
function startStory() { restart(); if (CFG.gm === 'zombies') return; S.mode = 'story'; S.page = 0; S.storyT = 0; }
function storyNext() {
  if (S.storyT * CPS < STORY[S.page].text.length) { S.storyT = 1e3; return; }
  sfx('click');
  if (S.page < STORY.length - 1) { S.page++; S.storyT = 0; } else S.mode = 'play';
}
function drawStory() {
  const pg = STORY[S.page];
  K.fillStyle = 'rgba(5,7,14,.9)'; K.fillRect(0, 0, UW, UH);
  frame(190, 70, 900, 560);
  txt('LA CORONA DEL LOBO · ' + (S.page + 1) + ' de ' + STORY.length, 640, 118, 18, '#c9a24a', 'center', false);
  txt(pg.title, 640, 170, 46, '#ffe27a', 'center');
  // escena con los personajes
  const n = pg.cast.length, step = 150, x0 = 640 - (n - 1) * step / 2 + (pg.castle ? 90 : 0);
  if (pg.castle) drawBldFit(K, { type: 'castle', team: S.me }, 540, 280, 190, 170);
  pg.cast.forEach(([type, team], i) => drawUnit(K, { type, team, face: i > (n - 1) / 2 ? -1 : 1, anim: 0, moving: false, atk: 0, carry: 0, work: false }, x0 + i * step, 360, 150 / unitTop(type), false));
  // texto que se va escribiendo, línea por línea
  K.font = 'bold 24px Georgia, serif';
  const lines = [''];
  for (const w of pg.text.split(' ')) {
    const t = lines[lines.length - 1] ? lines[lines.length - 1] + ' ' + w : w;
    if (K.measureText(t).width > 800) lines.push(w); else lines[lines.length - 1] = t;
  }
  let left = Math.floor(S.storyT * CPS);
  lines.forEach((l, i) => { if (left > 0) txt(l.slice(0, left), 240, 418 + i * 38, 24, '#f4ead2', 'left', false); left -= l.length + 1; });
  txt('Clic o Enter: continuar · Esc: saltar la historia', 640, 600, 17, '#cfc3a6', 'center', false);
}


/* ====================== guardado de partida (localStorage, 3 ranuras) ====================== */
let lastSetup = null;                 // datos con los que se creó la partida (semilla, jugadores, mapa)
const isEnt = v => v && typeof v === 'object' && typeof v.id === 'number' && (v.kind === 'u' || v.kind === 'b' || v.kind === 'r');
function slotMeta(i) { try { const m = localStorage.getItem('cw_meta_' + i); return m ? JSON.parse(m) : null; } catch (e) { return null; } }
function saveGame(i) {
  if (!S || S.online || !lastSetup || (S.mode !== 'play' && S.mode !== 'pause')) return false;
  try {
    const top = new Set([S.units, S.blds, S.res]);
    const data = { v: 1, setup: lastSetup, gm: S.gm, rng: rngState, uid, fog: fogGrid, time: S.time, wave: S.wave, nextWave: S.nextWave, cam: S.cam, camY: S.camY, zoom: S.zoom,
      mission: S.mission || null, units: S.units, blds: S.blds, res: S.res, pl: S.pl };
    const json = JSON.stringify(data, function (k, v) { return isEnt(v) && !top.has(this) ? { __r: v.id } : v; });
    localStorage.setItem('cw_save_' + i, json);
    localStorage.setItem('cw_meta_' + i, JSON.stringify({ t: S.time, age: S.pl[S.me].age, when: new Date().toLocaleString('es-PE'), mission: S.mission ? S.mission.id : -1, kb: Math.round(json.length / 1024) }));
    return true;
  } catch (e) { console.error(e); return false; }
}
function loadGame(i) {
  let d; try { d = JSON.parse(localStorage.getItem('cw_save_' + i)); } catch (e) { d = null; }
  if (!d || d.v !== 1) return false;
  const mute = S ? S.mute : false;
  CFG.gm = d.gm; newGame('play', Object.assign({}, d.setup, { local: true }));
  const map = new Map(); for (const e of d.units.concat(d.blds, d.res)) map.set(e.id, e);
  const fix = o => { for (const k in o) { const v = o[k]; if (v && typeof v === 'object') { if (v.__r !== undefined && Object.keys(v).length === 1) o[k] = map.get(v.__r); else fix(v); } } };
  for (const e of map.values()) fix(e);
  S.units = d.units; S.blds = d.blds; S.res = d.res; S.pl = d.pl; S.bots = S.pl.filter(p => p.bot);
  S.time = d.time; S.wave = d.wave; S.nextWave = d.nextWave; S.cam = d.cam; S.camY = d.camY; S.zoom = d.zoom; S.mission = d.mission;
  rngState = d.rng; uid = d.uid; fogGrid = d.fog; fogDirty = true; S.mute = mute; S.mode = 'play'; S.sel = [];
  S.walls = S.blds.filter(b => (b.type === 'wall' || b.type === 'gate') && b.built && b.hp > 0);
  msg('Partida cargada'); return true;
}

/* ====================== campaña: 4 misiones con objetivos ====================== */
const camp = (who, f) => S.units.filter(e => e.team === S.me && e.hp > 0 && f(e)).length;
const mine = (t, built) => S.blds.filter(b => b.team === S.me && b.hp > 0 && b.type === t && (!built || b.built)).length;
const soldiers = () => camp(0, e => !isCiv(e.type) && !isSiege(e.type));
const MISSIONS = [
  { title: 'El despertar del Lobo', map: 'pradera', diff: 'easy', slots: [1, 0, 1, 0, 0, 0], peace: [1],
    text: 'Tu aldea renace entre las cenizas. Antes de pensar en la guerra hay que aprender a vivir: cultiva, reúne gente y arma una pequeña guardia. El Barón Corvo todavía no se ha movido.',
    objs: [['Construye una granja', () => mine('farm', true) > 0], ['Reúne 12 aldeanos', () => camp(0, e => e.type === 'villager') >= 12], ['Entrena 5 soldados', () => soldiers() >= 5], ['Avanza a la Edad II', () => S.pl[S.me].age >= 2]] },
  { title: 'Defiende el valle', map: 'nieve', diff: 'normal', slots: [1, 0, 1, 1, 0, 0], rush: 150,
    text: 'Corvo y Brunco marchan juntos hacia tu castillo bajo la nieve. Levanta torres y muros, arma tus tropas y resiste hasta que lleguen los refuerzos.',
    objs: [['Construye 2 torres', () => mine('tower', true) >= 2], ['Ten 12 soldados', () => soldiers() >= 12], ['Sobrevive hasta las 10:00', () => S.time >= 600]] },
  { title: 'Rutas del oro', map: 'desierto', diff: 'normal', slots: [1, 0, 0, 1, 0, 0],
    text: 'En el desierto la riqueza se cambia, no solo se cava. Abre un mercado, equipa a tus soldados en la herrería y forma un ejército antes de que Brunco te encuentre.',
    objs: [['Construye un mercado', () => mine('market', true) > 0], ['Haz un intercambio en el mercado', () => S.mission && S.mission.traded], ['Construye una herrería y compra una mejora', () => mine('smith', true) > 0 && Object.values(S.pl[S.me].up).some(v => v > 0)], ['Ten 20 soldados', () => soldiers() >= 20]] },
  { title: 'La caída de los traidores', map: 'arenoso', diff: 'hard', slots: [1, 1, 1, 1, 0, 0], roman: [3],
    text: 'Es la batalla final. Con la Dama Sayra a tu lado, derriba los castillos del Barón Corvo y del General Brunco. Que aúlle el Lobo.',
    objs: [['Derriba el castillo del Barón Corvo', () => S.pl.some(p => p.name === 'El Barón Corvo' && p.dead)], ['Derriba el castillo del General Brunco', () => S.pl.some(p => p.name === 'El General Brunco' && p.dead)]], needAll: false }
];
function campProg() { try { return Math.min(MISSIONS.length - 1, +localStorage.getItem('cw_camp') || 0); } catch (e) { return 0; } }
function campUnlock(n) { try { if (n > campProg()) localStorage.setItem('cw_camp', n); } catch (e) {} }
function startMission(i) {
  const M = MISSIONS[i];
  CFG.gm = 'skirmish'; CFG.map = M.map; CFG.diff = M.diff; CFG.rand = false;
  CFG.slots.forEach((s, j) => { s.on = !!M.slots[j]; s.diff = M.diff; s.civ = (M.roman || []).includes(j) ? 'romano' : 'lobo'; });
  restart(); S.mission = { id: i, traded: 0, done: M.objs.map(() => false) };
  for (const p of S.pl) if (p.bot) { if (M.peace && M.peace.includes(S.pl.indexOf(p))) p.atk = 1e9; else if (M.rush) p.atk = Math.min(p.atk, M.rush); }
  S.mode = 'brief';
}
function missionTick() {
  const m = S.mission; if (!m || S.mode !== 'play') return;
  if ((S.time * 2 | 0) === m.chk) return; m.chk = S.time * 2 | 0;
  const M = MISSIONS[m.id]; M.objs.forEach((o, i) => { if (!m.done[i]) { try { if (o[1]()) { m.done[i] = true; msg('Objetivo cumplido: ' + o[0]); sfx('done'); } } catch (e) {} } });
  if (m.done.every(Boolean)) { S.mode = 'over'; S.result = 'win'; sfx('win'); campUnlock(m.id + 1); }
}
function drawMission() {
  const m = S.mission, M = MISSIONS[m.id], h = 34 + M.objs.length * 24;
  K.fillStyle = 'rgba(8,10,24,.72)'; K.fillRect(10, 70, 330, h); K.strokeStyle = '#c9a24a'; K.lineWidth = 2; K.strokeRect(10, 70, 330, h);
  txt('MISIÓN ' + (m.id + 1) + ' · ' + M.title.toUpperCase(), 20, 92, 15, '#ffe27a', 'left', false);
  M.objs.forEach((o, i) => txt((m.done[i] ? '✔ ' : '◻ ') + o[0], 22, 116 + i * 24, 15, m.done[i] ? '#8be07a' : '#f4ead2', 'left', false));
}
function drawBrief() {
  const m = S.mission, M = MISSIONS[m.id];
  K.fillStyle = 'rgba(5,7,14,.92)'; K.fillRect(0, 0, UW, UH); frame(190, 70, 900, 560);
  txt('CAMPAÑA · MISIÓN ' + (m.id + 1) + ' de ' + MISSIONS.length, 640, 118, 18, '#c9a24a', 'center', false);
  txt(M.title, 640, 175, 46, '#ffe27a', 'center');
  K.font = 'bold 22px Georgia, serif'; const lines = ['']; for (const w of M.text.split(' ')) { const t = lines[lines.length - 1] ? lines[lines.length - 1] + ' ' + w : w; if (K.measureText(t).width > 800) lines.push(w); else lines[lines.length - 1] = t; }
  lines.forEach((l, i) => txt(l, 240, 228 + i * 32, 22, '#f4ead2', 'left', false));
  const y0 = 240 + lines.length * 32; txt('OBJETIVOS', 240, y0, 20, '#ffe27a', 'left', false);
  M.objs.forEach((o, i) => txt('• ' + o[0], 250, y0 + 32 + i * 28, 20, '#f4ead2', 'left', false));
  menuBtn('COMENZAR', 540, 556, 200, 52, { gold: true, size: 24 });
}
const briefClick = () => { if (inR(540, 556, 200, 52)) { S.mode = 'play'; sfx('click'); } };

/* ====================== pantalla de ranuras (guardar / cargar) ====================== */
const SLOT_R = i => ({ x: 270, y: 190 + i * 118, w: 740, h: 96 });
function drawSlots(saving) {
  frame(230, 120, 820, 420);
  txt(saving ? 'GUARDAR / CARGAR PARTIDA' : 'CARGAR PARTIDA', 640, 168, 30, '#ffe27a', 'center');
  for (let i = 0; i < 3; i++) {
    const r = SLOT_R(i), m = slotMeta(i);
    K.fillStyle = 'rgba(0,0,0,.35)'; K.fillRect(r.x, r.y, r.w, r.h);
    txt('Ranura ' + (i + 1), r.x + 16, r.y + 36, 24, '#ffe27a', 'left', false);
    txt(m ? (m.mission >= 0 ? 'Misión ' + (m.mission + 1) + ' · ' : '') + 'Edad ' + m.age + ' · ' + fmtTime(m.t) + ' de juego' : 'Vacía', r.x + 16, r.y + 64, 18, '#f4ead2', 'left', false);
    if (m) txt(m.when, r.x + 16, r.y + 86, 14, '#cfc3a6', 'left', false);
    if (saving) menuBtn('GUARDAR', r.x + 400, r.y + 22, 150, 52, { size: 20 });
    if (m) menuBtn('CARGAR', r.x + 570, r.y + 22, 150, 52, { size: 20, gold: true });
  }
  if (S.slotMsg && S.slotMsgT > S.menuT + S.time) txt(S.slotMsg, 640, 566, 20, '#8be07a', 'center', false);
}
function slotsClick(saving, back) {
  for (let i = 0; i < 3; i++) {
    const r = SLOT_R(i), m = slotMeta(i);
    if (saving && inR(r.x + 400, r.y + 22, 150, 52)) { S.slotMsg = saveGame(i) ? 'Partida guardada en la ranura ' + (i + 1) : 'No se pudo guardar'; S.slotMsgT = 1e9; sfx('click'); return; }
    if (m && inR(r.x + 570, r.y + 22, 150, 52)) { sfx('click'); if (!loadGame(i) && S) { S.slotMsg = 'La partida está dañada'; S.slotMsgT = 1e9; } return; }
  }
  if (inR(BACK.x, BACK.y, BACK.w, BACK.h)) { sfx('click'); back(); }
}

const overNext = () => !!(S.mission && S.result === 'win' && S.mission.id < MISSIONS.length - 1);
function overAction() { if (S.online) backToRoom(); else if (S.mission) startMission(S.mission.id + (overNext() ? 1 : 0)); else restart(); }
/* menú de campaña */
const CAMP_R = i => ({ x: 340, y: 190 + i * 100, w: 600, h: 82 });
function drawCampaign() {
  txt('CAMPAÑA · LA CORONA DEL LOBO', 640, 150, 34, '#ffe27a', 'center');
  const pr = campProg();
  MISSIONS.forEach((M, i) => { const r = CAMP_R(i), ok = i <= pr;
    menuBtn((i + 1) + '. ' + M.title.toUpperCase() + (ok ? '' : '  (bloqueada)'), r.x, r.y, r.w, r.h, { gold: ok && i === pr, dark: !ok, size: 22 }); });
  txt('Completa cada misión para desbloquear la siguiente', 640, 620, 18, '#cfc3a6', 'center', false);
}
function campaignClick() {
  const pr = campProg();
  MISSIONS.forEach((M, i) => { const r = CAMP_R(i); if (i <= pr && inR(r.x, r.y, r.w, r.h)) { sfx('click'); startMission(i); } });
  if (inR(BACK.x, BACK.y, BACK.w, BACK.h)) toMenu('main');
}
