'use strict';
/* ====================== dibujo de los zombies (9 tipos) ====================== */
function zrag(c, x, y, w, col, n, depth) {            // borde de tela hecho jirones
  c.fillStyle = col; c.beginPath(); c.moveTo(x, y);
  for (let i = 0; i <= n; i++) { const px = x + w * i / n; c.lineTo(px, y + (i & 1 ? depth * (.5 + H3(i, w, 3) * .8) : 0)); }
  c.lineTo(x + w, y - 1); c.lineTo(x, y - 1); c.closePath(); c.fill();
}
function zhead(c, cx, cy, o) {                        // piel muerta, ojo brillante, boca abierta con dientes y heridas
  const s = o.hs || 1, sk = o.skin, dk = shadeHex(sk, .7);
  E(c, dk, cx + .3, cy + .2, 3.5 * s, 3.7 * s); E(c, sk, cx, cy, 3.4 * s, 3.6 * s);
  E(c, 'rgba(50,30,70,.3)', cx + 1.4 * s, cy + .9 * s, 2.2 * s, 2.7 * s); E(c, 'rgba(255,255,255,.2)', cx - 1.2 * s, cy - 1.8 * s, 1.5 * s, 1 * s);
  E(c, 'rgba(255,255,255,.08)', cx - 2.7 * s, cy + .4 * s, .9, 1.3);
  if (o.hair) { c.fillStyle = o.hair; c.beginPath(); c.ellipse(cx - .8, cy - 1.2 * s, 3.5 * s, 2.6 * s, 0, Math.PI * .95, Math.PI * 2.05); c.fill(); for (let i = 0; i < 4; i++) L(c, o.hair, cx - 3 + i * .9, cy - .5, cx - 4.6 - i * .5 - (o.flow || 0), cy + 2 + i * 1.4, .9); }
  E(c, 'rgba(30,20,40,.6)', cx + 1.8 * s, cy - .5, 1.6 * s, 1.3 * s);
  E(c, o.glow || 'rgba(255,238,110,.4)', cx + 1.9 * s, cy - .6, 2 * s, 1.8 * s); E(c, o.eye || '#fff6a0', cx + 1.9 * s, cy - .6, 1 * s, .95 * s); E(c, '#1a1a0e', cx + 2.2 * s, cy - .6, .4, .55);
  L(c, '#2a1f18', cx + .5 * s, cy - 1.8 * s, cx + 2.9 * s, cy - 1.1 * s, .6);
  E(c, dk, cx + 3.3 * s, cy + .8 * s, .8, 1);
  const my = cy + 1.5 * s, mo = (o.mouth || 1) * 2.4;
  P(c, '#2a0a10', [cx + 1.1 * s, my, cx + 3.4 * s, my + .1, cx + 3.1 * s, my + mo, cx + 1.4 * s, my + mo + .1]);
  for (let i = 0; i < 3; i++) R(c, '#e8e0bc', cx + 1.4 * s + i * .7, my, .5, .9); for (let i = 0; i < 2; i++) R(c, '#d9d0aa', cx + 1.6 * s + i * .8, my + mo - .8, .45, .8);
  if (o.drip) L(c, 'rgba(150,230,60,.8)', cx + 2.4, my + mo, cx + 2.5, my + mo + 2.6 + Math.sin(o.t || 0) * .5, .8);
  if (o.wound) { E(c, '#5a1a1a', cx - 1.4, cy - 2.2 * s, 1.5, 1); E(c, '#d9c9a0', cx - 1.6, cy - 2.6 * s, .8, .5); }
}
function zarm(c, sx, sy, hx, hy, cloth, skin, w, bend) { u2arm(c, sx, sy, hx, hy, cloth, skin, w, bend === undefined ? 1 : bend, { fore: skin }); L(c, 'rgba(120,20,20,.55)', (sx + hx) / 2 - 1, (sy + hy) / 2, (sx + hx) / 2 + 1, (sy + hy) / 2 + 1.4, .7); for (let i = -1; i <= 1; i++) L(c, shadeHex(skin, .55), hx, hy, hx + 1.9, hy + i * .9 + .3, .45); }
const ZCFG = {
  z_walk:     { skin: '#9cb27c', cloth: '#6b5a44', pants: '#4a4033', boot: '#2a2018', lean: .13, wide: 0 },
  z_runner:   { skin: '#abc47e', cloth: '#7a4a3a', pants: '#3a3a44', boot: '#2a2018', lean: .34, wide: -.2 },
  z_armored:  { skin: '#8aa073', cloth: '#8d8f96', pants: '#4a4a52', boot: '#3a3a42', lean: .05, wide: .35 },
  z_spitter:  { skin: '#82bb5c', cloth: '#55663f', pants: '#3f4a30', boot: '#2a2418', lean: -.1, wide: 0 },
  z_bloater:  { skin: '#aac47c', cloth: '#7a6a4a', pants: '#4a4033', boot: '#2a2018', lean: .06, wide: 0 },
  z_brute:    { skin: '#78986a', cloth: '#5a4a38', pants: '#4a3f30', boot: '#2a2018', lean: .17, wide: 1.8 },
  z_screamer: { skin: '#cbdac2', cloth: '#6a3f52', pants: '#4a3040', boot: '#2a2018', lean: .04, wide: -.3 },
  z_titan:    { skin: '#6c8c5c', cloth: '#5a5f6a', pants: '#3f3a34', boot: '#2a2018', lean: .1, wide: 2.2 }
};
function zCrawler(c, e, atk, mvn, an) {
  const sk = '#8fa86c', cl = '#5a4a38', w = Math.sin(an * 1.3) * 1.6 * mvn;
  L(c, 'rgba(110,20,20,.55)', -9, -1.2, -19, -.8, 2.2); L(c, 'rgba(80,10,10,.5)', -11, -1.6, -17, -2, 1.2);
  u2tube(c, -4, -4.6, -11, -2.4, 3, shadeHex(cl, .8)); E(c, '#7a1a1a', -11.4, -2.4, 1.7, 1.5); E(c, '#d8c9a0', -11.6, -2.6, .7, .6); L(c, '#9a4a5a', -11.8, -2.2, -14.6, -1, .8);   // tronco cortado con tripas
  const bg = c.createLinearGradient(0, -9, 0, -2); bg.addColorStop(0, shadeHex(cl, 1.15)); bg.addColorStop(1, shadeHex(cl, .7));
  c.fillStyle = bg; c.beginPath(); c.ellipse(-1, -5.4, 8.6, 3.8, -.08, 0, 7); c.fill(); zrag(c, -8, -3.3, 14, shadeHex(cl, .8), 6, 1.6);
  for (let i = 0; i < 3; i++) L(c, 'rgba(230,220,180,.7)', -4 + i * 2.4, -7.6, -3 + i * 2.4, -4.4, .55);
  u2tube(c, 4.4, -6.2, 10.8 + w, -2.6, 2.4, sk); for (let i = -1; i <= 1; i++) L(c, shadeHex(sk, .55), 10.8 + w, -2.6, 12.6 + w, -2.4 + i * .9, .45);
  u2tube(c, 2.6, -6.6, 8 - w, -2, 2.2, shadeHex(sk, .8));
  zhead(c, 8.6, -8.6 - atk * 1.6, { skin: sk, hs: .9, mouth: 1.3, hair: '#3a2a1a' });
}
function drawZombieUnit(c, e, T, sw, bob) {
  const t = e.type, an = e.anim || 0, atk = e.atk > 0 ? Math.sin(clamp(e.atk / .3, 0, 1) * Math.PI) : 0, mvn = e.moving ? 1 : 0, ph = Math.cos(an);
  if (t === 'z_crawler') return zCrawler(c, e, atk, mvn, an);
  const f = ZCFG[t], sk = f.skin, fl = mvn ? Math.sin(an * 2) * 1.6 + 1.6 : .5, big = t === 'z_brute' || t === 'z_titan', cy = -21.8 - bob;
  const hipY = -9.2 - bob * .6, run = t === 'z_runner', stride = run ? 1.5 : .8;
  c.save(); c.rotate(f.lean + atk * .12);
  // pierna lejana (la arrastra) y cosas que van detrás
  u2leg(c, -1.4, hipY, -2.2 - sw * stride * .5, 0, 0, f.pants, f.boot, false);
  if (t === 'z_titan') { for (let i = 0; i < 5; i++) { const x = -3 + i * 1.8, y = -17.6 - bob + Math.sin(i) * .4; P(c, '#8d8f96', [x - 1.2, y + 1, x, y - 3.4 - (i & 1) * 1.4, x + 1.2, y + 1]); } }
  if (t === 'z_screamer') { c.fillStyle = '#2a1c1a'; c.beginPath(); c.moveTo(-2, -20 - bob); c.quadraticCurveTo(-9 - fl, -17, -8.4 - fl * 1.2, -4 - bob * .3); c.lineTo(-4, -7); c.closePath(); c.fill(); }
  // tronco y ropa
  if (t === 'z_bloater') {
    u2torso(c, f.cloth, bob, .2); const pul = 1 + Math.sin(an * 2 + 1) * .035 * (1 + mvn), bx = 1.2, by = -11.4 - bob;
    const g = c.createRadialGradient(bx - 2, by - 2.4, 1, bx, by, 8.6); g.addColorStop(0, '#d6eb9a'); g.addColorStop(.6, f.skin); g.addColorStop(1, shadeHex(f.skin, .55));
    c.fillStyle = g; c.beginPath(); c.ellipse(bx, by, 7.8 * pul, 7.3 * pul, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(60,90,30,.5)'; c.lineWidth = .6; c.beginPath(); c.ellipse(bx, by, 7.6 * pul, 7.1 * pul, 0, 0, 7); c.stroke();
    for (let i = 0; i < 6; i++) { const a = i * 1.1 + .4, r = 2 + (i % 3) * 1.8; L(c, 'rgba(80,140,40,.55)', bx + Math.cos(a) * r, by + Math.sin(a) * r, bx + Math.cos(a + .8) * (r + 3), by + Math.sin(a + .8) * (r + 3), .5); }
    for (const [px, py, pr] of [[-2.6, -3, 1.4], [3.2, 1.6, 1.8], [-.4, 3.6, 1.2], [4.2, -3.8, 1.1]]) { E(c, '#5a8a2a', bx + px, by + py, pr, pr); E(c, '#d8f28a', bx + px - .3, by + py - .3, pr * .5, pr * .5); }
    E(c, 'rgba(255,255,255,.28)', bx - 3.6, by - 3.6, 2, 1.2); zrag(c, bx - 6, by + 5.6, 12, '#7a6a4a', 6, 2);
  } else if (t === 'z_brute' || t === 'z_titan') {
    u2skirt(c, shadeHex(f.pants, 1.1), 3, fl, bob, null); u2torso(c, sk, bob, f.wide);
    for (const [x, y] of [[-2.6, -14], [1.8, -13.2], [-.2, -10.6]]) { E(c, 'rgba(0,0,0,.16)', x, y - bob, 2.2, 1.6); }
    for (let i = 0; i < 4; i++) L(c, 'rgba(70,20,20,.7)', -3 + i * 1.6, -16 - bob + i * .8, -.6 + i * 1.6, -13.4 - bob + i * 1.1, .7);   // cicatrices
    if (t === 'z_titan') {
      for (const sg of [-1, 1]) { const x = sg * 4.6 + 1; E(c, '#8d8f96', x, -17 - bob, 3, 2.1); E(c, '#aab1be', x - .6, -17.6 - bob, 1.3, .8); P(c, '#6a6e78', [x - 1.2, -18.4 - bob, x, -22 - bob, x + 1.2, -18.4 - bob]); }
      P(c, '#7a7e88', [-4.4, -16 - bob, 5.2, -16 - bob, 4.6, -10.4 - bob, -3.8, -10.4 - bob]); for (let i = 0; i < 3; i++) L(c, '#4a4e58', -4 + i * 3.4, -16 - bob, -3.4 + i * 3.2, -10.6 - bob, .6); R(c, '#9a5a2a', -4.4, -12 - bob, 9.6, 1); E(c, '#b8761a', .4, -12.4 - bob, .9, .9);
      L(c, '#5a5e68', -4, -16.8 - bob, 3, -9.4 - bob, 1.2); for (let i = 0; i < 5; i++) E(c, '#8d8f96', -3 + i * 1.4, -15.8 - bob + i * 1.3, .7, .7);
    } else { u2belt(c, bob, '#3a3a40', '#8d8f96'); L(c, '#6a6e78', -4, -9.4 - bob, 4, -8.4 - bob, 1); for (let i = 0; i < 6; i++) E(c, '#8d8f96', -3.6 + i * 1.4, -9.2 - bob + i * .15, .6, .6); }
  } else if (t === 'z_armored') {
    u2skirt(c, '#4a4a52', 3.2, fl, bob, '#7a4a2a'); u2torso(c, '#9a9ca4', bob, f.wide);
    for (let i = 0; i < 4; i++) L(c, 'rgba(60,64,72,.6)', -3.4, -16 - bob + i * 1.9, 3.8, -16 - bob + i * 1.9, .5);
    E(c, '#8a5a3a', -1, -14 - bob, 1.6, 1.2); E(c, '#8a5a3a', 2.4, -11.8 - bob, 1.2, 1); L(c, '#4a4e58', -2.8, -17 - bob, -1.4, -14.6 - bob, .5); u2belt(c, bob, '#4a3a2a', '#8a5a3a');
    for (const sg of [-1, 1]) { const x = sg * 4 + .6; E(c, '#8d8f96', x, -17.2 - bob, 2.6, 1.9); E(c, '#aab1be', x - .5, -17.7 - bob, 1.1, .7); E(c, '#8a5a3a', x + .8, -16.6 - bob, 1, .7); }
    P(c, '#5a1a1a', [-3, -12 - bob, -1.4, -11 - bob, -2.4, -9.2 - bob]);
  } else if (t === 'z_screamer') {
    u2skirt(c, f.cloth, 6.4, fl + 1, bob, null); u2torso(c, f.cloth, bob, f.wide); zrag(c, -4.8, -4.8 - bob * .3, 9.6, shadeHex(f.cloth, .85), 7, 2.4);
    for (let i = 0; i < 3; i++) L(c, 'rgba(0,0,0,.22)', -2 + i * 2, -16 - bob, -2.4 + i * 2.4, -7 - bob, .45); L(c, '#cbdac2', -2.4, -15.4 - bob, -1.2, -12.6 - bob, .6);
  } else if (t === 'z_spitter') {
    u2skirt(c, f.cloth, 3.4, fl, bob, null); u2torso(c, f.cloth, bob, 0); zrag(c, -4.6, -6.4 - bob * .6, 9.2, shadeHex(f.cloth, .8), 6, 2);
    for (let i = 0; i < 3; i++) L(c, 'rgba(0,0,0,.2)', -2.4 + i * 2.2, -16 - bob, -2.8 + i * 2.4, -9 - bob, .45); u2belt(c, bob, '#3a2a18', '#6a7a3a');
  } else {
    // zombi común y corredor: ropa hecha jirones y costillas al aire
    u2skirt(c, f.cloth, run ? 2 : 3, fl, bob, null); u2torso(c, f.cloth, bob, f.wide); zrag(c, -4.2, -7.4 - bob * .6, 8.6, shadeHex(f.cloth, .85), 6, 2.4);
    P(c, sk, [-1.4, -16.4 - bob, 1.6, -15.6 - bob, 1.2, -10.6 - bob, -1.8, -11.8 - bob]); for (let i = 0; i < 4; i++) L(c, '#e8e0c0', -1.4 + i * .1, -15.6 - bob + i * 1.3, 1.2, -15 - bob + i * 1.3, .5); L(c, 'rgba(0,0,0,.3)', -1.6, -16 - bob, 1.3, -10.8 - bob, .4);
    E(c, '#5a1a1a', 2.4, -13.6 - bob, 1.3, 1.5); if (t === 'z_walk') u2belt(c, bob, '#3a2a18', '#6a5a3a');
  }
  u2leg(c, 1.2, hipY, 1.3 + sw * stride, 0, mvn ? Math.max(0, ph) * (run ? 2.6 : 1.4) : 0, f.pants, f.boot, true);
  // cabeza
  const hy = cy, hx = .7, hv = { skin: sk, hs: t === 'z_titan' ? .95 : big ? .85 : t === 'z_bloater' ? .8 : 1, mouth: run ? 1.8 : t === 'z_screamer' ? 2.2 : 1, t: an, wound: t === 'z_walk', hair: t === 'z_screamer' ? '#1e1418' : t === 'z_runner' ? '#3a2a1a' : t === 'z_walk' ? '#4a3a2a' : null, flow: mvn };
  if (t === 'z_spitter') { hv.drip = true; hv.glow = 'rgba(160,255,90,.5)'; hv.eye = '#d8ff8a'; }
  if (t === 'z_titan') { hv.glow = 'rgba(255,60,40,.55)'; hv.eye = '#ff6a4a'; }
  if (t === 'z_screamer') { hv.glow = 'rgba(255,255,255,.55)'; hv.eye = '#fff'; }
  if (big) u2tube(c, .4, -19 - bob, .6, -17.6 - bob, 4, shadeHex(sk, .9)); else u2tube(c, .5, -19.4 - bob, .6, -17.8 - bob, 2.5, shadeHex(sk, .85));
  zhead(c, hx + (t === 'z_spitter' ? -.8 : 0), hy + (t === 'z_brute' || t === 'z_titan' ? 1.2 : 0), hv);
  if (t === 'z_armored') { c.fillStyle = '#9a9ca4'; c.beginPath(); c.moveTo(hx - 3.9, hy + 1.6); c.quadraticCurveTo(hx - 4.3, hy - 4.8, hx, hy - 5.3); c.quadraticCurveTo(hx + 4.3, hy - 4.8, hx + 4, hy + .6); c.lineTo(hx + 2.4, hy - 1.2); c.lineTo(hx - 3, hy - 1); c.lineTo(hx - 3.4, hy + 3); c.closePath(); c.fill(); R(c, '#6a6e78', hx - 3.9, hy - 1.8, 8.3, .9); E(c, '#8a5a3a', hx - 1.4, hy - 3.6, 1.4, 1); E(c, 'rgba(255,255,255,.4)', hx - 1.8, hy - 3.9, 1.3, .9); P(c, '#5a1a1a', [hx + 1, hy - 4.8, hx + 3, hy - 2, hx + 1.2, hy - 2.6]); }
  if (t === 'z_spitter') { const pu = 1 + Math.sin(an * 3) * .1; E(c, 'rgba(150,255,80,.35)', hx + 1.4, hy + 5.2, 4 * pu, 3.4 * pu); E(c, '#5e9a2a', hx + 1.4, hy + 5.2, 2.9 * pu, 2.4 * pu); E(c, '#b8f56a', hx + 1.4, hy + 5.2, 1.7 * pu, 1.4 * pu); E(c, '#eaffb0', hx + .8, hy + 4.7, .7, .6); }
  if (t === 'z_brute' || t === 'z_titan') { const hs = t === 'z_titan' ? 1 : .85; for (const sg of [-1, 1]) { const bx = hx + sg * 2.8 - .4, by = hy - 2.6; if (t === 'z_titan') P(c, '#d9d0b0', [bx - 1, by + .6, bx + sg * 2.4, by - 4.4 * hs, bx + 1.2, by + .2]); } if (t === 'z_brute') { L(c, '#5a5e68', hx - 3.2, hy + 1.4, hx + 3.4, hy + 3.8, 1); L(c, '#8d8f96', hx - 3.2, hy + 1.2, hx + 3.4, hy + 3.6, .5); } }
  // brazos
  const rch = t === 'z_runner' ? -3.4 : 8.4 + atk * 3.4, rcy = t === 'z_runner' ? -15.8 - Math.sin(an * 2) * 2.4 : -15.4 - bob + Math.sin(an * 1.4) * 1.1 + atk * 2.6;
  const cl = t === 'z_armored' ? '#9a9ca4' : t === 'z_spitter' ? f.cloth : f.cloth, aw = big ? 4 : 2.3;
  if (t === 'z_brute' || t === 'z_titan') {
    const ang = -1.0 + atk * 1.8 + (mvn ? Math.sin(an) * .1 : .0), hx2 = 8.8 + atk * 3.4, hy2 = -12.6 - bob + atk * 2, len = t === 'z_titan' ? 21 : 15;
    zarm(c, -3, -16.4 - bob, 3 + atk * 1.6, -12.4 - bob, shadeHex(sk, .8), shadeHex(sk, .85), aw * .8, 1);
    u2beam(c, hx2 - Math.cos(ang) * 4, hy2 - Math.sin(ang) * 4, hx2 + Math.cos(ang) * len, hy2 + Math.sin(ang) * len, t === 'z_titan' ? 5.4 : 3.6, '#a89a7a');
    const ex = hx2 + Math.cos(ang) * len, ey = hy2 + Math.sin(ang) * len; E(c, '#d9d0b0', ex, ey, t === 'z_titan' ? 4.4 : 3, t === 'z_titan' ? 4.4 : 3); for (let i = 0; i < 4; i++) { const a = ang + i * 1.57 + .4; P(c, '#8d8f96', [ex + Math.cos(a) * 3, ey + Math.sin(a) * 3, ex + Math.cos(a + .35) * 6.4, ey + Math.sin(a + .35) * 6.4, ex + Math.cos(a + .7) * 3, ey + Math.sin(a + .7) * 3]); }
    zarm(c, 2.4, -16.2 - bob, hx2, hy2, shadeHex(sk, 1.02), sk, aw, 1);
    if (t === 'z_titan') { L(c, '#6a6e78', hx2 - 2, hy2 + 2, hx2 - 3, hy2 + 7 + Math.sin(an * 2), 1); for (let i = 0; i < 3; i++) E(c, '#8d8f96', hx2 - 2.2 - i * .3, hy2 + 3 + i * 1.6, .8, .8); }
  } else if (t === 'z_runner') {
    zarm(c, -2.6, -16.4 - bob, -5.6 - Math.sin(an * 2) * 2, -12.8 - bob, shadeHex(cl, .8), shadeHex(sk, .85), 2.2, 1);
    zarm(c, 2.4, -16.2 - bob, 7 + atk * 3 + Math.sin(an * 2 + 1) * 2, -14.4 - bob + Math.cos(an * 2) * 2 + atk * 2.4, cl, sk, 2.3, 1);
  } else if (t === 'z_spitter') {
    zarm(c, -2.6, -16.4 - bob, -4.4, -10.6 - bob, shadeHex(cl, .8), shadeHex(sk, .85), 2.2, 1); zarm(c, 2.4, -16.2 - bob, 5.6 + atk * 2, -11 - bob + Math.sin(an * 1.3), cl, sk, 2.3, 1);
  } else if (t === 'z_screamer') {
    zarm(c, -2.6, -16.4 - bob, 3.4, -23.4 - bob + Math.sin(an * 2), shadeHex(cl, .8), shadeHex(sk, .85), 2, .4); zarm(c, 2.4, -16.2 - bob, 7.4 + Math.sin(an * 2 + 1), -21.4 - bob, cl, sk, 2.1, .6);
    for (let i = 0; i < 3; i++) { const k = ((an * .5 + i * .33) % 1), a = .6 * (1 - k); c.strokeStyle = 'rgba(210,255,170,' + a + ')'; c.lineWidth = 1.2; c.beginPath(); c.arc(hx + 3, hy + 2.4, 3 + k * 12, -.9, .9); c.stroke(); }
  } else {
    zarm(c, -2.6, -16.4 - bob, rch - 3.6, rcy + 1.6, shadeHex(cl, .8), shadeHex(sk, .85), 2.2, 1);
    zarm(c, 2.4, -16.2 - bob, rch, rcy, cl, sk, t === 'z_armored' ? 2.7 : 2.3, 1);
  }
  c.restore();
}
