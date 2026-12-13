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
  E(c, 'rgba(0,0,0,.25)', 0, 1, 29, 3.4);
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
  E(c, 'rgba(0,0,0,.26)', 0, 1, 38, 3.4);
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
  E(c, 'rgba(0,0,0,.22)', 0, 1, 33, 3.4);
  if (b.type === 'archery') {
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
function drawWallRaw(c, type, team, ang, len, open) {
  const T = TC(team), tx = Math.cos(ang), ty = Math.sin(ang), nx = -ty, ny = tx, H = WALL_H, th = WALL_T, ST = '#cdbb9c', ST2 = '#b6a483', ST3 = '#ddd0b4';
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
    drawBox(c, 0, 0, ang, len + 1, th + 3, 0, 5, ST2, { brick: true });
    drawBox(c, 0, 0, ang, len, th, 5, H, ST, { brick: true, band: { col: T.t, z0: H - 10, z1: H - 7 } });
    // troneras en la cara frontal
    for (let u = -len / 2 + 6; u <= len / 2 - 5; u += 8.5) {
      const bx = tx * u + nx * side * th / 2, by = ty * u + ny * side * th / 2;
      quad3(c, [P3(bx - tx * .9, by - ty * .9, 15), P3(bx + tx * .9, by + ty * .9, 15), P3(bx + tx * .9, by + ty * .9, 22), P3(bx - tx * .9, by - ty * .9, 22)], '#15110c');
    }
    parapet(len, 0); for (const u of [-8.5, 0, 8.5]) slot(u);
    pillar(-len / 2, false); pillar(len / 2, false);
    for (const u of [-len / 2, len / 2]) { const p = P3(tx * u + nx * side * (th / 2 + 2.4), ty * u + ny * side * (th / 2 + 2.4), H - 3); E(c, 'rgba(255,170,60,.22)', p[0], p[1], 3.6, 3.6); E(c, '#ff9a2a', p[0], p[1], 1.2, 1.8); E(c, '#ffe27a', p[0], p[1] + .3, .6, .9); }
  } else {
    const hl = len / 2, tw = 14, tc = hl - tw / 2, ow = hl - tw - 1, dz = 22 * (1 - open * .92), lintelZ = 22;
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
      drawBox(c, tx * u, ty * u, ang, tw, th + 8, 0, H + 22, ST, { brick: true, band: { col: T.t, z0: H + 4, z1: H + 7 } });
      drawBox(c, tx * u, ty * u, ang, tw + 3, th + 11, H + 22, H + 26, ST2);
      for (const du of [-4.6, 0, 4.6]) for (const dv of [-6, 6]) drawBox(c, tx * (u + du) + nx * dv, ty * (u + du) + ny * dv, ang, 3.6, 3.6, H + 26, H + 31, ST2);
      for (const z of [12, H + 10]) { const bx = tx * u + nx * side * (th / 2 + 4), by = ty * u + ny * side * (th / 2 + 4); quad3(c, [P3(bx - tx * 1, by - ty * 1, z), P3(bx + tx * 1, by + ty * 1, z), P3(bx + tx * 1, by + ty * 1, z + 7), P3(bx - tx * 1, by - ty * 1, z + 7)], '#15110c'); }
      const tp = P3(tx * u + nx * side * (th / 2 + 4.4), ty * u + ny * side * (th / 2 + 4.4), H - 2); E(c, 'rgba(255,170,60,.25)', tp[0], tp[1], 4, 4); E(c, '#ff9a2a', tp[0], tp[1], 1.3, 2); E(c, '#ffe27a', tp[0], tp[1] + .3, .7, 1);
    }
    // arco decorativo y estandarte
    const ba = P3(0, 0, lintelZ + 1); quad3(c, [[ba[0] - 6, ba[1] + 0], [ba[0] + 6, ba[1] + 0], [ba[0] + 6, ba[1] + 8], [ba[0], ba[1] + 11], [ba[0] - 6, ba[1] + 8]], T.t, GOLD);
    E(c, GOLD, ba[0], ba[1] + 4.6, 1.8, 1.8);
    const fl = P3(tc * tx, tc * ty, H + 31); c.strokeStyle = '#6b4a2a'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(fl[0], fl[1]); c.lineTo(fl[0], fl[1] - 14); c.stroke(); quad3(c, [[fl[0], fl[1] - 14], [fl[0] + 11, fl[1] - 11], [fl[0], fl[1] - 6]], T.t, GOLD);
    const fl2 = P3(-tc * tx, -tc * ty, H + 31); c.strokeStyle = '#6b4a2a'; c.beginPath(); c.moveTo(fl2[0], fl2[1]); c.lineTo(fl2[0], fl2[1] - 10); c.stroke(); quad3(c, [[fl2[0], fl2[1] - 10], [fl2[0] + 8, fl2[1] - 7.6], [fl2[0], fl2[1] - 4]], T.t);
  }
}
function wallAng(b) { return ((Math.round((((b.ang * 180 / Math.PI) % 360) + 360) % 360 / 2) * 2) % 180) * Math.PI / 180; }
function wallSprite(b) {
  const ang = wallAng(b), len = Math.round(b.len), open = b.type === 'gate' ? Math.round((b.open || 0) * 4) / 4 : 0;
  const w = Math.abs(len * Math.cos(ang)) + 120, h = Math.abs(len * Math.sin(ang)) + WALL_H + 100;
  return bake('wl2|' + b.type + '|' + b.team + '|' + Math.round(ang * 57.3) + '|' + len + '|' + open, w / 2, h - 34, w, h, c => drawWallRaw(c, b.type, b.team, ang, len, open), true);
}
function drawWallPiece(c, b, sx, sy) { const sp = wallSprite(b); c.drawImage(sp.cv, sx - sp.ox, sy - sp.oy, sp.cv.width / SPS, sp.cv.height / SPS); }
function drawWallPreview(cam) {
  const wx = clamp(sx2w(mx), 60, WORLD - 60), wy = clamp(sy2w(my), B0 + 24, B1 - 4);
  g.save();
  if (S.placing === 'gate') {
    const { cx, cy, ang } = gateSpot(wx, wy), tx = Math.cos(ang) * GATE_L / 2, ty = Math.sin(ang) * GATE_L / 2, ok = wallOk([cx - tx, cy - ty, cx + tx, cy + ty]);
    g.globalAlpha = .75; drawWallPiece(g, { type: 'gate', team: S.me, ang, len: GATE_L, open: 0 }, cx - cam, cy);
    g.globalAlpha = .9; E(g, ok ? '#40ff40' : '#ff3030', cx - cam, cy + 1, 22, 4);
  } else {
    const [px, py] = wallPoint(wx, wy), a = S.wallA;
    if (!a) { g.globalAlpha = .9; E(g, '#40ff40', px - cam, py + 1, 8, 3); }
    else {
      const pcs = wallLine(a, [px, py], keys['shift']); let n = 0;
      for (const p of pcs) { const ok = wallOk(p); n++; g.globalAlpha = ok ? .65 : .4; drawWallPiece(g, { type: 'wall', team: S.me, ang: Math.atan2(p[3] - p[1], p[2] - p[0]), len: Math.hypot(p[2] - p[0], p[3] - p[1]), open: 0 }, (p[0] + p[2]) / 2 - cam, (p[1] + p[3]) / 2); g.globalAlpha = .85; E(g, ok ? '#40ff40' : '#ff3030', (p[0] + p[2]) / 2 - cam, (p[1] + p[3]) / 2 + 1, 4, 2); }
      S.wallInfo = n + ' tramos · ' + n * BCOST.wall[0] + ' madera, ' + n * BCOST.wall[2] + ' piedra';
    }
  }
  g.restore();
}
function bricks_t(c, x, y, w, h, line) { c.strokeStyle = line; c.lineWidth = .6; for (let yy = y + 4; yy < y + h; yy += 5) { c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke(); for (let xx = x + (((yy - y) / 5 | 0) & 1) * 4; xx < x + w; xx += 8) { c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx, yy + 5); c.stroke(); } } stoneVar(c, x, y, w, h, 7); }
function drawStore(c, b) {
  const T = TC(b ? b.team : 0), WD = '#b8925e', WD2 = '#8f6a3c';
  E(c, 'rgba(0,0,0,.26)', 0, 1, 36, 3.6);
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
  if (age >= 3) { // remates dorados, estandartes y placa
    for (const sx of [-hw + 1, hw - 1]) { R(c, '#5a4630', sx - .5, -h - 14, 1, 14); P(c, T.t, [sx + .5, -h - 14, sx + 7, -h - 11.5, sx + .5, -h - 9]); E(c, GOLD, sx, -h - 15, 1.6, 1.6); }
    R(c, GOLD, -hw, -h * .5 - 1, b.w, 1.2); R(c, '#fff3b0', -hw, -h * .5 - 1, b.w, .4);
    R(c, '#3a2a14', -6, -h * .3 - 3, 12, 6); R(c, GOLD, -5, -h * .3 - 2, 10, 4); R(c, T.t, -2.5, -h * .3 - 1, 5, 2);
  }
}
function drawBld(c, b, sx, sy, sc) {
  if (sy === undefined) sy = b.y; if (!sc) sc = 1;
  c.save(); c.translate(Math.round(sx), Math.round(sy)); c.scale(sc, sc);
  const kk = BSC[b.type] || 1; if (kk !== 1) c.scale(kk, kk);      // los edificios se dibujan más grandes para llenar su terreno
  if (b.team === 1 && b.type === 'castle') c.scale(-1, 1);
  if (!b.built) c.globalAlpha = .6;
  if (b.type === 'castle') { if(S.pl[b.team].age===1) drawStarterCastle(c,b); else drawCastle(c,b); } else if (b.type === 'cabin') drawCabin(c, b); else if (b.type === 'tower') drawTower(c, b); else if (b.type === 'store') drawStore(c, b); else if (b.type === 'wall') drawWall(c, b); else if (b.type === 'gate') drawGate(c, b); else drawUtilityBuilding(c,b);
  if (b.built && b.type !== 'castle' && b.type !== 'wall' && b.type !== 'gate' && S && S.pl[b.team]) ageDecor(c, kk === 1 ? b : Object.assign({}, b, { w: b.w / kk, h: b.h / kk }), S.pl[b.team].age);
  if (b.flash > 0) { c.globalAlpha = .3; R(c, '#fff', -b.w / kk / 2, -b.h / kk, b.w / kk, b.h / kk); }
  c.restore();
  if (!b.built && sc === 1) {
    c.save(); c.translate(Math.round(sx), Math.round(sy)); c.strokeStyle = '#6b4a2a'; c.lineWidth = 1;
    for (let i = -2; i <= 2; i++) L(c, '#6b4a2a', i * 9, 0, i * 9, -b.h, 1);
    L(c, '#6b4a2a', -b.w / 2, -b.h / 2, b.w / 2, -b.h / 2, 1);
    R(c, '#222', -14, -b.h - 8, 28, 3); R(c, '#e6c14a', -14, -b.h - 8, 28 * b.prog, 3);
    c.restore();
  }
}
function drawTree(c, x, y, s, sh) {
  x = Math.round(x); y = Math.round(y);
  E(c, 'rgba(0,0,0,.28)', x + 1, y, 10 * s, 2.8 * s);
  R(c, '#4a2f16', x - 2, y - 7 * s, 4, 7 * s); R(c, '#6b4424', x - 2, y - 7 * s, 1.6, 7 * s); R(c, '#4a2f16', x - 3.4, y - 1.2, 2, 1.2); R(c, '#4a2f16', x + 1.6, y - 1.2, 2, 1.2);
  const cols = ['#18512a', '#226a32', '#2f8139', '#3f9a47'], cl = ['#2a7536', '#37893f', '#47a14a', '#66bd5c'], dkc = ['#103a1d', '#174c25', '#226029', '#2f7634'];
  for (let i = 0; i < 4; i++) {
    const w = (20 - i * 4) * s, yb = y - (5 + i * 8) * s, yt = y - (16 + i * 8) * s, off = sh ? Math.sin(sh * 60) * 1.4 : 0;
    P(c, cols[i], [x - w / 2, yb, x + w / 2, yb, x + off, yt]);
    P(c, cl[i], [x - w * .08, yb, x + w / 2, yb, x + off, yt]);
    P(c, dkc[i], [x - w / 2, yb, x - w / 2 + 2.4 * s, yb + 1, x - w * .2, yb - 1.6 * s]);
    P(c, dkc[i], [x + w * .12, yb, x + w / 2, yb, x + w * .3, yb - 2 * s]);
    R(c, 'rgba(255,255,255,.13)', x - w * .22, yb - 2.4 * s, w * .22, 1);
  }
  E(c, '#e6f3d0', x + off0(sh), y - 35 * s, .9, .9);
}
const off0 = sh => sh ? Math.sin(sh * 60) * 1.4 : 0;
function drawAnimal(c, x, y, face, dead, fall) {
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
function roofTrap(c, bl, br, tl, tr, yb, yt, col, dk, lt) {   // tejado de tejas con degradado, cumbrera y sombra de alero
  const path = () => { c.beginPath(); c.moveTo(bl, yb); c.lineTo(br, yb); c.lineTo(tr, yt); c.lineTo(tl, yt); c.closePath(); };
  let g = c.createLinearGradient(0, yt, 0, yb); g.addColorStop(0, lt); g.addColorStop(.25, col); g.addColorStop(1, dk);
  c.fillStyle = g; path(); c.fill();
  c.save(); path(); c.clip();
  const n = Math.max(3, Math.round((yb - yt) / 3.6));
  c.strokeStyle = dk; c.lineWidth = .6;
  for (let i = 1; i < n; i++) {
    const f = i / n, y = yt + (yb - yt) * f, xl = tl + (bl - tl) * f, xr = tr + (br - tr) * f;
    c.beginPath(); c.moveTo(xl, y); c.lineTo(xr, y); c.stroke();
    for (let x = xl + ((i & 1) ? 2.2 : 0); x < xr; x += 4.4) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + (yb - yt) / n); c.stroke(); R(c, 'rgba(255,255,255,.13)', x + .5, y + .5, 3.2, .6); }
  }
  c.restore();
  g = c.createLinearGradient(bl, 0, br, 0); g.addColorStop(0, 'rgba(255,245,220,.16)'); g.addColorStop(.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(10,10,50,.3)');
  c.fillStyle = g; path(); c.fill();
  L(c, lt, tl, yt, tr, yt, 1.8); L(c, dk, tl, yt + 1.1, tr, yt + 1.1, .7); L(c, lt, bl, yb, tl, yt, .9); L(c, 'rgba(0,0,0,.3)', br, yb, tr, yt, .9);
  R(c, dk, bl - 1, yb - 1.6, br - bl + 2, 1.6); R(c, 'rgba(255,255,255,.2)', bl - 1, yb - 1.6, br - bl + 2, .5);
  eaveShadow(c, bl + 2, yb, br - bl - 4, .36);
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
function flag(c, x, y, h, T) {                      // asta con bandera de cola de golondrina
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
  const rh = o.roofH || 28; cone(c, cx, top - 5, hw + 4.6, top - 5 - rh, T.t, T.d, T.a);
  if (o.rich) for (let i = 0; i < 5; i++) L(c, GOLD2, cx, top - 5 - rh, cx - hw - 4 + i * (hw + 4.6) * .5, top - 6.6, .6);
  flag(c, cx, top - 5 - rh, o.pole || 9, T);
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
  E(c, 'rgba(0,0,0,.32)', 3, 2.5, 78, 6.5); E(c, '#9d9078', 0, .5, 71, 6.2);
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
  E(c, 'rgba(0,0,0,.28)', 2, 2, 52, 5.5); E(c, '#9d9078', 0, .5, 48, 5);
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
function drawTower(c, b) {
  const T = TC(b ? b.team : 0), st = '#c4bdac', dk = '#867e6a', lt = '#e4ddcc';
  E(c, 'rgba(0,0,0,.32)', 1, 1.4, 25, 4.2);
  roundTower(c, 0, 0, 11.5, 56, T, { st, dk, lt, seed: 7, slits: 1, band: 28, roofH: 27, pole: 10 });
  ironDoor(c, -4, -13, 8, 13, true);
  win(c, -2, -46, 4, 7, true, true);
  R(c, '#8d8672', -16, -1.5, 32, 1.5);
  banner(c, 11, -34, 5, 13, T, true);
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
const BSC = { cabin: 1.15, barracks: 1.3, archery: 1.25, stable: 1.35, siege: 1.12, store: 1.15 };   // escala visual de cada edificio
