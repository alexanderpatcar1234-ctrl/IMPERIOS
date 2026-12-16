'use strict';
/* ---------------- órdenes del jugador ---------------- */
const TRAIN = { mill: ['miller'], castle: ['villager', 'spear'], barracks: ['sword', 'spear', 'swordsman', 'hoplite', 'general'], archery: ['archer', 'archer2', 'archer3', 'archer4'], stable: ['scout', 'cavalry', 'knight', 'lancer', 'cataphract'], siege: ['ram', 'catapult', 'trebuchet'] };
let net = null;                     // conexión con la sala (null = un jugador)
function act(c) {
  c.sel = S.sel.map(e => e.id);
  if (S.online) netSend({ type: 'cmd', c }); else run(S.me, c);
}
// Aplica la orden del jugador p. En multijugador todos la ejecutan en el mismo turno.
function run(p, c) {
  const o = S.pl[p]; if (!o || !c) return;
  if (c.k === 'quit') { if (!o.bot && !o.dead) { o.bot = true; o.atk = 60; S.bots.push(o); msg(o.name + ' salió: ahora juega un bot'); } return; }
  const keep = [S.sel, S.cmd, S.placing, S.wallA];
  S.cur = p;
  const ids = new Set(Array.isArray(c.sel) ? c.sel : []);
  S.sel = S.units.concat(S.blds).filter(e => ids.has(e.id) && e.team === p && e.hp > 0);
  const units = S.sel.filter(e => e.kind === 'u'), b = S.sel.find(e => e.kind === 'b');
  const num = (...v) => v.every(Number.isFinite);
  if (c.k === 'smart' && num(c.x, c.y)) {
    S.forced = c.t == null ? null : S.units.find(e => e.id === c.t && e.hp > 0) || S.blds.find(e => e.id === c.t && e.hp > 0) || S.res.find(e => e.id === c.t && e.amt > 0) || null;
    cmdSmart(c.x, c.y); delete S.forced;
  } else if (c.k === 'move' && num(c.x, c.y) && units.length) moveGroup(units, c.x, c.y, c.type === 'amove' ? 'amove' : 'move');
  else if (c.k === 'stop') { for (const u of units) u.ord = null; }
  else if (c.k === 'train' && b && (TRAIN[b.type] || []).includes(c.u)) train(b, c.u);
  else if (c.k === 'age' && S.age < 3 && b && b.type === 'castle') ageBtn().fn();
  else if (c.k === 'research' && b && ['atk', 'arm', 'rng', 'eco', 'sge'].includes(c.u)) researchUp(b, c.u);
  else if (c.k === 'trade' && b && b.type === 'market') tradeRes(b, c.f, c.t);
  else if (c.k === 'ungar' && b) { for (const u of (b.gar || []).slice()) leaveWall(u); }
  else if (c.k === 'form' && FORMS.some(f => f.id === c.f)) S.formation = c.f;
  else if (c.k === 'build' && num(c.x, c.y) && ['farm', 'mill', 'cabin', 'store', 'tower', 'barracks', 'archery', 'stable', 'siege', 'smith', 'market'].includes(c.b)) { S.placing = c.b; placeBuilding(c.x, c.y, !!c.w); }
  else if (c.k === 'wall' && Array.isArray(c.a) && Array.isArray(c.p) && num(...c.a, ...c.p) && Math.hypot(c.p[0] - c.a[0], c.p[1] - c.a[1]) < 1500) wallBuild(c.a, c.p, !!c.shift, !!c.w);
  else if (c.k === 'cancel') cancelBuilds(S.sel.filter(e => e.kind === 'b' && !e.built && e.type !== 'castle'));
  else if (c.k === 'gate' && num(c.x, c.y)) { S.placing = 'gate'; gatePlace(c.x, c.y, !!c.w); }
  S.cur = S.me;
  [S.sel, S.cmd, S.placing, S.wallA] = keep;
}
// Cancela obras sin terminar: devuelve los recursos de lo que falta construir (un tramo de muro arrastra a los vecinos sin terminar)
function cancelBuilds(list) {
  const set = new Set(list), isW = b => b.type === 'wall' || b.type === 'gate';
  let grew = true;
  while (grew) { grew = false; for (const b of S.blds) if (!b.built && b.hp > 0 && isW(b) && !set.has(b) && b.team === list[0]?.team)
    for (const w of set) if (isW(w) && [[b.ax, b.ay, w.ax, w.ay], [b.ax, b.ay, w.bx, w.by], [b.bx, b.by, w.ax, w.ay], [b.bx, b.by, w.bx, w.by]].some(q => Math.hypot(q[0] - q[2], q[1] - q[3]) < 3)) { set.add(b); grew = true; break; } }
  for (const b of set) {
    const o = S.pl[b.team], c = bcost(b.type, b.wood) || [0, 0, 0, 0], k = 1 - (b.prog || 0);
    if (o) { o.wood += Math.floor(c[0] * k); o.gold += Math.floor(c[1] * k); o.stone += Math.floor(c[2] * k); o.meat += Math.floor(c[3] * k); }
    for (const u of S.units) if (u.ord && u.ord.b === b) u.ord = null;
    b.hp = 0; b.selected = false;
  }
  S.blds = S.blds.filter(b => !set.has(b)); S.sel = S.sel.filter(e => !set.has(e));
  if (set.size) { msg('Obra cancelada · recursos devueltos'); sfx('click'); }
}
function issueSmart(x, y) { const t = pick(x, y); act({ k: 'smart', x, y, t: t ? t.id : null }); }
function issueWall(pt) { act({ k: 'wall', a: S.wallA, p: pt, shift: !!keys['shift'], w: !!S.placeWood }); S.wallA = pt; }
function issueBuild(x, y) {
  const type = S.placing, c = bcost(type, S.placeWood);
  const [px, py] = snapWall(type, clamp(x, 60, WORLD - 60), clamp(y, B0 + 24, B1 - 4));
  if (!canPlace(type, px, py)) { msg('No se puede construir ahí (agua u obstáculo)'); return; }
  if (S.wood < c[0] || S.gold < c[1] || S.stone < c[2] || S.meat < c[3]) { msg('No tienes recursos suficientes'); return; }
  act({ k: 'build', b: type, x, y, w: !!S.placeWood }); S.placing = null; sfx('build');
}

/* ---------------- multijugador: sala y red ---------------- */
let panel = null, netInfo = '';
const panelOpen = () => !!panel && panel.style.display !== 'none';
const el = (tag, text, props) => { const e = document.createElement(tag); if (text) e.textContent = text; Object.assign(e, props || {}); return e; };
const store = { get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
function netSend(m) { if (net && net.ws.readyState === 1) net.ws.send(JSON.stringify(m)); }
function leaveNet() { if (net) { clearInterval(net.pinger); const ws = net.ws; net = null; ws.onclose = null; ws.close(); } }
function askLeave() { if (confirm('¿Salir de la partida? Un bot ocupará tu lugar.')) goMenu(); }
function backToRoom() { const m = S.mute; newGame('menu'); S.mute = m; openPanel(); }
function netResult(ally) { netSend({ type: 'result', ally }); }
function netHash() {
  let h = S.units.length * 7 + S.blds.length * 13 + rngState;
  for (const u of S.units) h = (Math.imul(h, 31) + Math.round(u.x * 8) + Math.round(u.y * 8) * 7 + Math.round(u.hp * 4)) | 0;
  for (const o of S.pl) h = (Math.imul(h, 31) + o.wood + o.gold * 3 + o.stone * 5 + o.meat * 7) | 0;
  return h;
}
function netStep() {
  if (!net) { msg('Se perdió la conexión con el servidor'); return; }
  for (let i = 0; i < 30 && net.queue.length && S.mode === 'play'; i++) {
    const turn = net.queue.shift();
    for (const [p, c] of turn.c) run(p, c);
    tick(1 / 30);
    if (turn.n % 90 === 0) netSend({ type: 'hash', n: turn.n, h: netHash() });
  }
}
function pingText(e) {
  if (!e || !net) return;
  const ms = net.ping; e.textContent = ms == null ? '● …' : '● ' + ms + ' ms';
  e.style.color = ms == null ? '#cfc3a6' : ms < 80 ? '#7fe08a' : ms < 200 ? '#ffd34a' : '#ff8a7a';
}
function chatLine(e) {
  const d = el('div', '', { className: 'log' });
  d.appendChild(el('b', (e.host ? '👑 ' : '') + e.from + ': ', { className: e.host ? 'host' : '' })); d.appendChild(document.createTextNode(e.text));
  return d;
}
function sendChat(input) {
  const t = input.value.trim(); if (!t) return;
  netSend({ type: 'chat', text: t }); input.value = ''; if (net) net.draft = '';
}
function connect(name, url, room) {
  leaveNet();
  if (!/^wss?:\/\//.test(url)) url = (location.protocol === 'https:' ? 'wss://' : 'ws://') + url;
  let ws;
  try { ws = new WebSocket(url); } catch (e) { netInfo = 'La dirección del servidor no es válida'; return renderPanel(); }
  const mine = net = { ws, queue: [], lobby: null, log: [], chat: [], draft: '', ping: null, pinger: null };
  netInfo = 'Conectando…'; renderPanel();
  ws.onopen = () => {
    ws.send(JSON.stringify({ type: 'join', name, room }));
    const p = () => netSend({ type: 'ping', t: Date.now() }); p(); mine.pinger = setInterval(p, 2000);
  };
  ws.onclose = () => {
    clearInterval(mine.pinger); if (net === mine) net = null;
    netInfo = 'No hay conexión con el servidor. Revisa que server.js esté encendido y la dirección sea correcta.';
    if (S.online && S.mode === 'play') msg('Se perdió la conexión con el servidor'); else renderPanel();
  };
  ws.onmessage = ev => {
    const m = JSON.parse(ev.data);
    if (m.type === 'lobby') {
      net.lobby = m; netInfo = '';
      if (m.note) { net.log.push(m.note); if (net.log.length > 4) net.log.shift(); if (/entró/.test(m.note)) sfx('click'); }
      renderPanel();
    }
    else if (m.type === 'pong') { net.ping = Date.now() - m.t; pingText(document.getElementById('mp-ping')); }
    else if (m.type === 'chatlog') { net.chat = m.msgs || []; const b = document.getElementById('mp-chatlog'); if (b) { b.replaceChildren(...net.chat.map(chatLine)); b.scrollTop = b.scrollHeight; } }
    else if (m.type === 'chat') {
      net.chat.push(m.entry); if (net.chat.length > 30) net.chat.shift();
      const b = document.getElementById('mp-chatlog'); if (b) { b.appendChild(chatLine(m.entry)); b.scrollTop = b.scrollHeight; }
      if (net.lobby && m.entry.from !== (net.lobby.players.find(p => p.you) || {}).name) sfx('click');
    }
    else if (m.type === 'kicked') { leaveNet(); netInfo = 'El anfitrión te expulsó de la sala.'; renderPanel(); }
    else if (m.type === 'error') { netInfo = m.msg; renderPanel(); }
    else if (m.type === 'start') {
      const mute = S.mute; net.queue = []; newGame('play', m.cfg); S.mute = mute; panel.style.display = 'none';
      msg('¡Comienza la batalla! Eres el color ' + COLOR_NAME[S.me]); S.msgT = 6;
    } else if (m.type === 'turn') net.queue.push(m);
    else if (m.type === 'desync') msg('Aviso: las partidas se desincronizaron. Usen el mismo navegador y la misma versión.');
  };
}
const BOT_NAMES = ['Bot Corvo', 'Bot Brunco', 'Bot Sayra', 'Bot Aldren', 'Bot Kuntur', 'Bot Puma'];
function roomPlan(lb) {            // quién juega y con qué color: se calcula igual que lo hace el servidor al empezar
  const humans = lb.slots.filter(s => s.name).length, fill = lb.mode === 'ffa' ? Math.max(4, humans) : lb.slots.length;
  let bots = 0, idx = 0;
  const rows = lb.slots.map((slot, i) => {
    if (slot.name) return { i, slot, kind: 'human', color: idx++ };
    if (lb.bots === true && humans + bots < fill) { bots++; return { i, slot, kind: 'bot', color: idx++, name: BOT_NAMES[i] }; }
    return { i, slot, kind: 'empty', color: -1 };
  });
  return { rows, humans, bots };
}
function openPanel() {
  if (!panel) {
    const css = el('style', `
#mp{position:fixed;inset:0;background:rgba(5,7,14,.88);display:flex;align-items:center;justify-content:center;z-index:50;font:16px Georgia,serif;color:#f4ead2}
#mp *{box-sizing:border-box}
#mp .box{background:linear-gradient(#2d3558,#161b32);border:3px solid #c9a24a;box-shadow:0 0 0 3px #0b0e1a,0 12px 40px #000;padding:14px 18px 16px;width:min(1060px,96vw);max-height:96vh;overflow:auto}
#mp .box.small{width:min(520px,94vw);padding:18px 28px 22px}
#mp .brand{color:#c9a24a;letter-spacing:3px;font-size:12px}
#mp h2{margin:0;color:#ffe27a;font-size:30px;text-shadow:0 2px 0 #120a04}
#mp .small h2,#mp .small .brand{text-align:center}
#mp .head{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap;margin-bottom:10px}
#mp .hchips{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
#mp .hchip{background:#0f1328;border:1px solid #5a4a22;padding:3px 12px;font-size:14px}
#mp .cols{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:12px}
@media(max-width:820px){#mp .cols{grid-template-columns:1fr}}
#mp .pane{background:rgba(10,13,30,.55);border:1px solid #5a4a22;padding:8px 10px;margin-bottom:10px}
#mp .pane:last-child{margin-bottom:0}
#mp h3{margin:0 0 6px;color:#ffe27a;font-size:13px;letter-spacing:1.5px;text-transform:uppercase;border-bottom:1px solid #5a4a22;padding-bottom:3px}
#mp .trow{display:grid;grid-template-columns:26px minmax(0,1fr) 118px 62px 34px;gap:8px;align-items:center;padding:4px 6px;min-height:34px;border-left:4px solid #3552a8}
#mp .trow:nth-child(odd){background:#141830}#mp .trow:nth-child(even){background:#1a1f3d}
#mp .trow.thead{background:none;border-left-color:transparent;min-height:0;color:#e0bc5a;font-size:13px;letter-spacing:1px;text-transform:uppercase}
#mp .trow.me{border-left-color:#ffd34a}
#mp .trow.empty .nm{color:#8d8a7c;font-style:italic}
#mp .sw{display:inline-block;width:20px;height:20px;border:2px solid #0b0e1a;box-shadow:0 0 0 1px #5a4a22;background:#2a2e48}
#mp .nm{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#mp .tm{display:inline-block;min-width:30px;text-align:center;padding:1px 8px;border-radius:3px;font-weight:bold;background:#3a3f5c}
#mp .tm.a{background:#2c4690;color:#dfe8ff}#mp .tm.b{background:#8a2f2a;color:#ffe3df}
#mp .cfg{display:grid;grid-template-columns:1fr 170px;gap:8px;align-items:center;padding:4px 0;border-bottom:1px solid rgba(90,74,34,.35)}
#mp .cfg:last-child{border-bottom:0}
#mp .cfg .v{text-align:right;color:#ffe9a8}
#mp select,#mp input[type=text]{font:inherit;background:#0f1328;color:#f4ead2;border:2px solid #5a4a22;padding:4px 8px;width:100%;max-width:100%}
#mp select{appearance:none;-webkit-appearance:none;padding-right:28px;background-image:linear-gradient(45deg,transparent 50%,#e0bc5a 50%),linear-gradient(135deg,#e0bc5a 50%,transparent 50%);background-position:calc(100% - 16px) 55%,calc(100% - 10px) 55%;background-size:6px 6px,6px 6px;background-repeat:no-repeat}
#mp select:disabled{color:#cfc3a6;background-image:none;border-color:#3a3320;padding-right:8px}
#mp select:focus,#mp input:focus{outline:none;border-color:#e0bc5a}
#mp .form .fr{display:grid;grid-template-columns:130px 1fr;gap:10px;align-items:center;margin:10px 0}
#mp button{font:inherit;padding:7px 16px;cursor:pointer;color:#fff;background:linear-gradient(#2b3560,#1d2342);border:2px solid #5a4a22}
#mp button:hover:not(:disabled){border-color:#e0bc5a}
#mp button.primary{background:linear-gradient(#4a68c4,#2c4690);border-color:#c9a24a;font-weight:bold}
#mp button.big{padding:10px 22px;font-size:18px}
#mp button.danger{background:linear-gradient(#7a2f2a,#4d1c19);border-color:#a8584f}
#mp button.mini{padding:2px 8px;font-size:14px}
#mp button:disabled{opacity:.45;cursor:not-allowed}
#mp .chip{display:inline-block;padding:2px 10px;font-size:13px;border-radius:10px;background:#3a3f5c;white-space:nowrap}
#mp .chip.ok{background:#2f6e34;color:#e9ffe9}#mp .chip.host{background:#b8860b;color:#1a0f08}#mp .chip.wait{background:#5a4a22;color:#ffe9a8}
#mp .chip.bot{background:#33406b;color:#cfdcff}#mp .chip.off{background:#262a40;color:#8d8a7c}
#mp .log{font-size:14px;color:#cfc3a6;min-height:18px}
#mp .chatlog{background:#0f1328;border:1px solid #5a4a22;height:120px;overflow:auto;padding:4px 8px;font-size:14px}
#mp .chatlog b{color:#ffe27a}#mp .chatlog b.host{color:#ffd34a}
#mp .chatrow{display:flex;gap:6px;margin-top:6px}#mp .chatrow input{flex:1}
#mp .foot{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:12px;padding-top:12px;border-top:2px solid #5a4a22}
#mp .status{flex:1;min-width:200px;color:#ffe27a;text-align:right}
#mp .note{color:#ffb0a0;min-height:20px}`);
    document.head.appendChild(css);
    panel = el('div', '', { id: 'mp' }); document.body.appendChild(panel);
  }
  panel.style.display = 'flex'; renderPanel();
}
function renderPanel() {
  if (!panelOpen()) return;
  const refocus = !!(document.activeElement && document.activeElement.id === 'mp-chat');
  const lb = net && net.lobby, box = el('div', '', { className: 'box' + (lb ? '' : ' small form') });
  const div = (cls, kids, props) => { const d = el('div', '', Object.assign({ className: cls }, props || {})); (kids || []).forEach(k => { if (k) d.appendChild(typeof k === 'string' ? document.createTextNode(k) : k); }); return d; };
  const button = (text, fn, off, cls, title) => el('button', text, { type: 'button', className: cls || '', disabled: !!off, title: title || '', onclick: () => { sfx('click'); fn(); } });
  const chip = (t, c) => el('span', t, { className: 'chip ' + (c || '') });
  const pane = (title, kids) => div('pane', [el('h3', title)].concat(kids));
  const leave = () => { if (net) { leaveNet(); netInfo = ''; renderPanel(); } else panel.style.display = 'none'; };
  const noteEl = () => el('p', netInfo, { className: /^Conectando/.test(netInfo) ? 'log' : 'note' });

  if (!lb) {                                         /* ---------- unirse a una sala ---------- */
    box.appendChild(el('div', 'CASTLES AT WAR · POR ALEXANDER', { className: 'brand' }));
    box.appendChild(el('h2', 'Unirse a una sala'));
    const name = el('input', '', { type: 'text', maxLength: 12, value: store.get('lobos-name') });
    const url = el('input', '', { type: 'text', value: store.get('lobos-server') || location.host || 'localhost:3000' });
    const room = el('input', '', { type: 'text', maxLength: 10, value: store.get('lobos-room') || 'LOBOS' });
    box.appendChild(div('form', [div('fr', [el('span', 'Tu nombre'), name]), div('fr', [el('span', 'Servidor'), url]), div('fr', [el('span', 'Código de sala'), room])]));
    box.appendChild(el('p', 'Todos deben escribir el mismo código de sala. Tus amigos usan en "Servidor" la dirección que muestra la terminal (ej. 192.168.1.20:3000).', { className: 'log' }));
    box.appendChild(div('foot', [button('Entrar a la sala', () => {
      if (!name.value.trim()) { netInfo = 'Escribe tu nombre'; return renderPanel(); }
      store.set('lobos-name', name.value.trim()); store.set('lobos-server', url.value.trim()); store.set('lobos-room', room.value.trim());
      connect(name.value.trim(), url.value.trim(), room.value.trim() || 'LOBOS');
    }, net && !net.lobby, 'primary big'), button('Cancelar', leave, false, 'big')]));
    box.appendChild(noteEl());
    panel.replaceChildren(box); return;
  }

  /* ---------- sala ---------- */
  const host = lb.you === lb.host, me = lb.players.find(p => p.you) || {}, plan = roomPlan(lb);
  const pending = lb.players.filter(p => !p.host && p.seated && !p.ready);
  const playing = plan.rows.filter(r => r.kind !== 'empty');
  const needRivals = new Set(playing.map(r => r.slot.ally)).size < 2;

  const pg = el('span', '● …', { id: 'mp-ping', className: 'hchip', title: 'Tu conexión con el servidor' }); pingText(pg);
  box.appendChild(div('head', [
    div('', [el('div', 'CASTLES AT WAR · POR ALEXANDER', { className: 'brand' }), el('h2', 'Sala ' + lb.room)]),
    div('hchips', [el('span', 'Conectados: ' + lb.players.length + '/' + lb.max, { className: 'hchip' }), pg,
      button('Copiar código', () => { try { const r = navigator.clipboard.writeText(lb.room); if (r && r.then) r.then(() => { net.log.push('Código copiado: ' + lb.room); renderPanel(); }); } catch (e) {} }, false, 'mini')])
  ]));

  /* columna izquierda: jugadores, sin puesto, chat */
  const tbl = div('tbl', [div('trow thead', [el('span'), el('span', 'Nombre'), el('span', 'Estado'), el('span', 'Equipo'), el('span')])]);
  const order = lb.mode === 'ffa' ? plan.rows : plan.rows.slice().sort((a, b) => a.slot.ally - b.slot.ally);
  order.forEach(r => {
    const p = r.kind === 'human' ? lb.players.find(q => q.name === r.slot.name) : null;
    const sw = el('span', '', { className: 'sw', title: r.color >= 0 ? 'Color ' + COLOR_NAME[r.color] : 'No participa' });
    if (r.color >= 0) sw.style.background = PAL[r.color].t;
    const nm = el('span', '', { className: 'nm' });
    if (r.kind === 'human') nm.textContent = (p && p.host ? '👑 ' : '') + r.slot.name + (r.slot.you ? ' (tú)' : '');
    else if (r.kind === 'bot') nm.textContent = r.name;
    else nm.appendChild(button('Sentarme aquí', () => netSend({ type: 'sit', slot: r.i }), lb.started, 'mini'));
    const state = r.kind === 'human' ? (p && p.host ? chip('Anfitrión', 'host') : p && p.ready ? chip('✔ Listo', 'ok') : chip('… Esperando', 'wait')) : r.kind === 'bot' ? chip('Bot', 'bot') : chip('Vacío', 'off');
    const team = lb.mode === 'ffa' ? el('span', '—') : el('span', 'AB'[r.slot.ally], { className: 'tm ' + 'ab'[r.slot.ally], title: 'Equipo ' + 'AB'[r.slot.ally] });
    const act = el('span');
    if (host && r.kind === 'human' && !r.slot.you) act.appendChild(button('✕', () => { if (confirm('¿Expulsar a ' + r.slot.name + ' de la sala?')) netSend({ type: 'kick', id: p.id }); }, lb.started, 'danger mini', 'Expulsar'));
    tbl.appendChild(div('trow' + (r.slot.you ? ' me' : '') + (r.kind === 'empty' ? ' empty' : ''), [sw, nm, state, team, act]));
  });
  const left = div('', [pane('Jugadores', [tbl])]);

  const spect = lb.players.filter(p => !p.seated);
  if (spect.length) {
    left.appendChild(pane('Sin puesto', [div('log', ['Elige un puesto libre de la tabla para jugar.'])].concat(spect.map(p => {
      const row = div('trow', [el('span'), el('span', p.name + (p.you ? ' (tú)' : ''), { className: 'nm' }), chip('Sin puesto', 'off'), el('span'),
        host && !p.you ? button('✕', () => { if (confirm('¿Expulsar a ' + p.name + ' de la sala?')) netSend({ type: 'kick', id: p.id }); }, lb.started, 'danger mini', 'Expulsar') : el('span')]);
      return row;
    }))));
  }
  const clog = el('div', '', { id: 'mp-chatlog', className: 'chatlog' });
  net.chat.forEach(e => clog.appendChild(chatLine(e)));
  const cin = el('input', '', { id: 'mp-chat', type: 'text', maxLength: 200, placeholder: 'Escribe un mensaje y pulsa Enter…', value: net.draft || '' });
  cin.oninput = () => { net.draft = cin.value; };
  cin.onkeydown = ev => { if (ev.key === 'Enter') sendChat(cin); };
  left.appendChild(pane('Chat de la sala', [clog, div('chatrow', [cin, button('Enviar', () => sendChat(cin))])]));

  /* columna derecha: configurar partida */
  const sel = (label, key, options) => {
    const s = el('select', '', { disabled: !host });
    for (const [v, t] of options) s.appendChild(el('option', t, { value: v }));
    s.value = String(lb[key]); s.onchange = () => netSend({ type: 'opts', key, value: s.value });
    return div('cfg', [el('span', label), s]);
  };
  const stat = (label, v) => div('cfg', [el('span', label), el('span', v, { className: 'v' })]);
  const hs = plan.humans, bs = plan.bots;
  const right = div('', [pane('Configurar partida', [
    sel('Modo', 'mode', [['1v1', '1 vs 1'], ['2v2', '2 vs 2'], ['3v3', '3 vs 3'], ['ffa', 'Todos contra todos']]),
    sel('Puestos vacíos', 'bots', [['true', 'Rellenar con bots'], ['false', 'Dejar vacíos']]),
    sel('Dificultad de bots', 'diff', [['easy', 'Fácil'], ['normal', 'Normal'], ['hard', 'Difícil']]),
    stat('Participan', hs + (hs === 1 ? ' jugador' : ' jugadores') + ', ' + bs + (bs === 1 ? ' bot' : ' bots')),
    stat('Población máxima', String(POP_MAX)), stat('Mapa', 'Cuadrado, niebla de guerra'), stat('Victoria', 'Conquista'),
    host ? null : el('div', 'Solo el anfitrión cambia la configuración.', { className: 'log' })
  ])]);
  if (net.log.length) right.appendChild(pane('Actividad', net.log.map(t => el('div', '› ' + t, { className: 'log' }))));
  box.appendChild(div('cols', [left, right]));

  /* pie: botones grandes y estado */
  const status = lb.started ? 'Hay una partida en curso en esta sala.' : host
    ? (needRivals ? 'Faltan rivales: activa los bots o invita a alguien.' : pending.length ? 'Esperando a: ' + pending.map(p => p.name).join(', ') + ' (deben pulsar "Estoy listo")' : hs > 1 ? 'Todos están listos ✔' : 'Comparte el código de sala con tus amigos.')
    : (!me.seated ? 'Elige un puesto libre para jugar.' : me.ready ? 'Estás listo. Espera a que el anfitrión empiece.' : 'Pulsa "Estoy listo" cuando quieras jugar.');
  box.appendChild(div('foot', [
    host ? button('⚔ Comenzar partida', () => netSend({ type: 'start' }), lb.started || pending.length > 0 || needRivals, 'primary big')
         : button(me.ready ? 'Quitar "Listo"' : '✔ Estoy listo', () => netSend({ type: 'ready', value: !me.ready }), lb.started || !me.seated, 'primary big'),
    button('Salir de la sala', leave, false, 'big'),
    el('div', status, { className: 'status' })
  ]));
  box.appendChild(noteEl());
  panel.replaceChildren(box);
  const cl = document.getElementById('mp-chatlog'); if (cl) cl.scrollTop = cl.scrollHeight;
  if (refocus) { const c = document.getElementById('mp-chat'); if (c) { c.focus(); try { c.setSelectionRange(c.value.length, c.value.length); } catch (e) {} } }
}

