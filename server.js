// Servidor de Castles at War: sirve el juego y coordina las partidas (LAN o internet).
// Uso:  npm install   y luego   npm start
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 3000;
const TURN_MS = Number(process.env.TURN_MS) || 33;      // 30 turnos por segundo

/* ---------- archivos del juego ---------- */
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ogg': 'audio/ogg' };
const server = http.createServer((req, res) => {
  let url;
  try { url = decodeURIComponent(req.url.split('?')[0]); } catch (e) { res.writeHead(400); return res.end(); }
  const file = path.join(__dirname, path.normalize(url === '/' ? '/index.html' : url));
  const rel = path.relative(__dirname, file);
  const hidden = rel.startsWith('..') || rel.split(path.sep).some(p => p.startsWith('.') || p === 'node_modules') || ['server.js'].includes(rel.toLowerCase());
  const type = TYPES[path.extname(file).toLowerCase()];
  if (hidden || !type) { res.writeHead(404); return res.end('No encontrado'); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('No encontrado: ' + rel); }
    res.writeHead(200, { 'Content-Type': type }); res.end(data);
  });
});

/* ---------- salas ---------- */
const SLOTS = {
  '1v1': [['SW', 0], ['NE', 1]],
  '2v2': [['SW', 0], ['SE', 1], ['NW', 0], ['NE', 1]],
  '3v3': [['SW', 0], ['SE', 1], ['NW', 0], ['NE', 1], ['W', 0], ['E', 1]],
  ffa: [['SW', 0], ['NE', 1], ['NW', 2], ['SE', 3], ['W', 4], ['E', 5]]
};
const BOT_NAMES = ['Bot Corvo', 'Bot Brunco', 'Bot Sayra', 'Bot Aldren', 'Bot Kuntur', 'Bot Puma'];
const OPTIONS = { mode: v => SLOTS[v] ? v : null, bots: v => v === 'true' ? true : v === 'false' ? false : null,
  diff: v => ['easy', 'normal', 'hard'].includes(v) ? v : null };
const rooms = new Map();
const send = (ws, m) => { if (ws.readyState === 1) ws.send(JSON.stringify(m)); };

function seatAll(room) {                      // reparte a los jugadores en orden (alterna equipos)
  const n = SLOTS[room.mode].length;
  room.players.forEach((p, i) => p.slot = i < n ? i : -1);
}
function lobby(room, note) {
  for (const me of room.players) {
    send(me.ws, { type: 'lobby', room: room.code, you: me.id, host: room.players[0].id, mode: room.mode, bots: room.bots, diff: room.diff,
      started: !!room.game, note, max: 6,
      players: room.players.map((p, i) => ({ id: p.id, name: p.name, host: i === 0, ready: i === 0 || !!p.ready, seated: p.slot >= 0, you: p === me })),
      slots: SLOTS[room.mode].map(([, ally], i) => { const p = room.players.find(q => q.slot === i); return { ally, name: p ? p.name : null, you: p === me }; }) });
  }
}
function start(room, host) {
  const waiting = room.players.filter((p, i) => i > 0 && p.slot >= 0 && !p.ready);
  if (waiting.length) return send(host.ws, { type: 'error', msg: 'Esperando a: ' + waiting.map(p => p.name).join(', ') + ' (deben pulsar "Estoy listo").' });
  const slots = SLOTS[room.mode], humans = room.players.filter(p => p.slot >= 0);
  const fill = room.mode === 'ffa' ? Math.max(4, humans.length) : slots.length;
  const list = [];
  slots.forEach(([spot, ally], i) => {
    const p = humans.find(q => q.slot === i);
    if (p) list.push({ spot, ally, name: p.name, human: p });
    else if (room.bots && humans.length + list.filter(q => q.bot).length < fill) list.push({ spot, ally, name: BOT_NAMES[i], bot: { atk: 240 + i * 20, t: 2 + i % 3 } });
  });
  if (new Set(list.map(q => q.ally)).size < 2) return send(host.ws, { type: 'error', msg: 'Faltan rivales: invita a alguien o activa los bots.' });
  const game = room.game = { turn: 0, queue: [], hashes: new Map(), reports: new Map(),
    members: list.map((q, i) => q.human ? { p: q.human, index: i, ally: q.ally } : null).filter(Boolean) };
  const cfg = { seed: (Math.random() * 1e9) | 0, diff: room.diff, players: list.map(({ spot, ally, name, bot }) => ({ spot, ally, name, bot })) };
  for (const m of game.members) { m.p.index = m.index; send(m.p.ws, { type: 'start', cfg: { ...cfg, me: m.index } }); }
  game.timer = setInterval(() => {
    const msg = JSON.stringify({ type: 'turn', n: ++game.turn, c: game.queue.splice(0) });
    for (const m of game.members) if (room.players.includes(m.p) && m.p.ws.readyState === 1) m.p.ws.send(msg);
  }, TURN_MS);
  lobby(room);
}
function finish(room) {
  const game = room.game; if (!game) return;
  clearInterval(game.timer); clearTimeout(game.deadline); room.game = null;
  room.players.forEach(p => p.ready = false);
  seatAll(room);
  lobby(room);
}

const wss = new WebSocketServer({ server, maxPayload: 64 * 1024 });
let nextId = 1;
wss.on('connection', ws => {
  let room = null, me = null;
  ws.on('error', () => {});
  ws.on('message', raw => {
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    if (!m || typeof m !== 'object') return;
    if (m.type === 'join' && !me) {
      const code = String(m.room || '').toUpperCase().slice(0, 10) || 'LOBOS';
      let r = rooms.get(code);
      if (!r) rooms.set(code, r = { code, players: [], mode: '2v2', bots: true, diff: 'normal', game: null, chat: [] });
      const name = String(m.name || '').replace(/[<>]/g, '').trim().slice(0, 12) || 'Jugador';
      if (r.players.length >= 6) return send(ws, { type: 'error', msg: 'La sala está llena.' });
      if (r.players.some(p => p.name.toLowerCase() === name.toLowerCase())) return send(ws, { type: 'error', msg: 'Ya hay alguien con ese nombre en la sala.' });
      room = r; me = { ws, id: nextId++, name, slot: -1, ready: false, lastChat: 0 };
      room.players.push(me);
      const used = new Set(room.players.map(p => p.slot));
      me.slot = SLOTS[room.mode].findIndex((_, i) => !used.has(i));
      lobby(room, name + ' entró a la sala');
      return send(ws, { type: 'chatlog', msgs: room.chat });
    }
    if (!me) return;
    if (m.type === 'ping') return send(ws, { type: 'pong', t: Number(m.t) || 0 });
    const isHost = room.players[0] === me;
    if (m.type === 'chat') {                       // chat de la sala
      const text = String(m.text || '').replace(/[<>]/g, '').trim().slice(0, 200), now = Date.now();
      if (!text || now - me.lastChat < 400) return;
      me.lastChat = now;
      const entry = { from: me.name, text, host: isHost };
      room.chat.push(entry); if (room.chat.length > 30) room.chat.shift();
      for (const p of room.players) send(p.ws, { type: 'chat', entry });
      return;
    }
    if (m.type === 'kick') {                       // el anfitrión expulsa a alguien (solo fuera de partida)
      const t = room.players.find(p => p.id === m.id);
      if (!isHost || room.game || !t || t === me) return;
      t.kicked = true; send(t.ws, { type: 'kicked' }); t.ws.close();
      return;
    }
    if (m.type === 'sit' && !room.game && Number.isInteger(m.slot) && SLOTS[room.mode][m.slot] && !room.players.some(p => p.slot === m.slot)) { me.slot = m.slot; lobby(room); }
    else if (m.type === 'ready' && !room.game) { me.ready = !!m.value; lobby(room, me.name + (me.ready ? ' está listo' : ' ya no está listo')); }
    else if (m.type === 'opts' && isHost && !room.game && OPTIONS.hasOwnProperty(m.key)) {
      const v = OPTIONS[m.key](String(m.value)); if (v === null) return;
      room[m.key] = v; if (m.key === 'mode') seatAll(room); lobby(room);
    } else if (m.type === 'start' && isHost && !room.game) start(room, me);
    else if (room.game && room.game.members.some(x => x.p === me)) {
      const game = room.game;
      if (m.type === 'cmd' && m.c && typeof m.c === 'object' && m.c.k !== 'quit' && game.queue.length < 200) game.queue.push([me.index, m.c]);
      else if (m.type === 'hash') {
        const prev = game.hashes.get(m.n);
        if (prev === undefined) game.hashes.set(m.n, m.h);
        else if (prev !== m.h) for (const x of game.members) send(x.p.ws, { type: 'desync' });
      } else if (m.type === 'result') {
        game.reports.set(me.id, m.ally);
        const online = game.members.filter(x => room.players.includes(x.p)).length;
        if (game.reports.size >= online) finish(room);
        else if (!game.deadline) game.deadline = setTimeout(() => finish(room), 15000);
      }
    }
  });
  ws.on('close', () => {
    if (!me) return;
    room.players = room.players.filter(p => p !== me);
    const game = room.game;
    if (game && game.members.some(x => x.p === me)) game.queue.push([me.index, { k: 'quit' }]);
    if (!room.players.length) { if (game) { clearInterval(game.timer); clearTimeout(game.deadline); } rooms.delete(room.code); }
    else lobby(room, me.name + (me.kicked ? ' fue expulsado' : ' salió de la sala'));
  });
});

server.listen(PORT, () => {
  console.log('\nCastles at War encendido.');
  console.log('En esta PC:      http://localhost:' + PORT);
  for (const list of Object.values(os.networkInterfaces())) for (const n of list || []) if (n.family === 'IPv4' && !n.internal) console.log('Tus amigos (LAN): http://' + n.address + ':' + PORT);
});
