'use strict';
/* ---------------- dibujo: edificios y recursos ---------------- */
function stoneVar(c, x, y, w, h, seed) {
  for (let yy = y; yy < y + h - 3; yy += 5) for (let xx = x; xx < x + w - 5; xx += 8) {
    const v = Math.sin((xx + seed) * 12.9898 + yy * 78.233) * 43758.5453, f = v - Math.floor(v);
    if (f < .22) R(c, 'rgba(255,255,255,.12)', xx + 1, yy + 1, 6, 3); else if (f > .8) R(c, 'rgba(40,40,70,.13)', xx + 1, yy + 1, 6, 3);
  }
}
function torch(c, x, y) { R(c, '#4a3220', x - .5, y, 1.2, 5); E(c, 'rgba(255,170,60,.25)', x, y - 1.5, 4, 4); E(c, '#ff9a2a', x, y - 1.5, 1.6, 2.2); E(c, '#ffe27a', x, y - 1, .8, 1.2); }
function banner(c, x, y, w, h, T, gold) {
  R(c, LEA, x - 1, y - 1, w + 2, 1.4); P(c, T.t, [x, y, x + w, y, x + w, y + h, x + w / 2, y + h - 3, x, y + h]); R(c, T.d, x + w - 1.4, y, 1.4, h - 2);
  if (gold) R(c, GOLD, x, y + 1.6, w, .9); E(c, GOLD, x + w / 2, y + h * .42, 1.6, 1.6); P(c, T.a, [x + w / 2 - 1, y + h * .42 + 1.2, x + w / 2 + 1, y + h * .42 + 1.2, x + w / 2, y + h * .42 + 4]);
}
function drawCabin(c, b) {
  const T = TC(b ? b.team : 0), tm = S ? S.time : 0;
  E(c, 'rgba(26,48,14,.11)', 0, 1, 29, 3.4);
  R(c, '#8f8a82', -19, -5, 38, 5); R(c, '#a9a49a', -19, -5, 38, 1.2); for (let x = -18; x < 18; x += 6) R(c, 'rgba(0,0,0,.18)', x, -4, .8, 4);
  R(c, '#c9a36a', -17, -17, 34, 13); for (let y = -16; y < -4; y += 3) { R(c, '#a07a45', -17, y, 34, 1); R(c, 'rgba(255,235,190,.18)', -17, y + 1, 34, .6); }
  for (let x = -16; x < 16; x += 7) E(c, '#a98550', x + (((x + 16) / 7 | 0) & 1) * 3, -6, 1.3, 1.1);
  shadeBody(c, -17, -17, 34, 13, .1, .2); R(c, '#5b3a1c', -17, -17, 2, 13); R(c, '#5b3a1c', 15, -17, 2, 13); R(c, '#5b3a1c', -17, -17, 34, 1.2);
  R(c, '#3b2814', -4, -13, 8, 13); R(c, '#6b4a2a', -4, -13, 8, 1); R(c, '#4a3220', -4, -12, 3.6, 12); R(c, '#d9b05a', 2, -7, 1, 1); R(c, '#8f8a82', -5, -1, 10, 1.4);
  R(c, '#2a1c10', 8, -14, 8, 8); R(c, '#9fd0ee', 9, -13, 6, 6); R(c, 'rgba(255,255,255,.4)', 9, -13, 6, 1.2); L(c, '#2a1c10', 12, -13, 12, -7, .6); L(c, '#2a1c10', 9, -10, 15, -10, .6);
  R(c, T.t, 6.4, -14, 1.8, 8); R(c, T.t, 15.8, -14, 1.8, 8); R(c, '#6b4a2a', 7, -6, 10, 2); E(c, '#e6586a', 9, -7.6, 1.2, 1.2); E(c, '#f2d24a', 12, -7.8, 1.2, 1.2); E(c, '#fff', 15, -7.6, 1.1, 1.1); R(c, '#3f7a3a', 8, -6.6, 9, .8);
  R(c, '#7a7f8a', -12, -38, 6, 11); R(c, '#555a66', -13, -39, 8, 2); R(c, '#9aa0ab', -12, -38, 1.6, 11);
  if (!BAKING) E(c, 'rgba(235,235,235,.5)', -9 + Math.sin(tm * 1.3) * 1.5, -43 - (tm * 6 % 8), 2.6, 2);
  roofTrap(c, -24, 24, -14, 14, -16, -32, '#d6b25e', '#b08c3c', '#f0d88a'); R(c, T.t, -24, -17, 48, 2); R(c, T.d, -24, -15.4, 48, .8);
  E(c, '#2a1c10', 0, -24, 2.2, 2.2); E(c, '#ffd27a', 0, -24, 1.4, 1.4);
  flag(c, 4, -31, 9, T);
  for (let i = 0; i < 6; i++) { const x = 21 + (i % 3) * 3.6, y = -1.4 - Math.floor(i / 3) * 4; E(c, '#7a4a20', x, y, 2.3, 2.3); E(c, '#d9b27a', x, y, 1.6, 1.6); E(c, '#b08c5a', x, y, .6, .6); }
  R(c, '#6b4a2a', -23, -3, 1, 3); R(c, '#6b4a2a', -27, -3, 1, 3); R(c, '#8a6a3a', -28, -2, 6, 1);
}
function drawBarracks(c, b) {
  const T = TC(b ? b.team : 0);
  E(c, 'rgba(26,48,14,.11)', 0, 1, 38, 3.4);
  bricks(c, -27, -14, 54, 14, '#9a9fae', '#7d8294'); stoneVar(c, -27, -14, 54, 14, 2); R(c, '#b6bbc8', -27, -14, 54, 1.4);
  R(c, '#d8cba3', -27, -32, 54, 18); R(c, 'rgba(0,0,0,.1)', -27, -20, 54, 6);
  R(c, '#5a3b1c', -27, -32, 54, 2); R(c, '#5a3b1c', -27, -15, 54, 2);
  for (let x = -27; x <= 25; x += 13.5) { R(c, '#5a3b1c', x, -32, 2, 18); } L(c, '#5a3b1c', -27, -15, -13.5, -32, 1); L(c, '#5a3b1c', 27, -15, 13.5, -32, 1);
  shadeBody(c, -27, -32, 54, 32, .1, .2);
  ironDoor(c, -6, -22, 12, 22, false); R(c, '#5a3b1c', -7, -23, 14, 1.6);
  E(c, '#2a1c10', -17, -24, 5.6, 5.6); E(c, T.t, -17, -24, 4.7, 4.7); L(c, '#e9eef5', -21, -28, -13, -20, 1.2); L(c, '#e9eef5', -13, -28, -21, -20, 1.2); E(c, GOLD, -17, -24, 1.4, 1.4);
  R(c, '#5a3b1c', 10, -9, 17, 1.4); R(c, '#5a3b1c', 10, -9, 1.4, 9); R(c, '#5a3b1c', 25.6, -9, 1.4, 9);
  for (let i = 0; i < 4; i++) { const x = 12.6 + i * 3.6; L(c, '#c9a469', x, -2, x + 2, -26, 1); P(c, '#e3e8f0', [x + 2, -29.4, x + .5, -25.6, x + 3.5, -25.6]); }
  E(c, '#6b4a2a', -22, -4, 3, 3); R(c, '#d8cba3', -24, -8, 4, 5); E(c, '#d8cba3', -22, -8, 2, 1.2); L(c, '#8a6a3a', -22, -4, -22, -12, 1);
  roofTrap(c, -34, 34, -22, 22, -32, -51, '#8a3b2a', '#5e2618', '#b05a42'); R(c, T.t, -34, -33.4, 68, 2); R(c, GOLD, -34, -31.8, 68, .7);
  flag(c, -26, -48, 14, T); flag(c, 26, -48, 14, T); win(c, -2, -43, 4, 5, true, true);
}
function drawUtilityBuilding(c, b) {
  const T = TC(b ? b.team : 0);
  E(c, 'rgba(26,48,14,.11)', 0, 1, 33, 3.4);
  if (b.type === 'smith') {
    R(c, '#8f8a82', -26, -3, 52, 3); R(c, '#9a948a', -24, -26, 48, 24); R(c, 'rgba(0,0,0,.14)', -24, -10, 48, 8);
    for (let x = -24; x < 24; x += 8) { R(c, 'rgba(0,0,0,.18)', x, -26, .8, 24); } for (let y = -26; y < -2; y += 6) R(c, 'rgba(0,0,0,.14)', -24, y, 48, .8);
    shadeBody(c, -24, -26, 48, 24, .1, .2);
    R(c, '#2a1c10', -8, -20, 16, 18); R(c, '#4a3220', -9, -21, 18, 2); E(c, 'rgba(255,140,40,.85)', 0, -10, 6, 7); E(c, '#ffd36a', 0, -9, 3.4, 4);
    R(c, '#5a5a66', 12, -44, 8, 20); R(c, '#3a3a44', 11, -45, 10, 3); E(c, 'rgba(255,170,60,.25)', 16, -49, 4, 3);
    roofTrap(c, -28, 28, -17, 17, -26, -40, '#6a4a3a', '#46301f', '#8a6450'); R(c, T.t, -28, -26.2, 56, 1.6);
    R(c, '#2a2a33', -22, -5, 9, 3); R(c, '#3a3a44', -21, -8, 7, 3.4); P(c, '#4a4a56', [-24, -8, -12, -8, -14, -10.5, -22, -10.5]);
    L(c, '#8a5a2a', 20, -2, 24, -12, 1.4); P(c, '#9aa1b2', [22, -13, 28, -11, 25, -8, 22, -9]); R(c, '#6b4a2a', 25, -3, 6, 3); R(c, '#7a7a86', 26, -5, 4, 2);
    flag(c, -20, -40, 10, T);
  } else if (b.type === 'market') {
    R(c, '#8f8a82', -42, -3, 84, 3); R(c, '#a07a45', -40, -4, 80, 3);
    for (const [px, pc] of [[-34, '#c9402e'], [-12, '#f0e6c8'], [10, '#c9402e'], [32, '#f0e6c8']]) { R(c, '#4a3220', px - 1, -34, 2, 32); }
    for (let i = 0; i < 8; i++) { const x = -40 + i * 10; P(c, i & 1 ? '#f0e6c8' : '#c9402e', [x, -34, x + 10, -34, x + 11, -26, x + 1, -26]); }
    R(c, 'rgba(0,0,0,.18)', -40, -26, 80, 2); shadeBody(c, -40, -34, 80, 8, .12, .2);
    R(c, '#7a5230', -36, -12, 24, 9); R(c, '#9a6a38', -36, -12, 24, 2); R(c, '#7a5230', 6, -12, 28, 9); R(c, '#9a6a38', 6, -12, 28, 2);
    for (let i = 0; i < 4; i++) { E(c, '#d8452e', -32 + i * 5, -14, 2.4, 2); E(c, '#e8c14a', 12 + i * 5.5, -14, 2.4, 2); } E(c, '#6a7a3a', -4, -6, 3.4, 3); E(c, '#b8860b', -4, -9, 3, 2);
    R(c, '#6b4a2a', -2, -22, 3, 20); R(c, T.t, -14, -34, 28, 2); E(c, '#e6c14a', 0, -18, 4, 4); E(c, '#fff3b0', -1, -19, 1.4, 1.4);
    flag(c, 36, -46, 12, T);
  } else if (b.type === 'archery') {
    R(c, '#d8c59a', -25, -28, 50, 28); R(c, 'rgba(0,0,0,.1)', -25, -10, 50, 10);
    R(c, '#70451f', -25, -28, 50, 2); for (let x = -25; x <= 23; x += 12.5) R(c, '#70451f', x, -28, 2, 28); L(c, '#70451f', -25, -2, -12.5, -26, .9); L(c, '#70451f', 25, -2, 12.5, -26, .9);
    R(c, '#8f8a82', -26, -3, 52, 3);
    shadeBody(c, -25, -28, 50, 28, .1, .2);
    ironDoor(c, -4, -19, 9, 19, false);
    L(c, '#6b4a2a', -17, -9, -17, 0, 1.6); L(c, '#6b4a2a', -22, 0, -17, -9, 1.2); L(c, '#6b4a2a', -12, 0, -17, -9, 1.2);
    E(c, '#f4ecd0', -17, -15, 6.8, 6.8); E(c, '#d33a2e', -17, -15, 4.9, 4.9); E(c, '#f4ecd0', -17, -15, 3.2, 3.2); E(c, '#d33a2e', -17, -15, 1.5, 1.5); L(c, '#e8d9b0', -15, -15, -9, -18, .8); R(c, '#dfe5ee', -10, -18.5, 2, 1);
    c.strokeStyle = '#7a4a22'; c.lineWidth = 1.7; c.beginPath(); c.arc(15, -14, 8, -1.2, 1.2); c.stroke(); L(c, '#eee', 15 + 8 * Math.cos(-1.2), -14 + 8 * Math.sin(-1.2), 15 + 8 * Math.cos(1.2), -14 + 8 * Math.sin(1.2), .8); R(c, GOLD, 14.2, -15, 1.8, 2); R(c, '#6b4a2a', 21, -16, 2, 16);
    E(c, '#d9b94a', 25, -3, 5, 3.4); E(c, '#e6cc5e', 24, -4.2, 3.4, 1.6); R(c, '#6b4a2a', 29, -5, 1, 5);
    roofTrap(c, -31, 31, -19, 19, -28, -46, '#4f7a32', '#3d6226', '#78a752'); R(c, T.t, -31, -29.4, 62, 2); R(c, GOLD, -31, -27.8, 62, .7);
    flag(c, 22, -44, 11, T); win(c, -2, -39, 4, 5, true, true);
  } else if (b.type === 'stable') {
    R(c, '#b58a56', -30, -28, 60, 28); for (let x = -28; x < 30; x += 5) { R(c, '#94693a', x, -28, 1, 28); R(c, 'rgba(255,235,190,.15)', x + 1, -28, .7, 28); } R(c, 'rgba(0,0,0,.1)', -30, -8, 60, 8);
    R(c, '#5a3b1c', -30, -28, 60, 1.4); R(c, '#8f8a82', -31, -2.4, 62, 2.4);
    shadeBody(c, -30, -28, 60, 28, .1, .2);
    R(c, '#3b2512', -10, -22, 20, 22); R(c, '#8b5a2b', -10, -22, 10, 22); R(c, '#6e4420', 0, -22, 10, 22); L(c, '#2a1c10', 0, -22, 0, 0, 1); L(c, '#e0c28b', -10, -22, 10, 0, .8); L(c, '#e0c28b', 10, -22, -10, 0, .8); R(c, '#e0c28b', -10, -22, 20, 1.2); R(c, '#5a3b1c', -11, -23, 22, 1.4);
    P(c, '#efe6d6', [-4, -28, -1, -41, 3, -38, 6, -33, 3, -32, 2, -28]); R(c, '#222', 2, -37, 1, 1); R(c, '#9b9482', -2, -41, 2, 3); R(c, '#2a1a0c', -5, -37, 3, 5);
    E(c, '#d9b94a', 22, -6, 7, 5.5); E(c, '#e6cc5e', 20.4, -8, 4.4, 2.2); for (let i = 0; i < 6; i++) L(c, '#b0912c', 16 + i * 2.2, -4, 17 + i * 2.2, -10, .6); R(c, '#6e4420', 13, -2, 18, 1.6);
    for (let i = 0; i < 3; i++) R(c, '#5a3b1c', -30 + i * 4, -9, 1.5, 9); R(c, '#5a3b1c', -30, -8, 10, 1.5); R(c, '#5a3b1c', -30, -4, 10, 1.2);
    P(c, '#9aa5b6', [-21, -22, -17, -22, -17, -19, -19, -16, -21, -19]); R(c, '#9aa5b6', -22, -22, 6, 1);
    roofTrap(c, -35, 35, -22, 22, -28, -48, '#70452b', '#4a2a16', '#96623e'); R(c, T.t, -35, -29.4, 70, 2); R(c, GOLD, -35, -27.8, 70, .7);
    flag(c, -26, -46, 12, T);
  } else if (b.type === 'siege') {
    R(c, '#8f8a82', -40, -4, 80, 4); R(c, '#a9a49a', -40, -4, 80, 1.2);
    R(c, '#a07a45', -38, -32, 76, 28); for (let x = -36; x < 38; x += 5) { R(c, '#7c5a30', x, -32, 1, 28); R(c, 'rgba(255,235,190,.14)', x + 1, -32, .7, 28); } R(c, 'rgba(0,0,0,.12)', -38, -12, 76, 8);
    R(c, '#4a3220', -38, -32, 5, 28); R(c, '#4a3220', 33, -32, 5, 28); R(c, '#4a3220', -38, -33, 76, 2);
    shadeBody(c, -38, -32, 76, 28, .1, .2);
    // bahía abierta con un ariete en construcción
    R(c, '#1c130a', -24, -28, 48, 24); R(c, '#2a1c10', -24, -28, 48, 3); R(c, '#4a3220', -25, -29, 2, 26); R(c, '#4a3220', 23, -29, 2, 26); R(c, '#4a3220', -25, -30, 50, 2);
    R(c, '#7a5230', -15, -14, 30, 5); R(c, '#9a6a38', -15, -14, 30, 1.6); P(c, '#aab3c2', [15, -14.4, 21, -13, 21, -9.6, 15, -8.4]);
    E(c, '#2a1c10', -9, -6, 4.6, 4.6); E(c, '#7a5230', -9, -6, 3.6, 3.6); E(c, '#2a1c10', 8, -6, 4.6, 4.6); E(c, '#7a5230', 8, -6, 3.6, 3.6); E(c, '#c9a469', -9, -6, 1, 1); E(c, '#c9a469', 8, -6, 1, 1);
    P(c, '#6b4a2a', [-14, -14, -14, -26, 14, -26, 14, -14]); P(c, '#7a5230', [-14, -26, 0, -30, 14, -26]);
    // grúa
    R(c, '#4a3220', 40, -52, 3.6, 52); R(c, '#6b4a2a', 40, -52, 1.4, 52); L(c, '#4a3220', 41, -50, 22, -46, 2); L(c, '#6b4a2a', 41, -42, 30, -47, 1.2);
    L(c, '#c9a469', 23, -46, 23, -28, .7); R(c, '#6b4a2a', 19, -29, 8, 5); R(c, '#4a4f5a', 19, -29, 8, 1.2); L(c, '#4a4f5a', 21, -29, 25, -24, .6);
    // troncos, ruedas y herrería
    for (let i = 0; i < 3; i++) { E(c, '#5a3b1c', -50 + i * 4.4, -2.6 - (i & 1) * 4, 2.8, 2.8); E(c, '#c9a469', -50 + i * 4.4, -2.6 - (i & 1) * 4, 1.5, 1.5); }
    R(c, '#7a5230', -56, -3, 14, 3); wheel(c, -37, -5.6, 5, .5); wheel(c, 46, -4.6, 4, 1);
    R(c, '#3a3a44', 28, -9, 10, 3.4); R(c, '#2a2a33', 29, -5.6, 8, 5.6); E(c, 'rgba(255,150,40,.35)', 33, -10, 4, 2);
    // techo
    roofTrap(c, -47, 47, -24, 24, -32, -56, '#5e4128', '#3a2614', '#85603a'); R(c, T.t, -47, -33.4, 94, 2.2); R(c, GOLD, -47, -31.6, 94, .7);
    E(c, '#2a1c10', 0, -45, 6.6, 6.6); E(c, GOLD2, 0, -45, 5.4, 5.4); E(c, '#2a1c10', 0, -45, 2.2, 2.2);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; R(c, GOLD, Math.cos(a) * 5.4 - .9, -45 + Math.sin(a) * 5.4 - .9, 1.8, 1.8); }
    flag(c, -40, -54, 12, T); flag(c, 40, -56, 11, T); torch(c, -28, -12); torch(c, 28, -12);
  } else drawBarracks(c, b);
}
function shadeHex(hex, f) {
  const n = parseInt(hex.slice(1), 16), r = n >> 16, g2 = (n >> 8) & 255, b = n & 255;
  const k = v => Math.max(0, Math.min(255, Math.round(f <= 1 ? v * f : v + (255 - v) * (f - 1))));
  return 'rgb(' + k(r) + ',' + k(g2) + ',' + k(b) + ')';
}
let CURSH = SHW;
const P3 = (x, y, z) => [x + CURSH * z, y - z];
function quad3(c, pts, fill, stroke) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = .6; c.stroke(); } }
function drawBox(c, x, y, ang, L, T, z0, z1, base, o) {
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
function drawWallRaw(c, type, team, ang, len, open, wood, lad) {
  if (wood) return drawPalisadeRaw(c, type, team, ang, len, open);
  const T = TC(team), tx = Math.cos(ang), ty = Math.sin(ang), nx = -ty, ny = tx, H = WALL_H, th = WALL_T, ST = '#bdb7a6', ST2 = '#a19b8a', ST3 = '#d8d3c0';
  const side = ny >= 0 ? 1 : -1;      // lado que mira a la cámara
  const parapet = (L0, uc) => {       // paso de ronda con parapeto almenado a los dos lados
    drawBox(c, tx * uc, ty * uc, ang, L0, th - 1.6, H, H + 1.4, ST3);
    const sides = [-1, 1].sort((a, b) => a * ny - b * ny);
    for (const sd of sides) {
      const off = sd * (th / 2 - 1.2);
      drawBox(c, tx * uc + nx * off, ty * uc + ny * off, ang, L0, 2.4, H + 1.4, H + 4.2, ST2, { brick: true });
      const n = Math.max(2, Math.round(L0 / 8.4));
      for (let k = 0; k < n; k++) { const u = uc - L0 / 2 + (k + .5) * L0 / n; drawBox(c, tx * u + nx * off, ty * u + ny * off, ang, L0 / n * .56, 2.6, H + 4.2, H + 8.2, ST2); }
    }
  };
  const slot = (u) => { const p = P3(tx * u, ty * u, H + 1.5); E(c, 'rgba(70,48,24,.4)', p[0], p[1], 3.2, 1.5); };
  const pillar = (u, big) => {
    drawBox(c, tx * u, ty * u, ang, big ? 15 : 10, th + 4, 0, H + 6, ST, { brick: true, band: { col: T.t, z0: H - 9, z1: H - 6 } });
    drawBox(c, tx * u, ty * u, ang, big ? 17 : 12, th + 6, H + 6, H + 9, ST2);
    for (const du of big ? [-5, 5] : [-3.6, 3.6]) for (const dv of [-4, 4]) drawBox(c, tx * (u + du) + nx * dv, ty * (u + du) + ny * dv, ang, 3.4, 3.4, H + 9, H + 13, ST2);
  };
  if (type === 'wall') {
    // zócalo con talud, cuerpo de sillares grandes, cornisa clara, contrafuertes y paso de ronda almenado a ambos lados
    drawBox(c, 0, 0, ang, len + 1.4, th + 5, 0, 6, ST2, { brick: true });
    drawBox(c, 0, 0, ang, len, th + 1, 6, H - 3, ST, { brick: true, band: { col: T.t, z0: H - 9, z1: H - 7.4 } });
    drawBox(c, 0, 0, ang, len + .8, th + 3, H - 3, H, ST3);
    for (const u of [-len / 2 + 1.8, len / 2 - 1.8]) drawBox(c, tx * u, ty * u, ang, 3.6, th + 3.2, 6, H - 3, ST2, { brick: true });
    parapet(len, 0); for (const u of [-8.5, 0, 8.5]) slot(u);
    // escalera de mano en la cara visible para que suban los arqueros
    if (lad) {
    const d0 = th / 2 + 4.5, d1 = th / 2 + .6, lad = (u, d, z) => P3(tx * u + nx * side * d, ty * u + ny * side * d, z);
    for (const du of [-2.2, 2.2]) { const a = lad(du, d0, 0), b = lad(du, d1, H + 3); c.strokeStyle = '#4a2f16'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.strokeStyle = '#8a5a30'; c.lineWidth = .7; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    for (let z = 4; z < H + 1; z += 4.2) { const d = d0 + (d1 - d0) * z / H, a = lad(-2.2, d, z), b = lad(2.2, d, z); c.strokeStyle = '#c49a5a'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    }
  } else {
    const hl = len / 2, tw = 18, tc = hl - tw / 2, ow = hl - tw - 1, dz = 32 * (1 - open * .92), lintelZ = 32;
    // pasaje oscuro
    quad3(c, [P3(tx * -ow, ty * -ow, 0), P3(tx * ow, ty * ow, 0), P3(tx * ow, ty * ow, lintelZ), P3(tx * -ow, ty * -ow, lintelZ)], '#1a120a');
    // rastrillo / hojas
    if (dz > 1) {
      const a = P3(tx * -ow + nx * side * th / 2, ty * -ow + ny * side * th / 2, 0), b = P3(tx * ow + nx * side * th / 2, ty * ow + ny * side * th / 2, 0), a2 = P3(tx * -ow + nx * side * th / 2, ty * -ow + ny * side * th / 2, dz), b2 = P3(tx * ow + nx * side * th / 2, ty * ow + ny * side * th / 2, dz);
      quad3(c, [a, b, b2, a2], '#6b4a2a', 'rgba(35,24,12,.8)');
      for (let k = 1; k < 8; k++) { const t = k / 8, p1 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], p2 = [a2[0] + (b2[0] - a2[0]) * t, a2[1] + (b2[1] - a2[1]) * t]; c.strokeStyle = 'rgba(30,20,10,.6)'; c.lineWidth = .6; c.beginPath(); c.moveTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); c.stroke(); }
      for (const f of [.3, .72]) { const m1 = [a[0] + (a2[0] - a[0]) * f, a[1] + (a2[1] - a[1]) * f], m2 = [b[0] + (b2[0] - b[0]) * f, b[1] + (b2[1] - b[1]) * f]; c.strokeStyle = '#3a3a44'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(m1[0], m1[1]); c.lineTo(m2[0], m2[1]); c.stroke(); for (let k = 1; k < 8; k += 2) { const t = k / 8; E(c, '#c9a469', m1[0] + (m2[0] - m1[0]) * t, m1[1] + (m2[1] - m1[1]) * t, .8, .8); } }
    }
    // dintel y paso de ronda sobre la puerta
    drawBox(c, 0, 0, ang, len - tw * 2 + 2, th + 2, lintelZ, H, ST, { brick: true, band: { col: T.t, z0: lintelZ + 1, z1: lintelZ + 4 } });
    const lc = Math.max(2, len - tw * 2 + 2); parapet(lc, 0); for (const u of [-9, 0, 9]) slot(u);
    // torres laterales altas
    for (const sg of [-1, 1]) {
      const u = sg * tc;
      drawBox(c, tx * u, ty * u, ang, tw, th + 8, 0, H + 32, ST, { brick: true, band: { col: T.t, z0: H + 6, z1: H + 9 } });
      drawBox(c, tx * u, ty * u, ang, tw + 3, th + 11, H + 32, H + 36, ST2);
      for (const du of [-6.4, 0, 6.4]) for (const dv of [-6, 6]) drawBox(c, tx * (u + du) + nx * dv, ty * (u + du) + ny * dv, ang, 4, 3.6, H + 36, H + 42, ST2);
      for (const z of [14, H + 14]) { const bx = tx * u + nx * side * (th / 2 + 4), by = ty * u + ny * side * (th / 2 + 4); quad3(c, [P3(bx - tx * 1, by - ty * 1, z), P3(bx + tx * 1, by + ty * 1, z), P3(bx + tx * 1, by + ty * 1, z + 7), P3(bx - tx * 1, by - ty * 1, z + 7)], '#15110c'); }
      const tp = P3(tx * u + nx * side * (th / 2 + 4.4), ty * u + ny * side * (th / 2 + 4.4), H - 2); E(c, 'rgba(255,170,60,.25)', tp[0], tp[1], 4, 4); E(c, '#ff9a2a', tp[0], tp[1], 1.3, 2); E(c, '#ffe27a', tp[0], tp[1] + .3, .7, 1);
    }
    // arco decorativo y estandarte
    const ba = P3(0, 0, lintelZ + 1); quad3(c, [[ba[0] - 8, ba[1] + 0], [ba[0] + 8, ba[1] + 0], [ba[0] + 8, ba[1] + 10], [ba[0], ba[1] + 14], [ba[0] - 8, ba[1] + 10]], T.t, GOLD);
    E(c, GOLD, ba[0], ba[1] + 4.6, 1.8, 1.8);
    const fl = P3(tc * tx, tc * ty, H + 42); c.strokeStyle = '#6b4a2a'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(fl[0], fl[1]); c.lineTo(fl[0], fl[1] - 14); c.stroke(); quad3(c, [[fl[0], fl[1] - 14], [fl[0] + 11, fl[1] - 11], [fl[0], fl[1] - 6]], T.t, GOLD);
    const fl2 = P3(-tc * tx, -tc * ty, H + 42); c.strokeStyle = '#6b4a2a'; c.beginPath(); c.moveTo(fl2[0], fl2[1]); c.lineTo(fl2[0], fl2[1] - 10); c.stroke(); quad3(c, [[fl2[0], fl2[1] - 10], [fl2[0] + 8, fl2[1] - 7.6], [fl2[0], fl2[1] - 4]], T.t);
  }
}
function wallAng(b) { return ((Math.round((((b.ang * 180 / Math.PI) % 360) + 360) % 360 / 2) * 2) % 180) * Math.PI / 180; }
function wallSprite(b) {
  const lad = b.type === 'wall' && !b.wood && b.gar && b.gar.length > 0;
  const ang = wallAng(b), len = Math.round(b.len), open = b.type === 'gate' ? Math.round((b.open || 0) * 4) / 4 : 0;
  const w = Math.abs(len * Math.cos(ang)) + 120, h = Math.abs(len * Math.sin(ang)) + WALL_H + 120;
  BAKE_ROMAN = isRoman(b.team) && !b.wood;
  return bake('wl2|' + (b.wood ? 'W' : '') + b.type + '|' + b.team + (isRoman(b.team) ? 'R' : '') + '|' + Math.round(ang * 57.3) + '|' + len + '|' + open + (lad ? 'L' : ''), w / 2, h - 34, w, h, c => drawWallRaw(c, b.type, b.team, ang, len, open, b.wood, lad), true);
}
function drawWallPiece(c, b, sx, sy) { const sp = wallSprite(b); c.drawImage(sp.cv, sx - sp.ox, sy - sp.oy, sp.cv.width / SPS, sp.cv.height / SPS); }
function drawWallPreview(cam) {
  const wx = clamp(sx2w(mx), 60, WORLD - 60), wy = clamp(sy2w(my), B0 + 24, B1 - 4);
  g.save();
  if (S.placing === 'gate') {
    const { cx, cy, ang, len } = gateSpot(wx, wy), tx = Math.cos(ang) * len / 2, ty = Math.sin(ang) * len / 2, ok = wallOk([cx - tx, cy - ty, cx + tx, cy + ty]);
    g.globalAlpha = .75; drawWallPiece(g, { type: 'gate', team: S.me, ang, len, open: 0, wood: !!S.placeWood }, cx - cam, cy);
    g.globalAlpha = .9; E(g, ok ? '#40ff40' : '#ff3030', cx - cam, cy + 1, len / 2, 4);
  } else {
    const [px, py] = wallPoint(wx, wy), a = S.wallA;
    if (!a) { g.globalAlpha = .9; E(g, 'rgba(64,255,64,.25)', px - cam, py + 1, 11, 4.4); E(g, '#40ff40', px - cam, py + 1, 6, 2.4); }
    else {
      const pcs = wallLine(a, [px, py], keys['shift']); let n = 0;
      if (pcs.length) { const lp = pcs[pcs.length - 1]; g.save(); g.setLineDash([5, 4]); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(pcs[0][0] - cam, pcs[0][1] + 1); g.lineTo(lp[2] - cam, lp[3] + 1); g.stroke(); g.restore(); E(g, 'rgba(64,255,64,.9)', pcs[0][0] - cam, pcs[0][1] + 1, 4, 1.8); E(g, 'rgba(255,230,120,.95)', lp[2] - cam, lp[3] + 1, 4, 1.8); }
      for (const p of pcs) { const ok = wallOk(p); n++; g.globalAlpha = ok ? .65 : .4; drawWallPiece(g, { type: 'wall', team: S.me, wood: !!S.placeWood, ang: Math.atan2(p[3] - p[1], p[2] - p[0]), len: Math.hypot(p[2] - p[0], p[3] - p[1]), open: 0 }, (p[0] + p[2]) / 2 - cam, (p[1] + p[3]) / 2); g.globalAlpha = .85; E(g, ok ? '#40ff40' : '#ff3030', (p[0] + p[2]) / 2 - cam, (p[1] + p[3]) / 2 + 1, 4, 2); }
      S.wallInfo = n + ' tramos · ' + n * bcost('wall', S.placeWood)[0] + ' madera' + (S.placeWood ? '' : ', ' + n * BCOST.wall[2] + ' piedra');
    }
  }
  g.restore();
}
function bricks_t(c, x, y, w, h, line) { c.strokeStyle = line; c.lineWidth = .6; for (let yy = y + 4; yy < y + h; yy += 5) { c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke(); for (let xx = x + (((yy - y) / 5 | 0) & 1) * 4; xx < x + w; xx += 8) { c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx, yy + 5); c.stroke(); } } stoneVar(c, x, y, w, h, 7); }
function drawStore(c, b) {
  const T = TC(b ? b.team : 0), WD = '#b8925e', WD2 = '#8f6a3c';
  E(c, 'rgba(26,48,14,.11)', 0, 1, 36, 3.6);
  R(c, '#8f8a82', -26, -3, 52, 3); R(c, '#a9a49a', -26, -3, 52, 1);
  R(c, WD, -25, -22, 50, 19); for (let x = -23; x < 25; x += 5) { R(c, WD2, x, -22, 1, 19); R(c, 'rgba(255,235,190,.16)', x + 1, -22, .8, 19); } R(c, 'rgba(0,0,0,.1)', -25, -9, 50, 6);
  R(c, '#5a3b1c', -25, -22, 2.4, 19); R(c, '#5a3b1c', 22.6, -22, 2.4, 19); R(c, '#5a3b1c', -25, -22, 50, 1.4);
  R(c, T.t, -25, -12, 50, 3); R(c, T.d, -25, -9.4, 50, .8); R(c, GOLD, -25, -12.6, 50, .6);
  shadeBody(c, -25, -22, 50, 19, .1, .2);
  R(c, '#2a1c10', -9, -18, 18, 15); R(c, '#6b4a2a', -8, -17, 8, 14); R(c, '#5a3d22', 0, -17, 8, 14); L(c, '#2a1c10', 0, -17, 0, -3, .9); L(c, '#c9a469', -8, -17, 8, -3, .7); L(c, '#c9a469', 8, -17, -8, -3, .7); R(c, '#4a4f5a', -8, -12, 16, 1.2);
  roofTrap(c, -30, 30, -22, 22, -22, -38, '#7a4a28', '#4e2c14', '#a06a40'); R(c, T.t, -30, -23.4, 60, 2); R(c, GOLD, -30, -21.8, 60, .7);
  L(c, '#6b4a2a', 0, -38, 0, -44, 1); R(c, '#6b4a2a', -5, -47, 10, 4); R(c, GOLD, -3.6, -46, 7.2, 2.2); R(c, T.t, -3.6, -46, 7.2, 1);
  // sacos, cajas y barriles
  E(c, '#d9c9a0', -30, -4, 4.6, 4.2); E(c, '#e8dbb4', -31, -5.4, 2.4, 1.6); R(c, '#8a6a3a', -31.4, -9, 2, 1.6); E(c, '#cdbb8e', -35, -3, 4, 3.4);
  R(c, '#b8864e', 26, -8, 8, 8); R(c, '#7a5230', 26, -8, 8, 1); L(c, '#7a5230', 26, -8, 34, 0, .8); L(c, '#7a5230', 34, -8, 26, 0, .8); R(c, '#9a7040', 28, -15, 6, 7); R(c, '#7a5230', 28, -15, 6, 1);
  E(c, '#7a4a20', 33, -3, 3.6, 3.6); E(c, '#d9b27a', 33, -3, 2.6, 2.6); R(c, '#4a4f5a', 29.4, -4.6, 7, .8); R(c, '#4a4f5a', 29.4, -2, 7, .8);
  R(c, '#6b4a2a', -19, -28, 2, 6); R(c, '#6b4a2a', -19, -28, 8, 1.6); L(c, '#6b4a2a', -11, -28, -11, -25, .7); E(c, GOLD, -11, -24.4, 1.6, 1.6);
  flag(c, 21, -38, 9, T);
}
function ageDecor(c, b, age) {
  const T = TC(b.team), hw = b.w / 2, h = b.h, GOLD = '#e6c14a';
  if (age >= 2) { // zocalo de piedra y antorchas junto a la entrada
    R(c, '#8d94aa', -hw - 1, -3, b.w + 2, 3); R(c, '#b7bdcf', -hw - 1, -3, b.w + 2, 1);
    for (const sx of [-hw + 3, hw - 3]) { R(c, '#4a2f16', sx - .6, -12, 1.2, 9); E(c, '#ff9a2a', sx, -13, 1.6, 2.2); E(c, '#ffe08a', sx, -13.4, .8, 1.2); }
  }
  if (age >= 3) { // Edad III: braseros grandes con llama, escudo dorado sobre la entrada y estandarte
    for (const sx of [-hw - 5, hw + 5]) { R(c, '#3a2a18', sx - 1, -10, 2, 10); P(c, '#5a5a66', [sx - 4, -14, sx + 4, -14, sx + 2.4, -10, sx - 2.4, -10]); R(c, GOLD, sx - 4, -14.6, 8, 1); E(c, 'rgba(255,150,40,.9)', sx, -17, 2.8, 3.8); E(c, '#ffe08a', sx, -16.6, 1.4, 2.2); E(c, 'rgba(255,170,60,.22)', sx, -17, 7, 7); }
    R(c, GOLD, -hw - 2, -4.2, b.w + 4, 1.1);
    const r = ROOFS[b.type];
    if (r) {
      R(c, GOLD, -r[0] - 1, r[2] - 1.3, r[0] * 2 + 2, 1); R(c, '#fff3b0', -r[0] - 1, r[2] - 1.3, r[0] * 2 + 2, .35);
      for (const sg of [-1, 1]) { const x = sg * r[1]; R(c, '#5a4630', x - .5, r[3] - 4.5, 1, 4.6); E(c, GOLD, x, r[3] - 5.2, 1.7, 1.7); E(c, '#fff3b0', x - .4, r[3] - 5.6, .5, .5); }
    }
  }
}

function drawFarm(c, b) {                 // campo de cultivo abierto: el granjero trabaja dentro de los surcos
  E(c, 'rgba(26,48,14,.11)', 2, 1.5, 44, 4.4);
  P(c, '#46301a', [-40, 3, 34, 3, 43, -22, -31, -22]); P(c, '#6b4527', [-38, 1.6, 32, 1.6, 41, -20.4, -29, -20.4]);
  const rows = 6;
  for (let i = 0; i < rows; i++) {
    const f = i / (rows - 1), y = -2.5 - f * 14.5, x0 = -33 + f * 9, x1 = 28 + f * 9, wheat = i % 3 !== 1;
    L(c, 'rgba(35,20,8,.65)', x0, y + 1.5, x1, y + 1.5, 1.6); L(c, 'rgba(255,225,170,.14)', x0, y - .3, x1, y - .3, .7);
    for (let x = x0 + 2; x < x1 - 1; x += 3.4) {
      const h = 3.6 + H3(i, x, 5) * 1.8;
      R(c, wheat ? '#6aa63a' : '#3f8a3a', x, y - h, 1, h + 1);
      if (wheat) { R(c, '#e0b840', x - .7, y - h - 2, 2.4, 2.6); R(c, '#f4d868', x - .7, y - h - 2, .9, 2.6); }
      else { E(c, '#5fb347', x + .5, y - h - .4, 1.7, 1.2); E(c, '#86d65a', x - .1, y - h - .8, .8, .5); }
    }
  }
  R(c, '#8a6234', -40, 1, 74, 2.2); R(c, '#b88a50', -40, 1, 74, .7); R(c, 'rgba(0,0,0,.3)', -40, 3, 74, .6);        // borde bajo de tablones, a ras de suelo
  L(c, '#6b4a2a', -40, 3, -31, -22, 1.6); L(c, '#6b4a2a', 34, 3, 43, -22, 1.6);
  for (let i = 0; i < 11; i++) { const x = -31 + i * 7.4; R(c, '#5a3b1c', x, -29, 1.3, 7.4); R(c, '#8a6234', x, -29, .5, 7.4); }   // valla del fondo
  L(c, '#8a6234', -32, -26.5, 43, -26.5, 1.1); L(c, '#6b4a2a', -32, -24.2, 43, -24.2, .9);
  R(c, '#5a3b1c', 38, -36, 1.4, 18); L(c, '#5a3b1c', 32, -31, 45, -31, 1.2); R(c, '#9a7a3a', 35.6, -33, 6.8, 6); R(c, '#6b4a2a', 35.6, -27.4, 6.8, 1); E(c, '#e0c892', 39, -37.4, 2.6, 2.6); E(c, '#c9a05a', 39, -39, 4.4, 1.2); R(c, '#c9a05a', 36.6, -41, 4.8, 2.4);   // espantapájaros
  R(c, '#d9b94a', -44, -4, 7, 6); R(c, '#f2dc7a', -44, -4, 7, 1.6); R(c, '#8a6a20', -41, -4, .8, 6); R(c, '#d9b94a', -46, -2, 6, 5); R(c, '#f2dc7a', -46, -2, 6, 1.4);   // gavillas
  barrel(c, 38, 4.6, .9); E(c, '#6b4a2a', 31.8, 3.4, 2.4, 1.2); R(c, '#9a9fae', 30.8, 1.4, 2, 1.6);   // barril de agua y cubo
}
function drawMill(c, b) {                 // molino de viento con base de piedra, tejado de paja y aspas
  const T = TC(b ? b.team : 0);
  E(c, 'rgba(26,48,14,.11)', 0, 1, 30, 4);
  R(c, '#8d94aa', -19, -3, 38, 3); R(c, '#b7bdcf', -19, -3, 38, 1);
  P(c, '#c4b9a0', [-17, -2, 17, -2, 12, -36, -12, -36]); P(c, 'rgba(0,0,0,.16)', [6, -2, 17, -2, 12, -36, 5, -36]); P(c, 'rgba(255,255,255,.2)', [-17, -2, -13, -2, -9, -36, -12, -36]);
  for (let r = 0; r < 8; r++) { const y = -4 - r * 4, w = 17 - r * .66; L(c, 'rgba(80,66,46,.38)', -w, y, w, y, .5); for (let x = -w + ((r & 1) ? 4 : 1); x < w; x += 7) L(c, 'rgba(80,66,46,.3)', x, y, x, y - 4, .4); }
  stoneVar(c, -13, -34, 26, 30, 5);
  R(c, T.t, -14, -22, 28, 2.6); R(c, GOLD, -14, -22.6, 28, .6);
  R(c, '#2a1c10', -4.6, -17, 9.2, 15); R(c, '#6b4a2a', -3.8, -16.2, 3.8, 14.2); R(c, '#5a3d22', 0, -16.2, 3.8, 14.2); R(c, '#8a6234', -5.6, -18, 11.2, 1.6); E(c, '#d9b05a', 2.2, -9, .6, .6);
  R(c, '#17120d', -2, -31, 4, 6); R(c, '#e8c26a', -1.4, -30.4, 2.8, 4.8); R(c, '#5a3b1c', -2.6, -31.6, 5.2, 1);
  R(c, '#5a3b1c', -14, -38, 28, 3.2); R(c, 'rgba(255,255,255,.2)', -14, -38, 28, .7);
  P(c, '#a8844a', [-16, -37, 16, -37, 0, -58]); P(c, '#8a6a34', [0, -58, 16, -37, 4, -37]); for (let i = 0; i < 6; i++) L(c, 'rgba(60,40,16,.4)', -14 + i * 2.2, -37.6, -1 + i * .4, -57, .5); L(c, '#e0c27a', -16, -37, 0, -58, .6);
  L(c, '#5a3b1c', 0, -58, 0, -63, 1); E(c, GOLD, 0, -63.6, 1.2, 1.2);
  const hx = 0, hy = -45, th = .42;
  for (let k = 0; k < 4; k++) {
    const a = th + k * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca;
    L(c, '#4a2f16', hx, hy, hx + ca * 29, hy + sa * 29, 1.8);
    const q = (r, w) => [hx + ca * r + nx * w, hy + sa * r + ny * w];
    const p1 = q(6, 1), p2 = q(28, 1), p3 = q(28, 7.4), p4 = q(6, 7.4);
    P(c, 'rgba(0,0,0,.18)', [p1[0] + 1, p1[1] + 1, p2[0] + 1, p2[1] + 1, p3[0] + 1, p3[1] + 1, p4[0] + 1, p4[1] + 1]);
    P(c, '#efe6d0', [...p1, ...p2, ...p3, ...p4]); P(c, 'rgba(150,120,70,.25)', [p1[0], p1[1], p2[0], p2[1], q(28, 3)[0], q(28, 3)[1], q(6, 3)[0], q(6, 3)[1]]);
    for (let r = 10; r < 28; r += 4.4) { const u1 = q(r, 1), u2 = q(r, 7.4); L(c, 'rgba(90,60,30,.55)', u1[0], u1[1], u2[0], u2[1], .5); }
    L(c, '#4a2f16', p4[0], p4[1], p3[0], p3[1], .8);
  }
  E(c, '#2a1c10', hx, hy, 3.2, 3.2); E(c, GOLD, hx, hy, 2.2, 2.2); E(c, '#fff3b0', hx - .6, hy - .6, .8, .8);
  E(c, '#d9c9a0', 21, -4, 4.4, 4); E(c, '#e8dbb4', 20, -5.6, 2.4, 1.6); R(c, '#8a6a3a', 19.6, -9.4, 2, 1.6); E(c, '#cdbb8e', 26, -3, 3.8, 3.4);
}
function drawBld(c, b, sx, sy, sc) {
  if (sy === undefined) sy = b.y; if (!sc) sc = 1;
  c.save(); c.translate(Math.round(sx), Math.round(sy)); c.scale(sc, sc);
  FLAG_ON = b.type === 'castle';
  const gs = (b.wood || ['farm', 'wall', 'gate', 'castle', 'mill', 'market'].includes(b.type) || !S.pl[b.team]) ? 1 : [1, 1, 1.07, 1.14][S.pl[b.team].age] || 1, kk0 = BSC[b.type] || 1, kk = kk0 * gs; if (kk !== 1) c.scale(kk, kk);      // los edificios se dibujan más grandes para llenar su terreno
  if (b.team === 1 && b.type === 'castle') c.scale(-1, 1);
  if (!b.built) c.globalAlpha = .6;
  if (isRoman(b.team) && ['castle', 'cabin', 'barracks', 'archery', 'stable', 'siege', 'store', 'smith'].includes(b.type)) drawRomanBuilding(c, b);
  else if (b.type === 'castle') { if(S.pl[b.team].age===1) drawStarterCastle(c,b); else drawCastle(c,b); } else if (b.type === 'cabin') drawCabin(c, b); else if (b.type === 'tower') (b.wood ? drawWoodTower(c, b) : drawTower(c, b)); else if (b.type === 'store') drawStore(c, b); else if (b.type === 'farm') drawFarm(c, b); else if (b.type === 'mill') drawMill(c, b); else if (b.type === 'wall') drawWall(c, b); else if (b.type === 'gate') drawGate(c, b); else drawUtilityBuilding(c,b);
  if (b.built && !b.wood && b.type !== 'castle' && b.type !== 'wall' && b.type !== 'gate' && S && S.pl[b.team]) ageDecor(c, kk === 1 ? b : Object.assign({}, b, { w: b.w / kk0, h: b.h / kk0 }), S.pl[b.team].age);
  if (b.flash > 0) { c.globalAlpha = .3; R(c, '#fff', -b.w / kk / 2, -b.h / kk, b.w / kk, b.h / kk); }
  c.restore(); FLAG_ON = true;
  if (!b.built && sc === 1) {
    c.save(); c.translate(Math.round(sx), Math.round(sy)); c.strokeStyle = '#6b4a2a'; c.lineWidth = 1;
    for (let i = -2; i <= 2; i++) L(c, '#6b4a2a', i * 9, 0, i * 9, -b.h, 1);
    L(c, '#6b4a2a', -b.w / 2, -b.h / 2, b.w / 2, -b.h / 2, 1);
    R(c, '#222', -14, -b.h - 8, 28, 3); R(c, '#e6c14a', -14, -b.h - 8, 28 * b.prog, 3);
    c.restore();
  }
}
function drawTree(c, x, y, s, sh, v) {
  x = Math.round(x); y = Math.round(y);
  if (v === 1) return drawOak(c, x, y, s, sh, 0);
  if (v === 2) return drawOak(c, x, y, s, sh, 1);
  if (v === 3) return drawOak(c, x, y, s, sh, 2);
  if (v === 4) return drawPalm(c, x, y, s, sh);
  if (v === 5) return drawCactus(c, x, y, s);
  if (v === 6) return drawDeadTree(c, x, y, s, 0);
  if (v === 8) return drawDeadTree(c, x, y, s, 1);
  const snow = v === 7;
  const off = sh ? Math.sin(sh * 60) * 1.4 : 0;
  E(c, 'rgba(0,0,0,.30)', x + 1, y, 13 * s, 3.4 * s);
  P(c, '#4a2f16', [x - 5.4 * s, y + .4, x - 2.2 * s, y - 3 * s, x - 1.8 * s, y - 11 * s, x + 1.8 * s, y - 11 * s, x + 2.4 * s, y - 3 * s, x + 5.6 * s, y + .4]);
  P(c, '#7a5030', [x - 5.4 * s, y + .4, x - 2.2 * s, y - 3 * s, x - 1.8 * s, y - 11 * s, x - .2 * s, y - 11 * s, x - .6 * s, y - 2 * s, x - 2.6 * s, y + .4]);
  const pal = [['#1a5a2c', '#237033', '#2e8a3c', '#44a64c'], ['#103c1e', '#175026', '#216630', '#2f7e3a']], tiers = 6, w0 = 25, step = 7;
  for (let i = 0; i < tiers; i++) {
    const w = (w0 - i * (w0 / (tiers + .6))) * s, yb = y - (8 + i * step) * s, yt = yb - (step + 9) * s, o = off * (i + 1) / tiers, q = Math.min(3, i * 4 / tiers | 0);
    c.fillStyle = pal[0][q]; c.beginPath(); c.moveTo(x - w / 2, yb);
    c.quadraticCurveTo(x - w * .2, yb - (yb - yt) * .55, x + o, yt); c.quadraticCurveTo(x + w * .2, yb - (yb - yt) * .55, x + w / 2, yb);
    c.quadraticCurveTo(x + w * .3, yb + 2.6 * s, x + w * .12, yb + .6 * s); c.quadraticCurveTo(x, yb + 3.2 * s, x - w * .14, yb + .6 * s); c.quadraticCurveTo(x - w * .3, yb + 2.6 * s, x - w / 2, yb); c.fill();
    c.fillStyle = pal[1][q]; c.beginPath(); c.moveTo(x + w * .02, yb + .4 * s); c.lineTo(x + o, yt); c.quadraticCurveTo(x + w * .2, yb - (yb - yt) * .55, x + w / 2, yb); c.quadraticCurveTo(x + w * .3, yb + 2.6 * s, x + w * .1, yb + .6 * s); c.fill();
    c.strokeStyle = 'rgba(190,240,150,.32)'; c.lineWidth = .8; c.beginPath(); c.moveTo(x - w * .4, yb - .4); c.quadraticCurveTo(x - w * .18, yb - (yb - yt) * .5, x + o - .6, yt + 1.4 * s); c.stroke();
    for (let k = 0; k < 4; k++) { const bx = x - w * .3 + k * w * .2; L(c, 'rgba(8,44,18,.5)', bx, yb - .5 * s, bx + (k < 2 ? -1 : 1) * 1.6, yb + 1.6 * s, .8); }
    for (let k = 0; k < 3; k++) E(c, 'rgba(200,245,160,.28)', x - w * .22 + k * w * .16, yb - (2.6 + k * .5) * s, w * .05, .7 * s);
  }
  E(c, '#e6f3d0', x + off, y - 56 * s, .9, .9);
  if (snow) { const tiers2 = 6, w02 = 25, st2 = 7;                                                  // nieve acumulada sobre cada piso del pino
    for (let q = 0; q < tiers2; q++) { const w = (w02 - q * (w02 / (tiers2 + .6))) * s, yb = y - (8 + q * st2) * s, yt = yb - (st2 + 9) * s, o = off * (q + 1) / tiers2;
      P(c, '#f4f8fc', [x + o, yt, x + w * .34 + o * .6, yt + (yb - yt) * .55, x + w * .12, yt + (yb - yt) * .48, x - w * .1, yt + (yb - yt) * .6, x - w * .34 + o * .6, yt + (yb - yt) * .55]);
      E(c, 'rgba(200,220,240,.9)', x + w * .02, yb - 1.2 * s, w * .42, 1.5 * s); }
    E(c, '#ffffff', x + off, y - 56 * s, 2.4 * s, 1.6 * s); }
}
function drawOak(c, x, y, s, sh, kind) {     // kind 0 roble, 1 abedul claro, 2 otoño
  const sw = sh ? Math.sin(sh * 60) * 1.2 : 0;
  E(c, 'rgba(0,0,0,.28)', x + 2, y, 12 * s, 3 * s);
  const trunk = kind === 1 ? ['#e8e4d8', '#cfc9b8'] : ['#5a3a1c', '#7a5230'];
  R(c, trunk[0], x - 2.4 * s, y - 14 * s, 4.8 * s, 14 * s); R(c, trunk[1], x - 2.4 * s, y - 14 * s, 1.8 * s, 14 * s);
  if (kind === 1) for (const q of [4, 8, 11]) R(c, '#3a3a36', x - 2 * s, y - q * s, 2.4 * s, 1);
  L(c, trunk[0], x, y - 11 * s, x - 5 * s, y - 17 * s, 1.6); L(c, trunk[0], x, y - 10 * s, x + 5 * s, y - 16 * s, 1.6);
  const pal = kind === 2 ? [['#8a3a14', '#b8521c', '#e08a2a', '#f2b84a']] : kind === 1 ? [['#4f9a3a', '#6cb84a', '#8ed463', '#b5ec84']] : [['#1f6a2c', '#2f8a3a', '#47a94a', '#7acd62']];
  const [d0, d1, d2, d3] = pal[0];
  const blobs = [[-8, -20, 8], [8, -20, 8], [0, -27, 10], [-6, -30, 7], [6, -30, 7], [0, -35, 7]];
  for (const [bx, by, br] of blobs) E(c, d0, x + bx * s + sw * .4, y + by * s + 2, br * s, br * s * .9);
  for (const [bx, by, br] of blobs) E(c, d1, x + bx * s + sw * .6, y + by * s, br * s * .92, br * s * .82);
  for (const [bx, by, br] of blobs) E(c, d2, x + bx * s - br * .22 * s + sw * .8, y + by * s - br * .24 * s, br * s * .6, br * s * .5);
  for (const [bx, by, br] of blobs.slice(2)) E(c, d3, x + bx * s - br * .35 * s + sw, y + by * s - br * .4 * s, br * s * .28, br * s * .2);
  if (kind === 0) for (const q of [[-5, -22], [6, -26], [1, -31]]) E(c, '#d8403a', x + q[0] * s, y + q[1] * s, .9, .9);
}
const off0 = sh => sh ? Math.sin(sh * 60) * 1.4 : 0;
function drawAnimal(c, x, y, face, dead, fall, v) {
  if (v === 1) return drawSheep(c, x, y, face, dead, fall);
  if (v === 2) return drawBoar(c, x, y, face, dead, fall);
  c.save(); c.translate(x, y);
  if (dead) { const k = Math.min(1, fall || 0); c.fillStyle = 'rgba(120,20,20,.55)'; c.beginPath(); c.ellipse(1, 1, 13 * Math.min(1, k * 2) + 1, 3.5, 0, 0, 7); c.fill(); c.translate(0, -8 + 4 * k); c.rotate(Math.PI * k * (face < 0 ? -1 : 1)); c.translate(0, 8); }
  if (face < 0) c.scale(-1, 1);
  c.fillStyle = '#3d281c'; c.fillRect(-7, -5, 2.6, 9); c.fillRect(-3.6, -5, 2.6, 9); c.fillRect(3, -5, 2.6, 9); c.fillRect(6.2, -5, 2.6, 9);
  c.fillStyle = '#1a110a'; c.fillRect(-7, 3, 2.6, 1.4); c.fillRect(-3.6, 3, 2.6, 1.4); c.fillRect(3, 3, 2.6, 1.4); c.fillRect(6.2, 3, 2.6, 1.4);
  c.fillStyle = '#9a6238'; c.beginPath(); c.ellipse(0, -8.5, 10, 5, 0, 0, TAU); c.fill();
  c.fillStyle = '#d9b98a'; c.beginPath(); c.ellipse(0, -5.4, 8, 2.2, 0, 0, Math.PI); c.fill();
  c.fillStyle = 'rgba(255,240,200,.55)'; for (const q of [[-4, -10], [-1, -11.6], [2, -10.4], [-6, -8]]) c.fillRect(q[0], q[1], 1.2, 1.2);
  c.fillStyle = '#e8dcc0'; c.fillRect(-10.6, -11, 2.4, 3);
  c.fillStyle = '#9a6238'; c.beginPath(); c.moveTo(5, -11); c.lineTo(9, -19); c.lineTo(12, -17.5); c.lineTo(9, -9); c.fill();
  c.fillStyle = '#9a6238'; c.beginPath(); c.ellipse(11, -18.5, 3.6, 2.6, -.3, 0, TAU); c.fill(); c.fillStyle = '#3d281c'; c.fillRect(13, -18.6, 2.4, 2); c.fillStyle = '#fff'; c.fillRect(11, -19.6, 1, 1); c.fillStyle = '#111'; c.fillRect(11.4, -19.4, .6, .6);
  c.fillStyle = '#7a4a28'; c.beginPath(); c.ellipse(8.6, -21.4, 1.2, 2.2, -.4, 0, TAU); c.fill();
  c.strokeStyle = '#e8d7b0'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(10, -21); c.lineTo(9, -26); c.lineTo(6.5, -29); c.moveTo(9, -26); c.lineTo(11.4, -28.4); c.moveTo(12.4, -20.4); c.lineTo(14, -25); c.lineTo(12.4, -28); c.moveTo(14, -25); c.lineTo(16.6, -26.6); c.stroke();
  c.restore();
}
function drawAnimalPose(c, x, y, face, dead, fall, body) {
  c.save(); c.translate(x, y);
  if (dead) { const k = Math.min(1, fall || 0); c.fillStyle = 'rgba(120,20,20,.55)'; c.beginPath(); c.ellipse(1, 1, 13 * Math.min(1, k * 2) + 1, 3.5, 0, 0, 7); c.fill(); c.translate(0, -6 + 3 * k); c.rotate(Math.PI * k * .5); }
  if (face < 0) c.scale(-1, 1);
  body(c); c.restore();
}
function drawSheep(c, x, y, face, dead, fall) {
  drawAnimalPose(c, x, y, face, dead, fall, c => {
    E(c, 'rgba(0,0,0,.25)', 0, 1, 9, 2.4);
    R(c, '#3a2a22', -5, -6, 2, 7); R(c, '#3a2a22', -1.6, -6, 2, 7); R(c, '#3a2a22', 3, -6, 2, 7);
    for (const q of [[-5, -9, 5.4], [0, -11, 6], [5, -9, 5], [-2, -7, 5], [3, -7.5, 4.6]]) E(c, '#f1ede2', q[0], q[1], q[2], q[2] * .85);
    for (const q of [[-3, -12, 2.6], [3, -11, 2.2]]) E(c, '#fffdf6', q[0], q[1], q[2], q[2] * .7);
    E(c, '#d9d3c2', 1, -4.6, 6, 1.3);
    E(c, '#3a2a22', 9, -10, 3, 2.8); E(c, '#4c3a30', 8.6, -10.6, 2.2, 1.6); E(c, '#fff', 10, -11, .7, .7); E(c, '#3a2a22', 7, -13, 1.1, 1.8);
  });
}
function drawBoar(c, x, y, face, dead, fall) {
  drawAnimalPose(c, x, y, face, dead, fall, c => {
    E(c, 'rgba(0,0,0,.25)', 0, 1, 10, 2.4);
    R(c, '#2c1e16', -6, -5, 2, 6); R(c, '#2c1e16', -2.4, -5, 2, 6); R(c, '#2c1e16', 3, -5, 2, 6); R(c, '#2c1e16', 6.4, -5, 2, 6);
    E(c, '#4e382b', 0, -8, 9.4, 5); E(c, '#6a4c3a', -1, -9.6, 7.6, 3); P(c, '#2c1e16', [-8, -11, -5, -15, -2, -11, 1, -15, 4, -11]);
    E(c, '#4e382b', 9, -8, 4.6, 3.6); E(c, '#7a5a48', 12, -7, 2.2, 1.8); R(c, '#111', 13, -8, 1.2, 1.2);
    P(c, '#f0e6cc', [10.5, -6, 13, -4, 11.5, -7]); E(c, '#111', 8.6, -10, .8, .8);
    L(c, '#2c1e16', -9, -9, -11, -6, 1.2);
  });
}
function drawMine(c, x, y, type) {
  x = Math.round(x); y = Math.round(y);
  const stoneOnly = type === 'stone';
  E(c, 'rgba(0,0,0,.3)', x, y, 19, 3.4);
  P(c, '#5f6370', [x - 17, y, x - 12, y - 13, x - 3, y - 22, x + 7, y - 16, x + 15, y - 9, x + 18, y]);
  P(c, '#7c808c', [x - 12, y - 13, x - 3, y - 22, x + 2, y - 9, x - 7, y - 2]);
  P(c, '#a3a7b1', [x - 3, y - 22, x + 7, y - 16, x + 2, y - 9]); P(c, '#b9bdc7', [x - 3, y - 22, x + 1, y - 19.6, x - 2, y - 16]);
  P(c, '#4d515d', [x + 7, y - 16, x + 15, y - 9, x + 18, y, x + 8, y, x + 6, y - 8]);
  L(c, 'rgba(0,0,0,.25)', x - 7, y - 2, x - 3, y - 12, .6); L(c, 'rgba(0,0,0,.25)', x + 8, y - 4, x + 11, y - 12, .6);
  R(c, '#17110a', x - 5, y - 9, 10, 9); R(c, '#6b4a2a', x - 6, y - 10, 2, 10); R(c, '#6b4a2a', x + 4, y - 10, 2, 10); R(c, '#7a5230', x - 6, y - 11, 12, 2);
  if (!stoneOnly) {
    const gs = [[-12, -6], [9, -5], [12, -11], [-8, -14], [3, -16], [14, -3]];
    for (const q of gs) { R(c, '#d9a81c', x + q[0], y + q[1], 2.4, 2.4); R(c, '#ffd34a', x + q[0], y + q[1], 1.6, 1.6); R(c, '#fff3b0', x + q[0], y + q[1], .8, .8); }
    E(c, '#8a8f9c', x - 14, y - 1, 3, 2.2); R(c, '#ffd34a', x - 15, y - 3, 1.4, 1.4);
  } else { R(c, '#d8e0eb', x - 4, y - 14, 4, 3); R(c, '#eef2f8', x + 5, y - 10, 3, 3); E(c, '#8c8f98', x - 15, y - 1, 3.4, 2.4); E(c, '#a3a7b1', x + 15, y - 1, 3, 2.1); E(c, '#b9bdc7', x + 17, y - 3, 2, 1.6); }
  // detalles: carretilla con mineral, pico y farol
  R(c, '#6b4a2a', x - 22, y - 5, 8, 4); R(c, '#4a2f16', x - 22, y - 5, 8, 1); E(c, '#1a1a1a', x - 20, y - .6, 1.8, 1.8); E(c, '#1a1a1a', x - 15.5, y - .6, 1.8, 1.8);
  if (stoneOnly) { E(c, '#b9bdc7', x - 20, y - 6, 2.6, 1.6); E(c, '#8c8f98', x - 17, y - 6, 2, 1.4); } else { E(c, '#ffd34a', x - 20, y - 6.2, 2.6, 1.6); E(c, '#fff3b0', x - 19.4, y - 6.8, 1, .7); }
  L(c, '#6b4a2a', x + 20, y, x + 22, y - 10, 1.2); L(c, '#9aa4b4', x + 19, y - 9.6, x + 25, y - 9, 1.4);
  R(c, '#4a2f16', x + 6, y - 18, 1, 5); E(c, '#ffb23a', x + 6.5, y - 12.4, 1.3, 1.6);
}
/* ====================== piezas nuevas de dibujo (v2) ====================== */
const H3 = (a, b, c) => { const v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return v - Math.floor(v); };
function shadeBody(c, x, y, w, h, l, d) {          // volumen: luz a la izquierda, sombra a la derecha
  const g = c.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, 'rgba(255,248,225,' + l + ')'); g.addColorStop(.38, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(15,20,70,' + d + ')');
  c.fillStyle = g; c.fillRect(x, y, w, h);
}
function aoBottom(c, x, y, w, h, a) {               // sombra de contacto en la base
  const g = c.createLinearGradient(0, y + h, 0, y + h - 11); g.addColorStop(0, 'rgba(0,0,0,' + a + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(x, y + h - 11, w, 11);
}
function eaveShadow(c, x, y, w, a) {                // sombra del alero sobre la pared
  const g = c.createLinearGradient(0, y, 0, y + 7); g.addColorStop(0, 'rgba(0,0,0,' + (a || .34) + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(x, y, w, 7);
}
function bricks(c, x, y, w, h, base, line) {        // sillería con bloques de distinto tamaño y tono
  R(c, base, x, y, w, h);
  const ga = c.globalAlpha; let row = 0;
  for (let yy = y; yy < y + h; yy += 5, row++) {
    const hh = Math.min(5, y + h - yy);
    let cx = x - ((row & 1) ? 3.5 : 0) - H3(row, w, 1) * 2.5;
    while (cx < x + w) {
      const bw = 6.5 + H3(row, cx | 0, 2) * 5, x0 = Math.max(cx, x), x1 = Math.min(cx + bw, x + w), v = H3(row + 3, cx | 0, 5);
      if (x1 - x0 > .8) {
        if (v < .24) R(c, 'rgba(255,255,255,.15)', x0 + .3, yy + .6, x1 - x0 - .6, hh - .6); else if (v > .76) R(c, 'rgba(25,30,70,.14)', x0 + .3, yy + .6, x1 - x0 - .6, hh - .6);
        R(c, 'rgba(255,255,255,.17)', x0 + .3, yy + .6, x1 - x0 - .6, .55);
        c.globalAlpha = ga * .8; if (cx > x) R(c, line, cx, yy, .7, hh); c.globalAlpha = ga;
      }
      cx += bw;
    }
    c.globalAlpha = ga * .8; R(c, line, x, yy, w, .7); c.globalAlpha = ga;
  }
}
function roofTrap(c, bl, br, tl, tr, yb, yt, col, dk, lt) {
  if (ROMAN_DRAW) { col = '#c4453a'; dk = '#8c2a22'; lt = '#e0604f'; }   // tejado a cuatro aguas visto desde arriba: faldón delantero, cumbrera, faldón trasero y aleros
  const f = .58, yr = yb - (yb - yt) * f, xl = bl + (tl - bl) * f, xr = br + (tr - br) * f;
  const front = () => { c.beginPath(); c.moveTo(bl, yb); c.lineTo(br, yb); c.lineTo(xr, yr); c.lineTo(xl, yr); c.closePath(); };
  const back = () => { c.beginPath(); c.moveTo(xl, yr); c.lineTo(xr, yr); c.lineTo(tr, yt); c.lineTo(tl, yt); c.closePath(); };
  let g = c.createLinearGradient(0, yt, 0, yr); g.addColorStop(0, dk); g.addColorStop(1, col); c.fillStyle = g; back(); c.fill();
  g = c.createLinearGradient(0, yr, 0, yb); g.addColorStop(0, lt); g.addColorStop(.3, col); g.addColorStop(1, dk); c.fillStyle = g; front(); c.fill();
  const rows = (ya, yz, xa0, xa1, xz0, xz1, alpha) => {
    const n = Math.max(2, Math.round(Math.abs(yz - ya) / 3.4)); c.strokeStyle = dk; c.lineWidth = .6; c.globalAlpha = alpha;
    for (let i = 1; i < n; i++) { const q = i / n, y = ya + (yz - ya) * q, x0 = xa0 + (xz0 - xa0) * q, x1 = xa1 + (xz1 - xa1) * q; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke();
      for (let x = x0 + ((i & 1) ? 2.2 : 0); x < x1; x += 4.4) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + (yz - ya) / n); c.stroke(); if (H3(i, x, 7) > .8) R(c, 'rgba(255,255,255,.16)', x + .4, y + .4, 3.2, 1.4); else if (H3(i, x, 8) > .86) R(c, 'rgba(0,0,0,.16)', x + .4, y + .4, 3.2, 1.4); } }
    c.globalAlpha = 1; };
  c.save(); front(); c.clip(); rows(yr, yb, xl, xr, bl, br, 1); c.restore();
  c.save(); back(); c.clip(); rows(yt, yr, tl, tr, xl, xr, .8); c.restore();
  g = c.createLinearGradient(bl, 0, br, 0); g.addColorStop(0, 'rgba(255,245,220,.18)'); g.addColorStop(.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(10,10,50,.32)');
  c.fillStyle = g; front(); c.fill(); c.fillStyle = 'rgba(10,10,50,.18)'; back(); c.fill();
  L(c, lt, bl, yb, xl, yr, 1); L(c, lt, xl, yr, tl, yt, .8); L(c, 'rgba(0,0,0,.35)', br, yb, xr, yr, 1); L(c, 'rgba(0,0,0,.3)', xr, yr, tr, yt, .8);
  L(c, dk, xl - .6, yr + .9, xr + .6, yr + .9, 1.5); L(c, lt, xl, yr - .2, xr, yr - .2, 1.6); for (let x = xl + 2; x < xr - 1; x += 4.4) R(c, lt, x, yr - 1.6, 2.4, 1.2);
  L(c, lt, tl, yt, tr, yt, 1.2);
  R(c, dk, bl - 1.6, yb - 1.8, br - bl + 3.2, 2); R(c, 'rgba(255,255,255,.22)', bl - 1.6, yb - 1.8, br - bl + 3.2, .5);
  eaveShadow(c, bl + 2, yb, br - bl - 4, .3);
}
function cone(c, cx, yb, hw, yt, col, dk, lt) {     // techo cónico curvo, con tejas y degradado
  const H = yb - yt, path = () => { c.beginPath(); c.moveTo(cx - hw, yb); c.quadraticCurveTo(cx - hw * .3, yb - H * .5, cx, yt); c.quadraticCurveTo(cx + hw * .3, yb - H * .5, cx + hw, yb); c.closePath(); };
  let g = c.createLinearGradient(cx - hw, 0, cx + hw, 0); g.addColorStop(0, lt); g.addColorStop(.32, col); g.addColorStop(.78, dk); g.addColorStop(1, dk);
  c.fillStyle = g; path(); c.fill();
  c.save(); path(); c.clip();
  const rows = Math.max(4, Math.round(H / 4.2));
  for (let i = 1; i < rows; i++) {
    const t = i / rows, y = yb - H * t, w = hw * (1 - t) * 1.05;
    c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = .6; c.beginPath(); c.moveTo(cx - w, y); c.lineTo(cx + w, y); c.stroke();
    for (let x = cx - w + ((i & 1) ? 1.8 : 0); x < cx + w; x += 3.6) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + H / rows); c.stroke(); }
    R(c, 'rgba(255,255,255,.14)', cx - w * .86, y + .5, w * .6, .6);
  }
  g = c.createLinearGradient(cx - hw, 0, cx + hw, 0); g.addColorStop(0, 'rgba(255,255,255,.1)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,40,.28)'); c.fillStyle = g; c.fillRect(cx - hw, yt, hw * 2, H);
  c.restore();
  R(c, dk, cx - hw - .8, yb - 1.8, hw * 2 + 1.6, 2); R(c, 'rgba(255,255,255,.25)', cx - hw - .8, yb - 1.8, hw * 2 + 1.6, .55);
  eaveShadow(c, cx - hw + 1, yb + .2, hw * 2 - 2, .38);
}
function win(c, x, y, w, h, lit, arch) {            // ventana con marco de piedra, postigos y alféizar
  R(c, '#2a1c10', x - 1, y - 1, w + 2, h + 2);
  const gl = c.createLinearGradient(0, y, 0, y + h);
  if (lit) { gl.addColorStop(0, '#ffe7a8'); gl.addColorStop(1, '#f0a845'); } else { gl.addColorStop(0, '#a9c6e6'); gl.addColorStop(1, '#5b7ea8'); }
  c.fillStyle = gl; c.fillRect(x, y, w, h);
  if (arch) { c.fillStyle = lit ? '#ffe7a8' : '#a9c6e6'; c.beginPath(); c.arc(x + w / 2, y, w / 2, Math.PI, 0); c.fill(); c.strokeStyle = '#d6d2c4'; c.lineWidth = .8; c.beginPath(); c.arc(x + w / 2, y, w / 2 + .9, Math.PI, 0); c.stroke(); }
  R(c, '#2a1c10', x + w / 2 - .3, y - (arch ? w / 2 : 0), .7, h + (arch ? w / 2 : 0)); R(c, '#2a1c10', x, y + h / 2, w, .7);
  if (!lit) R(c, 'rgba(255,255,255,.4)', x, y, w, 1.2);
  if (w >= 3.4) { R(c, '#6b4a2a', x - 2.2, y, 1.3, h); R(c, '#6b4a2a', x + w + .9, y, 1.3, h); R(c, 'rgba(255,255,255,.2)', x - 2.2, y, .5, h); }
  R(c, '#cfcabc', x - 1.6, y + h + 1, w + 3.2, 1.5); R(c, 'rgba(0,0,0,.3)', x - 1.6, y + h + 2.4, w + 3.2, .6);
}
function ironDoor(c, x, y, w, h, arch) {            // puerta de tablones con herrajes y marco de piedra
  c.fillStyle = '#d3cfc0'; c.beginPath(); c.rect(x - 2, y, w + 4, h); if (arch) c.arc(x + w / 2, y, w / 2 + 2, Math.PI, 0); c.fill();
  c.fillStyle = '#1e140b'; c.beginPath(); c.rect(x - .8, y, w + 1.6, h); if (arch) c.arc(x + w / 2, y, w / 2 + .8, Math.PI, 0); c.fill();
  const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#9a6c3a'); g.addColorStop(.5, '#7a5230'); g.addColorStop(1, '#4e3219');
  c.fillStyle = g; c.beginPath(); c.rect(x, y, w, h); if (arch) c.arc(x + w / 2, y, w / 2, Math.PI, 0); c.fill();
  for (let xx = x + 2; xx < x + w; xx += 3) R(c, 'rgba(0,0,0,.3)', xx, y - (arch ? 3 : 0), .7, h + (arch ? 3 : 0));
  R(c, '#3f434d', x, y + h * .25, w, 1.5); R(c, '#3f434d', x, y + h * .72, w, 1.5);
  for (let xx = x + 1.5; xx < x + w; xx += 3.6) { R(c, '#d1ad6c', xx, y + h * .25, .8, .8); R(c, '#d1ad6c', xx, y + h * .72, .8, .8); }
  R(c, 'rgba(0,0,0,.35)', x + w / 2 - .3, y - (arch ? 2 : 0), .6, h + (arch ? 2 : 0));
  c.strokeStyle = '#d9b05a'; c.lineWidth = .8; c.beginPath(); c.arc(x + w * .62, y + h * .52, 1.3, 0, 6.3); c.stroke();
}
let FLAG_ON = true;
function flag(c, x, y, h, T) {                      // asta con bandera de cola de golondrina (solo el castillo las lleva)
  if (!FLAG_ON) return;
  const fy = y - h; L(c, '#6b4a2a', x, y, x, fy - 1, 1.2);
  c.fillStyle = T.t; c.beginPath(); c.moveTo(x, fy); c.quadraticCurveTo(x + 6, fy - 1.8, x + 13, fy + 1.4); c.lineTo(x + 10, fy + 3.8); c.lineTo(x + 13, fy + 6.6); c.quadraticCurveTo(x + 6, fy + 4.6, x, fy + 7); c.closePath(); c.fill();
  c.fillStyle = T.a; c.beginPath(); c.moveTo(x, fy); c.quadraticCurveTo(x + 6, fy - 1.8, x + 13, fy + 1.4); c.lineTo(x + 11, fy + 2.6); c.quadraticCurveTo(x + 6, fy + .2, x, fy + 2); c.closePath(); c.fill();
  R(c, T.d, x, fy + 5.2, 9, 1.2); E(c, GOLD, x, fy - 1, 1.3, 1.3); E(c, '#fff3b0', x - .3, fy - 1.3, .5, .5);
}
function crenel(c, x, y, w, st, lt, dk, mw, mh) {   // almenas con luz y sombra
  mw = mw || 6; mh = mh || 6;
  R(c, lt, x, y - .4, w, 1.4);
  for (let xx = x; xx < x + w - 1; xx += mw + 3.4) {
    const ww = Math.min(mw, x + w - xx);
    R(c, st, xx, y - mh, ww, mh); R(c, lt, xx, y - mh, ww, 1.2); R(c, 'rgba(255,255,255,.2)', xx, y - mh, .9, mh); R(c, dk, xx + ww - 1.2, y - mh + 1.2, 1.2, mh - 1.2); R(c, 'rgba(20,25,60,.2)', xx, y - 2, ww, 2);
  }
}
function crest(c, x, y, s, T) {                     // escudo de armas con el color del equipo
  const sh = r => { c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x + r, y - r); c.lineTo(x + r, y + r * .2); c.quadraticCurveTo(x + r, y + r * 1.1, x, y + r * 1.55); c.quadraticCurveTo(x - r, y + r * 1.1, x - r, y + r * .2); c.closePath(); };
  c.fillStyle = '#2a1c10'; sh(s + 1.2); c.fill(); c.fillStyle = GOLD; sh(s + .3); c.fill(); c.fillStyle = T.t; sh(s - .6); c.fill();
  c.save(); sh(s - .6); c.clip(); c.fillStyle = T.d; c.fillRect(x, y, s, s * 2); c.fillRect(x - s, y - s, s, s); c.restore();
  R(c, GOLD, x - .5, y - s, 1, s * 2.4); R(c, GOLD, x - s, y - s * .25, s * 2, 1); E(c, '#fff3b0', x, y - s * .25 + .3, 1.1, 1.1);
}
function roundTower(c, cx, yb, hw, h, T, o) {       // torre redonda con volumen, matacanes y techo cónico
  const st = o.st, dk = o.dk, lt = o.lt, top = yb - h, w2 = hw * 2;
  bricks(c, cx - hw, top, w2, h, st, dk); stoneVar(c, cx - hw, top, w2, h, o.seed || 3);
  const g = c.createLinearGradient(cx - hw, 0, cx + hw, 0);
  g.addColorStop(0, 'rgba(20,25,70,.2)'); g.addColorStop(.1, 'rgba(255,250,230,.16)'); g.addColorStop(.3, 'rgba(255,255,255,.1)'); g.addColorStop(.62, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,15,60,.46)');
  c.fillStyle = g; c.fillRect(cx - hw, top, w2, h); aoBottom(c, cx - hw, top, w2, h, .3);
  R(c, dk, cx - hw - 1.6, yb - 4.5, w2 + 3.2, 4.5); R(c, lt, cx - hw - 1.6, yb - 4.5, w2 + 3.2, 1); R(c, 'rgba(0,0,0,.2)', cx + hw * .3, yb - 4.5, hw * .7 + 1.6, 4.5);
  for (let i = 0; i < (o.slits === undefined ? 2 : o.slits); i++) { const sy = top + 14 + i * 20; R(c, '#17120d', cx - .9, sy, 1.8, 7); R(c, '#17120d', cx - 2.6, sy + 2.4, 5.2, 1.5); R(c, 'rgba(255,255,255,.25)', cx - 1.4, sy + 7.4, 2.8, .6); }
  if (o.win) win(c, cx - 2, top + o.win, 4, 8, true, true);
  if (o.band) { R(c, T.t, cx - hw, yb - o.band, w2, 4); R(c, T.d, cx - hw, yb - o.band + 3.2, w2, .9); R(c, GOLD, cx - hw, yb - o.band - .6, w2, .7); }
  R(c, dk, cx - hw - 3, top - 5, w2 + 6, 6); R(c, st, cx - hw - 3, top - 5, w2 + 6, 3.2); R(c, lt, cx - hw - 3, top - 5, w2 + 6, 1.1); R(c, 'rgba(0,0,0,.25)', cx + hw * .4, top - 5, hw * .6 + 3, 6);
  for (let x = cx - hw - 1; x < cx + hw; x += 4) R(c, '#555d78', x, top + .8, 2.2, 2.6);
  if (o.rich) { R(c, GOLD, cx - hw - 3, top - 5.4, w2 + 6, 1); R(c, '#fff3b0', cx - hw - 3, top - 5.4, w2 + 6, .35); R(c, GOLD, cx - hw, yb - h * .55, w2, .9); }
  let rb = top - 5;
  if (o.hoard) {                                       // galería de madera con aspilleras bajo el techo
    const hh = 9, hx = cx - hw - 4.4, hwid = w2 + 8.8, hy = top - 5;
    const g2 = c.createLinearGradient(hx, 0, hx + hwid, 0); g2.addColorStop(0, '#a06e3c'); g2.addColorStop(.45, '#7a5230'); g2.addColorStop(1, '#3e2915');
    c.fillStyle = g2; c.fillRect(hx, hy - hh, hwid, hh);
    for (let x = hx + 2.5; x < hx + hwid - 1; x += 3.2) R(c, 'rgba(0,0,0,.28)', x, hy - hh, .6, hh);
    for (const k of [-.66, -.22, .22, .66]) { R(c, '#17120d', cx + k * hw - 1.2, hy - hh + 2.4, 2.4, 3.8); R(c, 'rgba(255,200,110,.35)', cx + k * hw - 1.2, hy - hh + 5.6, 2.4, .6); }
    R(c, '#b98a50', hx - 1, hy - hh - 1.3, hwid + 2, 1.6); R(c, T.t, hx - 1, hy - hh + .4, hwid + 2, .9); R(c, '#4a3219', hx - 1, hy - 1.3, hwid + 2, 1.5);
    for (let x = hx + .5; x < hx + hwid - 2; x += 5.2) P(c, '#4a3219', [x, hy + .2, x + 3.4, hy + .2, x + 1.7, hy + 3.4]);
    R(c, 'rgba(0,0,0,.2)', cx + hw * .3, hy - hh, hw * .7 + 4.4, hh); rb = hy - hh - 1;
  }
  if (o.flat) {
    R(c, dk, cx - hw - 3, top - 5, w2 + 6, 2.4); R(c, '#6d6656', cx - hw - 3, top - 5, w2 + 6, .8);       // plataforma
    if (o.mid) o.mid(top - 4.2);                                                                              // el arquero se coloca entre las almenas
    crenel(c, cx - hw - 3, top - 2.6, w2 + 6, st, lt, dk, 5, 6); R(c, T.t, cx - hw - 3, top + 3.4, w2 + 6, 2.2); R(c, GOLD, cx - hw - 3, top + 3.2, w2 + 6, .6);
    L(c, '#4a3220', cx - hw + 1.5, top - 5, cx - hw + 1.5, top - 24, 1); flag(c, cx - hw + 1.5, top - 24, 10, T); return;
  }
  const rh = o.roofH || 28, rw = hw + (o.hoard ? 5.6 : 4.6); cone(c, cx, rb, rw, rb - rh, T.t, T.d, T.a);
  if (o.rich) for (let i = 0; i < 5; i++) L(c, GOLD2, cx, rb - rh, cx - rw + i * rw * .5, rb - 1.6, .6);
  flag(c, cx, rb - rh, o.pole || 9, T);
  if (!FLAG_ON) { L(c, '#5a4630', cx, rb - rh + 1, cx, rb - rh - 6, 1.1); E(c, GOLD, cx, rb - rh - 6.6, 1.8, 1.8); E(c, '#fff3b0', cx - .5, rb - rh - 7.1, .6, .6); }   // remate dorado cuando no hay bandera
}
function keepTower(c, cx, yb, hw, h, T, o) {         // torre del homenaje (cuadrada, al fondo)
  const top = yb - h, w2 = hw * 2;
  bricks(c, cx - hw, top, w2, h, o.st, o.dk); stoneVar(c, cx - hw, top, w2, h, 11); shadeBody(c, cx - hw, top, w2, h, .2, .34);
  R(c, o.lt, cx - hw, top, w2, 1.6); R(c, 'rgba(0,0,0,.16)', cx - hw, top + 2, w2, 3);
  for (let r = 0; r < 2; r++) for (let k = 0; k < 2; k++) win(c, cx - hw * .55 + k * hw * .75 - 1.6, top + 12 + r * 18, 3.4, 8.5, (r + k) % 2 === 0, true);
  if (o.rich) { R(c, GOLD, cx - hw, top + 8.5, w2, 1); R(c, GOLD, cx - hw, top + 31, w2, 1); }
  R(c, o.dk, cx - hw - 2.5, top - 4, w2 + 5, 5); R(c, o.st, cx - hw - 2.5, top - 4, w2 + 5, 2.6); R(c, o.lt, cx - hw - 2.5, top - 4, w2 + 5, 1);
  const rh = o.roofH || 26; roofTrap(c, cx - hw - 2.5, cx + hw + 2.5, cx - hw * .22, cx + hw * .22, top - 4, top - 4 - rh, T.t, T.d, T.a);
  if (o.rich) { R(c, GOLD, cx - hw - 2.5, top - 4.8, w2 + 5, 1); E(c, GOLD, cx, top - 4 - rh - 1, 2, 2); }
  flag(c, cx, top - 4 - rh - 1, 11, T);
}
function gatehouse(c, cx, yb, hw, h, T, o) {         // garita de entrada con arco, rastrillo y matacanes
  const top = yb - h, w2 = hw * 2, aw = o.aw || 9, ah = o.ah || 26;
  bricks(c, cx - hw, top, w2, h, o.st, o.dk); stoneVar(c, cx - hw, top, w2, h, 5); shadeBody(c, cx - hw, top, w2, h, .2, .3); aoBottom(c, cx - hw, top, w2, h, .25);
  R(c, o.dk, cx - hw - 1.4, yb - 4, w2 + 2.8, 4); R(c, o.lt, cx - hw - 1.4, yb - 4, w2 + 2.8, 1);
  // arco: marco de dovelas, vano oscuro, patio iluminado y rastrillo
  const ar = aw + 3.2; c.fillStyle = o.lt; c.beginPath(); c.moveTo(cx - ar, yb); c.lineTo(cx - ar, yb - ah); c.arc(cx, yb - ah, ar, Math.PI, 0); c.lineTo(cx + ar, yb); c.closePath(); c.fill();
  for (let i = 0; i <= 8; i++) { const a = Math.PI + i * Math.PI / 8; L(c, o.dk, cx + Math.cos(a) * (aw + .2), yb - ah + Math.sin(a) * (aw + .2), cx + Math.cos(a) * ar, yb - ah + Math.sin(a) * ar, .7); }
  R(c, '#f1ecd9', cx - 1.6, yb - ah - ar - .4, 3.2, 3.6);
  const inner = () => { c.beginPath(); c.moveTo(cx - aw, yb); c.lineTo(cx - aw, yb - ah); c.arc(cx, yb - ah, aw, Math.PI, 0); c.lineTo(cx + aw, yb); c.closePath(); };
  let g = c.createLinearGradient(0, yb - ah - aw, 0, yb); g.addColorStop(0, '#0e0a06'); g.addColorStop(.6, '#2a1c10'); g.addColorStop(1, '#8a6a3c'); c.fillStyle = g; inner(); c.fill();
  c.save(); inner(); c.clip();
  E(c, 'rgba(255,200,110,.35)', cx, yb - 2, aw * .7, 7);
  c.strokeStyle = '#3d4150'; c.lineWidth = 1; const gb = yb - ah * .42;
  for (let x = cx - aw + 1.6; x < cx + aw; x += 3.2) { c.beginPath(); c.moveTo(x, yb - ah - aw); c.lineTo(x, gb); c.stroke(); P(c, '#59606f', [x - .9, gb, x + .9, gb, x, gb + 3]); }
  for (let y = yb - ah - aw + 2; y < gb; y += 4.6) { c.beginPath(); c.moveTo(cx - aw, y); c.lineTo(cx + aw, y); c.stroke(); }
  c.restore();
  // escudo de armas y saeteras
  crest(c, cx, yb - ah - ar - 11, 5.2, T);
  for (const sx of [-hw + 5, hw - 5]) { R(c, '#17120d', cx + sx - .9, top + 14, 1.8, 8); R(c, '#17120d', cx + sx - 2.6, top + 16.6, 5.2, 1.5); }
  torch(c, cx - aw - 6, yb - 17); torch(c, cx + aw + 6, yb - 17);
  // matacanes y almenas
  R(c, o.dk, cx - hw - 3.5, top - 5, w2 + 7, 6); R(c, o.st, cx - hw - 3.5, top - 5, w2 + 7, 3.2); R(c, o.lt, cx - hw - 3.5, top - 5, w2 + 7, 1.1);
  for (let x = cx - hw - 1.5; x < cx + hw; x += 4.4) R(c, '#555d78', x, top + .8, 2.4, 2.8);
  crenel(c, cx - hw - 3.5, top - 5, w2 + 7, o.st, o.lt, o.dk, 6.5, 6);
  if (o.rich) { R(c, GOLD, cx - hw - 3.5, top - 5.5, w2 + 7, 1); R(c, GOLD, cx - hw, top + 11, w2, .9); }
  if (o.pennants) { flag(c, cx - hw + 2, top - 11, 11, T); flag(c, cx + hw - 6, top - 11, 11, T); }
}
function guard(c, x, y, T) {                         // guardia asomado en el adarve (y = suelo del adarve)
  R(c, T.d, x - 2.6, y - 7, 5.2, 7); R(c, T.t, x - 2.6, y - 7, 5.2, 4); E(c, SK, x, y - 9.4, 2.1, 2.1);
  c.fillStyle = '#b8c0cc'; c.beginPath(); c.arc(x, y - 9.8, 2.5, Math.PI, 0); c.fill(); R(c, '#8d96a6', x - 2.6, y - 9.9, 5.2, .8);
  L(c, '#e3e8f0', x + 3.6, y - 7, x + 3.6, y - 17, .8); P(c, '#e3e8f0', [x + 3.6, y - 19, x + 2.6, y - 16.5, x + 4.6, y - 16.5]);
}
function barrel(c, x, y, s) { s = s || 1; E(c, '#7a4a20', x, y - 3.2 * s, 3.2 * s, 3.6 * s); E(c, '#d9b27a', x - .5 * s, y - 3.6 * s, 2.2 * s, 2.4 * s); R(c, '#4a4f5a', x - 3.2 * s, y - 4.6 * s, 6.4 * s, .7 * s); R(c, '#4a4f5a', x - 3.2 * s, y - 2 * s, 6.4 * s, .7 * s); E(c, '#7a4a20', x, y - 6.6 * s, 3 * s, 1.2 * s); }
function drawCastle(c, b) {
  const T = TC(b.team), age = (S && S.pl[b.team]) ? S.pl[b.team].age : 2, rich = age >= 3;
  const st = '#b9bfd1', dk = '#7c8399', lt = '#dfe4f0', stB = '#a3abc3', dkB = '#757c96';
  E(c, 'rgba(26,48,14,.11)', 3, 2.5, 78, 6.5); E(c, '#9d9078', 0, .5, 71, 6.2);
  for (let i = 0; i < 12; i++) E(c, i & 1 ? '#85795f' : '#b6a98e', -62 + i * 11.2, 1 + (i & 1) * 1.2, 3.6, 1.5);
  keepTower(c, 0, -24, 22, rich ? 88 : 80, T, { st: stB, dk: dkB, lt, roofH: rich ? 34 : 27, rich });
  // muralla de cortina
  bricks(c, -52, -34, 104, 34, st, dk); stoneVar(c, -52, -34, 104, 34, 3); shadeBody(c, -52, -34, 104, 34, .16, .26); aoBottom(c, -52, -34, 104, 34, .32);
  R(c, 'rgba(0,0,0,.14)', -52, -34, 104, 2); R(c, dk, -53, -3.5, 106, 3.5); R(c, lt, -53, -3.5, 106, 1);
  guard(c, -29, -32, T); guard(c, 27, -32, T);
  crenel(c, -52, -34, 104, st, lt, dk, 6, 6);
  if (rich) { R(c, GOLD, -52, -34.6, 104, 1); R(c, GOLD, -52, -20, 104, .9); }
  banner(c, -32, -30, 8, 21, T, true); banner(c, 24, -30, 8, 21, T, true);
  R(c, '#17120d', -41, -22, 1.8, 7); R(c, '#17120d', -42.6, -19.6, 5.2, 1.5); R(c, '#17120d', 39.4, -22, 1.8, 7); R(c, '#17120d', 37.8, -19.6, 5.2, 1.5);
  // torres redondas y garita
  roundTower(c, -50, 0, 12.5, rich ? 70 : 64, T, { st, dk, lt, seed: 1, win: 20, band: 24, rich, roofH: rich ? 34 : 30, pole: 10 });
  roundTower(c, 50, 0, 12.5, rich ? 70 : 64, T, { st, dk, lt, seed: 2, win: 24, band: 24, rich, roofH: rich ? 34 : 30, pole: 10 });
  gatehouse(c, 0, 0, 17, rich ? 56 : 52, T, { st, dk, lt, aw: 9, ah: 24, rich });
  R(c, '#a49982', -14, 0, 28, 1.6); R(c, '#8d8672', -16, 1.6, 32, 1.6);
  barrel(c, 41, 1, 1); barrel(c, 47, 1.6, .9); E(c, '#d9c9a0', -43, -1.6, 4.4, 3.8); E(c, '#e8dbb4', -44, -3, 2.3, 1.5);
}
function drawStarterCastle(c, b) {
  const T = TC(b.team), st = '#b1b8c9', dk = '#7a8197', lt = '#d8dde9';
  E(c, 'rgba(26,48,14,.11)', 2, 2, 52, 5.5); E(c, '#9d9078', 0, .5, 48, 5);
  for (let i = 0; i < 8; i++) E(c, i & 1 ? '#85795f' : '#b6a98e', -40 + i * 11.4, 1 + (i & 1), 3.2, 1.4);
  keepTower(c, 0, -20, 15, 44, T, { st: '#a0a8bf', dk: '#757c96', lt, roofH: 19 });
  bricks(c, -36, -28, 72, 28, st, dk); stoneVar(c, -36, -28, 72, 28, 5); shadeBody(c, -36, -28, 72, 28, .16, .26); aoBottom(c, -36, -28, 72, 28, .3);
  R(c, dk, -37, -3, 74, 3); R(c, lt, -37, -3, 74, 1);
  guard(c, -22, -26, T); crenel(c, -36, -28, 72, st, lt, dk, 6, 6);
  banner(c, -26, -24, 7, 16, T, true); banner(c, 19, -24, 7, 16, T, true);
  roundTower(c, -36, 0, 9.5, 42, T, { st, dk, lt, seed: 4, slits: 1, roofH: 22, pole: 8 });
  roundTower(c, 36, 0, 9.5, 42, T, { st, dk, lt, seed: 5, slits: 1, roofH: 22, pole: 8 });
  gatehouse(c, 0, 0, 12, 36, T, { st, dk, lt, aw: 6.4, ah: 17 });
  R(c, '#a49982', -10, 0, 20, 1.5); E(c, '#4a7a3a', -30, -1, 3, 1.6); E(c, '#4a7a3a', 31, -1, 3.4, 1.8);
}
/* ====================== arquitectura romana: pórtico con columnas, muros de caliza y tejas rojas ====================== */
function romCol(c, x, y, h, w, age) {
  if (age === 1) { R(c, '#5a3a1c', x - w / 2 + .6, y - h, w - 1.2, h); R(c, '#7a5230', x - w / 2 + .6, y - h, 1.4, h); R(c, '#3e2812', x - w / 2 - .6, y - h - 1.6, w + 1.2, 2); return; }   // Edad I: postes de madera
  R(c, '#cfc7b2', x - w / 2 - 1, y - 1.8, w + 2, 1.8);
  const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, '#f6f1e2'); g.addColorStop(.5, '#e4dcc6'); g.addColorStop(1, '#b3aa92');
  c.fillStyle = g; c.fillRect(x - w / 2, y - h, w, h - 1.8);
  for (let i = 1; i < 3; i++) L(c, 'rgba(110,100,80,.35)', x - w / 2 + i * w / 3, y - h + 2, x - w / 2 + i * w / 3, y - 3, .4);
  R(c, age >= 3 ? '#ffe27a' : '#f6f1e2', x - w / 2 - 1.2, y - h - 1.8, w + 2.4, 1.9); R(c, age >= 3 ? '#c9a24a' : '#cfc7b2', x - w / 2 - 1.8, y - h - 3.1, w + 3.6, 1.3); if (age >= 3) R(c, '#c9a24a', x - w / 2 - 1, y - 1.8, w + 2, 1.8);
}
function romEmblem(c, x, y, kind) {              // escudo rojo con adorno dorado según el edificio
  E(c, '#1b120a', x, y, 5.4, 5.4); E(c, GOLD, x, y, 4.8, 4.8); E(c, '#b3241f', x, y, 3.8, 3.8);
  c.strokeStyle = '#ffe27a'; c.fillStyle = '#ffe27a'; c.lineWidth = .9;
  if (kind === 'barracks') { L(c, '#ffe27a', x - 2.4, y + 2.4, x + 2.4, y - 2.4, .9); L(c, '#ffe27a', x + 2.4, y + 2.4, x - 2.4, y - 2.4, .9); }
  else if (kind === 'archery') { E(c, '#ffe27a', x, y, 2.3, 2.3); E(c, '#b3241f', x, y, 1.4, 1.4); E(c, '#ffe27a', x, y, .6, .6); }
  else if (kind === 'stable') { c.beginPath(); c.arc(x, y + .4, 2.2, Math.PI, 0); c.stroke(); L(c, '#ffe27a', x - 2.2, y + .4, x - 2.2, y + 2.4, .9); L(c, '#ffe27a', x + 2.2, y + .4, x + 2.2, y + 2.4, .9); }
  else if (kind === 'siege') { c.beginPath(); c.arc(x, y, 2.2, 0, TAU); c.stroke(); L(c, '#ffe27a', x - 2.2, y, x + 2.2, y, .7); L(c, '#ffe27a', x, y - 2.2, x, y + 2.2, .7); }
  else if (kind === 'smith') { R(c, '#ffe27a', x - 2.4, y - 1.4, 4.8, 1.6); R(c, '#ffe27a', x - 1, y + .2, 2, 2); }
  else if (kind === 'store') { c.beginPath(); c.ellipse(x, y, 1.9, 2.4, 0, 0, TAU); c.stroke(); L(c, '#ffe27a', x - 1.9, y - .8, x + 1.9, y - .8, .6); L(c, '#ffe27a', x - 1.9, y + .8, x + 1.9, y + .8, .6); }
  else { c.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / 5 * 2; c.lineTo(x + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6); } c.closePath(); c.fill(); }
}
function romBlock(c, T, o) {       // un cuerpo de edificio: escalones, muro, columnas, friso y tejado de teja roja
  const { x0, hw, h, cols, kind, age, door } = o, y0 = -5, wallTop = y0 - h;
  R(c, '#bdb49e', x0 - hw - 4, -3, hw * 2 + 8, 3); R(c, '#e6dfcb', x0 - hw - 3, -5, hw * 2 + 6, 2.2); R(c, 'rgba(255,255,255,.4)', x0 - hw - 3, -5, hw * 2 + 6, .6);
  R(c, age === 1 ? '#cdbf9a' : '#e9e2cd', x0 - hw, wallTop, hw * 2, h);                                              // muro de caliza
  for (let yy = wallTop + 4; yy < y0; yy += 4.4) L(c, 'rgba(120,108,84,.22)', x0 - hw, yy, x0 + hw, yy, .5);
  R(c, 'rgba(60,40,25,.46)', x0 - hw, wallTop, hw * 2, h);                                    // fondo en sombra del pórtico
  shadeBody(c, x0 - hw, wallTop, hw * 2, h, .08, .2);
  if (door) {
    c.fillStyle = '#1b130c'; c.beginPath(); c.moveTo(x0 - 5.5, y0); c.lineTo(x0 - 5.5, y0 - 9); c.arc(x0, y0 - 9, 5.5, Math.PI, 0); c.lineTo(x0 + 5.5, y0); c.closePath(); c.fill();
    c.fillStyle = '#7a5230'; c.beginPath(); c.moveTo(x0 - 4.4, y0); c.lineTo(x0 - 4.4, y0 - 9); c.arc(x0, y0 - 9, 4.4, Math.PI, 0); c.lineTo(x0 + 4.4, y0); c.closePath(); c.fill(); L(c, '#3a2410', x0, y0 - 13, x0, y0, .6); E(c, '#e0b84a', x0 - 1.6, y0 - 5, .7, .7); E(c, '#e0b84a', x0 + 1.6, y0 - 5, .7, .7);
  }
  for (let i = 0; i < cols; i++) { const cx = x0 - hw + 2.4 + i * (hw * 2 - 4.8) / (cols - 1); romCol(c, cx, y0, h, 4.8, age); }
  for (let i = 0; i < cols - 1; i++) { const cx = x0 - hw + 2.4 + (i + .5) * (hw * 2 - 4.8) / (cols - 1); if (!(door && Math.abs(cx - x0) < 7)) { P(c, T.t, [cx - 2.2, wallTop + 1, cx + 2.2, wallTop + 1, cx + 2.2, wallTop + 11, cx, wallTop + 9, cx - 2.2, wallTop + 11]); E(c, GOLD, cx, wallTop + 4.2, 1, 1); } }
  const ey = wallTop - 3.4;
  R(c, '#f3edd9', x0 - hw - 3, ey, hw * 2 + 6, 3.4); R(c, '#bdb49e', x0 - hw - 3, ey + 2.6, hw * 2 + 6, .8); R(c, T.t, x0 - hw - 3, ey - 1.2, hw * 2 + 6, 1.2); if (age >= 3) R(c, GOLD, x0 - hw - 3, ey + .6, hw * 2 + 6, .8);
  const yb = ey - 1.2, yt = yb - (o.roofH || (hw * .5 + 9));
  roofTrap(c, x0 - hw - 5, x0 + hw + 5, x0 - hw + 4, x0 + hw - 4, yb, yt, age === 1 ? '#a8573d' : '#c4453a', age === 1 ? '#74382a' : '#8c2a22', age === 1 ? '#c27a58' : '#e0604f');
  if (age >= 3) { R(c, GOLD, x0 - hw + 4, yt - .6, hw * 2 - 8, 1.2); for (let i = -2; i <= 2; i++) E(c, GOLD, x0 + i * hw / 2.6, yt - .6, 1.4, 1.4); R(c, '#fff3b0', x0 - hw + 4, yt - .6, hw * 2 - 8, .4); }
  for (const sg of [-1, 1]) { E(c, GOLD, x0 + sg * (hw - 3), yt - 1.2, 1.4, 1.4); }
  return { yb, yt, ey, wallTop };
}
function drawRomanBuilding(c, b) {
  const T = TC(b.team), t = b.type, age = S.pl[b.team].age;
  E(c, 'rgba(26,48,14,.14)', 0, 1, t === 'castle' ? 62 : 38, 4);
  if (t === 'castle') {
    c.save(); c.scale(1.28, 1.28);
    const side = (sg) => romBlock(c, T, { x0: sg * 40, hw: 15, h: age >= 3 ? 32 : 26, cols: 3, kind: 'x', age, roofH: age >= 3 ? 20 : 16 });
    if (age >= 2) { side(-1); side(1); }
    const m = romBlock(c, T, { x0: 0, hw: age === 1 ? 22 : 27, h: age === 1 ? 30 : age >= 3 ? 46 : 38, cols: age === 1 ? 4 : 5, kind: 'castle', age, door: true, roofH: age >= 3 ? 18 : 14 });
    // frontón triangular con escudo
    const py = m.ey - 1.2;
    c.save(); c.translate(0, py); c.scale(age === 1 ? .82 : 1, 1); c.translate(0, -py);
    P(c, '#f3edd9', [-31, py, 0, py - 18, 31, py]); P(c, '#d8cfb4', [-26, py - 1.6, 0, py - 14.4, 26, py - 1.6]); P(c, '#c4453a', [-33, py + .4, 0, py - 20, 33, py + .4]); P(c, '#f3edd9', [-30, py, 0, py - 17, 30, py]); P(c, '#e2dac2', [-25, py - 1.4, 0, py - 13.6, 25, py - 1.4]);
    romEmblem(c, 0, py - 6.5, 'castle'); E(c, GOLD, 0, py - 21, 1.8, 1.8);
    c.restore();
    if (age >= 2) { flag(c, -40, -58, 14, T); flag(c, 40, -58, 14, T); }
    flag(c, 0, py - 22, 14, T);
    if (age >= 3) { for (const sx of [-58, 58]) { R(c, '#3a2a18', sx - 1, -12, 2, 12); P(c, '#5a5a66', [sx - 5, -17, sx + 5, -17, sx + 3, -12, sx - 3, -12]); R(c, GOLD, sx - 5, -17.8, 10, 1.2); E(c, 'rgba(255,150,40,.9)', sx, -21, 3.2, 4.4); E(c, '#ffe08a', sx, -20.6, 1.6, 2.6); } P(c, GOLD, [-6, py - 21, 0, py - 29, 6, py - 21, 3, py - 19, -3, py - 19]); }
    c.restore(); return;
  }
  const spec = { cabin: [22, 16, 2, 7], barracks: [34, 24, 4, 11], archery: [30, 22, 4, 10], stable: [34, 22, 4, 10], siege: [44, 24, 5, 10], store: [28, 18, 3, 9], smith: [27, 20, 2, 10] }[t];
  if (!spec) return;
  const [hw, h, cols, rh] = spec;
  const m = romBlock(c, T, { x0: 0, hw, h, cols, kind: t, age, door: t !== 'siege' && t !== 'stable', roofH: rh + hw * .35 });
  if (t === 'siege' || t === 'stable') { R(c, '#2a1c10', -9, -5 - 14, 18, 14); R(c, '#4a3220', -10, -5 - 15, 20, 2); }
  if (t !== 'cabin') romEmblem(c, 0, m.yb - (m.yb - m.yt) * .4, t);
  if (t === 'smith') { R(c, '#5a5a66', hw - 8, m.yt - 12, 7, 14); R(c, '#3a3a44', hw - 9, m.yt - 13, 9, 2.6); E(c, 'rgba(255,170,60,.3)', hw - 4.5, m.yt - 16, 3.6, 2.6); }
  if (t === 'barracks' || t === 'archery' || t === 'siege' || t === 'stable') flag(c, hw - 6, m.yt + 1, 12, T);
}
function romanArcher(c, x, y, T) {            // arquero de élite romano, de pie tras las almenas (solo adorno: el daño de la torre no cambia)
  R(c, '#3a2a18', x - 2.4, y - 6, 2, 6); R(c, '#3a2a18', x + .6, y - 6, 2, 6);                       // piernas
  P(c, T.d, [x - 3.6, y - 15.4, x - 6.8, y - 8.5, x - 4.6, y - 7.6, x - 3, y - 12]);                  // capa
  P(c, T.t, [x - 3.6, y - 15.4, x + 3.6, y - 15.4, x + 3, y - 6, x - 3, y - 6]); R(c, GOLD, x - 3.2, y - 9.6, 6.4, .9);
  P(c, '#c9d0dc', [x - 3.4, y - 15.2, x + 3.4, y - 15.2, x + 2.9, y - 10.6, x - 2.9, y - 10.6]);      // lorica
  for (let i = 0; i < 3; i++) L(c, '#8d96a6', x - 3.2, y - 14 + i * 1.5, x + 3.2, y - 14 + i * 1.5, .4);
  E(c, '#e3b390', x + .3, y - 17.8, 2.5, 2.7); romanHelm(c, x + .3, y - 17.8, 'crest', T, 0);
  c.strokeStyle = '#8a5a26'; c.lineWidth = 1.3; c.beginPath(); c.arc(x + 3.6, y - 12.4, 7, -1.1, 1.1); c.stroke();
  L(c, '#f0eee6', x + 3.6 + 7 * Math.cos(-1.1), y - 12.4 + 7 * Math.sin(-1.1), x + 1.6, y - 12.4, .5); L(c, '#f0eee6', x + 3.6 + 7 * Math.cos(1.1), y - 12.4 + 7 * Math.sin(1.1), x + 1.6, y - 12.4, .5);
  L(c, '#e8d9b0', x + 1.6, y - 12.4, x + 9.6, y - 12.4, .7); P(c, '#dfe5ee', [x + 9.6, y - 13.2, x + 11.6, y - 12.4, x + 9.6, y - 11.6]);
  R(c, '#e3b390', x + 1.2, y - 13.2, 3.6, 1.2);                                                       // brazo
}
function drawRomanTower(c, b) {       // torre romana: robusta y compacta, con contrafuertes, escudos, matacanes y un pabellón de techo rojo con el águila
  const T = TC(b.team), st = '#ddd6c0', dk = '#a69d86', lt = '#f1ebd8', age = S.pl[b.team].age;
  E(c, 'rgba(26,48,14,.13)', 2, 2, 32, 5.6);
  R(c, dk, -24, -3, 48, 3); R(c, lt, -24, -3, 48, .9);
  const hw = 16, yb = -4, top = -50;
  for (const sg of [-1, 1]) { P(c, st, [sg * hw, yb, sg * (hw + 6), yb, sg * hw, -30]); P(c, 'rgba(0,0,0,' + (sg > 0 ? .24 : .06) + ')', [sg * hw, yb, sg * (hw + 6), yb, sg * hw, -30]); L(c, lt, sg * hw, -30, sg * (hw + 6), yb, .7); }   // contrafuertes
  R(c, dk, -hw - 2, yb - 3.4, hw * 2 + 4, 3.4); R(c, lt, -hw - 2, yb - 3.4, hw * 2 + 4, 1);                                                                                                        // zócalo
  bricks(c, -hw, top, hw * 2, yb - top, st, dk); stoneVar(c, -hw, top, hw * 2, yb - top, 5);
  const gr = c.createLinearGradient(-hw, 0, hw, 0); gr.addColorStop(0, 'rgba(255,250,230,.18)'); gr.addColorStop(.35, 'rgba(255,255,255,.06)'); gr.addColorStop(1, 'rgba(40,25,10,.44)');
  c.fillStyle = gr; c.fillRect(-hw, top, hw * 2, yb - top);
  R(c, T.t, -hw, -26, hw * 2, 4.6); R(c, T.d, -hw, -22.4, hw * 2, .9); R(c, GOLD, -hw, -26.7, hw * 2, .8);                                                                                 // friso rojo
  for (const sx of [-9.5, 9.5]) { c.fillStyle = '#17120d'; c.beginPath(); c.moveTo(sx - 1.4, -40); c.lineTo(sx - 1.4, -45.6); c.arc(sx, -45.6, 1.4, Math.PI, 0); c.lineTo(sx + 1.4, -40); c.closePath(); c.fill(); }   // aspilleras
  E(c, '#1b120a', 0, -41, 5.2, 5.2); E(c, GOLD, 0, -41, 4.6, 4.6); E(c, '#b3241f', 0, -41, 3.6, 3.6); L(c, '#ffe27a', -2.2, -39, 2.2, -43, .8); L(c, '#ffe27a', 2.2, -39, -2.2, -43, .8);          // escudo con espadas
  c.fillStyle = '#1b130c'; c.beginPath(); c.moveTo(-5.5, yb); c.lineTo(-5.5, yb - 8); c.arc(0, yb - 8, 5.5, Math.PI, 0); c.lineTo(5.5, yb); c.closePath(); c.fill();
  c.fillStyle = '#7a5230'; c.beginPath(); c.moveTo(-4.4, yb); c.lineTo(-4.4, yb - 8); c.arc(0, yb - 8, 4.4, Math.PI, 0); c.lineTo(4.4, yb); c.closePath(); c.fill();
  for (const dy of [-3, -7]) L(c, '#3a2410', -4.4, yb + dy, 4.4, yb + dy, .8); L(c, '#3a2410', 0, yb - 12.4, 0, yb, .6); E(c, '#e0b84a', -1.6, yb - 5, .7, .7); E(c, '#e0b84a', 1.6, yb - 5, .7, .7);
  // matacanes (ménsulas) y parapeto almenado
  R(c, dk, -hw - 3, top - 1.4, hw * 2 + 6, 2.2);
  for (let x = -hw - 2; x < hw + 1; x += 4.6) P(c, dk, [x, top + .8, x + 3.2, top + .8, x + 1.6, top + 5]);
  R(c, st, -hw - 3, top - 7, hw * 2 + 6, 6); R(c, lt, -hw - 3, top - 7, hw * 2 + 6, 1.1); R(c, 'rgba(0,0,0,.25)', 4, top - 7, hw + 2, 6);
  for (let x = -hw - 2; x < hw + 1; x += 5.4) { R(c, st, x, top - 12, 3.4, 5.2); R(c, lt, x, top - 12, 3.4, 1); R(c, 'rgba(0,0,0,.22)', x + 2.2, top - 11, 1.2, 4.2); }
  R(c, T.t, -hw - 3, top - 7, hw * 2 + 6, 1.4); if (age >= 3) R(c, GOLD, -hw - 3, top - 5.6, hw * 2 + 6, .7);
  // pabellón central: cuatro columnas, águila dorada y techo cónico de teja roja
  const py = top - 12, ph = 15;
  R(c, '#2b2118', -7.4, py - ph, 14.8, ph); R(c, '#4a3a2a', -7.4, py - ph, 14.8, 2.6);
  L(c, '#c9a24a', 0, py - 3, 0, py - ph + 4, .9); P(c, GOLD, [-3.6, py - ph + 4.4, 0, py - ph + 2.4, 3.6, py - ph + 4.4, 1.8, py - ph + 6.6, -1.8, py - ph + 6.6]); E(c, '#fff3b0', 0, py - ph + 4, .9, .9);
  P(c, T.t, [-2.4, py - 3, 2.4, py - 3, 2.4, py - 10, 0, py - 8.4, -2.4, py - 10]);
  for (const px of [-7.4, 7.4]) { const g2 = c.createLinearGradient(px - 1.8, 0, px + 1.8, 0); g2.addColorStop(0, lt); g2.addColorStop(1, dk); c.fillStyle = g2; c.fillRect(px - 1.8, py - ph, 3.6, ph); R(c, lt, px - 2.4, py - ph - .4, 4.8, 1.2); }
  R(c, lt, -9.6, py - ph - 2.4, 19.2, 2.2); R(c, T.t, -9.6, py - ph - 3.6, 19.2, 1.3);
  cone(c, 0, py - ph - 3.4, 11.6, py - ph - 24, '#c4453a', '#8c2a22', '#e0604f');
  E(c, GOLD, 0, py - ph - 25.4, 1.7, 1.7); E(c, '#fff3b0', -.4, py - ph - 26, .55, .55); flag(c, 0, py - ph - 26, 11, T);
  aoBottom(c, -24, -3, 48, 3, .3);
}
function drawTower(c, b) {                // torre de vigilancia: fuste alto, contrafuertes, galería de madera y techo cónico
  const T = TC(b ? b.team : 0), st = '#c4bdac', dk = '#867e6a', lt = '#e4ddcc', rich = !!(b && S.pl[b.team] && S.pl[b.team].age >= 3);
  if (b && isRoman(b.team)) return drawRomanTower(c, b);
  E(c, 'rgba(26,48,14,.11)', 2, 2, 34, 5.8);
  R(c, dk, -23, -3.6, 46, 3.6); R(c, lt, -23, -3.6, 46, 1); R(c, '#a49b86', -20.5, -7.4, 41, 3.8); R(c, lt, -20.5, -7.4, 41, .9); R(c, 'rgba(0,0,0,.2)', 4, -7.4, 16.5, 3.8);
  for (const sg of [-1, 1]) { P(c, st, [sg * 14, -7.4, sg * 20, -7.4, sg * 14.6, -26]); P(c, 'rgba(0,0,0,' + (sg > 0 ? .22 : .06) + ')', [sg * 14, -7.4, sg * 20, -7.4, sg * 14.6, -26]); L(c, lt, sg * 14.6, -26, sg * 20, -7.4, .7); }
  const rom = !!(b && isRoman(b.team));
  roundTower(c, 0, -7.4, 15, 66, T, { st, dk, lt, seed: 7, slits: 2, win: 22, band: 36, roofH: 36, pole: 12, hoard: !rom, rich, flat: rom, mid: rom ? (ty) => { c.save(); c.translate(1.6, ty); c.scale(1.12, 1.12); romanArcher(c, 0, 0, T); c.restore(); } : null });
  ironDoor(c, -5.5, -26, 11, 18.6, true);
  R(c, '#a49982', -14, 0, 28, 1.6); R(c, '#8d8672', -16.5, 1.6, 33, 1.6);
  if (rich) { R(c, GOLD, -15, -44, 30, .9); R(c, '#fff3b0', -15, -44, 30, .3); }
}
function drawGate(c, b) {
  const T = TC(b ? b.team : 0), o = b ? (b.open || 0) : 0;
  E(c, 'rgba(0,0,0,.24)', 0, 1.2, 34, 3.4);
  bricks(c, -30, -30, 60, 30, '#aab1c0', '#7f879a'); stoneVar(c, -30, -30, 60, 30, 8); shadeBody(c, -30, -30, 60, 30, .15, .26); aoBottom(c, -30, -30, 60, 30, .28);
  c.fillStyle = '#d6dbe8'; c.beginPath(); c.moveTo(-15.4, 0); c.lineTo(-15.4, -14); c.arc(0, -14, 15.4, Math.PI, 0); c.lineTo(15.4, 0); c.closePath(); c.fill();
  for (let i = 0; i <= 8; i++) { const a = Math.PI + i * Math.PI / 8; L(c, '#7f879a', Math.cos(a) * 13.2, -14 + Math.sin(a) * 13.2, Math.cos(a) * 15.4, -14 + Math.sin(a) * 15.4, .7); }
  R(c, '#f1ecd9', -1.6, -30.2, 3.2, 3.2);
  c.fillStyle = '#1b130c'; c.beginPath(); c.moveTo(-13, 0); c.lineTo(-13, -14); c.arc(0, -14, 13, Math.PI, 0); c.lineTo(13, 0); c.closePath(); c.fill();
  const lw = 13 * (1 - o * .85), gr = c.createLinearGradient(-13, 0, 13, 0); gr.addColorStop(0, '#8a5e32'); gr.addColorStop(.5, '#6b4a2a'); gr.addColorStop(1, '#4a3219');
  c.fillStyle = gr; c.fillRect(-13, -16, lw, 16); c.fillRect(13 - lw, -16, lw, 16); R(c, '#9a7040', -13, -16, lw, 2); R(c, '#9a7040', 13 - lw, -16, lw, 2);
  for (let x = -12; x < -13 + lw; x += 3) R(c, 'rgba(0,0,0,.25)', x, -16, .6, 16);
  for (let x = 13 - lw + 1; x < 13; x += 3) R(c, 'rgba(0,0,0,.25)', x, -16, .6, 16);
  L(c, '#3b2814', -13 + lw, -16, -13 + lw, 0, 1); L(c, '#3b2814', 13 - lw, -16, 13 - lw, 0, 1);
  R(c, '#3f434d', -13, -11, lw, 1.3); R(c, '#3f434d', 13 - lw, -11, lw, 1.3);
  if (o < .6) { R(c, '#d1ad6c', -9, -9, 1.8, 1.8); R(c, '#d1ad6c', 7.2, -9, 1.8, 1.8); }
  R(c, '#c9cfdc', -30, -31, 60, 2); R(c, T.t, -30, -27, 60, 1.8);
  crenel(c, -30, -30, 60, '#aab1c0', '#cfd5e2', '#7f879a', 7, 7);
  flag(c, 0, -37, 11, T);
}
function drawWall(c, b) {
  const T = TC(b ? b.team : 0);
  E(c, 'rgba(0,0,0,.24)', 0, 1.2, 34, 3.2);
  bricks(c, -30, -25, 60, 25, '#aab1c0', '#7f879a'); stoneVar(c, -30, -25, 60, 25, 6); shadeBody(c, -30, -25, 60, 25, .15, .26); aoBottom(c, -30, -25, 60, 25, .3);
  R(c, '#c9cfdc', -30, -28, 60, 3); R(c, '#8d95a8', -30, -25, 60, 1);
  crenel(c, -30, -28, 60, '#aab1c0', '#cfd5e2', '#7f879a', 7, 7);
  R(c, T.t, -30, -19, 60, 2); R(c, T.d, -30, -17, 60, .9); R(c, GOLD, -30, -19.7, 60, .5);
}
const BSC = { smith: 1.25, market: 1.1, cabin: 1.15, barracks: 1.3, archery: 1.25, stable: 1.35, siege: 1.12, store: 1.15, tower: 1.2, farm: 1.25 };   // escala visual de cada edificio
const ROOFS = { cabin: [24, 14, -16, -32], barracks: [34, 22, -32, -51], archery: [31, 19, -28, -46], stable: [35, 22, -28, -48], siege: [47, 24, -32, -56], store: [30, 22, -22, -38], smith: [28, 17, -26, -40] };   // [semiancho alero, semiancho cumbrera, y alero, y cumbrera]


/* ====================== madera (Edad I): empalizada con puntas, puerta y torre de vigilancia ====================== */
const LOGC = ['#8a5a30', '#7a4c26', '#9a6a3a', '#6b4222', '#946236'];
function logPoint(c, x, y, ang, L, T, z, col) {          // punta afilada sobre un tronco (pirámide de 4 caras)
  const tx = Math.cos(ang), ty = Math.sin(ang), nx = -ty, ny = tx;
  const cor = [[-L / 2, -T / 2], [L / 2, -T / 2], [L / 2, T / 2], [-L / 2, T / 2]].map(([u, v]) => [x + tx * u + nx * v, y + ty * u + ny * v]);
  const ap = P3(x, y, z + 8.5), faces = [[0, 1, -nx, -ny], [1, 2, tx, ty], [2, 3, nx, ny], [3, 0, -tx, -ty]];
  for (const f of faces) { if (-CURSH * f[2] + f[3] <= .001) continue; const a = cor[f[0]], b = cor[f[1]]; quad3(c, [P3(a[0], a[1], z), P3(b[0], b[1], z), ap], shadeHex(col, .86 + .22 * (-f[2]) - .05 * f[3] + .12), 'rgba(45,32,20,.5)'); }
}
function drawPalisadeRaw(c, type, team, ang, len, open) {
  const T = TC(team), tx = Math.cos(ang), ty = Math.sin(ang), nx = -ty, ny = tx, side = ny >= 0 ? 1 : -1, th = 8, H = 34;
  const log = (u, v, w, h, k) => { drawBox(c, tx * u + nx * v, ty * u + ny * v, ang, w, th * .86, 1, h, LOGC[k % 5]); logPoint(c, tx * u + nx * v, ty * u + ny * v, ang, w, th * .86, h, LOGC[k % 5]); };
  drawBox(c, 0, 0, ang, len + 2, th + 3, 0, 2, '#6a5638');                       // base de tierra
  if (type === 'wall') {
    const n = Math.max(3, Math.round(len / 4.6)), w = len / n, order = [];
    for (let k = 0; k < n; k++) order.push(k);
    order.sort((a, b) => ((-len / 2 + (a + .5) * w) * ty) - ((-len / 2 + (b + .5) * w) * ty));
    for (const k of order) { const u = -len / 2 + (k + .5) * w; log(u, ((k * 5) % 3 - 1) * .5, w * .96, H + (((k * 7) % 4) - 1.5) * 1.8, k); }
    for (const z of [9, 20]) drawBox(c, nx * side * (th / 2 + .5), ny * side * (th / 2 + .5), ang, len + 1, 1.6, z, z + 2.6, '#4a2f16');   // travesaños
    drawBox(c, nx * side * (th / 2 + .9), ny * side * (th / 2 + .9), ang, len * .5, .8, 15.5, 18.4, T.t);                                          // paño del equipo
    for (const u of [-len / 2 + 1.2, len / 2 - 1.2]) drawBox(c, tx * u + nx * side * (th / 2 + .9), ty * u + ny * side * (th / 2 + .9), ang, 2, 2.2, 6, 23, '#3a2410');
  } else {
    const hl = len / 2, pw = 12, ow = hl - pw - 1, lintel = 30, dz = lintel * (1 - open * .92);
    quad3(c, [P3(tx * -ow, ty * -ow, 0), P3(tx * ow, ty * ow, 0), P3(tx * ow, ty * ow, lintel), P3(tx * -ow, ty * -ow, lintel)], '#1a120a');
    if (dz > 1) {                                                                  // hojas de tablones
      const a = P3(tx * -ow + nx * side * th / 2, ty * -ow + ny * side * th / 2, 0), b = P3(tx * ow + nx * side * th / 2, ty * ow + ny * side * th / 2, 0), a2 = P3(tx * -ow + nx * side * th / 2, ty * -ow + ny * side * th / 2, dz), b2 = P3(tx * ow + nx * side * th / 2, ty * ow + ny * side * th / 2, dz);
      quad3(c, [a, b, b2, a2], '#7a4c26', 'rgba(35,24,12,.8)');
      for (let k = 1; k < 9; k++) { const t = k / 9, p1 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], p2 = [a2[0] + (b2[0] - a2[0]) * t, a2[1] + (b2[1] - a2[1]) * t]; c.strokeStyle = 'rgba(30,18,8,.5)'; c.lineWidth = .6; c.beginPath(); c.moveTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); c.stroke(); }
      for (const f of [.28, .7]) { const m1 = [a[0] + (a2[0] - a[0]) * f, a[1] + (a2[1] - a[1]) * f], m2 = [b[0] + (b2[0] - b[0]) * f, b[1] + (b2[1] - b[1]) * f]; c.strokeStyle = '#2a2a30'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(m1[0], m1[1]); c.lineTo(m2[0], m2[1]); c.stroke(); }
    }
    drawBox(c, 0, 0, ang, len - pw * 2 + 3, th + 1.4, lintel, lintel + 5, '#5a3a1c');           // dintel
    drawBox(c, 0, nx * 0, ang, len - pw * 2, th + 1.8, lintel + 5, lintel + 7, '#7a4c26');
    for (const sg of [-1, 1]) {                                                    // torreones de troncos con punta
      const u = sg * (hl - pw / 2);
      for (let k = 0; k < 3; k++) { const uu = u + (k - 1) * (pw / 3.2); drawBox(c, tx * uu, ty * uu, ang, pw / 3.4, th + 3, 1, H + 12 + (k % 2) * 3, LOGC[(k + (sg > 0 ? 2 : 0)) % 5]); logPoint(c, tx * uu, ty * uu, ang, pw / 3.4, th + 3, H + 12 + (k % 2) * 3, LOGC[(k + 1) % 5]); }
      drawBox(c, tx * u + nx * side * (th / 2 + 2.2), ty * u + ny * side * (th / 2 + 2.2), ang, pw + 1, 1.6, 14, 16.6, '#4a2f16');
      const fp = P3(tx * u, ty * u, H + 22); c.strokeStyle = '#4a2f16'; c.lineWidth = 1; c.beginPath(); c.moveTo(fp[0], fp[1] + 7); c.lineTo(fp[0], fp[1] - 6); c.stroke(); quad3(c, [[fp[0], fp[1] - 6], [fp[0] + 8, fp[1] - 3.4], [fp[0], fp[1] - .6]], T.t, T.d);
    }
    const tp = P3(0, 0, lintel + 8); E(c, '#f2d58a', tp[0], tp[1], 1.6, 1.6);
  }
}
function drawWoodTower(c, b) {            // torre de vigilancia de madera: cuatro postes, arriostrado, plataforma con barandilla y techo de tablillas
  const T = TC(b ? b.team : 0), W0 = '#8a5a30', W1 = '#6b4222', W2 = '#a8743c', DK = '#3e2812';
  E(c, 'rgba(0,0,0,.36)', 2, 2, 28, 5);
  R(c, '#7a6a4a', -17, -2.6, 34, 2.6); R(c, '#9a8a66', -17, -2.6, 34, .8);                     // zócalo de tierra y piedras
  for (const q of [[-15, 1], [12, 1.4], [-2, 1.6]]) E(c, '#8c8f98', q[0], q[1] - 2, 3.2, 2.2);
  for (const sg of [-1, 1]) { P(c, sg > 0 ? W1 : W0, [sg * 12, -2, sg * 15, -2, sg * 10.4, -44, sg * 8, -44]); L(c, DK, sg * 13.5, -2, sg * 9.2, -44, .6); }  // patas delanteras
  for (const sg of [-1, 1]) L(c, '#5a3a1c', sg * 9.6, -4, sg * 7.4, -44, 1.6);                                                               // patas traseras
  for (const [y1, y2, hw1, hw2] of [[-6, -22, 13, 10.6], [-22, -40, 10.6, 8.6]]) { L(c, DK, -hw1, y1, hw2, y2, 1.4); L(c, DK, hw1, y1, -hw2, y2, 1.4); R(c, '#4a2f16', -hw1 + .6, y2 - .8, hw1 * 2 - 1.2, 1.8); }
  R(c, '#7a5230', -9, -26, 1.6, 22); R(c, '#7a5230', -11, -26, 1.2, 22);                        // escalera
  for (let y = -6; y > -26; y -= 3.6) R(c, '#c49a5a', -11, y, 3.6, 1);
  // plataforma
  R(c, '#5a3a1c', -17, -47.4, 34, 3.6); R(c, W2, -17, -47.4, 34, 1.2); for (let x = -15; x < 17; x += 4.2) R(c, 'rgba(30,18,8,.45)', x, -47.4, .6, 3.6);
  // garita de tablones con aspilleras y barandilla
  R(c, W0, -12.6, -62, 25.2, 14.8); R(c, W2, -12.6, -62, 8, 14.8); R(c, W1, 5, -62, 7.6, 14.8);
  for (let x = -10.6; x < 12; x += 3.2) R(c, 'rgba(30,18,8,.4)', x, -62, .6, 14.8);
  for (const x of [-7.4, 3.4]) { R(c, '#120c06', x, -58, 4, 5.2); R(c, '#8a5a30', x - .5, -58.6, 5, .9); }
  R(c, T.t, -12.6, -50.8, 25.2, 2.4); R(c, T.d, -12.6, -48.6, 25.2, .8);                          // franja del equipo
  for (const x of [-16, -8, 0, 8, 16]) R(c, '#4a2f16', x - .6, -54.6, 1.2, 7.2); R(c, '#5a3a1c', -16.6, -55.4, 33.2, 1.6);
  for (const x of [-14, 12]) { R(c, '#cfd3da', x, -52, 3.2, 4); }                              // escudos colgados
  // techo de tablillas
  P(c, '#6b3f1e', [-18.6, -61.6, 18.6, -61.6, 0, -82]); P(c, '#8c5a2c', [-18.6, -61.6, 0, -61.6, 0, -82]); P(c, 'rgba(0,0,0,.2)', [0, -61.6, 18.6, -61.6, 0, -82]);
  for (let k = 1; k < 5; k++) { const yy = -61.6 - k * 4, hw = 18.6 * (1 - k / 5.1); L(c, 'rgba(30,16,6,.5)', -hw, yy, hw, yy, .7); }
  R(c, '#4a2f16', -19.4, -62.8, 38.8, 1.6); L(c, '#4a2f16', 0, -82, 0, -92, 1.2); P(c, T.t, [0.6, -92, 11, -88.6, 0.6, -85]); P(c, T.d, [0.6, -85, 11, -88.6, 0.6, -88]);
  // antorcha junto a la escalera
  R(c, '#3a2410', 13.6, -38, 1, 9); E(c, '#ff9a2a', 14.1, -39.4, 1.7, 2.4); E(c, '#ffe08a', 14.1, -39.8, .8, 1.2);
}


/* ====================== árboles de desierto y nieve ====================== */
function drawPalm(c, x, y, s, sh) {
  const sw = sh ? Math.sin(sh * 60) * 1.6 : 0;
  E(c, 'rgba(0,0,0,.28)', x + 3, y, 13 * s, 3.2 * s);
  const seg = 9, top = [x + 6 * s + sw * .4, y - 40 * s];
  let px = x, py = y;
  for (let i = 1; i <= seg; i++) {                                         // tronco curvo anillado
    const t = i / seg, nx2 = x + 6 * s * t * t + sw * .4 * t, ny2 = y - 40 * s * t, w = (4.2 - 1.8 * t) * s;
    L(c, i % 2 ? '#8a6238' : '#9a7044', px, py, nx2, ny2, w * 2); L(c, 'rgba(60,36,16,.55)', px - w, py, nx2 - w, ny2, .7); px = nx2; py = ny2;
  }
  const fr = [[-1, -.35, 20], [-.75, -.78, 18], [-.25, -1, 17], [.3, -.95, 18], [.8, -.7, 19], [1, -.3, 20], [.05, -.55, 15]];
  for (const [dx, dy, l] of fr) {                                         // hojas con folíolos
    const ex = top[0] + dx * l * s + sw, ey = top[1] + dy * l * s * .9 + 6 * s * Math.max(0, -dy * 0 + Math.abs(dx) * .6), mx2 = (top[0] + ex) / 2, my2 = Math.min(top[1], ey) - 5 * s;
    c.strokeStyle = '#2f7a2a'; c.lineWidth = 1.6 * s; c.beginPath(); c.moveTo(top[0], top[1]); c.quadraticCurveTo(mx2, my2, ex, ey); c.stroke();
    for (let k = 1; k < 8; k++) { const t = k / 8, u = 1 - t, bx = u * u * top[0] + 2 * u * t * mx2 + t * t * ex, by = u * u * top[1] + 2 * u * t * my2 + t * t * ey;
      c.strokeStyle = k % 2 ? '#3f9a3a' : '#58b448'; c.lineWidth = 1.1 * s; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + 1.2 * s, by + 5.2 * s * (1 - t * .3)); c.moveTo(bx, by); c.lineTo(bx - 1.2 * s, by + 5.2 * s * (1 - t * .3)); c.stroke(); }
  }
  for (const q of [[-1.6, 2], [1.4, 2.6], [0, 3.4]]) E(c, '#6a4220', top[0] + q[0] * s, top[1] + q[1] * s, 1.8 * s, 1.8 * s);   // cocos
}
function drawCactus(c, x, y, s) {
  E(c, 'rgba(0,0,0,.28)', x + 2, y, 10 * s, 2.8 * s);
  const G = ['#2f7a3a', '#3f9a4a', '#5ab85e'], rr = (x0, y0, w, h, col, r) => { c.fillStyle = col; c.beginPath(); c.roundRect(x0, y0, w, h, r); c.fill(); };
  rr(x - 5 * s, y - 38 * s, 10 * s, 38 * s, G[0], 5 * s); rr(x - 5 * s, y - 38 * s, 4.6 * s, 38 * s, G[1], 4 * s);                         // tronco
  rr(x + 5 * s, y - 24 * s, 11 * s, 5 * s, G[0], 2.5 * s); rr(x + 11.4 * s, y - 34 * s, 5 * s, 15 * s, G[0], 2.5 * s); rr(x + 11.4 * s, y - 34 * s, 2.2 * s, 15 * s, G[1], 2 * s);    // brazo derecho
  rr(x - 16 * s, y - 18 * s, 11 * s, 5 * s, G[0], 2.5 * s); rr(x - 16 * s, y - 28 * s, 5 * s, 15 * s, G[0], 2.5 * s); rr(x - 16 * s, y - 28 * s, 2.2 * s, 15 * s, G[1], 2 * s);        // brazo izquierdo
  c.strokeStyle = 'rgba(20,60,26,.5)'; c.lineWidth = .8 * s; for (const dx of [-2.4, 0, 2.4]) { c.beginPath(); c.moveTo(x + dx * s, y - 4 * s); c.lineTo(x + dx * s, y - 36 * s); c.stroke(); }
  for (let k = 0; k < 9; k++) E(c, '#f4eed0', x + (((k * 7) % 9) - 4) * s, y - (6 + k * 3.4) * s, .5 * s, .5 * s);
  E(c, '#f06a8a', x, y - 39 * s, 2.4 * s, 1.8 * s); E(c, '#ffd0dc', x - .6 * s, y - 39.6 * s, 1 * s, .8 * s);
}
function drawDeadTree(c, x, y, s, snow) {
  E(c, 'rgba(0,0,0,.26)', x + 2, y, 11 * s, 3 * s);
  const B = '#5a4a3c', B2 = '#7a6a58', branch = (x0, y0, x1, y1, w) => { L(c, B, x0, y0, x1, y1, w); L(c, B2, x0 - .4, y0, x1 - .4, y1, w * .45); };
  branch(x, y, x + 1 * s, y - 16 * s, 5 * s); branch(x + 1 * s, y - 16 * s, x - 1 * s, y - 32 * s, 3.4 * s);
  branch(x + 1 * s, y - 14 * s, x + 12 * s, y - 24 * s, 2.4 * s); branch(x + 12 * s, y - 24 * s, x + 15 * s, y - 33 * s, 1.5 * s);
  branch(x, y - 20 * s, x - 11 * s, y - 28 * s, 2.2 * s); branch(x - 11 * s, y - 28 * s, x - 15 * s, y - 38 * s, 1.4 * s);
  branch(x - 1 * s, y - 31 * s, x + 6 * s, y - 40 * s, 1.4 * s); branch(x + 8 * s, y - 20 * s, x + 17 * s, y - 20 * s, 1.2 * s);
  if (snow) { for (const q of [[0, -33, 3.6], [12, -24.4, 3], [-11, -28.4, 3], [6, -40.4, 2.4], [15, -33.4, 2.2], [-15, -38.4, 2.2]]) E(c, '#f6faff', x + q[0] * s, y + q[1] * s, q[2] * s, q[2] * .55 * s);
    E(c, '#f6faff', x + 2 * s, y - .6 * s, 7 * s, 2.2 * s); }
}
