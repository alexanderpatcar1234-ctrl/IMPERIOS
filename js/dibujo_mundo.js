'use strict';
/* ---------------- dibujo: escenario, río, puentes y niebla ---------------- */
const GT = 768; let grassPat = null;
function grassTile() {                      // textura de hierba que se repite sin costuras
  const t = mkCanvas(GT, GT), x = t.getContext('2d');
  let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const wrap = (px, py, fn) => { for (const dx of [-GT, 0, GT]) for (const dy of [-GT, 0, GT]) { const X = px + dx, Y = py + dy; if (X > -40 && X < GT + 40 && Y > -40 && Y < GT + 40) fn(X, Y); } };
  const cols = TH.blades;
  x.lineCap = 'round';
  for (let i = 0; i < (TH.rip || 0); i++) {                 // ondulaciones de dunas / ventiscas
    const px = r() * GT, py = r() * GT, L2 = 50 + r() * 90, ccol = TH.ripC[i % 2];
    wrap(px, py, (X, Y) => { x.strokeStyle = ccol; x.lineWidth = 2 + r() * 3; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + L2 * .5, Y - 7 - r() * 6, X + L2, Y + (r() - .5) * 6); x.stroke(); });
  }
  for (let i = 0; i < TH.bladeN; i++) {
    const px = r() * GT, py = r() * GT, n = 2 + (r() * 3 | 0), col = cols[r() * cols.length | 0], len = 8 + r() * 10;
    wrap(px, py, (X, Y) => { x.strokeStyle = col; x.lineWidth = 2 + r() * 1.2; for (let k = 0; k < n; k++) { const a = -1.57 + (k - n / 2) * .42 + (r() - .5) * .3; x.beginPath(); x.moveTo(X + k * 2.4, Y); x.quadraticCurveTo(X + k * 2.4 + Math.cos(a) * len * .4, Y + Math.sin(a) * len * .6, X + k * 2.4 + Math.cos(a) * len * .8, Y + Math.sin(a) * len); x.stroke(); } });
  }
  for (let i = 0; i < 160; i++) { const px = r() * GT, py = r() * GT; wrap(px, py, (X, Y) => { x.fillStyle = r() > .5 ? TH.patch[0] : TH.patch[1]; x.beginPath(); x.ellipse(X, Y, 2 + r() * 2.5, 1.2 + r(), 0, 0, 7); x.fill(); }); }
  return t;
}
function dirtRoad(x0, y0, x1, y1, seed, w) {   // camino de tierra con bordes suaves, guijarros y surcos
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, k = (hash(seed * 1.7) - .5) * .34 * len;
  const cx = mx - dy / len * k, cy = my + dx / len * k;
  const path = () => { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); };
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const [lw, col] of [[w + 12, 'rgba(96,120,40,.22)'], [w + 7, 'rgba(110,84,44,.38)'], [w + 2, '#8a6a3c'], [w - 3, '#a07c48'], [w * .45, 'rgba(188,150,98,.7)']]) { g.strokeStyle = col; g.lineWidth = lw; path(); g.stroke(); }
  for (let t = .04; t < 1; t += .045) { const u = 1 - t, px = u * u * x0 + 2 * u * t * cx + t * t * x1, py = u * u * y0 + 2 * u * t * cy + t * t * y1, h = hash(seed * 3.1 + t * 91); if (h > .5) E(g, h > .8 ? 'rgba(236,222,190,.55)' : 'rgba(70,50,28,.35)', px + (h - .6) * w, py + (hash(t * 7 + seed) - .5) * w * .5, 1 + h * 1.3, .7 + h * .5); }
}
function drawRoads(cam, camY, VW, VH) {      // plazas y caminos que unen el castillo con cada edificio
  for (const castle of S.blds) {
    if (castle.type !== 'castle' || castle.hp <= 0 || (fogStateAt(castle.x, castle.y) === 0)) continue;
    const cx = castle.x - cam, cy = castle.y - camY;
    if (cx < -300 || cx > VW + 300 || cy < -300 || cy > VH + 300) continue;
    roadDrew = true;
    for (const b of S.blds) {
      if (b === castle || b.team !== castle.team || b.hp <= 0 || b.type === 'wall' || b.type === 'gate' || b.type === 'tower' || fogStateAt(b.x, b.y) === 0) continue;
      const bx = b.x - cam, by = b.y + 12 - camY;
      if ((cx < -60 && bx < -60) || (cx > VW + 60 && bx > VW + 60) || (cy < -60 && by < -60) || (cy > VH + 60 && by > VH + 60)) continue;
      dirtRoad(cx, cy + 20, bx, by, b.id, b.type === 'barracks' || b.type === 'stable' || b.type === 'archery' || b.type === 'siege' ? 17 : 12);
    }
    E(g, 'rgba(96,120,40,.2)', cx, cy + 12, 92, 34); E(g, 'rgba(110,84,44,.42)', cx, cy + 12, 82, 28); E(g, '#8a6a3c', cx, cy + 12, 74, 24); E(g, '#a07c48', cx, cy + 12, 62, 19); E(g, 'rgba(188,150,98,.55)', cx - 8, cy + 8, 40, 11);
    for (let i = 0; i < 26; i++) { const a = hash(i * 3.3 + castle.id) * TAU, d = .2 + hash(i * 1.9) * .7; E(g, hash(i) > .6 ? 'rgba(236,222,190,.5)' : 'rgba(70,50,28,.35)', cx + Math.cos(a) * 66 * d, cy + 12 + Math.sin(a) * 20 * d, 1.5, .8); }
  }
}
function drawBG(cam, camY, VW, VH, noRoads) {
  const grd = g.createLinearGradient(0, -camY, 0, WORLD - camY); grd.addColorStop(0, TH.base[0]); grd.addColorStop(.55, TH.base[1]); grd.addColorStop(1, TH.base[2]);
  g.fillStyle = grd; g.fillRect(0, 0, VW + 1, VH + 1);
  if (!grassPat) { grassPat = g.createPattern(grassTile(), 'repeat'); try { grassPat.setTransform(new DOMMatrix([1 / 3, 0, 0, 1 / 3, 0, 0])); } catch (e) {} }
  g.save(); g.translate(-cam, -camY); g.fillStyle = grassPat; g.fillRect(cam, camY, VW, VH); g.restore();
  const bx = Math.floor(cam / 260) - 1, by = Math.floor(camY / 180) - 1;
  for (let i = 0; i < Math.ceil(VW / 260) + 3; i++) for (let j = 0; j < Math.ceil(VH / 180) + 3; j++) {
    const cx = bx + i, cy = by + j, hh = hash(cx * 7.31 + cy * 13.7);
    const x = cx * 260 - cam + hash(cx * 3.1 + cy) * 200, y = cy * 180 - camY + hash(cy * 5.3 + cx) * 140, r = 70 + hash(cx + cy * 9.1) * 110;
    g.fillStyle = hh > .5 ? TH.blotch[0] : TH.blotch[1]; g.beginPath(); g.ellipse(x, y, r, r * .45, 0, 0, TAU); g.fill();
  }
  if (!noRoads) drawRoads(cam, camY, VW, VH);
  const fx = Math.floor(cam / 30) - 1, fy = Math.floor(camY / 34) - 1;
  for (let i = 0; i < Math.ceil(VW / 30) + 3; i++) for (let j = 0; j < Math.ceil(VH / 34) + 3; j++) {
    const cx = fx + i, cy = fy + j, k = cx * 1.37 + cy * 9.13, hh = hash(k);
    if (hh < .35) continue;
    const x = cx * 30 - cam + hash(k + 1) * 26, y = cy * 34 - camY + hash(k + 2) * 30;
    if (hh > .96) { E(g, 'rgba(0,0,0,.18)', x + 1, y + 1, 3.2, 1.2); E(g, TH.rock[0], x, y, 3, 1.8); E(g, TH.rock[1], x - .6, y - .6, 1.6, .9); }
    else if (hh > .9) { const col = TH.flowers[Math.floor(hash(k + 3) * 4)]; L(g, TH.stem, x, y, x, y - 3, .8); E(g, col, x, y - 3.4, 1.2, 1.2); }
    else if (hh > .86) { const bv = hash(k + 4); E(g, 'rgba(0,0,0,.16)', x + 1, y + 1, 5, 1.6); E(g, TH.bush[0], x - 2, y - 2, 3.4, 2.6); E(g, TH.bush[1], x + 2, y - 2.6, 3.6, 2.8); E(g, TH.bush[2], x, y - 4, 3.2, 2.4); if (bv > .6) { E(g, TH.berry, x - 1, y - 3, .8, .8); E(g, TH.berry, x + 2, y - 4.4, .8, .8); } }
    else if (hh > .83) { R(g, '#d9c9a0', x - .6, y - 2, 1.2, 2); E(g, TH.cap, x, y - 2.4, 2.2, 1.3); E(g, '#e9d8c0', x - .8, y - 2.6, .5, .4); }
    else if (hh > .8) { E(g, 'rgba(120,90,50,.22)', x, y, 5, 1.8); }
    else { L(g, TH.tuft[0], x, y, x - 1.8, y - 4, .9); L(g, TH.tuft[1], x, y, x + .2, y - 5, .9); L(g, TH.tuft[2], x + .8, y, x + 2.4, y - 3.6, .9); }
  }
}

/* ---- Terreno en losetas: el pasto y los caminos son estáticos, así que se dibujan una vez y luego solo se copian ---- */
const TS_W = 320, TS_H = 240, TILE_MAX = 56, groundTiles = new Map(), roadTiles = new Map();
let roadSig = '', roadFrame = 0, roadDrew = false;
function tileCanvas(i, j, road) {
  const map = road ? roadTiles : groundTiles, k = i + ',' + j;
  let t = map.get(k);
  if (t === 0) return 0;
  if (t) { map.delete(k); map.set(k, t); return t; }               // LRU: lo usado va al final
  const cvT = mkCanvas(TS_W * 2, TS_H * 2), cx = cvT.getContext('2d'), keep = g;
  cx.imageSmoothingEnabled = true; cx.scale(2, 2);
  g = cx;
  roadDrew = false;
  try { if (road) drawRoads(i * TS_W, j * TS_H, TS_W, TS_H); else drawBG(i * TS_W, j * TS_H, TS_W, TS_H, true); } finally { g = keep; }
  if (road && !roadDrew) { map.set(k, 0); while (map.size > TILE_MAX) map.delete(map.keys().next().value); return 0; }   // loseta sin caminos: no se vuelve a dibujar
  map.set(k, cvT);
  while (map.size > TILE_MAX) map.delete(map.keys().next().value);
  return cvT;
}
function roadSignature() {                                        // cambia solo cuando aparece/desaparece un edificio con camino
  let s = '';
  for (const castle of S.blds) {
    if (castle.type !== 'castle' || castle.hp <= 0 || fogStateAt(castle.x, castle.y) === 0) continue;
    s += 'c' + castle.id + ':';
    for (const b of S.blds) if (b !== castle && b.team === castle.team && b.hp > 0 && b.type !== 'wall' && b.type !== 'gate' && b.type !== 'tower' && fogStateAt(b.x, b.y) !== 0) s += b.id + ',';
  }
  return s;
}
function drawGround(cam, camY, VW, VH) {
  if (S.mode === 'play' && (roadFrame++ % 12 === 0)) { const sg = roadSignature(); if (sg !== roadSig) { roadSig = sg; roadTiles.clear(); } }
  const i0 = Math.floor(cam / TS_W), i1 = Math.floor((cam + VW) / TS_W), j0 = Math.floor(camY / TS_H), j1 = Math.floor((camY + VH) / TS_H);
  const ov = S.zoom === 1 ? 0 : .5;     // a zoom 1 las losetas encajan exactas; con otro zoom se solapan medio punto para evitar rendijas
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) g.drawImage(tileCanvas(i, j, false), i * TS_W - cam, j * TS_H - camY, TS_W + ov, TS_H + ov);
  if (S.mode === 'play') for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const t = tileCanvas(i, j, true); if (t) g.drawImage(t, i * TS_W - cam, j * TS_H - camY, TS_W + ov, TS_H + ov); }
}
function drawPlateaus(cam, camY, VW, VH) {
  for (const p of PLATEAUS) {
    const x = p.x - cam, y = p.y;
    if (x + p.rx < 0 || x - p.rx > VW || y + p.ry + 40 < camY || y - p.ry - 40 > camY + VH) continue;
    E(g, 'rgba(0,0,0,.28)', x + 6, y + 18, p.rx + 5, p.ry + 4);
    E(g, '#5d5a52', x, y + 11, p.rx, p.ry);
    E(g, '#8d897d', x, y, p.rx, p.ry);
    E(g, TH.plateau, x, y - 2, p.rx * .82, p.ry * .8);
    for (let i = 0; i < 46; i++) {
      const a = i / 46 * TAU, rx = x + Math.cos(a) * p.rx * .91, ry = y + Math.sin(a) * p.ry * .9;
      if (Math.abs(rx - x) < RAMP_HALF + 6) continue;
      const s = 7 + hash(i + p.x) * 6;
      E(g, '#6b675d', rx, ry + 2, s, s * .65); E(g, '#aaa697', rx - 2, ry - 1, s * .65, s * .4);
    }
    for (const side of [-1, 1]) {
      const y0 = y + side * p.ry * .62, y1 = y + side * (p.ry + 16);
      P(g, '#b99a65', [x - RAMP_HALF * .7, y0, x + RAMP_HALF * .7, y0, x + RAMP_HALF, y1, x - RAMP_HALF, y1]);
      for (let k = 1; k < 4; k++) { const ly = y0 + (y1 - y0) * k / 4; L(g, '#8f7347', x - RAMP_HALF * .7, ly, x + RAMP_HALF * .7, ly, 1.2); }
    }
  }
}
function drawRiverAndBridges(cam, camY, VW, VH) {
  drawPlateaus(cam, camY, VW, VH);
  if (cam + VW < 1150 || cam > 2050) return;
  const step = 28;
  const y0 = Math.floor((camY - 40) / step) * step;
  const y1 = camY + VH + 60;

  // Orillas de tierra húmeda y arena
  g.beginPath();
  for (let y = y0; y <= y1; y += step) {
    const sx = riverCenterX(y) - cam - 82;
    if (y === y0) g.moveTo(sx, y); else g.lineTo(sx, y);
  }
  for (let y = y1; y >= y0; y -= step) {
    const sx = riverCenterX(y) - cam + 82;
    g.lineTo(sx, y);
  }
  g.closePath();
  g.fillStyle = TH.bank;
  g.fill();

  // Cauce principal del río
  g.beginPath();
  for (let y = y0; y <= y1; y += step) {
    const sx = riverCenterX(y) - cam - 66;
    if (y === y0) g.moveTo(sx, y); else g.lineTo(sx, y);
  }
  for (let y = y1; y >= y0; y -= step) {
    const sx = riverCenterX(y) - cam + 66;
    g.lineTo(sx, y);
  }
  g.closePath();
  g.fillStyle = TH.water[0];
  g.fill();

  // Corriente central más clara y reflejos animados
  g.beginPath();
  for (let y = y0; y <= y1; y += step) {
    const sx = riverCenterX(y) - cam - 38;
    if (y === y0) g.moveTo(sx, y); else g.lineTo(sx, y);
  }
  for (let y = y1; y >= y0; y -= step) {
    const sx = riverCenterX(y) - cam + 38;
    g.lineTo(sx, y);
  }
  g.closePath();
  g.fillStyle = TH.water[1];
  g.fill();

  g.strokeStyle = TH.water[2];
  g.lineWidth = 1.4;
  const flow = (S.time * 24) % 40;
  for (let y = y0; y <= y1; y += 40) {
    const wy = y + flow;
    const rx = riverCenterX(wy) - cam;
    L(g, 'rgba(185,235,255,.32)', rx - 18, wy, rx - 14, wy + 16, 1.2);
    L(g, 'rgba(185,235,255,.26)', rx + 14, wy + 8, rx + 18, wy + 24, 1.2);
  }

  // Puentes tácticos de madera y piedra
  for (const by of BRIDGES_Y) {
    if (by < camY - 120 || by > camY + VH + 120) continue;
    const bx = riverCenterX(by) - cam;
    const bw = 186, bh = BRIDGE_HALF_H * 2;
    R(g, 'rgba(0,0,0,.35)', bx - bw / 2, by - bh / 2 + 5, bw, bh);
    R(g, '#7c532b', bx - bw / 2, by - bh / 2, bw, bh);
    for (let px = bx - bw / 2 + 6; px < bx + bw / 2 - 4; px += 10) {
      R(g, '#9a6b3d', px, by - bh / 2 + 3, 7, bh - 6);
      L(g, '#4f3217', px, by - bh / 2 + 3, px, by + bh / 2 - 3, 1);
    }
    R(g, '#5a3a1a', bx - bw / 2, by - bh / 2, bw, 5);
    R(g, '#5a3a1a', bx - bw / 2, by + bh / 2 - 5, bw, 5);
    for (let px = bx - bw / 2 + 8; px <= bx + bw / 2 - 8; px += 28) {
      R(g, '#c9a469', px - 2, by - bh / 2 - 3, 4, 7);
      R(g, '#c9a469', px - 2, by + bh / 2 - 4, 4, 7);
    }
  }
}
let fogCv = null, fogFrame = 0, fogDirty = true;
function drawWorldFog(cam, camY, VW, VH) {
  if (!fogGrid) return;
  // Una celda = un píxel; al ampliarlo con suavizado los bordes quedan difuminados como neblina
  if (!fogCv) fogCv = mkCanvas(FOG_N, FOG_N);
  const x = fogCv.getContext('2d');
  if ((fogFrame++ % 6) === 0 || fogDirty) { fogDirty = false;           // la niebla cambia despacio: se rehace solo cada 6 cuadros
  const img = x.createImageData(FOG_N, FOG_N);
  for (let r = 0; r < FOG_N; r++) for (let c = 0; c < FOG_N; c++) {
    const i = (r * FOG_N + c) * 4, st = fogGrid[r][c];
    img.data[i] = 14; img.data[i + 1] = 20; img.data[i + 2] = 28;
    img.data[i + 3] = st === 2 ? 0 : st === 0 ? 255 : 125;
  }
  x.putImageData(img, 0, 0); }
  g.save(); g.imageSmoothingEnabled = true;
  g.drawImage(fogCv, -cam, 0, FOG_N * FOG_TILE, FOG_N * FOG_TILE);
  g.restore();
}
function postFX() {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const w = cv.width, h = cv.height;
  let gr = g.createRadialGradient(w * .5, h * .46, h * .35, w * .5, h * .5, h * .95); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(8,16,6,.36)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  gr = g.createLinearGradient(0, 0, w * .7, h); gr.addColorStop(0, 'rgba(255,240,190,.10)'); gr.addColorStop(.5, 'rgba(255,240,190,0)'); gr.addColorStop(1, 'rgba(20,30,70,.08)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h); g.restore();
}
function drawWorld() {
  const z = S.zoom, VW = W / z, VH = H / z, cam = Math.round(S.cam), camY = Math.round(S.camY);
  S.atkM = attackTargets(); S.hovFoe = null;
  if (S.mode === 'play' && !S.placing && mx >= 0 && my < PANEL && !inMini(mx, my) && S.sel.some(e => e.kind === 'u' && e.team === S.cur)) { const h = pick(sx2w(mx), sy2w(my)); if (h && h.team !== undefined && foe(h.team, S.cur) && h.hp > 0) S.hovFoe = h; }
  g.save(); g.scale(2 * z, 2 * z);
  drawGround(cam, camY, VW, VH);
  g.save(); g.translate(0, -camY);
  drawRiverAndBridges(cam, camY, VW, VH);

  // Borde visual del mapa cuadrado
  g.strokeStyle = 'rgba(201,162,74,.45)';
  g.lineWidth = 3;
  g.strokeRect(20 - cam, B0 - 10, WORLD - 40, B1 - B0 + 20);

  drawAttackGround(g, cam);
  for (const f of S.fx) if (f.mk) {
    const k = f.t / f.life;
    if (f.zs) { const fa = 1 - k; g.strokeStyle = 'rgba(190,255,140,' + fa + ')'; g.lineWidth = 1.5; for (let i = 0; i < 3; i++) { const kk = clamp(k * 1.2 - i * .12, 0, 1); g.beginPath(); g.ellipse(f.x - cam, f.y - 14, 8 + kk * 52, 3 + kk * 22, 0, 0, Math.PI * 2); g.stroke(); } continue; }
    if (f.atk && f.tgt) continue;                                  // el marcador sobre un objetivo se dibuja aparte (sigue al objetivo)
    g.strokeStyle = (f.atk ? 'rgba(255,90,60,' : 'rgba(120,255,80,') + (1 - k) + ')'; g.lineWidth = f.atk ? 1.6 : 1;
    g.beginPath(); g.ellipse(f.x - cam, f.y, 10 - 6 * k, 3.5 - 2 * k, 0, 0, Math.PI * 2); g.stroke();
    if (f.atk) { g.beginPath(); g.ellipse(f.x - cam, f.y, 14 - 9 * k, 5 - 3 * k, 0, 0, Math.PI * 2); g.stroke(); }
  }
  for (const k of S.corpses) {
    if (fogStateAt(k.x, k.y) === 0) continue;
    if (artReady && ART_SPR[deathKey(k.type)]) { drawCorpseArt(g, k, k.x - cam, k.y); continue; }
    g.save(); g.globalAlpha = clamp(1 - (k.t - 4) / 2, 0, 1);
    g.translate(Math.round(k.x - cam), Math.round(k.y)); g.rotate(-Math.min(1, k.t * 4) * (Math.PI / 2) * (k.face < 0 ? -1 : 1));
    drawUnit(g, { type: k.type, team: k.team, face: k.face, anim: 0, moving: false, atk: 0, carry: 0, work: false }, 0, 0, 1, false, true);
    g.restore();
  }
  const items = [];
  for (const r of S.res) {
    if (r.amt <= 0 || r.x <= cam - 40 || r.x >= cam + VW + 40 || r.y <= camY - 20 || r.y >= camY + VH + 60) continue;
    if (fogStateAt(r.x, r.y) === 0) continue;
    items.push(r);
  }
  for (const b of S.blds) {
    if (b.x + b.w <= cam - 90 || b.x - b.w >= cam + VW + 90 || b.y + 40 <= camY || b.y - b.h - 10 >= camY + VH) continue;
    if (foe(b.team, S.me) && fogStateAt(b.x, b.y) === 0) continue;
    items.push(b);
  }
  for (const e of S.units) {
    if (e.x <= cam - 30 || e.x >= cam + VW + 30 || e.y <= camY - 20 || e.y >= camY + VH + 60) continue;
    if (foe(e.team, S.me) && fogStateAt(e.x, e.y) !== 2) continue; // Los enemigos solo se ven en visión activa
    items.push(e);
  }
  for (const b of S.blds) if (b.selected && b.rally && b.team === S.cur) items.push({ kind: 'f', x: b.rally.x, y: b.rally.y, team: b.team, b });   // bandera de reunión: solo con el edificio seleccionado
  const sortY = it => (it.kind === 'b' && it.type === 'farm') ? it.y - 30 : it.y;   // el campo es suelo: los granjeros se dibujan encima
  items.sort((a, b) => sortY(a) - sortY(b));
  for (const it of items) {
    const sx = it.x - cam;
    if (it.kind === 'f') continue;
    if (it.kind === 'u') { if (!it.gar) softShadow(g, sx + 2, it.y + .5, (isSiege(it.type) ? 19 : isHorse(it.type) ? 13 : 7.5) * USC(it.type), (isSiege(it.type) ? 4.4 : 3.2) * USC(it.type), .5); }
    else if (it.kind === 'b') { if (it.built) bldShadow(g, it, sx); else softShadow(g, sx, it.y, it.w / 2, 4, .3); }
    else if (it.rtype === 'tree') castShadow(g, treeSprite(it), sx, it.y, .28);
    else if (it.rtype === 'animal') softShadow(g, sx + 2, it.y + .5, 9, 3, .45);
    else castShadow(g, mineSprite(it), sx, it.y, .30);
  }
  for (const it of items) {
    const sx = it.x - cam;
    if (it.kind === 'f') { drawRallyFlag(g, it, sx); continue; }
    if (it.kind === 'u') drawUnit(g, it, sx, it.y, 1, it.selected, true);
    else if (it.kind === 'b') {
      if (it.selected) { g.strokeStyle = '#7dff4a'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(sx, it.y + 2, it.w / 2 + 6, 5, 0, 0, TAU); g.stroke(); }
      if (it.built) {
        drawBldSprite(g, it, sx, it.y);
        if (it.type === 'cabin' && !artReady) { const tm = S.time; E(g, 'rgba(235,235,235,.5)', sx - 9 + Math.sin(tm * 1.3) * 1.5, it.y - 43 - (tm * 6 % 8), 2.6, 2); }
        if (it.flash > 0) { g.save(); g.globalAlpha = Math.min(.5, it.flash * 2); g.globalCompositeOperation = 'lighter'; drawBldSprite(g, it, sx, it.y); g.restore(); }
      } else drawBldConstruct(g, it, sx);
    } else if (it.rtype === 'tree') {
      const sp = treeSprite(it); g.save(); g.translate(sx, it.y); if (it.shake) g.transform(1, 0, Math.sin(it.shake * 60) * .05, 1, 0, 0);
      g.drawImage(sp.cv, -sp.ox, -sp.oy, sp.cv.width / SPS, sp.cv.height / SPS); g.restore();
    } else if (it.rtype === 'animal') {
      if (it.dead) drawAnimal(g, sx, it.y, it.face, it.dead, it.fall, it.id % 3);
      else { const sp = animalSprite(it); g.save(); g.translate(sx, it.y); if (it.face < 0) g.scale(-1, 1); g.drawImage(sp.cv, -sp.ox, -sp.oy, sp.cv.width / SPS, sp.cv.height / SPS); g.restore(); }
    } else if (it.rtype === 'farm') { /* la granja se dibuja como edificio */
    } else { const sp = mineSprite(it); g.drawImage(sp.cv, sx - sp.ox, it.y - sp.oy, sp.cv.width / SPS, sp.cv.height / SPS); }
  }
  if (S.sel.some(e => e.kind === 'u' && isCiv(e.type))) {
    const aura = (r, a) => {
      const sx = r.x - cam, col = AURA[r.rtype], tree = r.rtype === 'tree';
      const cy = tree ? r.y - 16 : r.y - 9, rx = tree ? 15 : 17, ry = tree ? 25 : 14, pulse = .75 + .25 * Math.sin(S.time * 8);
      g.fillStyle = 'rgba(' + col + ',' + (.22 * a * pulse) + ')'; g.beginPath(); g.ellipse(sx, cy, rx, ry, 0, 0, 7); g.fill();
      g.strokeStyle = 'rgba(' + col + ',' + (.95 * a) + ')'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(sx, cy, rx, ry, 0, 0, 7); g.stroke();
    };
    const marks = new Set();
    for (const e of S.sel) if (e.kind === 'u' && e.ord && e.ord.t === 'gather' && e.ord.r && e.ord.r.amt > 0) marks.add(e.ord.r);
    marks.forEach(r => aura(r, .55));
    if (mx >= 0 && my < PANEL && !inMini(mx, my)) { const hov = pickRes(sx2w(mx), sy2w(my)); if (hov) aura(hov, 1); }
  }
  for (const it of items) {
    if (it.kind === 'r' || it.kind === 'f') continue;
    if (!(it.selected || it.hp < it.maxhp || S.atkM.has(it) || it === S.hovFoe)) continue;
    const sx = it.x - cam, w = it.kind === 'b' ? 40 : 14 * USC(it.type), top = it.kind === 'b' ? it.y - it.h - 6 : it.y - unitTop(it.type);
    R(g, '#111', sx - w / 2 - 1, top - 1, w + 2, 4); R(g, it.team === S.cur ? '#52d23a' : !foe(it.team, S.me) ? '#f0a830' : '#e04040', sx - w / 2, top, w * clamp(it.hp / it.maxhp, 0, 1), 2);
  }
  drawAttackArrows(g, cam);
  for (const p of S.projs) {
    if (fogStateAt(p.x, p.y) === 0) continue;
    const x = p.x - cam, dx = p.x - p.px, dy = p.y - p.py, l = Math.hypot(dx, dy) || 1;
    if (p.acid) { E(g, 'rgba(0,0,0,.2)', x, p.sy + (p.e.y - p.sy) * Math.min(1, p.t), 2.4, 1); L(g, 'rgba(124,207,58,.55)', x - dx / l * 5, p.y - dy / l * 5, x, p.y, 1.6); E(g, '#3d7a1c', x, p.y, 3, 3); E(g, '#7ccf3a', x - .3, p.y - .3, 2.2, 2.2); E(g, '#c9ff8a', x - .9, p.y - 1, .9, .8); }
    else if (p.rock) { E(g, 'rgba(0,0,0,.25)', x, p.sy + (p.e.y - p.sy) * Math.min(1, p.t), 3, 1.3); E(g, '#6e7280', x, p.y, 3.2, 3.2); E(g, '#9aa0ae', x - 1, p.y - 1, 1.3, 1.3); }
    else { L(g, '#efe2b8', x - dx / l * 5, p.y - dy / l * 5, x, p.y, 1); R(g, '#555', x, p.y, 1, 1); }
  }
  for (const f of S.fx) if (!f.mk && fogStateAt(f.x, f.y) > 0) { g.globalAlpha = clamp(1 - f.t / f.life, 0, 1); R(g, f.c, f.x - cam, f.y, 2, 2); g.globalAlpha = 1; }
  g.font = 'bold 9px Georgia, serif'; g.textBaseline = 'alphabetic';
  for (const t of S.texts) {
    const x = Math.round(t.x - cam), y = Math.round(t.y - t.t * 18); g.globalAlpha = clamp(1.4 - t.t, 0, 1);
    g.lineWidth = 2; g.strokeStyle = '#1a1a1a'; g.fillStyle = '#fff'; g.strokeText(t.s, x - 14, y); g.fillText(t.s, x - 14, y);
    if (t.icon === 'mine') { E(g, '#ffd34a', x + 6, y - 3, 3.5, 3.5); E(g, '#fff3b0', x + 5, y - 4, 1, 1); }
    else if (t.icon === 'stone') { E(g, '#2a2d36', x + 6, y - 3, 4.4, 3.6); E(g, '#9aa1b0', x + 6, y - 3.2, 3.6, 2.9); E(g, '#c9cfdb', x + 5, y - 4.1, 1.5, 1); E(g, '#7b8190', x + 7.6, y - 2, 1.3, 1); }
    else if (t.icon === 'meat' || t.icon === 'farm' || t.icon === 'animal') { E(g, '#2a1410', x + 5.6, y - 3.4, 4.4, 3.4); E(g, '#c4492f', x + 5.4, y - 3.6, 3.7, 2.8); E(g, '#e8795c', x + 4.4, y - 4.5, 1.5, 1); R(g, '#f1e8d0', x + 8.4, y - 4.6, 3.6, 1.6); E(g, '#f1e8d0', x + 12.2, y - 5.3, 1, 1); E(g, '#f1e8d0', x + 12.2, y - 3.6, 1, 1); }
    else { R(g, '#5e3a18', x + 2, y - 6, 9, 5); R(g, '#d9b27a', x + 9, y - 6, 2, 5); R(g, '#8a5a2b', x + 2, y - 5, 7, 1); }
    g.globalAlpha = 1;
  }
  if (S.placing === 'wall' || S.placing === 'gate') { if (mx >= 0 && my < PANEL) drawWallPreview(cam); }
  else if (S.placing && BDEF[S.placing] && mx >= 0 && my < PANEL) {
    const d = BDEF[S.placing], [wx, wy] = snapWall(S.placing, clamp(sx2w(mx), 60, WORLD - 60), clamp(sy2w(my), B0 + 24, B1 - 4)), ok = canPlace(S.placing, wx, wy);
    g.save(); g.globalAlpha = .7; drawBldSprite(g, { type: S.placing, team: S.me, built: true, flash: 0, w: d.w, h: d.h, prog: 1, wood: !!S.placeWood }, wx - cam, wy);
    g.globalAlpha = .3; R(g, ok ? '#40ff40' : '#ff3030', wx - cam - d.w / 2, wy - d.h, d.w, d.h); g.restore();
  }
  if (S.mode !== 'menu') drawWorldFog(cam, camY, VW, VH);
  g.restore(); g.restore();
  postFX();
}
function drawRallyFlag(g, f, sx) {                 // bandera del punto de reunión (se ve mientras el edificio esté seleccionado)
  const cam = Math.round(S.cam), t = S.time, y = f.y, T = TC(f.team), bx = f.b.x - cam, by = f.b.y;
  g.save(); g.setLineDash([3, 5]); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(bx, by + 2); g.lineTo(sx, y); g.stroke(); g.restore();
  g.strokeStyle = 'rgba(255,255,255,' + (.28 + .14 * Math.sin(t * 4)) + ')'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(sx, y + 1, 11 + Math.sin(t * 4) * 1.4, 4.4, 0, 0, 7); g.stroke();
  softShadow(g, sx + 3, y + .6, 9, 2.8, .5);
  E(g, '#6f6b62', sx, y, 4.6, 1.9); E(g, '#9a968a', sx - 1.2, y - .7, 2.8, 1.1);
  L(g, '#4a3220', sx, y, sx, y - 27, 1.7); L(g, '#9a6a38', sx - .5, y - 1, sx - .5, y - 26, .6);
  const n = 6, w = 17, hg = 10, top = [], bot = [];
  for (let i = 0; i <= n; i++) { const px = sx + 1 + i * w / n, off = Math.sin(t * 6 + i * .9) * (i / n) * 2.4; top.push(px, y - 26 + off); bot.unshift(px, y - 26 + hg - i * .35 + off); }
  const ex = top[top.length - 2], ty = top[top.length - 1], by2 = bot[1];
  P(g, T.t, top.concat([ex - 4, (ty + by2) / 2], bot));
  const hi = []; for (let i = n; i >= 0; i--) hi.push(top[i * 2], top[i * 2 + 1] + 2.8 - i * .2);
  P(g, T.a, top.concat([ex - 1.6, ty + 2.6], hi));
  g.strokeStyle = T.d; g.lineWidth = .8; g.beginPath(); for (let i = 0; i < bot.length; i += 2) i ? g.lineTo(bot[i], bot[i + 1]) : g.moveTo(bot[i], bot[i + 1]); g.stroke();
  E(g, GOLD, sx + 5.5, y - 21, 1.5, 1.5); E(g, GOLD, sx, y - 27.5, 1.7, 1.7); E(g, '#fff3b0', sx - .5, y - 28, .6, .6);
}

/* ---------- avisos de ataque: qué enemigo estoy atacando ---------- */
function attackTargets() {            // objetivo -> { n: cuántas unidades seleccionadas lo atacan, manual: lo ordené yo }
  const m = new Map();
  for (const u of S.sel) if (u.kind === 'u' && u.team === S.cur && u.ord && u.ord.t === 'attack' && u.ord.e && u.ord.e.hp > 0) {
    const p = m.get(u.ord.e) || { n: 0, manual: false }; p.n++; if (!u.ord.auto) p.manual = true; m.set(u.ord.e, p);
  }
  return m;
}
function atkRad(e) { return e.kind === 'b' ? [Math.max(14, e.w / 2 + 4), Math.max(5, e.h * .12)] : [(isSiege(e.type) ? 20 : isHorse(e.type) ? 13 : 9) * USC(e.type), (isSiege(e.type) ? 5 : 3.6) * USC(e.type)]; }
function atkTop(e) { return e.kind === 'b' ? e.y - e.h - 8 : e.y - unitTop(e.type) - 2; }
function drawAttackGround(g, cam) {   // anillo rojo bajo cada objetivo (y tenue bajo el enemigo señalado por el cursor)
  const pul = .6 + .4 * Math.sin(S.time * 7);
  S.atkM.forEach((info, e) => {
    if (fogStateAt(e.x, e.y) === 0) return;
    const [rx, ry] = atkRad(e), x = e.x - cam, y = e.y + (e.kind === 'b' ? 1 : 2);
    g.fillStyle = 'rgba(255,50,30,' + (.16 + .12 * pul) + ')'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,90,60,' + (.7 + .3 * pul) + ')'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.stroke();
  });
  if (S.hovFoe && !S.atkM.has(S.hovFoe)) {
    const e = S.hovFoe, [rx, ry] = atkRad(e); g.save(); g.setLineDash([3, 3]); g.strokeStyle = 'rgba(255,110,80,.85)'; g.lineWidth = 1.3; g.beginPath(); g.ellipse(e.x - cam, e.y + 2, rx, ry, 0, 0, 7); g.stroke(); g.restore();
  }
}
function arrowDown(g, x, y, s, col) {
  P(g, '#1a0805', [x - 5.6 * s, y - 1.2 * s, x + 5.6 * s, y - 1.2 * s, x, y + 8.8 * s]);
  P(g, col, [x - 4.2 * s, y, x + 4.2 * s, y, x, y + 6.6 * s]); P(g, 'rgba(255,255,255,.45)', [x - 4.2 * s, y, x - 1 * s, y, x - 2.4 * s, y + 2.8 * s]);
}
function drawAttackArrows(g, cam) {   // flecha roja que rebota sobre el objetivo; más grande y con destello cuando acabas de dar la orden
  S.atkM.forEach((info, e) => {
    if (fogStateAt(e.x, e.y) === 0 || !info.manual) return;
    arrowDown(g, e.x - cam, atkTop(e) - 9 + Math.sin(S.time * 8) * 2, 1, '#ff4630');
  });
  for (const f of S.fx) if (f.mk && f.atk && f.tgt) {
    const e = f.tgt, k = f.t / f.life; if (e.hp <= 0 || fogStateAt(e.x, e.y) === 0) continue;
    const [rx, ry] = atkRad(e), x = e.x - cam, y = e.y + 2, a = 1 - k;
    g.strokeStyle = 'rgba(255,230,200,' + a + ')'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, rx * (1.9 - .9 * k), ry * (1.9 - .9 * k), 0, 0, 7); g.stroke();
    g.strokeStyle = 'rgba(255,70,45,' + a + ')'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y, rx * (1.4 - .4 * k), ry * (1.4 - .4 * k), 0, 0, 7); g.stroke();
    const top = atkTop(e), bob = Math.abs(Math.sin(f.t * 14)) * 5 * (1 - k);
    g.globalAlpha = clamp(1.6 - k * 1.6, 0, 1); arrowDown(g, x, top - 13 - bob, 1.5, '#ff2a14'); g.globalAlpha = 1;
  }
}
