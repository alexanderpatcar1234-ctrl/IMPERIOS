'use strict';
/* ---------------- interfaz ---------------- */
let mx = -1, my = -1;
const MM = { x: 1061, y: 500, w: 200, h: 200 };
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
  if (f.kind === 'u' && f.team === S.cur) {
    bs.push({ k: 'z', ic: 'move', lb: 'Mover (luego clic en el mapa)', fn: () => { S.cmd = 'move'; } });
    bs.push({ k: 'x', ic: 'atk', lb: 'Atacar: avanzar y combatir', fn: () => { S.cmd = 'amove'; } });
    bs.push({ k: 'c', ic: 'stop', lb: 'Detener', fn: () => { act({ k: 'stop' }); S.cmd = null; } });
    if (s.some(e => e.type === 'villager')) {
      const place = (type, key, label, row) => ({ k: key, ic: type, row, lb: label, fn: () => {
        const wd = WOODABLE.includes(type) && matWood(); S.placeWood = wd;
        const c = bcost(type, wd);
        if (S.wood < c[0] || S.gold < c[1] || S.stone < c[2] || S.meat < c[3]) { msg('Recursos insuficientes para construir'); return; }
        if (['barracks', 'archery', 'stable', 'siege', 'smith', 'market'].includes(type) && S.age < 2) { msg('Necesitas avanzar a Edad II'); return; }
        S.placing = type; S.cmd = null; S.wallA = null; msg(type === 'wall' ? (wd ? 'Empalizada: clic en el inicio y clic o arrastra al final' : 'Muro: clic en el inicio y clic o arrastra al final') : 'Coloca ' + BDEF[type].name + ' donde quieras (verde = válido)');
      }});
      bs.push(place('cabin', 'v', 'Casa · 80 madera', 0));
      bs.push(place('farm', 'u', 'Granja · 60 madera · da carne sin parar', 0));
      bs.push(place('mill', 'i', 'Molino · 110 madera, 30 piedra · entrena molineros', 0));
      bs.push(place('store', 'k', 'Almacén · 100 madera, 40 piedra', 0));
      bs.push(place('tower', 't', matWood() ? 'Torre de madera · 110 madera' : 'Torre de piedra · 60 madera, 100 piedra', 0));
      bs.push(place('wall', 'n', matWood() ? 'Empalizada de madera · clic o arrastra · 6 madera por tramo' : 'Muro de piedra · clic o arrastra · 17 piedra por tramo', 1)); bs.push(place('gate', 'l', matWood() ? 'Puerta de madera · 100 madera' : 'Puerta de piedra · 80 madera, 60 piedra', 1));
      bs.push({ k: 'y', ic: 'mat', row: 1, lb: S.age < 2 ? 'Material: madera (la piedra se desbloquea en Edad II) · Y' : 'Material de muros y torres: ' + (matWood() ? 'MADERA' : 'PIEDRA') + ' · pulsa para cambiar (Y)', fn: () => { if (S.age < 2) { msg('La piedra se desbloquea al avanzar a Edad II'); return; } S.mat = matWood() ? 'stone' : 'wood'; } });
      if (S.age >= 2) {
        bs.push(place('barracks', 'f', 'Cuartel · 150 madera, 50 oro', 1));
        bs.push(place('archery', 'g', 'Arquería · 120 madera, 80 oro', 1));
        bs.push(place('stable', 'j', 'Caballeriza · 180 madera, 100 oro, 60 piedra, 20 carne', 1));
        bs.push(place('siege', 'o', 'Taller de asedio · 220 madera, 140 oro, 60 piedra', 1));
        bs.push(place('smith', 'h', 'Herrería · 130 madera, 40 oro, 40 piedra · mejoras', 1));
        bs.push(place('market', 'm', 'Mercado · 150 madera, 50 piedra · intercambia recursos', 1));
      }
    }
    if (s.filter(e => e.kind === 'u' && !isCiv(e.type)).length > 1) {       // formaciones para ejércitos
      FORMS.forEach((fm, i) => bs.push({ k: i === 0 ? 'b' : '', ic: 'fm_' + fm.id, row: 1, active: S.formation === fm.id, lb: 'Formación: ' + fm.name + (i === 0 ? ' (B: cambiar)' : ''), fn: () => { act({ k: 'form', f: fm.id }); msg('Formación: ' + fm.name); } }));
    }
  } else if (f.kind === 'b' && f.team === S.cur && f.built) {
    const tr = (k, type) => ({ k, ic: type, lb: uName(type)[0] + uName(type).slice(1).toLowerCase() + ' · Madera ' + DEF[type].cost[0] + (DEF[type].cost[1] ? ' · Oro ' + DEF[type].cost[1] : '') + (DEF[type].meat ? ' · Carne ' + DEF[type].meat : ''), fn: () => act({ k: 'train', u: type }) });
    const upBtn = (k, kind) => { const lv = S.pl[S.cur].up[kind], c = lv < 3 ? BUP[kind][lv] : null; return { k, ic: 'up_' + kind, row: 1, lb: UPN[kind] + ' (nivel ' + lv + '/3)' + (c ? ' · mejorar: Madera ' + c[0] + ' · Oro ' + c[1] + (lv >= S.age ? ' · requiere Edad ' + (lv + 1) : '') : ' · máximo'), fn: () => act({ k: 'research', u: kind }) }; };
    if (f.type === 'barracks') { bs.push(upBtn('u', 'atk')); bs.push(upBtn('i', 'arm')); }
    if (f.type === 'archery') bs.push(upBtn('u', 'rng'));
    if (f.type === 'smith') ['atk', 'arm', 'rng', 'eco', 'sge'].forEach((kd, i) => bs.push(upBtn('qertu'[i] === 't' ? 't' : 'qertu'[i], kd)));
    if (f.type === 'market') {
      const TT = ['wood', 'gold', 'stone', 'meat'], TN = { wood: 'madera', gold: 'oro', stone: 'piedra', meat: 'carne' }; S.tradeTo = S.tradeTo || 'gold';
      TT.forEach((r, i) => { if (r !== S.tradeTo) bs.push({ k: 'qert'[i], ic: 'res_' + r, lb: 'Vender 100 de ' + TN[r] + ' → recibes ' + tradeGet(r, S.tradeTo) + ' de ' + TN[S.tradeTo], fn: () => act({ k: 'trade', f: r, t: S.tradeTo }) }); });
      TT.forEach(r => bs.push({ k: '', ic: 'res_' + r, row: 1, active: S.tradeTo === r, lb: 'Quiero recibir: ' + TN[r], fn: () => { S.tradeTo = r; } }));
    }
    if (f.type === 'mill') bs.push(tr('q', 'miller'));
    if (f.type === 'castle') { bs.push(tr('q', 'villager')); bs.push(tr('r', 'spear')); if (S.age < 3) bs.push(Object.assign(ageBtn(), { fn: () => act({ k: 'age' }) })); }
    if (f.type === 'barracks') { bs.push(tr('q', 'sword')); bs.push(tr('r', 'spear')); bs.push(tr('e', 'swordsman')); bs.push(tr('t', 'hoplite')); bs.push(tr('y', 'general')); }
    if (f.type === 'archery') { bs.push(tr('q', 'archer')); bs.push(tr('r', 'archer2')); bs.push(tr('e', 'archer3')); bs.push(tr('t', 'archer4')); } if (f.type === 'stable') { bs.push(tr('q', 'scout')); bs.push(tr('r', 'cavalry')); bs.push(tr('e', 'knight')); bs.push(tr('t', 'lancer')); bs.push(tr('y', 'cataphract')); }
    if (f.type === 'siege') { bs.push(tr('q', 'ram')); bs.push(tr('r', 'catapult')); bs.push(tr('e', 'trebuchet')); }
    if (GARR[f.type] && (f.gar || []).length) bs.push({ k: 'x', ic: 'move', lb: 'Desalojar guarnición', fn: () => act({ k: 'ungar' }) });
  }
  else if (f.kind === 'b' && f.team === S.cur && !f.built && f.type !== 'castle') bs.push({ k: 'delete', ic: 'stop', lb: 'Cancelar construcción (Supr) · devuelve recursos', fn: () => act({ k: 'cancel' }) });
  const rc = [0, 0];
  const cn = [0, 0]; bs.forEach(b => cn[b.row || 0]++);
  bs.forEach(b => { const row = b.row || 0, st = Math.max(44, Math.min(54, 350 / cn[row])); b.cx = 684 + rc[row]++ * st; b.cy = row ? 690 : 640; });
  return bs;
}
function drawIcon(ic, cx, cy) {
  K.save(); K.translate(cx, cy);
  if (ic === 'move') { K.rotate(-.5); K.fillStyle = '#2e7d1e'; K.fillRect(-16, -5, 22, 10); K.beginPath(); K.moveTo(4, -15); K.lineTo(20, 0); K.lineTo(4, 15); K.fill(); K.fillStyle = '#58c63a'; K.fillRect(-16, -5, 22, 5); K.beginPath(); K.moveTo(4, -15); K.lineTo(20, 0); K.lineTo(4, 0); K.fill(); }
  else if (ic === 'atk') { K.rotate(.7); K.fillStyle = '#e6ebf4'; K.fillRect(-3, -22, 6, 30); K.beginPath(); K.moveTo(-3, -22); K.lineTo(0, -29); K.lineTo(3, -22); K.fill(); K.fillStyle = '#9aa4b4'; K.fillRect(0, -22, 3, 30); K.fillStyle = '#5a3b1c'; K.fillRect(-10, 8, 20, 4); K.fillRect(-2, 12, 4, 9); }
  else if (ic === 'stop') { K.fillStyle = '#d42a2a'; K.beginPath(); K.arc(0, 0, 21, 0, 7); K.fill(); K.fillStyle = '#fff'; K.fillRect(-13, -4, 26, 8); K.strokeStyle = '#8a1010'; K.lineWidth = 2; K.beginPath(); K.arc(0, 0, 21, 0, 7); K.stroke(); }
  else if (ic.startsWith('up_')) {
    const kd = ic.slice(3), lv = S.pl[S.me].up[kd];
    K.fillStyle = '#2b3a78'; K.beginPath(); K.arc(0, 0, 21, 0, 7); K.fill(); K.strokeStyle = '#e6c14a'; K.lineWidth = 2; K.stroke();
    K.save();
    if (kd === 'atk') { K.rotate(.7); K.fillStyle = '#e6ebf4'; K.fillRect(-2.5, -16, 5, 20); K.beginPath(); K.moveTo(-2.5, -16); K.lineTo(0, -21); K.lineTo(2.5, -16); K.fill(); K.fillStyle = '#8a5a2a'; K.fillRect(-7, 4, 14, 3); K.fillRect(-1.5, 7, 3, 6); }
    else if (kd === 'eco') { L(K, '#7a5230', -8, 12, 6, -12, 3); K.fillStyle = '#b8c0cc'; K.beginPath(); K.moveTo(4, -14); K.quadraticCurveTo(15, -12, 12, 0); K.lineTo(8, -4); K.closePath(); K.fill(); K.fillStyle = '#e6c14a'; K.fillRect(-12, 8, 8, 3); }
    else if (kd === 'sge') { K.fillStyle = '#8a5a2a'; K.fillRect(-12, 4, 24, 5); K.beginPath(); K.arc(-7, 11, 4, 0, 7); K.arc(7, 11, 4, 0, 7); K.fill(); K.fillStyle = '#9aa1b2'; K.beginPath(); K.arc(2, -6, 7, 0, 7); K.fill(); K.strokeStyle = '#c9ced9'; K.lineWidth = 2; K.beginPath(); K.moveTo(-8, 4); K.lineTo(0, -12); K.stroke(); }
    else if (kd === 'arm') { K.fillStyle = '#c9ced9'; K.beginPath(); K.moveTo(-11, -14); K.lineTo(11, -14); K.lineTo(11, 0); K.quadraticCurveTo(11, 9, 0, 14); K.quadraticCurveTo(-11, 9, -11, 0); K.closePath(); K.fill(); K.fillStyle = '#3552a8'; K.fillRect(-11, -14, 11, 14); K.strokeStyle = '#e6c14a'; K.lineWidth = 1.6; K.stroke(); }
    else { K.strokeStyle = '#a8703a'; K.lineWidth = 3; K.beginPath(); K.arc(-6, -2, 15, -1.1, 1.1); K.stroke(); K.strokeStyle = '#f4ead2'; K.lineWidth = 1; K.beginPath(); K.moveTo(-6 + 15 * Math.cos(-1.1), -2 + 15 * Math.sin(-1.1)); K.lineTo(-6 + 15 * Math.cos(1.1), -2 + 15 * Math.sin(1.1)); K.stroke(); K.strokeStyle = '#dfe5ee'; K.lineWidth = 2; K.beginPath(); K.moveTo(-9, -2); K.lineTo(13, -2); K.stroke(); }
    K.restore();
    for (let i = 0; i < 3; i++) { K.fillStyle = i < lv ? '#ffe27a' : 'rgba(255,255,255,.3)'; K.fillRect(-10 + i * 7.5, 13, 5, 4); }
  }
  else if (ic.startsWith('res_')) { K.fillStyle = '#2b3a78'; K.beginPath(); K.arc(0, 0, 21, 0, 7); K.fill(); K.strokeStyle = '#e6c14a'; K.lineWidth = 2; K.stroke(); iconRes(ic.slice(4), 0, 2); }
  else if (ic === 'castle') drawBldFit(K, { type: 'castle', team: S.me }, 0, 0, 56, 56);
  else if (ic === 'mat') {
    if (matWood()) { for (const [dx, dy] of [[-8, 6], [8, 6], [0, -4]]) { K.fillStyle = '#8a5a30'; K.beginPath(); K.ellipse(dx, dy, 12, 7, 0, 0, 7); K.fill(); K.fillStyle = '#d9b27a'; K.beginPath(); K.ellipse(dx + 6, dy, 4.5, 6.5, 0, 0, 7); K.fill(); K.strokeStyle = '#4a2f16'; K.lineWidth = 1.5; K.stroke(); } }
    else { K.fillStyle = '#9aa1b2'; K.fillRect(-16, -2, 32, 16); K.fillStyle = '#c9cfdc'; K.fillRect(-16, -2, 32, 5); K.fillRect(-10, -14, 22, 12); K.strokeStyle = '#4a4f5a'; K.lineWidth = 1.5; K.strokeRect(-16, -2, 32, 16); K.strokeRect(-10, -14, 22, 12); }
  }
  else if (BDEF[ic]) drawBldFit(K, { type: ic, team: S.me, built: true, flash: 0, open: 0, w: BDEF[ic].w, h: BDEF[ic].h, wood: WOODABLE.includes(ic) && matWood() }, 0, 0, 56, 56);
  else if (ic.startsWith('fm_')) {
    const id = ic.slice(3), P2 = { line: [[0, -20], [0, -10], [0, 0], [0, 10], [0, 20]], column: [[-18, -5], [-18, 5], [-6, -5], [-6, 5], [6, -5], [6, 5], [18, -5], [18, 5]],
      block: [[-10, -10], [0, -10], [10, -10], [-10, 0], [0, 0], [10, 0], [-10, 10], [0, 10], [10, 10]], wedge: [[14, 0], [4, -8], [4, 8], [-6, -16], [-6, 0], [-6, 16]],
      circle: [[0, 0], [0, -15], [13, -7], [13, 7], [0, 15], [-13, 7], [-13, -7]], spread: [[-16, -14], [2, -16], [16, -8], [-8, 0], [10, 10], [-14, 14], [4, 18]] }[id];
    K.fillStyle = '#f4ead2'; K.strokeStyle = '#2a1c10'; K.lineWidth = 2;
    for (const [dx, dy] of P2) { K.beginPath(); K.arc(dx, dy, 4.2, 0, 7); K.fill(); K.stroke(); }
    K.fillStyle = '#ffd34a'; K.beginPath(); K.moveTo(22, 0); K.lineTo(15, -5); K.lineTo(15, 5); K.fill();
  }
  else { drawUnit(K, { type: ic, team: S.me, face: 1, anim: 0, moving: false, atk: 0, carry: 0, work: false }, 0, 27, 54 / unitTop(ic), false); }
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
  if (S.mode === 'story') return drawStory();
  if (S.mode === 'brief') return drawBrief();
  // barra superior
  K.fillStyle = '#c0282d'; K.fillRect(0, 0, 132, 48); K.fillStyle = '#7a1218'; K.fillRect(0, 44, 132, 4); K.fillStyle = 'rgba(255,255,255,.2)'; K.fillRect(0, 0, 132, 3);
  txt('MENÚ', 66, 33, 24, '#fff', 'center');
  if (S.mode === 'play') { const n = idleList().length; if (n > 0) { const pu = Math.sin(S.time * 5) > 0; K.fillStyle = '#080a14'; K.fillRect(0, 54, 132, 34); K.fillStyle = '#c9a24a'; K.fillRect(2, 56, 128, 30); K.fillStyle = pu ? '#3a58b8' : '#2c4690'; K.fillRect(5, 59, 122, 24); txt('Inactivos: ' + n + ' (.)', 66, 77, 16, '#fff', 'center'); } }
  frame(144, 6, 810, 46);
  [['wood', S.wood, '#fff'], ['gold', S.gold, '#ffe27a'], ['stone', S.stone, '#dfe5ee'], ['meat', S.meat, '#ffc0a0']].forEach((sl, i) => {
    const x = 168 + i * 112; iconRes(sl[0], x, 29); txt(String(Math.floor(sl[1])), x + 24, 38, 23, sl[2]);
    K.fillStyle = 'rgba(0,0,0,.35)'; K.fillRect(x + 88, 15, 2, 28);
  });
  iconRes('pop', 616, 29); txt(pop() + '/' + Math.min(POP_MAX, popCap()), 640, 38, 23, '#fff'); K.fillStyle = 'rgba(0,0,0,.35)'; K.fillRect(716, 15, 2, 28);
  txt('Edad ' + ['I', 'II', 'III'][S.age - 1], 730, 38, 21, '#f4ead2'); K.fillStyle = 'rgba(0,0,0,.35)'; K.fillRect(830, 15, 2, 28);
  txt(fmtTime(S.time), 892, 40, 28, '#fff', 'center');
  // rivales que quedan
  if (S.mode === 'play') {
    const bots = 'Castillos enemigos: ' + S.blds.filter(b => foe(b.team, S.me) && b.type === 'castle' && b.hp > 0).length;
    if (S.gm === 'free') txt('Modo práctica · ' + DIFF[S.diff].name, 1264, 34, 20, '#d9f2c4', 'right');
    else if (S.gm === 'survival') txt('Sobrevive ' + fmtTime(Math.max(0, SURVIVE - S.time)), 1264, 34, 20, '#ffd1d1', 'right');
    else if (S.gm === 'zombies' && S.zw) zombieHUD();
    else txt(bots, 1264, 34, 20, '#ffd1d1', 'right');
  }
  // mensaje
  if (S.msgT > 0) { K.globalAlpha = clamp(S.msgT, 0, 1); txt(S.msg, 640, 110, 26, '#fff', 'center'); K.globalAlpha = 1; }
  // panel inferior
  const pg = K.createLinearGradient(0, PANEL - 6, 0, UH); pg.addColorStop(0, 'rgba(12,7,3,.0)'); pg.addColorStop(.12, 'rgba(10,13,28,.94)'); pg.addColorStop(1, '#05060e');
  K.fillStyle = pg; K.fillRect(0, PANEL - 6, UW, UH - PANEL + 6);
  K.fillStyle = '#10142a'; K.fillRect(0, PANEL, UW, 4); K.fillStyle = '#c9a24a'; K.fillRect(0, PANEL + 4, UW, 2);
  plate(8, 614, 326, 100); plate(1052, 491, 218, 218);
  drawMini();
  const f = S.sel[0];
  if (f) {
    plate(342, 614, 304, 100); plate(654, 614, 388, 100);
    portrait(f);
    const isU = f.kind === 'u', D0 = isU ? DEF[f.type] : null, B0s = isU ? null : BSTAT[f.type] || {};
    { const nm = (isU ? uName(f.type, f.team) : BDEF[f.type].name) + (S.sel.length > 1 ? '  ×' + S.sel.length : ''); let fs = 22; K.font = 'bold ' + fs + 'px Georgia'; while (fs > 13 && K.measureText(nm).width > 212) { fs--; K.font = 'bold ' + fs + 'px Georgia'; } txt(nm, 112, 642, fs, '#f4ead2'); }
    K.fillStyle = '#111'; K.fillRect(112, 650, 214, 15); K.fillStyle = f.team === S.cur ? '#52d23a' : '#e04040'; K.fillRect(114, 652, 210 * clamp(f.hp / f.maxhp, 0, 1), 11);
    txt(Math.ceil(f.hp) + ' / ' + f.maxhp, 219, 663, 12, '#fff', 'center');
    const mil = S.sel.filter(e => e.kind === 'u' && !isCiv(e.type)).length;
    txt(mil > 1 ? 'Formación: ' + FORMS.find(x => x.id === S.formation).name : (isU ? D0.role : B0s.role || 'Edificio'), 112, 686, 15, '#ffe27a', 'left', false);
    let sub = '';
    if (S.sel.length > 1) { const cn = {}; for (const e of S.sel) if (e.kind === 'u') cn[e.type] = (cn[e.type] || 0) + 1; sub = Object.keys(cn).map(t => cn[t] + ' ' + uName(t, f.team).toLowerCase()).join(', '); }
    else if (f.kind === 'b' && !f.built) sub = 'En construcción ' + Math.floor(f.prog * 100) + '%';
    else if (f.kind === 'b' && f.q.length) sub = 'Entrenando: ' + uName(f.q[0].type, f.team).toLowerCase() + ' (' + f.q.length + ')';
    else if (f.kind === 'b' && GARR[f.type]) sub = 'Guarnición ' + (f.gar || []).length + '/' + GARR[f.type] + ' · clic dcho. con arqueros';
    else if (f.kind === 'b' && f.team === S.cur && (f.type === 'castle' || f.type === 'barracks')) sub = 'Clic derecho: punto de reunión';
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
      const cost = b.ic in DEF ? DEF[b.ic].cost : (bcost(b.ic, WOODABLE.includes(b.ic) && matWood()) || [0, 0]);
      const ok = S.wood >= cost[0] && S.gold >= cost[1] && S.stone >= (cost[2] || 0) && (!(b.ic in DEF) || (S.meat >= (DEF[b.ic].meat || 0) && S.age >= (DEF[b.ic].age || 1)));
      roundBtn(b, hov, ok); if (hov) tip = b;
    }
    if (tip) { K.font = 'bold 18px Georgia'; const w = K.measureText(tip.lb).width + 24; const tx = Math.min(tip.cx - 30, UW - w - 6); K.fillStyle = 'rgba(14,18,38,.96)'; K.fillRect(tx, 574, w, 30); K.strokeStyle = '#c9a24a'; K.lineWidth = 1.5; K.strokeRect(tx, 574, w, 30); txt(tip.lb, tx + 12, 596, 18, '#f4ead2', 'left', false); }
  } else txt('Clic para seleccionar · arrastra para elegir varias unidades', 24, 668, 18, '#cfc3a6', 'left', false);
  if (S.placing === 'wall') txt(S.wallA ? (S.wallInfo || '') + ' · clic: continuar · Mayús: 45° · clic derecho: terminar' : 'Muro: clic en el inicio, luego clic o arrastra · Mayús: ángulos de 45°', 640, 90, 21, '#ffe27a', 'center');
  else if (S.placing === 'gate') txt('Puerta: clic sobre un muro para convertirlo en puerta (o en un lugar libre)', 640, 90, 21, '#ffe27a', 'center');
  else if (S.placing) txt('Clic: colocar '+(BDEF[S.placing]?.name||'edificio')+' · Esc: cancelar', 640, 90, 22, '#ffe27a', 'center');
  if (S.cmd) txt(S.cmd === 'move' ? 'Mover: clic en el destino' : 'Atacar: clic en el destino', 640, 90, 22, '#ffe27a', 'center');
  if (S.chat != null) {
    plate(340, 520, 600, 66);
    txt('> ' + S.chat + (Math.floor(performance.now() / 400) % 2 ? '_' : ''), 360, 551, 24, '#fff', 'left', false);
    txt('Enter: aplicar · Esc: cerrar · escribe "ayuda" para ver los trucos', 360, 576, 13, '#cfc3a6', 'left', false);
  }
  // selección en arrastre
  if (S.drag && S.drag.on) { K.strokeStyle = '#7dff4a'; K.lineWidth = 2; K.strokeRect(S.drag.x, S.drag.y, mx - S.drag.x, my - S.drag.y); K.fillStyle = 'rgba(125,255,74,.12)'; K.fillRect(S.drag.x, S.drag.y, mx - S.drag.x, my - S.drag.y); }
  if (S.mission && S.mode !== 'pause') drawMission();
  if (S.mode === 'pause') {
    if (S.pauseScr === 'settings') { K.fillStyle = 'rgba(0,0,0,.72)'; K.fillRect(0, 0, UW, UH); menuHover = false; drawSettings(); }
    else if (S.pauseScr === 'saves') { K.fillStyle = 'rgba(0,0,0,.72)'; K.fillRect(0, 0, UW, UH); menuHover = false; drawSlots(true); menuBtn('← ATRÁS', BACK.x, BACK.y, BACK.w, BACK.h, { dark: true, size: 22 }); }
    else overlay('PAUSA', S.mission ? 'Misión ' + (S.mission.id + 1) + ' · ' + MISSIONS[S.mission.id].title : DIFF[S.diff].name + ' · ' + GM.find(g2 => g2.id === S.gm).name, ['Continuar', 'Guardar / Cargar', 'Ajustes', 'Reiniciar', 'Menú principal']);
  }
  if (S.mode === 'over') overlay(S.gm === 'zombies' ? 'LOS MUERTOS GANAN' : S.result === 'win' ? '¡VICTORIA!' : 'DERROTA', (S.gm === 'zombies' && S.zw ? 'Aguantaste ' + zombieSummary() + ' oleadas · Récord ' + Math.max(S.zw.best, zombieSummary()) + ' · Zombies abatidos ' + S.zw.kills : (S.result === 'win' ? (S.online ? 'Tu equipo ganó la batalla' : S.gm === 'survival' ? 'El Lobo resistió el asedio' : '¡El valle vuelve a tener paz!') : (S.online ? 'Tu equipo fue derrotado' : 'El valle cayó ante los traidores'))) + ' · Tiempo ' + fmtTime(S.time), [S.online ? 'Volver a la sala' : overNext() ? 'Siguiente misión' : S.mission ? 'Reintentar misión' : 'Jugar de nuevo', 'Menú principal']);
}
let miniCv = null, miniFrame = 0, miniSeed = '';
function miniBase(m, k) {              // terreno, recursos y niebla del minimapa: cambian despacio, se redibujan cada ~0.4 s
  if (!miniCv || miniCv.width !== m.w || miniCv.height !== m.h) { miniCv = mkCanvas(m.w, m.h); miniFrame = 0; }
  const key = S.res.length + '|' + S.mode;
  if (miniFrame++ % 24 !== 0 && key === miniSeed) return;
  miniSeed = key;
  const Q = miniCv.getContext('2d'), X = x => x * k, Y = y => y * k;
  Q.clearRect(0, 0, m.w, m.h);
  Q.fillStyle = TH.mini; Q.fillRect(0, 0, m.w, m.h);
  Q.strokeStyle = '#2f7fb0'; Q.lineWidth = 140 * k; Q.beginPath();
  for (let y = 0; y <= WORLD; y += 80) Q.lineTo(X(riverCenterX(y)), Y(y));
  Q.stroke();
  Q.fillStyle = '#b08a55'; for (const by of BRIDGES_Y) Q.fillRect(X(riverCenterX(by)) - 6, Y(by) - 3, 12, 6);
  for (const p of PLATEAUS) { Q.beginPath(); Q.ellipse(X(p.x), Y(p.y), p.rx * k, p.ry * k, 0, 0, 7); Q.fillStyle = '#9ab866'; Q.fill(); Q.strokeStyle = '#8d897d'; Q.lineWidth = 2; Q.stroke(); }
  for (const r of S.res) { if (r.amt <= 0) continue; Q.fillStyle = r.rtype === 'mine' ? '#ffd34a' : r.rtype === 'stone' ? '#c4cbd5' : r.rtype === 'animal' ? '#b64b35' : '#1f5a2c'; if (r.rtype === 'farm') continue; const w = r.rtype === 'mine' ? 3 : 2; Q.fillRect(X(r.x), Y(r.y), w, w); }
  if (fogGrid) for (let r = 0; r < FOG_N; r++) for (let c = 0; c < FOG_N; c++) {
    const st = fogGrid[r][c]; if (st === 2) continue;
    Q.fillStyle = st === 0 ? '#0e141c' : 'rgba(14,20,28,.45)'; Q.fillRect(X(c * FOG_TILE), Y(r * FOG_TILE), FOG_TILE * k + .6, FOG_TILE * k + .6);
  }

}
function drawMini() {
  const m = MM, k = m.w / WORLD, X = x => m.x + x * k, Y = y => m.y + y * k;
  K.save(); K.beginPath(); K.rect(m.x, m.y, m.w, m.h); K.clip();
  miniBase(m, k); K.drawImage(miniCv, m.x, m.y);
  for (const b of S.blds) { if (foe(b.team, S.me) && fogStateAt(b.x, b.y) === 0) continue; K.fillStyle = PAL[b.team].t; const w = b.type === 'castle' ? 9 : 4; K.fillRect(X(b.x) - w / 2, Y(b.y) - w / 2, w, w); }
  for (const e of S.units) { if (foe(e.team, S.me) && fogStateAt(e.x, e.y) !== 2) continue; K.fillStyle = TC(e.team).a; K.fillRect(X(e.x) - 1, Y(e.y) - 1, 3, 3); }
  for (const pg of (S.pings || [])) { const age = S.time - pg.t; if (age > 6) continue; for (let i = 0; i < 2; i++) { const ph = (age * 1.6 + i * .5) % 1; K.strokeStyle = 'rgba(255,70,60,' + (1 - ph) + ')'; K.lineWidth = 2; K.beginPath(); K.arc(X(pg.x), Y(pg.y), 3 + ph * 13, 0, 7); K.stroke(); } K.fillStyle = Math.floor(age * 4) % 2 ? '#ff3b30' : '#fff'; K.fillRect(X(pg.x) - 2, Y(pg.y) - 2, 4, 4); }
  K.strokeStyle = '#fff'; K.lineWidth = 1.5; K.strokeRect(X(S.cam), Y(S.camY), vw() * k, PANEL / 2 / S.zoom * k);
  K.restore();
}
let ovStep = 76; const OVY = i => 372 + i * ovStep;
function overlay(title, sub, btns) {
  ovStep = btns.length > 4 ? 66 : 76;
  K.fillStyle = 'rgba(0,0,0,.6)'; K.fillRect(0, 0, UW, UH);
  frame(390, 170, 500, 176 + btns.length * ovStep);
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
  { id: 'skirmish', name: 'ESCARAMUZA',    d: ['Destruye los castillos de', 'todos tus enemigos.'] },
  { id: 'survival', name: 'SUPERVIVENCIA', d: ['Aguanta 10:00 minutos contra', 'los bots sin perder.'] },
  { id: 'zombies',  name: 'ZOMBIES',       d: ['Defiende tu castillo de las', 'hordas de zombies de la noche.'] },
  { id: 'free',     name: 'PRÁCTICA',      d: ['Sin ataques ni derrota.', 'Construye y explora (x3 recursos).'] }
];
const DKEYS = ['easy', 'normal', 'hard'];
const MN = { cx: i => 130 + i * 350, cy: 222, cw: 320, ch: 130, dx: i => 280 + i * 250, dy: 408, dw: 220, dh: 56, playY: 585 };
const inR = (x, y, w, h) => mx >= x && mx <= x + w && my >= y && my <= y + h;

/* ---------------- menú principal: pantallas (main · play · settings · controls) ---------------- */
let menuHover = false;
const menuScr = () => (S && S.menuScr) || 'main';
function toMenu(s) { S.menuScr = s; sfx('click'); }
const MAIN_BTNS = [{ id: 'play', label: 'JUGAR' }, { id: 'campaign', label: 'CAMPAÑA' }, { id: 'load', label: 'CARGAR PARTIDA' }, { id: 'multi', label: 'MULTIJUGADOR', gold: true }, { id: 'settings', label: 'AJUSTES' }, { id: 'controls', label: 'CONTROLES' }];
const mainRect = i => ({ x: 450, y: 256 + i * 64, w: 380, h: 52 });
const BACK = { x: 60, y: 640, w: 190, h: 46 };
const SETROWS = [
  { k: 'music', t: 'toggle', label: 'Música' },
  { k: 'mv', t: 'slider', label: 'Volumen de la música', dep: 'music' },
  { k: 'sfx', t: 'toggle', label: 'Efectos de sonido' },
  { k: 'sv', t: 'slider', label: 'Volumen de efectos', dep: 'sfx' },
  { k: 'edge', t: 'toggle', label: 'Mover cámara con el borde' },
  { k: 'cs', t: 'slider', label: 'Velocidad de la cámara', fmt: v => (0.5 + 1.5 * v).toFixed(1) + 'x' },
  { k: 'fps', t: 'toggle', label: 'Mostrar FPS' },
  { k: 'full', t: 'toggle', label: 'Pantalla completa' }
];
const setRowY = i => 172 + i * 52;
const RESET = { x: 1030, y: 640, w: 190, h: 46 };
const SL = { x: 640, w: 260 }, TG = { x: 790, w: 150, h: 40 };
function setSlider(k) { SET[k] = clamp((mx - SL.x) / SL.w, 0, 1); applyAudio(); }
function toggleSet(k) {
  if (k === 'full') { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch (e) {} return; }
  SET[k] = !SET[k]; saveSet(); applyAudio();
}

/* ---------------- partida personalizada (estilo Age of Empires) ---------------- */
const SKL = { rowY: i => 166 + i * 62, rowH: 54, teamX: 372, teamW: 118, diffX: 506, diffW: 150, togX: 672, togW: 120 };
const SK_MODE = i => ({ x: 836, y: 150 + i * 38, w: 392, h: 34 });
const SK_MAP = i => ({ x: 836 + (i % 2) * 200, y: 344 + ((i / 2) | 0) * 50, w: 192, h: 44 });
const SK_POS = i => ({ x: 836 + i * 200, y: 452, w: 192, h: 42 });
const SK_DIF = i => ({ x: 836 + i * 132, y: 520, w: 128, h: 40 });
const DNAME = { easy: 'Fácil', normal: 'Normal', hard: 'Difícil' };
function skValid() {
  if (CFG.gm === 'zombies') return '';
  const t0 = CFG.slots[0].team, foes = CFG.slots.filter((s, i) => i > 0 && s.on && s.team !== t0).length;
  return foes > 0 ? '' : 'Pon al menos un bot en otro equipo para tener un enemigo';
}
function skBtn(label, r, o) {
  o = o || {}; const hov = inR(r.x, r.y, r.w, r.h); if (hov) menuHover = true;
  K.fillStyle = '#080a14'; K.fillRect(r.x - 3, r.y - 3, r.w + 6, r.h + 6);
  K.fillStyle = o.sel ? '#34508f' : hov ? '#2b3560' : '#1d2342'; K.fillRect(r.x, r.y, r.w, r.h);
  K.fillStyle = 'rgba(255,255,255,.12)'; K.fillRect(r.x, r.y, r.w, 3);
  if (o.col) { K.fillStyle = o.col; K.fillRect(r.x + 6, r.y + 6, 8, r.h - 12); }
  if (o.sel) { K.strokeStyle = '#ffd34a'; K.lineWidth = 3; K.strokeRect(r.x + 1.5, r.y + 1.5, r.w - 3, r.h - 3); }
  txt(label, r.x + r.w / 2 + (o.col ? 7 : 0), r.y + r.h / 2 + (o.size || 20) * .34, o.size || 20, o.dim ? '#8d8a80' : o.sel ? '#ffe27a' : '#f4ead2', 'center');
}
function drawSkirmish() {
  txt('PARTIDA PERSONALIZADA', 640, 74, 48, '#f4ead2', 'center');
  txt('Elige rivales, equipos, dificultad y mapa', 640, 108, 20, '#ffe27a', 'center');
  // ---- jugadores
  K.fillStyle = 'rgba(8,10,20,.6)'; K.fillRect(48, 128, 760, 440);
  txt('JUGADOR', 112, 154, 16, '#c9a24a', 'left'); txt('CIVIL.', 328, 154, 16, '#c9a24a', 'center'); txt('EQUIPO', SKL.teamX + SKL.teamW / 2, 154, 16, '#c9a24a', 'center'); txt('DIFICULTAD', SKL.diffX + SKL.diffW / 2, 154, 16, '#c9a24a', 'center');
  const t0 = CFG.slots[0].team;
  CFG.slots.forEach((sl, i) => {
    const y = SKL.rowY(i), on = i === 0 || sl.on, nm = i === 0 ? 'Tú' : SLOT_BOTS[i].name;
    K.fillStyle = on ? 'rgba(30,38,78,.8)' : 'rgba(20,22,34,.7)'; K.fillRect(60, y, 736, SKL.rowH);
    K.fillStyle = on ? PAL[i].t : '#3a3a44'; K.fillRect(60, y, 10, SKL.rowH); K.fillStyle = on ? PAL[i].d : '#2a2a32'; K.fillRect(70, y, 5, SKL.rowH);
    txt(nm, 92, y + 25, 22, on ? '#fff' : '#77757a', 'left');
    if (on) txt(i === 0 ? 'Jugador' : CFG.gm === 'zombies' ? 'Aliado (IA)' : sl.team === t0 ? 'Aliado' : 'Enemigo', 92, y + 46, 14, i === 0 ? '#9fd0ff' : CFG.gm === 'zombies' || sl.team === t0 ? '#8fe08a' : '#ff9a8a', 'left', false);
    else txt('Vacío', 92, y + 46, 14, '#77757a', 'left', false);
    if (on) {
      skBtn(CIVS[sl.civ || 'lobo'].name, { x: 292, y: y + 6, w: 72, h: 42 }, { sel: sl.civ === 'romano', size: 15 });
      if (CFG.gm !== 'zombies') skBtn('Equipo ' + sl.team, { x: SKL.teamX, y: y + 6, w: SKL.teamW, h: 42 }, { col: PAL[sl.team - 1] ? PAL[sl.team - 1].t : '#888' });
      if (i > 0) skBtn(DNAME[sl.diff], { x: SKL.diffX, y: y + 6, w: SKL.diffW, h: 42 }, { sel: sl.diff === 'hard', size: 19 });
    }
    if (i > 0) skBtn(sl.on ? 'Quitar' : 'Añadir', { x: SKL.togX, y: y + 6, w: SKL.togW, h: 42 }, { dim: !sl.on, size: 19 });
  });
  const bad = skValid();
  const mine = CFG.slots.filter((s, i) => (i === 0 || s.on) && s.team === t0).length, all = CFG.slots.filter((s, i) => i === 0 || s.on).length;
  if (CFG.gm === 'zombies') txt('Modo ZOMBIES: tú y tus aliados (los bots que añadas) contra oleadas de no muertos', 60, 596, 16, '#d6ffb0', 'left', false);
  else txt('Tu equipo: ' + mine + ' · Enemigos: ' + (all - mine) + ' · Clic en Equipo para cambiarlo (mismo número = aliados)', 60, 596, 16, '#e8dcc0', 'left', false);
  // ---- opciones
  txt('MODO DE JUEGO', 1032, 140, 16, '#c9a24a', 'center');
  GM.forEach((g2, i) => skBtn(g2.name, SK_MODE(i), { sel: CFG.gm === g2.id, size: 20 }));
  txt(GM.find(g2 => g2.id === CFG.gm).d.join(' '), 1032, 318, 14, '#cfc3a6', 'center', false);
  txt('TIPO DE MAPA', 1032, 342, 16, '#c9a24a', 'center');
  MAP_KEYS.forEach((k, i) => { const r = SK_MAP(i); r.y += 6; skBtn(THEMES[k].name, r, { sel: CFG.map === k, col: THEMES[k].sw, size: 18 }); });
  txt(THEMES[CFG.map].desc, 1032, 476, 14, '#cfc3a6', 'center', false);
  txt('POSICIONES DE INICIO', 1032, 514, 16, '#c9a24a', 'center');
  ['Fijas', 'Aleatorias'].forEach((l, i) => { const r = SK_POS(i); r.y = 524; skBtn(l, r, { sel: CFG.rand === (i === 1), size: 19 }); });
  txt(CFG.gm === 'zombies' ? 'DIFICULTAD DE LAS OLEADAS' : 'DIFICULTAD DE TODOS LOS BOTS', 1032, 596, 16, '#c9a24a', 'center');
  DKEYS.forEach((k, i) => { const r = SK_DIF(i); r.y = 606; skBtn(DNAME[k], r, { sel: CFG.diff === k, size: 19 }); });
  // ---- jugar
  if (bad) txt(bad, 640, 636, 18, '#ff9a8a', 'center');
  const hovPlay = Math.abs(mx - 640) < 124 && Math.abs(my - 668) < 32; if (hovPlay && !bad) menuHover = true;
  K.globalAlpha = bad ? .4 : 1; bigBtn('JUGAR', 640, 668); K.globalAlpha = 1;
  txt('Enter: jugar · Esc: volver', 1262, 706, 14, '#cfc3a6', 'right', false);
}
function skirmishClick() {
  const t0 = CFG.slots[0];
  CFG.slots.forEach((sl, i) => {
    const y = SKL.rowY(i);
    if (inR(292, y + 6, 72, 42) && (i === 0 || sl.on)) { sl.civ = sl.civ === 'romano' ? 'lobo' : 'romano'; sfx('click'); }
    else if (CFG.gm !== 'zombies' && inR(SKL.teamX, y + 6, SKL.teamW, 42) && (i === 0 || sl.on)) { sl.team = sl.team % 6 + 1; sfx('click'); }
    else if (i > 0 && sl.on && inR(SKL.diffX, y + 6, SKL.diffW, 42)) { sl.diff = DKEYS[(DKEYS.indexOf(sl.diff) + 1) % 3]; sfx('click'); }
    else if (i > 0 && inR(SKL.togX, y + 6, SKL.togW, 42)) { sl.on = !sl.on; sfx('click'); }
  });
  GM.forEach((g2, i) => { if (inR(SK_MODE(i).x, SK_MODE(i).y, SK_MODE(i).w, SK_MODE(i).h)) { CFG.gm = g2.id; sfx('click'); } });
  MAP_KEYS.forEach((k, i) => { const r = SK_MAP(i); if (inR(r.x, r.y + 6, r.w, r.h)) { CFG.map = k; sfx('click'); } });
  [false, true].forEach((v, i) => { const r = SK_POS(i); if (inR(r.x, 524, r.w, r.h)) { CFG.rand = v; sfx('click'); } });
  DKEYS.forEach((k, i) => { const r = SK_DIF(i); if (inR(r.x, 606, r.w, r.h)) { CFG.diff = k; CFG.slots.forEach((s, j) => { if (j) s.diff = k; }); sfx('click'); } });
  if (Math.abs(mx - 640) < 124 && Math.abs(my - 668) < 32) { if (skValid()) { msg(skValid()); sfx('click'); } else { startStory(); sfx('click'); } }
}
function menuClick() {
  const sc = menuScr();
  if (sc === 'main') {
    for (let i = 0; i < MAIN_BTNS.length; i++) {
      const r = mainRect(i);
      if (inR(r.x, r.y, r.w, r.h)) { const id = MAIN_BTNS[i].id; if (id === 'multi') { sfx('click'); openPanel(); } else toMenu(id === 'play' ? 'modes' : id); return; }
    }
    return;
  }
  if (inR(BACK.x, BACK.y, BACK.w, BACK.h)) { toMenu('main'); return; }
  if (sc === 'play') skirmishClick();
  else if (sc === 'modes') modesClick();
  else if (sc === 'load') slotsClick(false, () => toMenu('main'));
  else if (sc === 'campaign') campaignClick();
  else if (sc === 'settings') settingsClick(() => toMenu('main'));
}
function settingsClick(onBack) {
  if (inR(BACK.x, BACK.y, BACK.w, BACK.h)) { sfx('click'); onBack(); return; }
  if (inR(RESET.x, RESET.y, RESET.w, RESET.h)) { resetSet(); sfx('click'); return; }
  for (let i = 0; i < SETROWS.length; i++) {
    const r = SETROWS[i], y = setRowY(i);
    if (r.t === 'toggle' && inR(TG.x, y, TG.w, TG.h)) { toggleSet(r.k); sfx('click'); return; }
    if (r.t === 'slider' && inR(SL.x - 12, y, SL.w + 24, TG.h)) { S.sdrag = r.k; setSlider(r.k); return; }
  }
}
function menuBtn(label, x, y, w, h, o) {
  o = o || {};
  const hov = inR(x, y, w, h); if (hov) menuHover = true;
  K.fillStyle = '#080a14'; K.fillRect(x - 4, y - 4, w + 8, h + 8);
  K.fillStyle = o.gold ? '#e0bc5a' : o.dark ? '#5a4a22' : '#c9a24a'; K.fillRect(x - 2, y - 2, w + 4, h + 4);
  const gr = K.createLinearGradient(0, y, 0, y + h);
  if (o.dark) { gr.addColorStop(0, hov ? '#3a4578' : '#2b3560'); gr.addColorStop(1, hov ? '#262f58' : '#1d2342'); }
  else { gr.addColorStop(0, hov ? '#4a68c4' : '#3552a8'); gr.addColorStop(1, hov ? '#2c4690' : '#1f3678'); }
  K.fillStyle = gr; K.fillRect(x, y, w, h);
  K.fillStyle = 'rgba(255,255,255,' + (hov ? .28 : .16) + ')'; K.fillRect(x, y, w, 4);
  txt(label, x + w / 2, y + h / 2 + (o.size || 26) * 0.34, o.size || 26, hov ? '#fff6cf' : '#fff', 'center');
}
function drawCastleIcon(cx, cy, s) {
  K.save(); K.translate(cx, cy); K.scale(s, s);
  K.shadowColor = 'rgba(0,0,0,.6)'; K.shadowBlur = 8; K.fillStyle = '#e0bc5a';
  K.fillRect(-14, -18, 28, 30); K.fillRect(-34, -8, 16, 20); K.fillRect(18, -8, 16, 20); K.fillRect(-38, 12, 76, 5);
  for (const x of [-14, -4, 6]) K.fillRect(x, -24, 8, 6);
  for (const x of [-34, -24, 18, 28]) K.fillRect(x, -14, 6, 6);
  K.shadowBlur = 0; K.fillStyle = '#120a04'; K.fillRect(-6, 0, 12, 12); K.beginPath(); K.arc(0, 0, 6, Math.PI, 0); K.fill();
  K.fillStyle = '#e0bc5a'; K.fillRect(-1, -42, 2, 18);
  K.fillStyle = '#c0392b'; K.beginPath(); K.moveTo(1, -42); K.lineTo(17, -37); K.lineTo(1, -32); K.fill();
  K.restore();
}
function drawTitle(y, size) {
  K.font = 'bold ' + size + 'px Georgia, serif'; K.textAlign = 'center'; K.textBaseline = 'alphabetic'; K.lineJoin = 'round';
  K.lineWidth = size / 6; K.strokeStyle = '#120a04'; K.strokeText('CASTLES AT WAR', 640, y);
  const gr = K.createLinearGradient(0, y - size * .8, 0, y); gr.addColorStop(0, '#fff3b0'); gr.addColorStop(.55, '#ffd34a'); gr.addColorStop(1, '#b8860b');
  K.fillStyle = gr; K.fillText('CASTLES AT WAR', 640, y);
}
function divider(y, w) {
  K.fillStyle = '#c9a24a'; K.fillRect(640 - w, y, w - 14, 2); K.fillRect(654, y, w - 14, 2);
  K.beginPath(); K.moveTo(640, y - 7); K.lineTo(647, y + 1); K.lineTo(640, y + 9); K.lineTo(633, y + 1); K.fill();
}
function drawSettings() {
  frame(290, 80, 700, 545);
  txt('AJUSTES', 640, 135, 42, '#ffe27a', 'center');
  divider(150, 120);
  SETROWS.forEach((r, i) => {
    const y = setRowY(i), on = r.k === 'full' ? !!document.fullscreenElement : !!SET[r.k];
    const off = r.dep && !SET[r.dep];
    K.globalAlpha = off ? .45 : 1;
    txt(r.label, 330, y + 29, 22, '#f4ead2', 'left');
    if (r.t === 'toggle') {
      const hov = inR(TG.x, y, TG.w, TG.h); if (hov) menuHover = true;
      K.fillStyle = '#080a14'; K.fillRect(TG.x - 3, y - 3, TG.w + 6, TG.h + 6);
      K.fillStyle = on ? (hov ? '#4a9444' : '#3f7a3a') : (hov ? '#9a3a33' : '#7a2f2a'); K.fillRect(TG.x, y, TG.w, TG.h);
      K.fillStyle = 'rgba(255,255,255,.18)'; K.fillRect(TG.x, y, TG.w, 4);
      txt(on ? 'SÍ' : 'NO', TG.x + TG.w / 2, y + 28, 22, '#fff', 'center');
    } else {
      const v = SET[r.k], hov = inR(SL.x - 12, y, SL.w + 24, TG.h) || S.sdrag === r.k; if (hov) menuHover = true;
      K.fillStyle = '#080a14'; K.fillRect(SL.x - 2, y + 12, SL.w + 4, 16);
      K.fillStyle = '#1d2342'; K.fillRect(SL.x, y + 14, SL.w, 12);
      const gr = K.createLinearGradient(0, y + 14, 0, y + 26); gr.addColorStop(0, '#ffd34a'); gr.addColorStop(1, '#b8860b');
      K.fillStyle = gr; K.fillRect(SL.x, y + 14, SL.w * v, 12);
      K.fillStyle = '#080a14'; K.beginPath(); K.arc(SL.x + SL.w * v, y + 20, 13, 0, 7); K.fill();
      K.fillStyle = hov ? '#fff3b0' : '#e0bc5a'; K.beginPath(); K.arc(SL.x + SL.w * v, y + 20, 10, 0, 7); K.fill();
      txt(r.fmt ? r.fmt(v) : Math.round(v * 100) + '%', SL.x + SL.w + 22, y + 28, 20, '#f4ead2', 'left');
    }
    K.globalAlpha = 1;
  });
  menuBtn('← ATRÁS', BACK.x, BACK.y, BACK.w, BACK.h, { dark: true, size: 22 });
  menuBtn('RESTABLECER', RESET.x, RESET.y, RESET.w, RESET.h, { dark: true, size: 20 });
  txt('Los cambios se guardan automáticamente', 640, 692, 16, '#cfc3a6', 'center', false);
}
function drawMenu() {
  menuHover = false;
  const sc = menuScr();
  const bg = K.createLinearGradient(0, 0, 0, UH); bg.addColorStop(0, 'rgba(4,6,16,.55)'); bg.addColorStop(.5, 'rgba(4,6,16,.4)'); bg.addColorStop(1, 'rgba(4,6,16,.82)');
  K.fillStyle = bg; K.fillRect(0, 0, UW, UH);

  if (sc === 'main') {
    drawCastleIcon(640, 82 + Math.sin(S.time * 1.4) * 2, 1.1);
    drawTitle(172, 84);
    txt('ESTRATEGIA EN TIEMPO REAL', 640, 212, 22, '#ffe27a', 'center');
    divider(232, 230);
    MAIN_BTNS.forEach((b, i) => { const r = mainRect(i); menuBtn(b.label, r.x, r.y, r.w, r.h, { gold: b.gold }); });
    txt('Creado por Alexander', 640, 664, 28, '#ffe27a', 'center');
    txt('Castles at War · 2026', 640, 694, 16, '#cfc3a6', 'center', false);
    txt('Enter: jugar · M: silenciar', 1262, 706, 15, '#cfc3a6', 'right', false);
    return;
  }

  if (sc !== 'settings') menuBtn('← ATRÁS', BACK.x, BACK.y, BACK.w, BACK.h, { dark: true, size: 22 });
  if (sc === 'play') drawSkirmish();
  else if (sc === 'modes') drawModesScreen();
  else if (sc === 'load') drawSlots(false);
  else if (sc === 'campaign') drawCampaign();
  else if (sc === 'settings') {
    drawSettings();
  } else if (sc === 'controls') {
    frame(280, 90, 720, 540);
    txt('CONTROLES', 640, 150, 40, '#ffe27a', 'center');
    ['Clic izquierdo: seleccionar · arrastrar: selección múltiple', 'Clic derecho: mover, atacar, recolectar o construir',
     'W/A/S/D o flechas: mover la cámara · rueda: acercar/alejar', 'Z mover · X atacar · C detener · V casa · K almacén · T torre',
     'Q/R/E/T: entrenar · E: subir de edad (castillo) · B: formación', 'F cuartel · G arquería · J caballeriza (Edad II) · N muro · L puerta',
     'H: ir a tu castillo · Espacio: ir al último ataque', 'Esc o P: pausa · M: silenciar · N: música · Enter: escribir trucos',
     'Con un aldeano seleccionado, los recursos se resaltan con un aura al apuntarlos.'
    ].forEach((l, i) => txt(l, 640, 205 + i * 44, 19, '#f4ead2', 'center', '#2d1a0b'));
  }
}
function zombieHUD() {                 // panel de oleadas arriba a la derecha + cartel central al empezar cada oleada
  const Z = S.zw, left = Math.max(0, Z.at - S.time);
  txt(Z.n ? 'OLEADA ' + Z.n + ' · Zombies: ' + Z.alive : 'Preparación', 1264, 34, 20, '#d6ffb0', 'right');
  txt((Z.n ? 'Siguiente' : 'Primera oleada') + ' en ' + fmtTime(left) + (Z.best ? ' · Récord ' + Z.best : ''), 1264, 56, 15, left < 15 ? '#ff9a8a' : '#cfc3a6', 'right', false);
  if (Z.banner && Z.bannerT < 5) {
    const a = clamp(Math.min(Z.bannerT / .35, (5 - Z.bannerT) / 1), 0, 1); K.globalAlpha = a;
    txt(Z.banner.big, 640, 214, 56, '#ff5a44', 'center'); txt(Z.banner.small, 640, 246, 20, '#ffe3d0', 'center'); K.globalAlpha = 1;
  }
}
