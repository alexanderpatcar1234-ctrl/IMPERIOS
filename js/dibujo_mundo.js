'use strict';
/* ---------------- dibujo: escenario, río, puentes y niebla ---------------- */
function drawBG(cam, camY, VW, VH) {
  const grd = g.createLinearGradient(0, 0, 0, VH); grd.addColorStop(0, '#7cc24c'); grd.addColorStop(.55, '#5ba53b'); grd.addColorStop(1, '#3f862a');
  g.fillStyle = grd; g.fillRect(0, 0, VW, VH);
  const bx = Math.floor(cam / 260) - 1, by = Math.floor(camY / 180) - 1;
  for (let i = 0; i < Math.ceil(VW / 260) + 3; i++) for (let j = 0; j < Math.ceil(VH / 180) + 3; j++) {
    const cx = bx + i, cy = by + j, hh = hash(cx * 7.31 + cy * 13.7);
    const x = cx * 260 - cam + hash(cx * 3.1 + cy) * 200, y = cy * 180 - camY + hash(cy * 5.3 + cx) * 140, r = 70 + hash(cx + cy * 9.1) * 110;
    g.fillStyle = hh > .5 ? 'rgba(210,240,130,.10)' : 'rgba(18,70,30,.12)'; g.beginPath(); g.ellipse(x, y, r, r * .45, 0, 0, TAU); g.fill();
  }
  const fx = Math.floor(cam / 30) - 1, fy = Math.floor(camY / 34) - 1;
  for (let i = 0; i < Math.ceil(VW / 30) + 3; i++) for (let j = 0; j < Math.ceil(VH / 34) + 3; j++) {
    const cx = fx + i, cy = fy + j, k = cx * 1.37 + cy * 9.13, hh = hash(k);
    if (hh < .35) continue;
    const x = cx * 30 - cam + hash(k + 1) * 26, y = cy * 34 - camY + hash(k + 2) * 30;
    if (hh > .96) { E(g, 'rgba(0,0,0,.18)', x + 1, y + 1, 3.2, 1.2); E(g, '#8d9088', x, y, 3, 1.8); E(g, '#b5b8b0', x - .6, y - .6, 1.6, .9); }
    else if (hh > .9) { const col = ['#f2d24a', '#f4f0e6', '#e6586a', '#b48ae6'][Math.floor(hash(k + 3) * 4)]; L(g, '#2f7a2a', x, y, x, y - 3, .8); E(g, col, x, y - 3.4, 1.2, 1.2); }
    else { L(g, '#2c6a22', x, y, x - 1.8, y - 4, .9); L(g, '#3d8a2e', x, y, x + .2, y - 5, .9); L(g, '#69b647', x + .8, y, x + 2.4, y - 3.6, .9); }
  }
}
function drawPlateaus(cam, camY, VW, VH) {
  for (const p of PLATEAUS) {
    const x = p.x - cam, y = p.y;
    if (x + p.rx < 0 || x - p.rx > VW || y + p.ry + 40 < camY || y - p.ry - 40 > camY + VH) continue;
    E(g, 'rgba(0,0,0,.28)', x + 6, y + 18, p.rx + 5, p.ry + 4);
    E(g, '#5d5a52', x, y + 11, p.rx, p.ry);
    E(g, '#8d897d', x, y, p.rx, p.ry);
    E(g, '#79ad45', x, y - 2, p.rx * .82, p.ry * .8);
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
  g.fillStyle = '#9e8456';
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
  g.fillStyle = '#266996';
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
  g.fillStyle = '#3685b8';
  g.fill();

  g.strokeStyle = 'rgba(180,235,255,.35)';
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
let fogCv = null;
function drawWorldFog(cam, camY, VW, VH) {
  if (!fogGrid) return;
  // Una celda = un píxel; al ampliarlo con suavizado los bordes quedan difuminados como neblina
  if (!fogCv) fogCv = mkCanvas(FOG_N, FOG_N);
  const x = fogCv.getContext('2d'), img = x.createImageData(FOG_N, FOG_N);
  for (let r = 0; r < FOG_N; r++) for (let c = 0; c < FOG_N; c++) {
    const i = (r * FOG_N + c) * 4, st = fogGrid[r][c];
    img.data[i] = 14; img.data[i + 1] = 20; img.data[i + 2] = 28;
    img.data[i + 3] = st === 2 ? 0 : st === 0 ? 255 : 125;
  }
  x.putImageData(img, 0, 0);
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
  g.save(); g.scale(2 * z, 2 * z);
  drawBG(cam, camY, VW, VH);
  g.save(); g.translate(0, -camY);
  drawRiverAndBridges(cam, camY, VW, VH);

  // Borde visual del mapa cuadrado
  g.strokeStyle = 'rgba(201,162,74,.45)';
  g.lineWidth = 3;
  g.strokeRect(20 - cam, B0 - 10, WORLD - 40, B1 - B0 + 20);

  for (const f of S.fx) if (f.mk) {
    const k = f.t / f.life; g.strokeStyle = 'rgba(120,255,80,' + (1 - k) + ')'; g.lineWidth = 1;
    g.beginPath(); g.ellipse(f.x - cam, f.y, 10 - 6 * k, 3.5 - 2 * k, 0, 0, Math.PI * 2); g.stroke();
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
  items.sort((a, b) => a.y - b.y);
  for (const it of items) {
    const sx = it.x - cam;
    if (it.kind === 'u') { if (!it.gar) softShadow(g, sx + 2, it.y + .5, (isSiege(it.type) ? 19 : isHorse(it.type) ? 13 : 7.5) * USC(it.type), (isSiege(it.type) ? 4.4 : 3.2) * USC(it.type), .5); }
    else if (it.kind === 'b') { if (it.built) bldShadow(g, it, sx); else softShadow(g, sx, it.y, it.w / 2, 4, .3); }
    else if (it.rtype === 'tree') castShadow(g, treeSprite(it), sx, it.y, .28);
    else if (it.rtype === 'animal') softShadow(g, sx + 2, it.y + .5, 9, 3, .45);
    else castShadow(g, mineSprite(it), sx, it.y, .30);
  }
  for (const it of items) {
    const sx = it.x - cam;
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
      if (it.dead) drawAnimal(g, sx, it.y, it.face, it.dead, it.fall);
      else { const sp = animalSprite(); g.save(); g.translate(sx, it.y); if (it.face < 0) g.scale(-1, 1); g.drawImage(sp.cv, -sp.ox, -sp.oy, sp.cv.width / SPS, sp.cv.height / SPS); g.restore(); }
    } else { const sp = mineSprite(it); g.drawImage(sp.cv, sx - sp.ox, it.y - sp.oy, sp.cv.width / SPS, sp.cv.height / SPS); }
  }
  if (S.sel.some(e => e.kind === 'u' && e.type === 'villager')) {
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
    if (it.kind === 'r') continue;
    if (!(it.selected || it.hp < it.maxhp)) continue;
    const sx = it.x - cam, w = it.kind === 'b' ? 40 : 14 * USC(it.type), top = it.kind === 'b' ? it.y - it.h - 6 : it.y - unitTop(it.type);
    R(g, '#111', sx - w / 2 - 1, top - 1, w + 2, 4); R(g, it.team === S.cur ? '#52d23a' : !foe(it.team, S.me) ? '#f0a830' : '#e04040', sx - w / 2, top, w * clamp(it.hp / it.maxhp, 0, 1), 2);
  }
  for (const p of S.projs) {
    if (fogStateAt(p.x, p.y) === 0) continue;
    const x = p.x - cam, dx = p.x - p.px, dy = p.y - p.py, l = Math.hypot(dx, dy) || 1;
    if (p.rock) { E(g, 'rgba(0,0,0,.25)', x, p.sy + (p.e.y - p.sy) * Math.min(1, p.t), 3, 1.3); E(g, '#6e7280', x, p.y, 3.2, 3.2); E(g, '#9aa0ae', x - 1, p.y - 1, 1.3, 1.3); }
    else { L(g, '#efe2b8', x - dx / l * 5, p.y - dy / l * 5, x, p.y, 1); R(g, '#555', x, p.y, 1, 1); }
  }
  for (const f of S.fx) if (!f.mk && fogStateAt(f.x, f.y) > 0) { g.globalAlpha = clamp(1 - f.t / f.life, 0, 1); R(g, f.c, f.x - cam, f.y, 2, 2); g.globalAlpha = 1; }
  g.font = 'bold 9px Georgia, serif'; g.textBaseline = 'alphabetic';
  for (const t of S.texts) {
    const x = Math.round(t.x - cam), y = Math.round(t.y - t.t * 18); g.globalAlpha = clamp(1.4 - t.t, 0, 1);
    g.lineWidth = 2; g.strokeStyle = '#1a1a1a'; g.fillStyle = '#fff'; g.strokeText(t.s, x - 14, y); g.fillText(t.s, x - 14, y);
    if (t.icon === 'mine') { E(g, '#ffd34a', x + 6, y - 3, 3.5, 3.5); E(g, '#fff3b0', x + 5, y - 4, 1, 1); }
    else { R(g, '#5e3a18', x + 2, y - 6, 9, 5); R(g, '#d9b27a', x + 9, y - 6, 2, 5); R(g, '#8a5a2b', x + 2, y - 5, 7, 1); }
    g.globalAlpha = 1;
  }
  if (S.placing === 'wall' || S.placing === 'gate') { if (mx >= 0 && my < PANEL) drawWallPreview(cam); }
  else if (S.placing && BDEF[S.placing] && mx >= 0 && my < PANEL) {
    const d = BDEF[S.placing], [wx, wy] = snapWall(S.placing, clamp(sx2w(mx), 60, WORLD - 60), clamp(sy2w(my), B0 + 24, B1 - 4)), ok = canPlace(S.placing, wx, wy);
    g.save(); g.globalAlpha = .7; drawBldSprite(g, { type: S.placing, team: S.me, built: true, flash: 0, w: d.w, h: d.h, prog: 1 }, wx - cam, wy);
    g.globalAlpha = .3; R(g, ok ? '#40ff40' : '#ff3030', wx - cam - d.w / 2, wy - d.h, d.w, d.h); g.restore();
  }
  if (S.mode !== 'menu') drawWorldFog(cam, camY, VW, VH);
  g.restore(); g.restore();
  postFX();
}

