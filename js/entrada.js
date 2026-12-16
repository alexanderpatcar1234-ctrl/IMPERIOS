'use strict';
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
function miniToWorldY(y) { return clamp((y - MM.y) / MM.h, 0, 1) * WORLD; }
function inMini(x, y) { return x >= MM.x && x <= MM.x + MM.w && y >= MM.y && y <= MM.y + MM.h; }
function miniToWorld(x) { return clamp((x - MM.x) / MM.w, 0, 1) * WORLD; }
function mpos(ev) { const r = ui.getBoundingClientRect(); mx = (ev.clientX - r.left) * UW / r.width; my = (ev.clientY - r.top) * UH / r.height; }
function restart() { const m = S.mute; newGame('play'); S.mute = m; }
function goMenu() { leaveNet(); const m = S.mute; newGame('menu'); S.mute = m; }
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
  if ((S.mode === 'menu' || S.mode === 'pause') && S.sdrag && (ev.buttons & 1)) setSlider(S.sdrag);
  if (S.drag && S.drag.mini && (ev.buttons & 1)) { S.cam = clamp(miniToWorld(mx) - vw() / 2, 0, WORLD - vw()); S.camY = camToY(miniToWorldY(my)); }
  if (S.drag && !S.drag.mini && !S.drag.on && Math.hypot(mx - S.drag.x, my - S.drag.y) > 8) S.drag.on = true;
});
addEventListener('mouseup', () => { if (S && (S.mode === 'menu' || S.mode === 'pause') && S.sdrag) { S.sdrag = null; saveSet(); sfx('click'); } });
ui.addEventListener('mousedown', ev => {
  audio(); mpos(ev);
  if (S.mode === 'menu') { if (ev.button === 0) menuClick(); return; }
  if (S.mode === 'story') { if (ev.button === 0) storyNext(); return; }
  if (S.mode === 'brief') { if (ev.button === 0) briefClick(); return; }
  if (S.mode === 'over') { const i = overlayHit(2); if (i === 0) overAction(); else if (i === 1) goMenu(); return; }
  if (S.mode === 'pause') {
    if (S.pauseScr === 'settings') { settingsClick(() => { S.pauseScr = null; }); return; }
    if (S.pauseScr === 'saves') { slotsClick(true, () => { S.pauseScr = null; }); return; }
    const i = overlayHit(5); if (i === 0) S.mode = 'play'; else if (i === 1) { S.pauseScr = 'saves'; S.slotMsg = ''; sfx('click'); } else if (i === 2) { S.pauseScr = 'settings'; sfx('click'); } else if (i === 3) { if (S.mission) startMission(S.mission.id); else restart(); } else if (i === 4) goMenu(); return;
  }
  if (ev.button === 0 && mx < 132 && my >= 54 && my <= 88 && idleList().length) { selectIdle(); return; }
  if (ev.button === 2) {
    if (S.placing || S.cmd) { S.placing = null; S.cmd = null; S.wallA = null; return; }
    if (inMini(mx, my)) { issueSmart(miniToWorld(mx), miniToWorldY(my)); return; }
    if (my < PANEL) { const p = wpos(); issueSmart(p.x, p.y); }
    return;
  }
  if (ev.button !== 0) return;
  if (mx < 132 && my < 48) { if (S.online) askLeave(); else S.mode = 'pause'; return; }
  if (inMini(mx, my)) { S.cam = clamp(miniToWorld(mx) - vw() / 2, 0, WORLD - vw()); S.camY = camToY(miniToWorldY(my)); S.drag = { mini: true }; return; }
  if (my >= PANEL) {
    for (const b of buttons()) if (Math.hypot(mx - b.cx, my - b.cy) < 24) { b.fn(); sfx('click'); return; }
    return;
  }
  if (S.placing === 'wall') {
    const [px, py] = wallPoint(sx2w(mx), sy2w(my));
    if (!S.wallA) { S.wallA = [px, py]; S.wallDown = { x: mx, y: my }; }
    else issueWall([px, py]);
    return;
  }
  if (S.placing === 'gate') { act({ k: 'gate', x: sx2w(mx), y: sy2w(my), w: !!S.placeWood }); S.placing = null; return; }
  if (S.placing) { issueBuild(sx2w(mx), sy2w(my)); return; }
  if (S.cmd) {
    const sel = S.sel.filter(e => e.kind === 'u' && e.team === S.cur), p = wpos();
    if (sel.length) act({ k: 'move', type: S.cmd, x: p.x, y: p.y });
    S.cmd = null; return;
  }
  S.drag = { x: mx, y: my, on: false, shift: ev.shiftKey };
});
addEventListener('mouseup', ev => {            // arrastrar para trazar un muro
  if (!S || S.placing !== 'wall' || !S.wallDown || ev.button !== 0) return;
  const d = S.wallDown; S.wallDown = null;
  if (Math.hypot(mx - d.x, my - d.y) > 14 && S.wallA) { const [px, py] = wallPoint(sx2w(mx), sy2w(my)); issueWall([px, py]); }
});
addEventListener('mouseup', ev => {
  if (!S || !S.drag) return;
  const d = S.drag; S.drag = null;
  if (d.mini || ev.button !== 0 || S.mode !== 'play') return;
  if (d.on) {
    const x1 = sx2w(Math.min(d.x, mx)), x2 = sx2w(Math.max(d.x, mx)), y1 = sy2w(Math.min(d.y, my)), y2 = sy2w(Math.max(d.y, my));
    let list = S.units.filter(e => e.team === S.cur && e.hp > 0 && e.x >= x1 && e.x <= x2 && e.y - 10 >= y1 - 12 && e.y - 10 <= y2 + 4);
    if (d.shift) list = S.sel.filter(e => e.kind === 'u').concat(list.filter(e => !S.sel.includes(e)));
    if (list.length) setSel(list);
  } else {
    const p = { x: sx2w(d.x), y: sy2w(d.y) }, t = pick(p.x, p.y);
    if (t && t.kind !== 'r') {
      if (d.shift && t.kind === 'u' && t.team === S.cur) setSel(S.sel.includes(t) ? S.sel.filter(e => e !== t) : S.sel.filter(e => e.kind === 'u').concat([t]));
      else if (t.kind === 'u' && t.team === S.cur && S.lastClk && S.lastClk.u === t.id && performance.now() - S.lastClk.t < 400) {
        // doble clic: selecciona todas las unidades del mismo tipo cercanas
        setSel(S.units.filter(e => e.team === S.cur && e.hp > 0 && e.type === t.type && !e.gar && Math.hypot(e.x - t.x, e.y - t.y) < 320));
        S.lastClk = null;
      } else { setSel([t]); S.lastClk = t.kind === 'u' ? { u: t.id, t: performance.now() } : null; }
      sfx('click');
    } else if (!t) setSel([]);
  }
});
addEventListener('keydown', ev => {
  if (panelOpen() || /^(INPUT|SELECT|BUTTON)$/.test(ev.target && ev.target.tagName)) return;
  audio(); const k = ev.key.toLowerCase();
  // Caja de trucos: mientras está abierta, las teclas solo escriben
  if (S.chat != null) {
    ev.preventDefault();
    if (k === 'enter') { const t = S.chat; S.chat = null; cheat(t); }
    else if (k === 'escape') S.chat = null;
    else if (k === 'backspace') S.chat = S.chat.slice(0, -1);
    else if (ev.key.length === 1 && S.chat.length < 30) S.chat += ev.key;
    return;
  }
  if (k === 'enter' && S.mode === 'play' && S.online) { msg('Los trucos están desactivados en multijugador'); return; }
  if (k === 'enter' && S.mode === 'play' && !ev.repeat) { S.chat = ''; for (const key in keys) keys[key] = false; ev.preventDefault(); return; }
  keys[k] = true;
  if (k === 'm') { S.mute = !S.mute; return; }
  if (k === 'n' && S.mode !== 'menu') { SET.music = !SET.music; saveSet(); applyAudio(); msg('Música: ' + (SET.music ? 'sí' : 'no')); return; }
  if (S.mode === 'menu') {
    const sc = menuScr();
    if (k === 'escape') { if (sc !== 'main') toMenu('main'); return; }
    if (k === 'enter') { if (sc === 'main') toMenu('modes'); else if (sc === 'modes') toMenu('play'); else if (sc === 'play') { if (!skValid()) startStory(); } return; }
    if ((sc === 'play' || sc === 'modes') && k >= '1' && k <= String(GM.length)) CFG.gm = GM[+k - 1].id;
    return;
  }
  if (S.mode === 'story') { if (k === 'escape') S.mode = 'play'; else if ((k === 'enter' || k === ' ') && !ev.repeat) { ev.preventDefault(); storyNext(); } return; }
  if (S.mode === 'over') { if (k === 'enter') overAction(); return; }
  if (S.mode === 'brief') { if (k === 'enter' || k === ' ') { S.mode = 'play'; } return; }
  if ((k === 'escape' || k === 'p') && S.mode === 'pause' && (S.pauseScr === 'settings' || S.pauseScr === 'saves')) { S.pauseScr = null; sfx('click'); return; }
  if (k === 'escape' || k === 'p') {
    if (S.placing || S.cmd) { S.placing = null; S.cmd = null; S.wallA = null; } else if (S.online) askLeave(); else S.mode = S.mode === 'pause' ? 'play' : 'pause';
    return;
  }
  if (S.mode !== 'play') return;
  if (k === ' ') { if (S.alert) { S.cam = clamp(S.alert.x - vw() / 2, 0, WORLD - vw()); S.camY = camToY(S.alert.y); } ev.preventDefault(); return; }
  if (k === '.' && S.mode === 'play') { selectIdle(); return; }
  { const m = S.mode === 'play' && /^Digit([1-9])$/.exec(ev.code || '');
    if (m) {                                                    // grupos de control: Mayús o Ctrl + número guarda, número llama (doble pulsación centra)
      const n = m[1]; S.groups = S.groups || {};
      if (ev.shiftKey || ev.ctrlKey || ev.metaKey) { const ids = S.sel.filter(e => e.team === S.me).map(e => e.id); if (ids.length) { S.groups[n] = ids; msg('Grupo ' + n + ' guardado (' + ids.length + ')'); } ev.preventDefault(); return; }
      const list = (S.groups[n] || []).map(id => S.units.find(u => u.id === id) || S.blds.find(b => b.id === id)).filter(e => e && e.hp > 0);
      if (list.length) { setSel(list); if (S.grpT === n && S.time - S.grpAt < .4) { S.cam = clamp(list[0].x - vw() / 2, 0, WORLD - vw()); S.camY = camToY(list[0].y); } S.grpT = n; S.grpAt = S.time; }
      return;
    } }
  if (k === 'h') { const c = S.blds.find(b => b.team === S.cur && b.type === 'castle'); if (c) { S.cam = clamp(c.x - vw() / 2, 0, WORLD - vw()); S.camY = camToY(c.y); } return; }
  if (k === 'b' && S.sel.filter(e => e.kind === 'u' && !isCiv(e.type)).length > 1) { const i = FORMS.findIndex(x => x.id === S.formation); const nf = FORMS[(i + 1) % FORMS.length]; act({ k: 'form', f: nf.id }); msg('Formación: ' + nf.name); return; }
  for (const b of buttons()) if (b.k === k) { b.fn(); sfx('click'); return; }
});
addEventListener('keyup', ev => { keys[ev.key.toLowerCase()] = false; });

