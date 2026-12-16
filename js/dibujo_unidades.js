'use strict';
/* ---------------- dibujo: primitivas ---------------- */
const rq = v => Math.round(v * 3) / 3;
function R(c, col, x, y, w, h) { c.fillStyle = col; c.fillRect(rq(x), rq(y), Math.max(1, rq(w)), Math.max(1, rq(h))); }
function L(c, col, x1, y1, x2, y2, w) { c.strokeStyle = col; c.lineWidth = w || 1; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
function E(c, col, x, y, rx, ry) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); }
function P(c, col, p) { c.fillStyle = col; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); }

/* ---------------- dibujo: unidades ---------------- */
let BAKING = false;
const SPS = 3, TAU = Math.PI * 2, sprCache = new Map();
const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const SHD = (() => { const c = mkCanvas(64, 64), x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 1, 32, 32, 31);
  gr.addColorStop(0, 'rgba(0,0,0,.6)'); gr.addColorStop(.55, 'rgba(0,0,0,.28)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return c; })();
function softShadow(c, x, y, rx, ry, a) { c.globalAlpha = a; c.drawImage(SHD, x - rx, y - ry, rx * 2, ry * 2); c.globalAlpha = 1; }
let BAKE_ROMAN = false, ROMAN_DRAW = false;
function romanize(d) {            // edificios romanos: tejados de teja roja y piedra clara y cálida
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 8) continue;
    const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), df = mx - mn, l = (mx + mn) / 2;
    if (df < .06) { d[i] = Math.min(255, d[i] * 1.04 + 3); d[i + 2] = d[i + 2] * .93; continue; }   // piedra gris -> caliza cálida
    const s = df / (1 - Math.abs(2 * l - 1));
    let h = mx === r ? ((g - b) / df + 6) % 6 : mx === g ? (b - r) / df + 2 : (r - g) / df + 4; h *= 60;
    if (s < .22 && h >= 185 && h <= 265 && l > .35) { const v = l * 255; d[i] = Math.min(255, v * 1.05 + 10); d[i + 1] = Math.min(255, v * 1.0 + 4); d[i + 2] = v * .88; continue; }   // piedra azulada -> caliza
    if (s < .22 || l < .1) continue;
    const toRed = (h >= 185 && h <= 265) || (h >= 70 && h <= 155) || (h <= 16 && s > .3 && l < .55) || h >= 345;
    if (!toRed) continue;
    const L2 = Math.min(.62, l * 1.05 + .02), S2 = .62, c2 = (1 - Math.abs(2 * L2 - 1)) * S2, hh = 4 / 60, x = c2 * (1 - Math.abs(hh % 2 - 1)), m = L2 - c2 / 2;
    d[i] = (c2 + m) * 255; d[i + 1] = (x + m) * 255 + 6; d[i + 2] = m * 255 + 4;
  }
}
function bake(key, ox, oy, w, h, drawFn, shadow) {
  const rom = BAKE_ROMAN; BAKE_ROMAN = false;
  let sp = sprCache.get(key); if (sp) return sp;
  const big = mkCanvas(w * SPS, h * SPS), bc = big.getContext('2d');
  bc.scale(SPS, SPS); bc.translate(ox, oy);
  BAKING = true; ROMAN_DRAW = rom; try { drawFn(bc); } finally { BAKING = false; ROMAN_DRAW = false; }
  const W0 = big.width, H0 = big.height, id0 = bc.getImageData(0, 0, W0, H0), d = id0.data;
  if (rom) { romanize(d); bc.putImageData(id0, 0, 0); }
  let x0 = W0, x1 = -1, y0 = H0, y1 = -1;
  for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) if (d[(y * W0 + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) { x0 = y0 = 0; x1 = y1 = 1; }
  const pad = 4, cw = x1 - x0 + 1 + pad * 2, ch = y1 - y0 + 1 + pad * 2, cvs = mkCanvas(cw, ch), c = cvs.getContext('2d');
  c.drawImage(big, x0 - pad, y0 - pad, cw, ch, 0, 0, cw, ch);
  c.globalCompositeOperation = 'source-atop';
  let lg = c.createLinearGradient(pad, 0, cw - pad, 0); lg.addColorStop(0, 'rgba(255,244,214,.22)'); lg.addColorStop(.5, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(18,22,70,.28)');
  c.fillStyle = lg; c.fillRect(0, 0, cw, ch);
  lg = c.createLinearGradient(0, pad, 0, ch - pad); lg.addColorStop(0, 'rgba(255,255,255,.16)'); lg.addColorStop(.5, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(0,0,0,.24)');
  c.fillStyle = lg; c.fillRect(0, 0, cw, ch); c.globalCompositeOperation = 'source-over';
  if (key.charCodeAt(0) === 117) {
    const edge = (dx, dy, col) => { const h = mkCanvas(cw, ch), hc = h.getContext('2d'); hc.drawImage(cvs, 0, 0); hc.globalCompositeOperation = 'destination-out'; hc.drawImage(cvs, dx, dy); hc.globalCompositeOperation = 'source-in'; hc.fillStyle = col; hc.fillRect(0, 0, cw, ch); return h; };
    const hl = edge(1.7, 1.7, 'rgba(255,248,220,.5)'), dk = edge(-1.7, -1.7, 'rgba(10,14,50,.42)');
    c.globalCompositeOperation = 'source-atop'; c.drawImage(hl, 0, 0); c.drawImage(dk, 0, 0); c.globalCompositeOperation = 'source-over';
  }
  const sil = mkCanvas(cw, ch), sc2 = sil.getContext('2d'); sc2.drawImage(cvs, 0, 0); sc2.globalCompositeOperation = 'source-in'; sc2.fillStyle = '#1b120a'; sc2.fillRect(0, 0, cw, ch);
  const out = mkCanvas(cw, ch), o = out.getContext('2d'), r = 1.7;
  for (let a = 0; a < 8; a++) o.drawImage(sil, Math.cos(a * Math.PI / 4) * r, Math.sin(a * Math.PI / 4) * r);
  o.drawImage(cvs, 0, 0);
  sp = { cv: out, ox: (ox * SPS - (x0 - pad)) / SPS, oy: (oy * SPS - (y0 - pad)) / SPS };
  if (shadow) { const sh = mkCanvas(cw, ch), s3 = sh.getContext('2d'); try { s3.filter = 'blur(2px)'; } catch (e) {} s3.drawImage(sil, 0, 0); s3.filter = 'none'; sp.sh = sh; }
  sprCache.set(key, sp); return sp;
}
function castShadow(c, sp, x, y, a) {
  c.save(); c.translate(x, y); c.transform(1, 0, -0.55, -0.26, 0, 0); c.globalAlpha = a;
  c.drawImage(sp.sh, -sp.ox, -sp.oy, sp.cv.width / SPS, sp.cv.height / SPS); c.restore();
}
function unitSprite(e) {
  const mv = !!e.moving, wk = !!e.work, hz = isHorse(e.type);
  const aq = (mv || wk) ? Math.floor(((((e.anim || 0) % TAU) + TAU) % TAU) / TAU * 8) : -1;
  const atkq = e.atk > 0 ? 1 + Math.min(2, Math.floor(e.atk / 0.1)) : 0;
  const wkind = (wk && e.ord && e.ord.t === 'gather') ? (e.ord.kind || '') : '';
  const key = 'u|' + e.type + '|' + e.team + (isRoman(e.team) ? 'R' : '') + '|' + aq + '|' + atkq + '|' + (e.carry > 0 ? (e.carryT || 1) : 0) + '|' + (wk ? 1 : 0) + '|' + (mv ? 1 : 0) + '|' + wkind;
  const sgz = isSiege(e.type), k = USC(e.type);
  return bake(key, (sgz ? 70 : hz ? 70 : 45) * k, (sgz ? 74 : hz ? 80 : 60) * k, (sgz ? 150 : hz ? 160 : 110) * k, (sgz ? 110 : hz ? 100 : 90) * k, c => {
    drawUnitRaw(c, { type: e.type, team: e.team, atk: atkq ? [0, .05, .15, .25][atkq] : 0, carry: e.carry > 0 ? e.carry : 0, carryT: e.carryT, wkind, work: wk, moving: mv, anim: aq >= 0 ? (aq + .5) / 8 * TAU : 0, face: 1 });
  });
}
function bldSprite(b) {
  const d = BDEF[b.type], bigC = b.type === 'castle', open = b.type === 'gate' ? Math.round((b.open || 0) * 4) / 4 : 0;
  const w = bigC ? 260 : b.type === 'tower' ? 200 : d.w + 120, h = bigC ? 210 : b.type === 'tower' ? 250 : d.h + 90;
  BAKE_ROMAN = isRoman(b.team) && b.type !== 'farm' && !b.wood;
  return bake('b|' + b.type + '|' + b.team + (isRoman(b.team) ? 'R' : '') + '|' + ((b.type==='wall'||b.type==='gate') ? 0 : S.pl[b.team].age) + '|' + open + (b.wood ? 'w' : ''), w / 2, h - 16, w, h,
    c => drawBld(c, { type: b.type, team: b.team, built: true, flash: 0, open, w: d.w, h: d.h, prog: 1, wood: b.wood }, 0, 0), true);
}
const TREE_MIX = [0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 2, 0, 1, 3, 0];
function treeSprite(r) { const v = TH.mix[r.id % 16]; return bake('t2|' + v + '|' + Math.round(r.s * 10), 54, 104, 108, 128, c => drawTree(c, 0, 0, r.s * 1.2, 0, v), true); }
function mineSprite(r) { return bake('m|' + r.rtype, 40, 52, 80, 70, c => drawMine(c, 0, 0, r.rtype), true); }
function animalSprite(r) { const v = r ? r.id % 3 : 0; return bake('a|alive|' + v, 40, 48, 80, 70, c => drawAnimal(c, 0, 0, 1, false, 0, v)); }
function drawBldSprite(c, b, sx, sy, sc) {
  if (b.type === 'wall' || b.type === 'gate') { if (b.len) { drawWallPiece(c, b, sx, sy === undefined ? b.y : sy); return; } }
  const art = bldArt(b);
  if (art) { sc = sc || 1; if (sy === undefined) sy = b.y; c.drawImage(art.cv, sx - art.ax * art.s * sc, sy - art.ay * art.s * sc, art.w * art.s * sc, art.h * art.s * sc); return; }
  drawBldProc(c, b, sx, sy, sc);
}
function drawBldProc(c, b, sx, sy, sc) {
  sc = sc || 1; if (sy === undefined) sy = b.y;
  const sp = bldSprite(b); c.drawImage(sp.cv, sx - sp.ox * sc, sy - sp.oy * sc, sp.cv.width / SPS * sc, sp.cv.height / SPS * sc);
}
const ART_SPR = {}; let artReady = false;
const TEAMHUE = [null, 356, 28, 125, 278, 185];
function recolorCanvas(cv, toHue, satMul) {
  const c = cv.getContext('2d'), id = c.getImageData(0, 0, cv.width, cv.height), d = id.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 8) continue;
    const r = d[i] / 255, g2 = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, g2, b), mn = Math.min(r, g2, b), df = mx - mn;
    if (df < .14 || mx < .1 || b < r || b < g2) continue;
    let h = ((r - g2) / df + 4) * 60; if (h < 190 || h > 265) continue;
    const s = Math.min(1, (df / mx) * satMul), v = mx, nh = (((toHue + (h - 228) * .4) % 360) + 360) % 360;
    const cc = v * s, hp = nh / 60, x = cc * (1 - Math.abs(hp % 2 - 1)); let rr = 0, gg = 0, bb = 0;
    if (hp < 1) { rr = cc; gg = x; } else if (hp < 2) { rr = x; gg = cc; } else if (hp < 3) { gg = cc; bb = x; } else if (hp < 4) { gg = x; bb = cc; } else if (hp < 5) { rr = x; bb = cc; } else { rr = cc; bb = x; }
    const m = v - cc; d[i] = (rr + m) * 255; d[i + 1] = (gg + m) * 255; d[i + 2] = (bb + m) * 255;
  }
  c.putImageData(id, 0, 0);
}
function loadArt() {
  const A = window.ART; if (!A) return;
  const keys = Object.keys(A.data); let left = keys.length;
  keys.forEach(k => {
    const im = new Image();
    im.onload = () => {
      const m = A.meta[k];
      ART_SPR[k] = TEAMHUE.map((_, i) => i).map(t => { const cvs = mkCanvas(im.width, im.height); cvs.getContext('2d').drawImage(im, 0, 0);
        if (TEAMHUE[t] !== null) { try { recolorCanvas(cvs, TEAMHUE[t], t === 2 ? 1.05 : 1); } catch (e) {} }
        return { cv: cvs, w: m.w, h: m.h, ax: m.ax, ay: m.ay, s: m.s }; });
      if (--left === 0) artReady = true;
    };
    im.onerror = () => { left--; };
    im.src = A.data[k];
  });
}
const UART = { villager: 'v_idle', sword: 'sword', spear: 'spear', swordsman: 'swordsman', hoplite: 'hoplite', general: 'general', archer: 'archer', archer2: 'archer2', archer3: 'archer3', archer4: 'archer4', scout: 'scout', cavalry: 'cavalry', knight: 'knight', lancer: 'lancer', cataphract: 'cataphract' };
function unitArt(type, key) { const a = ART_SPR[key || UART[type]]; return a || null; }
function unitTop(type) { if (ZTOP[type]) return ZTOP[type] * USC(type); const a = artReady && unitArt(type); return a ? a[0].ay * a[0].s + 3 : (isSiege(type) ? (type === 'ram' ? 48 : type === 'catapult' ? 68 : 70) : (isHorse(type) ? 43 : 35)) * USC(type); }
function unitHW(type) { if (ZHW[type]) return ZHW[type] * USC(type); const a = artReady && unitArt(type); return a ? Math.max(7, a[0].w * a[0].s * .3) : (isSiege(type) ? 22 : (isHorse(type) ? 11 : 7)) * USC(type); }
function deathKey(t) { return t === 'villager' ? 'v_death' : ARCHERS.includes(t) ? 'archer_death' : isHorse(t) ? 'cav_death' : t + '_death'; }
function drawUnit(c, e, x, y, sc, ring, noShadow) {
  if (!artReady || !unitArt(e.type)) { drawUnitProc(c, e, x, y, sc, ring, noShadow); return; }
  sc = sc || 1; const t = e.type, mv = !!e.moving, an = e.anim || 0, atk = e.atk > 0 ? Math.sin(clamp(e.atk / .3, 0, 1) * Math.PI) : 0, hz = isHorse(t);
  let key = UART[t], bob = 0, rot = 0, lunge = 0, sy = 1;
  if (t === 'villager') {
    const o = e.ord;
    if (mv) { key = (e.carry > 0 && e.carryT === 'tree') ? 'v_carry' : 'v_walk'; bob = Math.abs(Math.sin(an)) * 1.4; rot = Math.sin(an) * .04; }
    else if (e.work && o && o.t === 'build') { key = 'v_build'; rot = Math.sin(an * 3) * .04; }
    else if (e.work && o && o.t === 'gather') { key = o.kind === 'tree' ? 'v_chop' : 'v_gather'; rot = Math.sin(an * 3) * (o.kind === 'tree' ? .07 : .04); }
    else sy = 1 + Math.sin(an * .5) * .008;
  } else if (mv) { bob = Math.abs(Math.sin(hz ? an * 1.6 : an)) * (hz ? 1.9 : 1.5); rot = Math.sin(an) * (hz ? .04 : .06); }
  else sy = 1 + Math.sin(an * .5) * .01;
  if (atk) { lunge = DEF[t].ranged ? -atk * 2 : atk * (hz ? 8 : 6); rot += (DEF[t].ranged ? -1 : 1) * atk * .1; }
  const a = ART_SPR[key] || ART_SPR[UART[t]], sp = a[e.team] || a[0];
  if (c === g && !noShadow) softShadow(c, x + 2, y + .5, hz ? 13 : 8, 3.4, .5);
  if (ring) { c.save(); c.translate(x, y); c.scale(sc, sc); c.fillStyle = 'rgba(90,255,60,.30)'; c.beginPath(); c.ellipse(0, 0, hz ? 15 : 10, 3.8, 0, 0, TAU); c.fill(); c.strokeStyle = '#8dff58'; c.lineWidth = 1.2; c.stroke(); c.restore(); }
  c.save(); c.translate(x, y - bob * sc); if (e.face < 0) c.scale(-1, 1); c.translate(lunge * sc, 0); c.rotate(rot); c.scale(1, sy);
  c.drawImage(sp.cv, -sp.ax * sp.s * sc, -sp.ay * sp.s * sc, sp.w * sp.s * sc, sp.h * sp.s * sc); c.restore();
}
function drawCorpseArt(c, k, x, y) {
  const a = ART_SPR[deathKey(k.type)], sp = a[k.team] || a[0], al = clamp(1 - (k.t - 4) / 2, 0, 1) * clamp(k.t * 6, 0, 1);
  c.save(); c.globalAlpha = al; c.translate(x, y); if (k.face < 0) c.scale(-1, 1);
  c.drawImage(sp.cv, -sp.ax * sp.s, -sp.ay * sp.s, sp.w * sp.s, sp.h * sp.s); c.restore();
}
function bldArtKey(b) {
  if (b.type === 'castle') return 'cu' + Math.min(3, S.pl[b.team].age);
  if (b.type === 'cabin') return 'house' + Math.min(3, S.pl[b.team].age);
  return (b.type === 'barracks' || b.type === 'stable' || b.type === 'archery') ? b.type : null;
}
function bldArt(b) { if (!artReady) return null; const k = bldArtKey(b), a = k && ART_SPR[k]; return a ? (a[b.team] || a[0]) : null; }
function bldShadow(c, b, sx) {
  if (b.type === 'wall' || b.type === 'gate') { castShadow(c, wallSprite(b), sx, b.y, .12); return; }
  const sp = bldArt(b);
  if (!sp) { castShadow(c, bldSprite(b), sx, b.y, .11); return; }
  if (!sp.sh) { const sh = mkCanvas(sp.w, sp.h), s3 = sh.getContext('2d'); try { s3.filter = 'blur(1.5px)'; } catch (e) {} s3.drawImage(sp.cv, 0, 0); s3.filter = 'none'; s3.globalCompositeOperation = 'source-in'; s3.fillStyle = '#10140a'; s3.fillRect(0, 0, sp.w, sp.h); sp.sh = sh; }
  c.save(); c.translate(sx, b.y); c.transform(1, 0, -0.5, -0.24, 0, 0); c.globalAlpha = .12;
  c.drawImage(sp.sh, -sp.ax * sp.s, -sp.ay * sp.s, sp.w * sp.s, sp.h * sp.s); c.restore();
}
function drawBldConstruct(c, b, sx) {
  if (b.type === 'wall' || b.type === 'gate') {      // el muro "crece" desde la base según el avance; sin barras sueltas
    const pr = clamp(b.prog || 0, 0, 1), sp = wallSprite(b), W = sp.cv.width / SPS, H = sp.cv.height / SPS, top = b.y - sp.oy, frac = pr > 0 ? .16 + .84 * pr : 0;
    c.save(); c.globalAlpha = .2; drawWallPiece(c, b, sx, b.y); c.restore();
    if (frac > 0) { c.save(); c.beginPath(); c.rect(sx - sp.ox - 2, top + H * (1 - frac), W + 4, H); c.clip(); c.globalAlpha = .95; drawWallPiece(c, b, sx, b.y); c.restore(); L(c, '#e6c14a', sx - 10, b.y + 4, sx - 10 + 20 * pr, b.y + 4, 1.6); }
    return;
  }
  const sp = bldArt(b);
  if (!sp) { drawBld(c, b, sx); return; }
  const w = sp.w * sp.s, h = sp.h * sp.s, top = b.y - sp.ay * sp.s, prog = clamp(b.prog || 0, 0, 1);
  c.save(); c.beginPath(); c.rect(sx - w, top + h * (1 - prog), w * 2, h); c.clip(); c.globalAlpha = .55 + .4 * prog;
  c.drawImage(sp.cv, sx - sp.ax * sp.s, top, w, h); c.restore();
  const ph = Math.max(10, h * prog * .9);
  L(c, '#8b6a3a', sx - w * .38, b.y, sx - w * .38, b.y - ph, 1.4); L(c, '#8b6a3a', sx + w * .38, b.y, sx + w * .38, b.y - ph, 1.4);
  L(c, '#a8844a', sx - w * .38, b.y - ph, sx + w * .38, b.y - ph, 1.2); L(c, '#a8844a', sx - w * .38, b.y - ph * .5, sx + w * .38, b.y - ph * .5, 1);
  R(c, '#111', sx - 18, b.y + 5, 36, 5); R(c, '#e6c14a', sx - 17, b.y + 6, 34 * prog, 3);
}
function drawBldFit(c, b, cx, cy, maxW, maxH) {
  if (b.type === 'wall' || b.type === 'gate') { const w2 = b.len ? b : { type: b.type, team: b.team, ang: 0, len: b.type === 'gate' ? GATE_L : 44, open: 0, wood: b.wood }, sp2 = wallSprite(w2), ww = sp2.cv.width / SPS, hh = sp2.cv.height / SPS, k = Math.min(maxW / ww, maxH / hh); c.drawImage(sp2.cv, cx - ww * k / 2, cy - hh * k / 2, ww * k, hh * k); return; }
  const sp = bldArt(b);
  if (sp) { const w = sp.w * sp.s, h = sp.h * sp.s, k = Math.min(maxW / w, maxH / h); c.drawImage(sp.cv, cx - w * k / 2, cy - h * k / 2, w * k, h * k); return; }
  const d = BDEF[b.type], k = Math.min(maxW / (d.w + 20), maxH / (d.h + 20));
  drawBldProc(c, Object.assign({}, b, { y: 0, built: true, flash: 0, open: 0 }), cx, cy + d.h * k / 2, k);
}
function drawUnitProc(c, e, x, y, sc, ring, noShadow) {
  sc = sc || 1;
  const uk = USC(e.type);
  if (c === g && !noShadow) softShadow(c, x + 2, y + .5, (isSiege(e.type) ? 19 : isHorse(e.type) ? 13 : 7.5) * uk, (isSiege(e.type) ? 4.4 : 3.2) * uk, .5);
  if (ring) { const ao = e.ord && e.ord.t === 'attack' && e.ord.e && e.ord.e.hp > 0 ? 1 : (e.ord && e.ord.t === 'amove' ? 2 : 0); c.save(); c.translate(x, y); c.scale(sc, sc); c.fillStyle = ao === 1 ? 'rgba(255,70,50,.34)' : ao === 2 ? 'rgba(255,170,50,.32)' : 'rgba(90,255,60,.30)'; c.beginPath(); c.ellipse(0, 0, (isSiege(e.type) ? 22 : isHorse(e.type) ? 14 : 10) * uk, 3.8 * uk, 0, 0, TAU); c.fill(); c.strokeStyle = ao === 1 ? '#ff6a52' : ao === 2 ? '#ffb347' : '#8dff58'; c.lineWidth = 1.2; c.stroke(); c.restore(); }   // verde: normal · naranja: atacar-moviendo · rojo: atacando un objetivo
  const sp = unitSprite(e);
  c.save(); c.translate(x, y); if (e.face < 0) c.scale(-1, 1);
  c.drawImage(sp.cv, -sp.ox * sc, -sp.oy * sc, sp.cv.width / SPS * sc, sp.cv.height / SPS * sc); c.restore();
}
function drawUnitRaw(c, e) {
  const T = TC(e.team), mv = e.moving, sw = mv ? Math.sin(e.anim) * 3 : 0, bob = mv ? Math.abs(Math.sin(e.anim)) * 1.2 : 0, k = USC(e.type);
  c.save(); c.scale(k, k);
  if (isSiege(e.type)) drawSiegeUnit(c, e, T); else if (isHorse(e.type)) drawKnight(c, e, T, sw, bob); else if (isZombie(e.type)) drawZombieUnit(c, e, T, sw, bob); else drawHuman(c, e, T, sw, bob);
  c.restore();
}
const GOLD = '#e0b84a', GOLD2 = '#a88426', STEEL = '#c9d0dc', STEEL2 = '#8d96a6', LEA = '#6b4a2a', LEA2 = '#4a3220';
function chain(c, x, y, w, h) { c.fillStyle = 'rgba(30,40,60,.4)'; for (let yy = y; yy < y + h; yy += 1.8) for (let xx = x + ((yy - y) / 1.8 & 1 ? .9 : 0); xx < x + w; xx += 1.8) c.fillRect(xx, yy, .7, .6); c.fillStyle = 'rgba(255,255,255,.22)'; for (let yy = y + .6; yy < y + h; yy += 3.6) c.fillRect(x + (yy * 7 % 3), yy, .6, .5); }
function mvFlap(e) { return e.moving ? Math.sin(e.anim * 2) * 2 + 2 : .5; }
/* ====================== unidades v2: piezas comunes ====================== */
function u2tube(c, x1, y1, x2, y2, w, col) {          // miembro redondeado con luz (arriba-izquierda) y sombra
  c.lineCap = 'round';
  L(c, shadeHex(col, .68), x1, y1, x2, y2, w);
  L(c, col, x1 - .22, y1 - .22, x2 - .22, y2 - .22, w * .74);
  L(c, shadeHex(col, 1.32), x1 - .5, y1 - .5, x2 - .5, y2 - .5, w * .26);
  c.lineCap = 'butt';
}
function u2leg(c, hx, hy, fx, fy, lift, pant, boot, near, o) {
  o = o || {};
  const kx = (hx + fx) / 2 + 1.2, ky = (hy + fy - 2.6) / 2 - lift * .3, pc = near ? pant : shadeHex(pant, .72), bc = near ? boot : shadeHex(boot, .76);
  u2tube(c, hx, hy, kx, ky, 3.5, pc); u2tube(c, kx, ky, fx, fy - 3, 2.9, pc);
  if (o.greave) { u2tube(c, kx + .1, ky + .4, fx, fy - 3, 3.1, near ? o.greave : shadeHex(o.greave, .72)); E(c, near ? shadeHex(o.greave, 1.3) : o.greave, kx + .3, ky, 1.5, 1.3); }
  P(c, bc, [fx - 1.5, fy - 4.2, fx + 1.6, fy - 4.2, fx + 1.8, fy - 1.8, fx + 4.4, fy - 1.2, fx + 4.5, fy, fx - 1.7, fy]);
  R(c, shadeHex(boot, 1.6), fx - 1.5, fy - 4.2, 3.1, .8); R(c, 'rgba(255,255,255,.2)', fx - 1.2, fy - 3.4, .7, 2.6); R(c, 'rgba(0,0,0,.4)', fx - 1.7, fy - .5, 6.2, .6);
}
function u2torso(c, col, bob, wide) {
  wide = wide || 0; const y0 = -17.6 - bob, y1 = -8.8 - bob;
  const g = c.createLinearGradient(-4.4, 0, 4.6, 0); g.addColorStop(0, shadeHex(col, 1.22)); g.addColorStop(.5, col); g.addColorStop(1, shadeHex(col, .62));
  c.fillStyle = g; c.beginPath(); c.moveTo(-3.8 - wide, y0 + 1); c.quadraticCurveTo(-4 - wide, y0 - .3, -2.4, y0 - .3); c.lineTo(2.8, y0 - .3); c.quadraticCurveTo(4.6 + wide, y0, 4.5 + wide, y0 + 1.6);
  c.lineTo(3.5, y1 - 1.4); c.quadraticCurveTo(4, y1, 3.6, y1 + 1); c.lineTo(-3.5, y1 + 1); c.quadraticCurveTo(-4, y1, -3.3, y1 - 1.4); c.closePath(); c.fill();
  E(c, 'rgba(0,0,0,.14)', .4, y1 - .4, 3.4, 1.3); E(c, 'rgba(255,255,255,.2)', -1.8, y0 + 2, 1.3, 2.4);
}
function u2skirt(c, col, len, fl, bob, trim) {        // faldón / túnica que se mueve al caminar
  const y = -9 - bob, g = c.createLinearGradient(-4, 0, 4.6, 0); g.addColorStop(0, shadeHex(col, 1.12)); g.addColorStop(1, shadeHex(col, .66));
  c.fillStyle = g; c.beginPath(); c.moveTo(-3.7, y - .4); c.lineTo(3.8, y - .4); c.quadraticCurveTo(4.8 + fl * .25, y + len * .6, 4.6 + fl * .3, y + len); c.lineTo(-4.4 - fl * .25, y + len); c.quadraticCurveTo(-4.4, y + len * .5, -3.7, y - .4); c.fill();
  for (let i = 0; i < 3; i++) L(c, 'rgba(0,0,0,.14)', -2.2 + i * 2.4, y + 1, -2.5 + i * 2.6, y + len - .4, .45);
  if (trim) R(c, trim, -4.4 - fl * .25, y + len - .9, 9 + fl * .5, .9);
}
function u2belt(c, bob, col, buckle) { const y = -10.4 - bob; R(c, col || LEA2, -3.9, y, 8, 1.7); R(c, 'rgba(255,255,255,.2)', -3.9, y, 8, .45); R(c, buckle || GOLD, .4, y - .1, 1.8, 1.9); R(c, '#fff3b0', .6, y + .1, .6, .5); }
function u2head(c, bob, o) {
  o = o || {}; const cx = .7, cy = -21.8 - bob;
  u2tube(c, .5, -19.4 - bob, .6, -17.8 - bob, 2.5, '#d9a077');
  E(c, shadeHex(SK, .8), cx + .3, cy + .2, 3.4, 3.6); E(c, SK, cx, cy, 3.3, 3.5);
  E(c, 'rgba(160,90,50,.26)', cx + 1.5, cy + .9, 2, 2.5); E(c, 'rgba(255,255,255,.26)', cx - 1, cy - 1.7, 1.6, 1);
  E(c, '#e2a67c', cx - 2.7, cy + .4, .9, 1.3);
  R(c, '#fff', cx + .9, cy - .7, 1.6, 1.2); R(c, '#1a1a22', cx + 1.7, cy - .6, .9, 1); L(c, o.brow || '#4a2f1a', cx + .7, cy - 1.6, cx + 2.8, cy - 1.8, .65);
  E(c, '#d9966a', cx + 3.3, cy + .7, .9, 1.1); L(c, '#9a4a3a', cx + 1.7, cy + 2.1, cx + 2.9, cy + 2, .5); E(c, 'rgba(214,120,100,.35)', cx + 1.6, cy + 1.4, .9, .6);
  if (o.beard) { P(c, o.beard, [cx - 1.6, cy + 1.2, cx + 3.2, cy + 1.6, cx + 2.4, cy + 4.6, cx - .2, cy + 4.8, cx - 1.8, cy + 3]); }
  if (o.hair) { c.fillStyle = o.hair; c.beginPath(); c.ellipse(cx - .6, cy - 1, 3.6, 3.1, 0, Math.PI * .95, Math.PI * 2.05); c.fill(); E(c, o.hair, cx - 2.5, cy + .8, 1.4, 2.4); E(c, 'rgba(255,255,255,.22)', cx - 1.4, cy - 3, 1.7, .6); }
}
function u2arm(c, sx, sy, hx, hy, sleeve, hand, w, bend, o) {      // brazo de dos tramos con codo y mano
  o = o || {}; const mx = (sx + hx) / 2, my = (sy + hy) / 2, ex = mx - (hy - sy) * .0 - .8 * (bend === undefined ? 1 : bend), ey = my + 1.6 * (bend === undefined ? 1 : bend);
  u2tube(c, sx, sy, ex, ey, w, sleeve); u2tube(c, ex, ey, hx, hy, w * .88, o.fore || sleeve);
  if (o.cuff) E(c, o.cuff, hx - (hx - ex) * .22, hy - (hy - ey) * .22, w * .52, w * .46);
  E(c, shadeHex(hand, .8), hx + .1, hy + .1, 1.5, 1.4); E(c, hand, hx - .1, hy - .1, 1.35, 1.25);
}
function u2blade(c, x, y, ang, len, w, col, guard) {   // espada: grip, gavilán, hoja con filo y canal
  const ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux;
  L(c, LEA2, x - ux * 2.4, y - uy * 2.4, x, y, 1.5); E(c, GOLD, x - ux * 2.9, y - uy * 2.9, 1, 1);
  L(c, guard || GOLD, x + nx * 2.4, y + ny * 2.4, x - nx * 2.4, y - ny * 2.4, 1.3);
  const tx = x + ux * len, ty = y + uy * len;
  P(c, shadeHex(col, .72), [x + nx * w / 2, y + ny * w / 2, tx, ty, x - nx * w / 2, y - ny * w / 2]);
  P(c, col, [x + nx * w / 2 - .2, y + ny * w / 2 - .2, tx - ux * .4, ty - uy * .4 - .2, x + nx * .2, y + ny * .2]);
  L(c, '#fff', x + ux * 1.6, y + uy * 1.6, tx - ux * 2, ty - uy * 2, .35);
}
function u2shield(c, x, y, rx, ry, T, kind) {           // escudo con borde, centro y heráldica
  E(c, '#1b120a', x, y, rx + 1, ry + 1);
  if (kind === 'scutum') {
    const w = rx * 1.15, h = ry * 1.22; R(c, '#1b120a', x - w - 1, y - h - 1, w * 2 + 2, h * 2 + 2); R(c, GOLD, x - w, y - h, w * 2, h * 2); R(c, T.t, x - w + 1, y - h + 1, w * 2 - 2, h * 2 - 2); R(c, T.d, x, y - h + 1, w - 1, h * 2 - 2); R(c, 'rgba(255,255,255,.2)', x - w + 1, y - h + 1, 1.4, h * 2 - 2);
    c.strokeStyle = GOLD; c.lineWidth = .7; c.beginPath(); c.arc(x, y, w * .62, Math.PI * .65, Math.PI * 2.35); c.stroke(); E(c, GOLD, x, y, 1.6, 1.8); E(c, '#fff3b0', x - .4, y - .5, .5, .5);
    return;
  }
  if (kind === 'rround') { u2shield(c, x, y, rx, ry, T, 'round'); c.strokeStyle = GOLD; c.lineWidth = .8; c.beginPath(); c.arc(x, y, Math.min(rx, ry) * .68, Math.PI * .55, Math.PI * 2.45); c.stroke(); return; }
  if (kind === 'round') {
    E(c, '#8a6430', x, y, rx, ry); E(c, T.t, x, y, rx - 1.1, ry - 1.1);
    c.save(); c.beginPath(); c.ellipse(x, y, rx - 1.1, ry - 1.1, 0, 0, TAU); c.clip(); c.fillStyle = T.d; c.fillRect(x, y - ry, rx, ry * 2); c.fillStyle = T.a; c.fillRect(x - rx, y - ry, rx, ry * .5); c.restore();
    E(c, '#e3b25e', x, y, 1.7, 1.9); E(c, '#fff3b0', x - .5, y - .6, .6, .6); c.strokeStyle = '#e3b25e'; c.lineWidth = .7; c.beginPath(); c.ellipse(x, y, rx - .4, ry - .4, 0, 0, TAU); c.stroke();
  } else {
    c.fillStyle = '#b4bccb'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill();
    c.save(); c.beginPath(); c.ellipse(x, y, rx - .9, ry - .9, 0, 0, TAU); c.clip(); c.fillStyle = T.t; c.fillRect(x - rx, y - ry, rx * 2, ry * 2); c.fillStyle = T.d; c.fillRect(x, y - ry, rx, ry * 2); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(x - rx, y - ry, rx * .6, ry * 2); c.restore();
    R(c, GOLD, x - .5, y - ry + .6, 1, ry * 2 - 1.2); R(c, GOLD, x - rx + .8, y - .5, rx * 2 - 1.6, 1); E(c, GOLD, x, y, 1.5, 1.7); E(c, '#fff3b0', x - .4, y - .5, .5, .5);
  }
}
function romanHelm(c, hx, hy, kind, T, fl) {      // galea romana: casco de acero con cresta roja (kind: crest | plain | cap)
  if (kind === 'cap') { c.fillStyle = T.t; c.beginPath(); c.ellipse(hx - .1, hy - 1.6, 3.9, 3.2, 0, Math.PI, 0); c.fill(); R(c, T.d, hx - 3.8, hy - 1.8, 2.2, 4.6); E(c, 'rgba(255,255,255,.3)', hx - 1.5, hy - 4, 1.4, .7); return; }
  c.fillStyle = '#b8c0cc'; c.beginPath(); c.ellipse(hx - .1, hy - 1.5, 4.1, 3.8, 0, Math.PI, 0); c.fill();
  R(c, '#8d96a6', hx - 4.1, hy - 1.7, 2.1, 4.8); R(c, '#9aa3b3', hx + 2.3, hy - .6, 1.8, 3.2); R(c, GOLD, hx - 4, hy - 1.9, 8.2, .9); E(c, 'rgba(255,255,255,.55)', hx - 1.6, hy - 4, 1.6, .9);
  if (kind === 'crest') { P(c, T.t, [hx - 3.4, hy - 4.6, hx - 3.4, hy - 8.6, hx - .4, hy - 11.6 - fl * .1, hx + 2.8, hy - 8.6, hx + 3.5, hy - 4.6]); P(c, T.a, [hx - 1.6, hy - 5, hx - .4, hy - 8.6, hx + 1.4, hy - 5]); R(c, T.d, hx - 3.2, hy - 5.2, 6.6, .8); }
}
function romanBody(c, tier, bob, T, fl) {        // lorica segmentada y pteruges rojas (arqueros: túnica roja)
  if (tier) { P(c, T.t, [-3.8, -18.4 - bob, 3.8, -18.4 - bob, 3, -9.6 - bob, -3, -9.6 - bob]); R(c, GOLD, -3.4, -12.4 - bob, 6.8, .9); L(c, 'rgba(0,0,0,.22)', 2.6, -18 - bob, 2.2, -10 - bob, .6); return; }
  P(c, '#c9d0dc', [-3.8, -18.2 - bob, 3.8, -18.2 - bob, 3.3, -10.2 - bob, -3.3, -10.2 - bob]);
  for (let i = 0; i < 4; i++) L(c, '#8d96a6', -3.6, -16.6 + i * 1.9 - bob, 3.6, -16.6 + i * 1.9 - bob, .5);
  L(c, 'rgba(255,255,255,.55)', -2.4, -18 - bob, -2, -10.6 - bob, .5); R(c, 'rgba(0,0,0,.14)', 1.8, -18.2 - bob, 2, 8);
  for (let i = 0; i < 6; i++) { const x = -3.5 + i * 1.18; P(c, i & 1 ? T.d : T.t, [x, -10.2 - bob, x + 1.18, -10.2 - bob, x + 1.1 + fl * .05, -6.8 - bob, x + .05, -6.8 - bob]); }
  R(c, GOLD, -3.8, -10.6 - bob, 7.6, 1); R(c, '#fff3b0', -3.8, -10.6 - bob, 7.6, .3);
}
function u2tool(c, x, y, ang, kind) {                  // herramientas de trabajo con mango, cabeza metálica y brillo
  const len = kind === 'hoe' ? 11.5 : kind === 'fork' ? 12 : 9.8, ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux;
  const bx = x - ux * 2.6, by = y - uy * 2.6, tx = x + ux * len, ty = y + uy * len;
  L(c, '#3f2813', bx, by, tx, ty, 1.7); L(c, '#9a6a38', bx - .2, by - .25, tx - .2, ty - .25, .9);
  if (kind === 'axe') { P(c, '#8d96a6', [tx - ux * 1.6 + nx * 3.8, ty - uy * 1.6 + ny * 3.8, tx + ux * 1.8 + nx * 2, ty + uy * 1.8 + ny * 2, tx + ux * 1.8 - nx * .8, ty + uy * 1.8 - ny * .8, tx - ux * 1.6 - nx * .8, ty - uy * 1.6 - ny * .8]); L(c, '#e8edf5', tx - ux * 1.4 + nx * 3.4, ty - uy * 1.4 + ny * 3.4, tx + ux * 1.6 + nx * 1.8, ty + uy * 1.6 + ny * 1.8, .5); }
  else if (kind === 'mine' || kind === 'stone') { L(c, '#79828f', tx + nx * 4.6, ty + ny * 4.6, tx - nx * 4.6, ty - ny * 4.6, 1.7); L(c, '#e8edf5', tx + nx * 4.4 - .2, ty + ny * 4.4, tx - nx * 1, ty - ny * 1, .5); E(c, '#4a4f5a', tx, ty, 1.1, 1.1); }
  else if (kind === 'farm') { L(c, '#79828f', tx, ty, tx + ux * 1.6 + nx * 5.2, ty + uy * 1.6 + ny * 5.2, 2); L(c, '#e8edf5', tx, ty - .2, tx + ux * 1.4 + nx * 4.8, ty + uy * 1.4 + ny * 4.8 - .2, .55); }
  else if (kind === 'fork') { L(c, '#79828f', tx - nx * 2.2, ty - ny * 2.2, tx + nx * 2.2, ty + ny * 2.2, 1); for (let k = -1; k <= 1; k++) L(c, '#c9d0dc', tx + nx * k * 1.6, ty + ny * k * 1.6, tx + ux * 5 + nx * k * 1.9, ty + uy * 5 + ny * k * 1.9, .7); }
  else { P(c, '#8d96a6', [tx - ux * 1.4 + nx * 3.6, ty - uy * 1.4 + ny * 3.6, tx + ux * 1.6 + nx * 1.9, ty + uy * 1.6 + ny * 1.9, tx + ux * 1.6 - nx * .8, ty + uy * 1.6 - ny * .8, tx - ux * 1.4 - nx * .8, ty - uy * 1.4 - ny * .8]); }
}
function drawHuman(c, e, T, sw, bob) {
  const t = e.type, atk = e.atk > 0 ? Math.sin(clamp(e.atk / .3, 0, 1) * Math.PI) : 0, tier = t.startsWith('archer') ? (+t.slice(6) || 1) : 0;
  const hv = t === 'swordsman' || t === 'hoplite' || t === 'general', vill = t === 'villager', mill = t === 'miller', civ = vill || mill;
  const rm = isRoman(e.team), mvn = e.moving ? 1 : 0, fl = mvn ? Math.sin(e.anim * 2) * 2 + 2 : .6, ph = Math.cos(e.anim || 0), cy = -21.8 - bob;
  const pant = vill ? '#6b5434' : mill ? '#7a6a4a' : tier ? '#4a3a24' : hv ? '#4b5163' : '#5a4430', boot = hv ? '#2f3340' : '#2a1c10';
  const hipY = -9.2 - bob * .6, nearX = 1.3 + sw * .8, farX = -1.5 - sw * .8, nl = mvn ? Math.max(0, ph) * 1.8 : 0, fl2 = mvn ? Math.max(0, -ph) * 1.8 : 0;
  const greave = t === 'hoplite' ? '#d8b259' : t === 'swordsman' ? STEEL : t === 'general' ? GOLD : null;
  const body = vill ? '#c8a566' : mill ? '#dcd5c0' : t === 'archer' ? '#5f8f3f' : tier === 2 ? '#52823a' : tier === 3 ? '#4a7036' : tier === 4 ? '#3e6230' : t === 'swordsman' ? '#8f9bb0' : t === 'sword' ? '#a47a52' : t === 'hoplite' ? '#c0904e' : t === 'general' ? '#d8dce8' : '#9ba7b8';
  const kd = e.wkind || e.carryT;
  // ---------- capa trasera: pierna lejana, capa, aljaba, bandera, carga ----------
  u2leg(c, -1.4, hipY, farX, -fl2, fl2, pant, boot, false, { greave });
  if (t === 'general' || t === 'hoplite' || t === 'swordsman' || tier >= 3) {
    const ln = t === 'general' ? 2 : 6.5, ca = c.createLinearGradient(-10, 0, 2, 0); ca.addColorStop(0, T.d); ca.addColorStop(1, T.t);
    c.fillStyle = ca; c.beginPath(); c.moveTo(-2.8, -17.4 - bob); c.lineTo(2.2, -17.4 - bob); c.quadraticCurveTo(1.4, -10, -1 - fl * .4, -ln - bob * .5); c.lineTo(-9.5 - fl * .8, -ln + 1.4); c.quadraticCurveTo(-6.4, -10.5, -2.8, -17.4 - bob); c.fill();
    L(c, 'rgba(255,255,255,.18)', -3, -16.8 - bob, -7 - fl * .5, -ln + 1, .6); if (t === 'general') R(c, GOLD, -9.6 - fl * .8, -ln + .4, 8, 1.1);
  }
  if (tier) {
    P(c, shadeHex(tier >= 3 ? GOLD2 : LEA, .85), [-7.4, -19.4 - bob, -4.6, -18 - bob, -3.8, -9.8 - bob, -6.8, -9.2 - bob]); P(c, tier >= 3 ? GOLD2 : LEA, [-7.2, -19.2 - bob, -5, -18.2 - bob, -4.6, -10 - bob, -6.4, -9.6 - bob]); R(c, LEA2, -7.4, -19.6 - bob, 3.4, 1);
    for (let i = 0; i < 4; i++) { L(c, '#e8d9b0', -6.6 + i * .8, -19.4 - bob, -7.4 + i * 1.1, -23.4 - bob, .5); P(c, i & 1 ? '#f4efe2' : T.a, [-7.4 + i * 1.1, -23.4 - bob, -8.2 + i * 1.1, -25 - bob, -6.8 + i * 1.1, -24.4 - bob]); }
  }
  if (t === 'general') { L(c, LEA, -6.4, -7.5 - bob, -6.4, -31.5 - bob, 1.2); P(c, T.t, [-6.4, -31 - bob, -13 - fl * .5, -30.4 - bob, -12 - fl * .7, -27.6 - bob, -13 - fl * .5, -24.8 - bob, -6.4, -25.4 - bob]); P(c, T.a, [-6.4, -31 - bob, -11 - fl * .4, -30.4 - bob, -6.4, -28.6 - bob]); E(c, GOLD, -6.4, -31.8 - bob, 1.3, 1.3); }
  if (civ && e.carry > 0) {
    if (e.carryT === 'farm' || e.carryT === 'animal') { E(c, '#8a6a3a', -6.8, -11.4 - bob, 3.8, 4.2); E(c, '#d9c9a0', -6.8, -12.4 - bob, 3.4, 3.6); E(c, '#f0e4bc', -7.5, -13.6 - bob, 1.6, 1.3); for (let i = 0; i < 3; i++) L(c, '#e0b840', -7.6 + i * 1.2, -15 - bob, -7.9 + i * 1.2, -17.6 - bob, .6); }
    else if (e.carryT === 'mine') { E(c, '#8a7236', -6.2, -11.6 - bob, 3.6, 3.8); E(c, '#bba064', -6.4, -12.2 - bob, 3.2, 3.2); E(c, '#ffd34a', -7, -14 - bob, 1.5, 1.5); E(c, '#ffd34a', -5.4, -13.2 - bob, 1.2, 1.2); E(c, '#fff3b0', -7.3, -14.4 - bob, .5, .5); }
    else if (e.carryT === 'stone') { E(c, '#7b8190', -6.4, -11.4 - bob, 3.6, 3.6); E(c, '#aab1c0', -6.9, -12.4 - bob, 2, 1.6); E(c, '#656b79', -5.2, -9.8 - bob, 1.4, 1.1); }
    else { for (let i = 0; i < 3; i++) { R(c, i === 1 ? '#a8733a' : '#8a5a2b', -8.4, -16.4 + i * 3.2 - bob, 4.6, 2.9); E(c, '#d9b27a', -3.8, -15 + i * 3.2 - bob, .9, 1.4); } L(c, '#c9a469', -8.4, -12.8 - bob, -3.8, -12.8 - bob, .5); }
  }
  // ---------- faldón y tronco ----------
  if (civ) u2skirt(c, body, 2.3, fl, bob, null); else if (t === 'sword') u2skirt(c, shadeHex(body, .9), 2.2, fl, bob, T.d); else if (t === 'spear') u2skirt(c, '#a9b4c4', 2.5, fl, bob, T.t); else if (tier) u2skirt(c, shadeHex(body, .92), 2.4, fl, bob, tier >= 3 ? GOLD2 : null);
  else if (t === 'swordsman') { u2skirt(c, '#7e8aa0', 2.8, fl, bob, STEEL2); u2skirt(c, T.t, 3.9, fl, bob, GOLD); }
  else if (t === 'hoplite') { for (let i = 0; i < 6; i++) { const x = -3.8 + i * 1.55, h = 3.3 + (i & 1) * .5; P(c, i & 1 ? '#d8b259' : '#b98a4e', [x, -9.4 - bob, x + 1.55, -9.4 - bob, x + 1.4 + fl * .1, -9.4 - bob + h, x + .1, -9.4 - bob + h]); R(c, T.t, x, -9.4 - bob + h - .9, 1.5, .9); } }
  else if (t === 'general') { u2skirt(c, T.t, 4.1, fl, bob, GOLD); }
  u2torso(c, body, bob, hv ? .3 : 0);
  u2leg(c, 1.2, hipY, nearX, -nl, nl, pant, boot, true, { greave });
  // ---------- detalles de ropa y armadura por tipo ----------
  if (vill) {
    c.fillStyle = (() => { const g = c.createLinearGradient(-3, 0, 3.6, 0); g.addColorStop(0, '#9a6a38'); g.addColorStop(1, '#6b4a2a'); return g; })(); c.beginPath(); c.moveTo(-2.7, -16.6 - bob); c.lineTo(3.2, -16.6 - bob); c.lineTo(3.7, -6.6 - bob); c.lineTo(-3.3, -6.6 - bob); c.closePath(); c.fill();
    L(c, LEA2, -2.4, -17 - bob, -3.6, -9 - bob, .6); L(c, LEA2, 2.6, -17 - bob, 3.4, -9 - bob, .6); R(c, 'rgba(0,0,0,.2)', -3.3, -7.2 - bob, 7, .7); R(c, '#7a5a30', -1.4, -13.6 - bob, 3, 2.4); R(c, 'rgba(255,255,255,.2)', -1.4, -13.6 - bob, 3, .5);
    E(c, T.t, .5, -17.6 - bob, 3.2, 1.3); E(c, T.a, -.4, -17.9 - bob, 1.4, .5); P(c, T.d, [1.4, -17 - bob, 3.2, -15.2 - bob, 2.2, -14.8 - bob]);
  } else if (mill) {
    P(c, '#f7f2e6', [-2.8, -16.6 - bob, 3.2, -16.6 - bob, 3.8, -6.8 - bob, -3.4, -6.8 - bob]); R(c, '#d9d2bc', -3.4, -7.4 - bob, 7.2, .7); L(c, '#cfc7ad', -2.4, -17 - bob, -3.4, -9 - bob, .5); L(c, '#cfc7ad', 2.4, -17 - bob, 3.4, -9 - bob, .5);
    E(c, T.t, .5, -17.6 - bob, 3.2, 1.2); for (let i = 0; i < 6; i++) E(c, 'rgba(255,255,255,.7)', -3 + H3(i, 2, 1) * 6.4, -16 + H3(i, 3, 2) * 8 - bob, .55, .45);
  } else if (t === 'sword') {
    for (let i = 0; i < 4; i++) { L(c, '#e0d2aa', -1.5, -16.2 - bob + i * 1.7, .9, -15.4 - bob + i * 1.7, .45); } L(c, '#e0d2aa', -1.5, -16.2 - bob, -1.5, -10 - bob, .35); L(c, '#e0d2aa', .9, -15.4 - bob, .9, -10 - bob, .35);
    E(c, LEA, -3.6, -16.8 - bob, 2.4, 1.7); E(c, 'rgba(255,255,255,.28)', -4, -17.2 - bob, 1.1, .6); u2belt(c, bob, LEA2, GOLD); L(c, LEA2, -3, -9.6 - bob, -7.8, -3.4, 1.7); L(c, '#8a8f9c', -7.8, -3.4, -9.6, -1.4, 1.1); R(c, GOLD, -3.9, -10.4 - bob, 1.6, 1.4);
  } else if (t === 'spear') {
    for (let i = 0; i < 4; i++) L(c, 'rgba(0,0,0,.2)', -3.6, -16 - bob + i * 2, 3.6, -16 - bob + i * 2, .5); for (let i = 0; i < 3; i++) L(c, 'rgba(0,0,0,.12)', -2 + i * 2.2, -17 - bob, -2 + i * 2.2, -9 - bob, .4);
    L(c, LEA2, -4, -17 - bob, 3.6, -8.8 - bob, .9); E(c, '#7a5a30', 3.9, -9.6 - bob, 1.5, 2.1); R(c, '#d9c9a0', 3.3, -11.8 - bob, 1.3, .7); u2belt(c, bob, LEA2, GOLD);
  } else if (tier) {
    P(c, tier >= 3 ? '#35652f' : '#3f7a3a', [-3.8, -18.6 - bob, 3.8, -18.6 - bob, 2.8, -15 - bob, -2.8, -15 - bob]); R(c, 'rgba(0,0,0,.22)', -3.2, -16 - bob, 6.4, .7); L(c, LEA, -3.6, -17 - bob, 3.4, -9.6 - bob, .8); L(c, T.t, -4, -17 - bob, 4, -9.4 - bob, 1.1);
    u2belt(c, bob, LEA2, GOLD); R(c, LEA2, 2.6, -10 - bob, 2.6, 2.8); R(c, LEA, 2.6, -10 - bob, 2.6, .8); if (tier >= 2) R(c, '#c9a469', -4, -17.6 - bob, 8, 1); if (tier >= 3) { E(c, GOLD, 0, -15.8 - bob, .9, .9); R(c, T.a, -3.8, -18.2 - bob, 7.6, 1.2); } if (tier >= 4) { R(c, GOLD, -4.2, -13 - bob, 1.4, 3); R(c, GOLD, 3.2, -13 - bob, 1.4, 3); }
  } else if (t === 'swordsman') {
    chain(c, -4, -17.4 - bob, 8, 8); P(c, T.t, [-2.4, -17.4 - bob, 2.8, -17.4 - bob, 3.2, -8.6 - bob, -2.8, -8.6 - bob]); P(c, T.d, [.6, -17.4 - bob, 2.8, -17.4 - bob, 3.2, -8.6 - bob, .6, -8.6 - bob]); R(c, GOLD, -2.4, -17.4 - bob, 5.2, .8);
    E(c, T.a, .2, -13.2 - bob, 1.6, 2); E(c, GOLD, .2, -13.2 - bob, .9, 1.2); u2belt(c, bob, '#3a3f4c', GOLD);
    E(c, STEEL, .5, -17.8 - bob, 3.6, 1.2); E(c, 'rgba(255,255,255,.45)', -.8, -18.1 - bob, 1.5, .5);
  } else if (t === 'hoplite') {
    for (let i = 0; i < 4; i++) L(c, 'rgba(90,50,10,.4)', -2.6 + i * 1.8, -13.4 - bob + (i & 1) * .6, -2.6 + i * 1.8 + 1.2, -13.4 - bob + (i & 1) * .6, .5); L(c, 'rgba(90,50,10,.45)', .6, -16.6 - bob, .6, -10.6 - bob, .5); E(c, 'rgba(255,240,180,.25)', -1.6, -15.2 - bob, 1.5, 1.2); E(c, 'rgba(255,240,180,.25)', 2.2, -15.2 - bob, 1.5, 1.2);
    P(c, T.t, [-4, -17.2 - bob, -2, -17.2 - bob, 4.2, -9.4 - bob, 2.2, -9.4 - bob]); R(c, '#d8b259', -4.2, -17.6 - bob, 8.4, .9); R(c, '#d8b259', -4, -10 - bob, 8, 1.3);
  } else if (t === 'general') {
    P(c, T.t, [-4, -17.2 - bob, -2, -17.2 - bob, 4.2, -9.4 - bob, 2.2, -9.4 - bob]); L(c, GOLD, -3, -17.2 - bob, 3.2, -9.4 - bob, .6);
    E(c, GOLD, .5, -18 - bob, 3.8, 1.3); E(c, 'rgba(255,255,255,.5)', -.8, -18.3 - bob, 1.5, .5); E(c, T.t, .6, -13.6 - bob, 1.9, 2.3); E(c, GOLD, .6, -13.6 - bob, 1, 1.3);
    for (let i = 0; i < 3; i++) E(c, i & 1 ? '#d33a2e' : GOLD, -3 + i * 1.1, -11.8 - bob, .55, .55); R(c, GOLD, -4.2, -10.2 - bob, 8.4, 1.6); R(c, '#fff3b0', -4.2, -10.2 - bob, 8.4, .4);
  }
  if (rm && !civ) romanBody(c, tier, bob, T, fl);
  // ---------- cabeza ----------
  const hairC = vill ? '#6a4524' : t === 'sword' ? '#4a3322' : tier ? '#6a4524' : t === 'general' ? '#8a8a92' : '#5a3a22';
  u2head(c, bob, { hair: (t === 'swordsman' || t === 'hoplite' || t === 'spear') ? null : hairC, beard: t === 'general' ? '#9a9aa4' : t === 'hoplite' ? '#4a2f1a' : null });
  const hx = .7, hy = cy;
  if (vill) {   // sombrero de paja
    E(c, '#b8923f', hx, hy - 2.3, 6.2, 1.9); E(c, '#e0c070', hx - .2, hy - 2.6, 5.8, 1.6); c.fillStyle = '#e8cc7e'; c.beginPath(); c.ellipse(hx, hy - 3.3, 3.6, 2.7, 0, Math.PI, 0); c.fill();
    R(c, T.t, hx - 3.6, hy - 3.7, 7.2, 1.2); R(c, T.d, hx - 3.6, hy - 2.9, 7.2, .5); for (let i = 0; i < 4; i++) L(c, 'rgba(120,80,20,.3)', hx - 4.4 + i * 2.6, hy - 2.2, hx - 3.6 + i * 2.4, hy - 3, .4); E(c, 'rgba(255,255,255,.35)', hx - 1.6, hy - 5.2, 1.3, .7);
  } else if (mill) {  // gorro de harina
    c.fillStyle = '#f4efe2'; c.beginPath(); c.ellipse(hx - .2, hy - 2.2, 3.9, 3.2, 0, Math.PI, 0); c.fill(); R(c, '#e2dac2', hx - 3.8, hy - 2.4, 7.6, 1.2); E(c, T.t, hx - .2, hy - 3.8, 1.2, 1.2); E(c, 'rgba(255,255,255,.7)', hx - 1.4, hy - 4.6, 1.5, .7);
  } else if (t === 'sword') {   // cinta de tela con cola
    R(c, T.t, hx - 3.5, hy - 2.7, 7.2, 1.7); R(c, T.a, hx - 3.5, hy - 2.7, 7.2, .5); P(c, T.d, [hx - 3.4, hy - 2.2, hx - 6.8 - fl * .3, hy - 1, hx - 6, hy + 1.2, hx - 3.2, hy - .6]);
  } else if (t === 'spear') {   // yelmo de caldero con ala
    c.fillStyle = '#b8c0cc'; c.beginPath(); c.ellipse(hx - .2, hy - 1.4, 3.9, 3.4, 0, Math.PI, 0); c.fill(); E(c, '#8d96a6', hx, hy - 1.6, 5.6, 1.1); E(c, '#d6dce6', hx - .2, hy - 1.9, 5.2, .7); E(c, 'rgba(255,255,255,.45)', hx - 1.4, hy - 4, 1.5, .8); R(c, '#5a5f6c', hx + 3, hy - 1, 1, 3.6);
    E(c, T.a, hx - .2, hy - 4.8, 1.3, 1.3); L(c, T.t, hx - .2, hy - 4.8, hx - 3.4 - fl * .3, hy - 4.2, 1.1);
  } else if (tier) {   // capucha y gorro con pluma
    P(c, tier >= 3 ? '#35652f' : '#3f7a3a', [hx - 3.8, hy + 1.2, hx - 3.4, hy - 2.4, hx + 3, hy - 3.6, hx + 3.9, hy - 1.4, hx + 1.4, hy - 2, hx - 2, hy + .6, hx - 2.4, hy + 3.2]);
    c.fillStyle = tier >= 3 ? '#35652f' : '#3f7a3a'; c.beginPath(); c.ellipse(hx - .1, hy - 1.6, 3.9, 3.2, 0, Math.PI, 0); c.fill(); R(c, tier >= 3 ? '#27501f' : '#2d5a2a', hx - 3.8, hy - 1.8, 2.2, 4.6); E(c, 'rgba(255,255,255,.28)', hx - 1.5, hy - 4, 1.4, .7);
    if (tier >= 2) { u2tube(c, hx + .6, hy - 3.6, hx - 3.4, hy - 8, 1.1, T.a); L(c, '#fff', hx + .4, hy - 3.8, hx - 2.8, hy - 7.2, .35); } if (tier >= 4) R(c, GOLD, hx - 3.8, hy - 1.6, 8, .8);
  } else if (t === 'swordsman') {   // bacinete con visera, cofia de malla y penacho
    c.fillStyle = '#b4bccb'; c.beginPath(); c.moveTo(hx - 3.8, hy + 1); c.quadraticCurveTo(hx - 4.2, hy - 4.6, hx - .2, hy - 5.2); c.quadraticCurveTo(hx + 4.2, hy - 4.6, hx + 3.9, hy + .8); c.lineTo(hx + 3.9, hy + 2.8); c.lineTo(hx + 2, hy + 2.8); c.lineTo(hx + 2, hy - .8); c.lineTo(hx - 3, hy - .8); c.lineTo(hx - 3.4, hy + 3.2); c.closePath(); c.fill();
    chain(c, hx - 4, hy + .6, 3, 4.4); R(c, '#2a2f3c', hx + 2.2, hy - .5, 1.7, .9); R(c, '#8d96a6', hx - 3.6, hy - 1.7, 7.6, 1); E(c, 'rgba(255,255,255,.5)', hx - 1.6, hy - 3.8, 1.5, 1);
    P(c, T.t, [hx - 1.2, hy - 5, hx + 1.4, hy - 5, hx + .6 - fl * .2, hy - 9.4, hx - 3 - fl * .4, hy - 7.6]); P(c, T.a, [hx - .4, hy - 5, hx + .8, hy - 5, hx + .3, hy - 8.4]);
  } else if (t === 'hoplite') {   // yelmo corintio de bronce con cimera
    c.fillStyle = '#c58b46'; c.beginPath(); c.moveTo(hx - 3.9, hy + 2.6); c.quadraticCurveTo(hx - 4.4, hy - 4.8, hx, hy - 5.2); c.quadraticCurveTo(hx + 4.4, hy - 4.8, hx + 4, hy + 1); c.lineTo(hx + 3.4, hy + 3.6); c.lineTo(hx + 2.4, hy + 3.6); c.lineTo(hx + 2.2, hy - .2); c.lineTo(hx - 3, hy - .6); c.lineTo(hx - 3.2, hy + 3.2); c.closePath(); c.fill();
    R(c, '#e3b25e', hx - 3.8, hy - 1.8, 8, 1.1); R(c, '#5a3a14', hx + 2.4, hy - .6, 1.6, 1); E(c, 'rgba(255,255,255,.5)', hx - 1.6, hy - 3.9, 1.5, 1);
    P(c, '#8a5a2b', [hx - 1.6, hy - 5, hx + 1.8, hy - 5, hx + 1.4, hy - 6.2, hx - 1.2, hy - 6.2]); c.fillStyle = T.t; c.beginPath(); c.moveTo(hx - 1.6, hy - 6); c.quadraticCurveTo(hx - 1, hy - 11, hx - 5 - fl * .4, hy - 9.6); c.quadraticCurveTo(hx - 3.6, hy - 6.4, hx + 1.8, hy - 6); c.fill(); L(c, T.a, hx - 1, hy - 6.4, hx - 3.6 - fl * .2, hy - 9.4, .6);
  } else if (t === 'general') {   // yelmo dorado con alas y penacho
    c.fillStyle = '#e8c75e'; c.beginPath(); c.moveTo(hx - 4, hy + 1.4); c.quadraticCurveTo(hx - 4.6, hy - 5, hx, hy - 5.4); c.quadraticCurveTo(hx + 4.6, hy - 5, hx + 4.1, hy + .8); c.lineTo(hx + 4.1, hy + 2.4); c.lineTo(hx + 2.4, hy + 2.4); c.lineTo(hx + 2.2, hy - .6); c.lineTo(hx - 3.2, hy - .6); c.lineTo(hx - 3.4, hy + 3); c.closePath(); c.fill();
    R(c, GOLD2, hx - 3.8, hy - 1.8, 8.2, 1.1); R(c, '#2a2f3c', hx + 2.6, hy - .4, 1.6, .9); E(c, 'rgba(255,255,255,.55)', hx - 1.6, hy - 4, 1.6, 1);
    P(c, '#f4efe2', [hx - 4, hy - 2.4, hx - 8, hy - 4.6 - fl * .2, hx - 6.2, hy - 1.4]); P(c, T.t, [hx - 1.8, hy - 5.2, hx + 2, hy - 5.2, hx + .6 - fl * .2, hy - 10.6, hx - 3.4 - fl * .4, hy - 8.6]); P(c, T.a, [hx - .6, hy - 5.2, hx + 1, hy - 5.2, hx + .2, hy - 9.4]); R(c, GOLD, hx - 1.8, hy - 5.8, 3.6, 1.1);
  }
  if (rm && !civ) romanHelm(c, hx, hy, tier ? 'cap' : (t === 'spear' || t === 'hoplite') ? 'plain' : 'crest', T, fl);
  // ---------- brazos, armas y escudos ----------
  const sleeve = civ ? body : rm ? shadeHex(T.t, .95) : t === 'sword' ? '#a47a52' : tier ? shadeHex(body, .95) : t === 'spear' ? '#a9b4c4' : hv ? (t === 'hoplite' ? '#b98a4e' : STEEL2) : body;
  const arm = (hx2, hy2, o) => u2arm(c, 2.4, -16.2 - bob, hx2, hy2, o && o.sleeve || sleeve, SK, 2.3, 1, { cuff: hv ? (t === 'general' ? GOLD : STEEL) : (tier >= 2 ? '#c9a469' : null), fore: o && o.fore });
  const farArm = (hx2, hy2) => u2arm(c, -2.6, -16.4 - bob, hx2, hy2, shadeHex(sleeve, .8), shadeHex(SK, .85), 2.2, 1, {});
  if (civ) {
    const working = e.work && !mvn, tk = vill ? (kd === 'farm' ? 'farm' : kd === 'mine' || kd === 'stone' ? 'mine' : 'axe') : 'fork';
    if (working) {
      const s2 = Math.sin(e.anim * 3), px = 5.4 + s2 * 1.5, py = -13.6 - s2 * 3.4 - bob * .3, ang = -1.25 + (s2 + 1) * 1.0;
      farArm(px - 2.4, py + 1.2); u2tool(c, px, py, ang, tk); arm(px, py);
    } else if (mvn) { farArm(-3.6 - sw * .4, -10 - bob); u2tool(c, 4.4, -12.6 - bob, -2.1, tk); arm(4.2, -12.4 - bob); }
    else { farArm(-3.8, -10.2 - bob); u2tool(c, 4.6, -9.8 - bob, -1.55, tk); arm(4.4, -10 - bob); }
  } else if (t === 'spear' || t === 'hoplite') {
    const hop = t === 'hoplite', th = atk * 7, x0 = -3 + th, y0 = -5 - bob, x1 = 15 + th, y1 = (atk > 0 ? -12 : -20) - bob;
    if (hop) { farArm(-4.4, -12.4 - bob); u2shield(c, -5, -13 - bob, 5.4, 6.4, T, rm ? 'scutum' : 'round'); }
    u2tube(c, x0, y0, x1, y1, 1.5, '#c9a469'); const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
    P(c, '#aab3c2', [x1 + ux * 6.2, y1 + uy * 6.2, x1 - uy * 2, y1 + ux * 2, x1 - ux * .8, y1 - uy * .8, x1 + uy * 2, y1 - ux * 2]); P(c, '#e8edf5', [x1 + ux * 6.2, y1 + uy * 6.2, x1 - uy * 2, y1 + ux * 2, x1 - ux * .8, y1 - uy * .8]); L(c, '#4a4f5a', x1 - uy * 1.2, y1 + ux * 1.2, x1 + uy * 1.2, y1 - ux * 1.2, 1);
    P(c, T.t, [x1 - ux * 2.6, y1 - uy * 2.6, x1 - ux * 7 - uy * 1 - fl * .1, y1 - uy * 7 + ux * 1 + 1.6, x1 - ux * 2.6 - uy * 3.4, y1 - uy * 2.6 + ux * 3.4]); P(c, T.a, [x1 - ux * 2.6, y1 - uy * 2.6, x1 - ux * 5.4, y1 - uy * 5.4 + .6, x1 - ux * 2.6 - uy * 1.6, y1 - uy * 2.6 + ux * 1.6]);
    arm(5 + th * .6, -10.4 - bob);
    if (!hop) farArm(-3.2, -11 - bob);
  } else if (tier) {
    farArm(1.6 - (atk > 0 ? 1 : -2), -13.4 - bob);
    const pull = atk > 0 ? 1 : 0, bx = 6.4 - pull * .6, by = -13.4 - bob, bl = tier >= 4 ? 9 : 7.6, bc = tier >= 3 ? '#8a5a26' : '#7a4a22';
    c.strokeStyle = shadeHex(bc, .6); c.lineWidth = 1.9 + (tier >= 4 ? .3 : 0); c.beginPath(); c.arc(bx - 1, by, bl, -1.18, 1.18); c.stroke(); c.strokeStyle = bc; c.lineWidth = 1.3 + (tier >= 4 ? .3 : 0); c.beginPath(); c.arc(bx - 1, by, bl, -1.18, 1.18); c.stroke();
    c.strokeStyle = 'rgba(255,230,180,.5)'; c.lineWidth = .4; c.beginPath(); c.arc(bx - 1.3, by, bl, -1.1, 1.1); c.stroke(); if (tier >= 3) { c.strokeStyle = GOLD; c.lineWidth = .45; c.beginPath(); c.arc(bx - 1, by, bl, -1.18, 1.18); c.stroke(); }
    const tx = bx - 1 + bl * Math.cos(-1.18), ty = by + bl * Math.sin(-1.18), bx2 = bx - 1 + bl * Math.cos(1.18), by2 = by + bl * Math.sin(1.18), hxs = pull ? 1.4 : bx - 1 + bl - (tier >= 4 ? 0 : 0);
    L(c, '#f0eee6', tx, ty, pull ? hxs : bx - 1 + bl - .6, by, .55); L(c, '#f0eee6', pull ? hxs : bx - 1 + bl - .6, by, bx2, by2, .55);
    if (pull) { L(c, '#e8d9b0', 1.4, by, 13, by, 1); P(c, '#dfe5ee', [13, by - 1.2, 15.4, by, 13, by + 1.2]); P(c, T.a, [1.6, by - .8, 3.6, by, 1.6, by + .8]); } else { L(c, '#e8d9b0', 3, by + .4, 12.6, by - .6, .7); P(c, '#dfe5ee', [12.6, by - 1.4, 14.6, by - .6, 12.6, by + .2]); }
    arm(bx + .2, by);
  } else if (t === 'sword' || t === 'swordsman' || t === 'general') {
    const g = t === 'general', big = g ? 16.5 : t === 'swordsman' ? 12.5 : 13, a0 = -1.2 + atk * 1.95, hx3 = 4.6 + atk * 2.6, hy3 = -13.2 - bob + atk * 1.6;
    if (t === 'swordsman') { farArm(-4.4, -12.4 - bob); u2shield(c, -5.2, -13 - bob, 5, 6.6, T, rm ? 'rround' : 'kite'); } else farArm(-3.4, -10.6 - bob);
    u2blade(c, hx3, hy3, a0, big, g ? 2.8 : 2.4, g ? '#f6f8fb' : '#eef2f8', g ? GOLD : t === 'swordsman' ? STEEL2 : GOLD); if (g) E(c, '#d33a2e', hx3 - Math.cos(a0) * 2.9, hy3 - Math.sin(a0) * 2.9, 1.1, 1.1);
    arm(hx3, hy3 + .2);
    if (atk > 0) { c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.6; c.beginPath(); c.arc(3, -13 - bob, g ? 16 : 12, -1.9, -.2); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 3.6; c.beginPath(); c.arc(3, -13 - bob, g ? 16 : 12, -1.9, -.2); c.stroke(); }
  }
}
function wheel(c, x, y, r, a) {                       // rueda de madera con llanta de hierro, radios y cubo
  E(c, '#1f1409', x, y, r + 1.1, r + 1.1); E(c, '#8a6234', x, y, r, r); E(c, '#3a2a18', x, y, r - 1.7, r - 1.7);
  c.strokeStyle = '#b08a52'; c.lineWidth = 1; for (let i = 0; i < 4; i++) { const t = a + i * Math.PI / 4; c.beginPath(); c.moveTo(x - Math.cos(t) * (r - 1), y - Math.sin(t) * (r - 1)); c.lineTo(x + Math.cos(t) * (r - 1), y + Math.sin(t) * (r - 1)); c.stroke(); }
  c.strokeStyle = '#4a4f5a'; c.lineWidth = .9; c.beginPath(); c.arc(x, y, r - .3, 0, TAU); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = .4; c.beginPath(); c.arc(x, y, r - .9, Math.PI * 1.1, Math.PI * 1.7); c.stroke();
  E(c, '#4a3220', x, y, 1.9, 1.9); E(c, '#c9a469', x, y, 1.2, 1.2); E(c, '#fff3b0', x - .3, y - .3, .4, .4);
}
function u2hleg(c, hx, hy, ph, front, near, hc, hd, sock, m) {     // pata de caballo: muslo, rodilla/corvejón, caña, cuartilla y casco
  const swing = m * Math.sin(ph) * 3, lift = m * Math.max(0, Math.cos(ph)) * 2.6;
  const fx = hx + swing + (front ? .6 : -.4), fy = -lift, kx = (hx + fx) / 2 + (front ? 1.2 : -1.7), ky = hy + (fy - hy) * .48 - (front ? lift * .25 : 0);
  const col = near ? hc : shadeHex(hc, .7), dk = near ? shadeHex(hc, .9) : shadeHex(hc, .66);
  u2tube(c, hx, hy, kx, ky, front ? 3.8 : 4.3, col); u2tube(c, kx, ky, fx, fy - 1.9, 2.3, dk);
  E(c, near ? shadeHex(hc, 1.12) : col, kx, ky, front ? 1.7 : 1.9, front ? 1.5 : 1.7);
  if (sock) u2tube(c, fx - .1, fy - 3.6, fx, fy - 1.8, 2.5, near ? '#efe9dc' : '#c8c2b4');
  P(c, '#17110a', [fx - 1.7, fy - 2, fx + 1.6, fy - 2, fx + 2.1, fy, fx - 2, fy]); R(c, 'rgba(255,255,255,.22)', fx - 1.4, fy - 1.9, .6, 1.3);
}
function drawKnight(c, e, T, sw, bob) {
  const t = e.type, atk = e.atk > 0 ? Math.sin(clamp(e.atk / .3, 0, 1) * Math.PI) : 0, m = e.moving ? 1 : 0, ph = (e.anim || 0) * 1.3, fp = mvFlap(e);
  const cav = t === 'cavalry', sc = t === 'scout', kn = t === 'knight', ln = t === 'lancer', ct = t === 'cataphract', ha = t === 'horsearcher';
  const hc = ct ? '#7d6e5a' : cav ? '#e2dccf' : sc ? '#cfa86e' : ha ? '#6a4326' : kn ? '#3a3330' : ln ? '#94602f' : '#80502a';
  const hd = ct ? '#453b2e' : cav ? '#9b9482' : sc ? '#8f6a3c' : ha ? '#442a15' : kn ? '#17130f' : ln ? '#5a3418' : '#5a3418';
  const mane = kn ? '#0d0b09' : cav ? '#f4efe4' : '#2a1a0c', barded = ct || kn || ln || cav;
  // patas lejanas y cola
  u2hleg(c, 3, -9.6, ph + Math.PI, true, false, hc, hd, cav || sc, m); u2hleg(c, -6.4, -10.8, ph, false, false, hc, hd, cav || sc, m);
  c.save(); c.translate(0, -bob * .7);
  c.fillStyle = mane; c.beginPath(); c.moveTo(-11, -16); c.quadraticCurveTo(-15.6 + fp, -14.4, -17 + fp * 1.2, -5.6); c.quadraticCurveTo(-14.6 + fp * .6, -9.6, -12.8, -9.6); c.quadraticCurveTo(-11, -12, -10.6, -13.4); c.closePath(); c.fill();
  for (let i = 0; i < 4; i++) L(c, shadeHex(mane, 1.5), -11.4, -15 + i * .6, -15.4 + fp * (.8 + i * .1) - i * .3, -7.4 - i * .5, .45);
  // cuerpo (tonel, pecho y grupa)
  const bg = c.createLinearGradient(0, -18, 0, -6.8); bg.addColorStop(0, shadeHex(hc, 1.18)); bg.addColorStop(.5, hc); bg.addColorStop(1, shadeHex(hc, .66));
  c.fillStyle = bg; c.beginPath(); c.moveTo(4, -17.6); c.quadraticCurveTo(-2, -16.2, -8.4, -17.4); c.quadraticCurveTo(-12.8, -16.6, -11.6, -11.4); c.quadraticCurveTo(-10.8, -7.4, -5.6, -7.2); c.quadraticCurveTo(0, -6.4, 4.8, -7.4); c.quadraticCurveTo(8.6, -9.4, 7.8, -14.4); c.quadraticCurveTo(7.4, -17, 4, -17.6); c.closePath(); c.fill();
  E(c, 'rgba(255,255,255,.16)', -7.4, -14.2, 3.8, 3.2); E(c, 'rgba(255,255,255,.14)', 4.2, -13.4, 2.4, 3.2); E(c, 'rgba(0,0,0,.16)', -1.6, -8.6, 6.4, 1.5); L(c, 'rgba(0,0,0,.18)', -4.4, -15.4, -4, -9.4, .5);
  // patas cercanas
  c.restore();
  u2hleg(c, 5.2, -9.4, ph, true, true, hc, hd, cav || sc, m); u2hleg(c, -8.4, -10.8, ph + Math.PI, false, true, hc, hd, cav || sc, m);
  c.save(); c.translate(0, -bob * .7);
  // cuello arqueado, crin y cabeza
  const hh = ct ? '#b3bbc9' : hc, ng = c.createLinearGradient(4, -26, 12, -14); ng.addColorStop(0, shadeHex(hc, 1.15)); ng.addColorStop(1, shadeHex(hc, .72));
  c.fillStyle = ng; c.beginPath(); c.moveTo(3.6, -16.4); c.quadraticCurveTo(5.4, -24.4, 10.8, -27.4); c.lineTo(13.2, -24.6); c.quadraticCurveTo(10.6, -19.8, 8.4, -13.2); c.closePath(); c.fill();
  c.fillStyle = mane; c.beginPath(); c.moveTo(3.8, -16.8); c.quadraticCurveTo(4.8, -25.4, 10.6, -28.6); c.lineTo(11.4, -26.8); c.quadraticCurveTo(8, -23, 6.8, -15.6); c.closePath(); c.fill();
  for (let i = 0; i < 5; i++) L(c, shadeHex(mane, 1.6), 5 + i * 1.3, -17.4 - i * 2.3, 2.6 + i * .6 - fp * .35, -14.6 - i * 2.1, .5);
  c.fillStyle = hh; c.beginPath(); c.moveTo(10, -27.6); c.quadraticCurveTo(14.6, -28.4, 18.2, -23.4); c.quadraticCurveTo(19.4, -21.2, 18.2, -19.8); c.lineTo(15.4, -20); c.quadraticCurveTo(12.6, -22, 11.4, -24.6); c.closePath(); c.fill();
  E(c, 'rgba(0,0,0,.16)', 13, -22.4, 2.8, 1.6); E(c, shadeHex(hc, .6), 17.8, -21.2, 1.5, 1.1); E(c, '#1a1008', 18.2, -21.6, .55, .45); L(c, 'rgba(0,0,0,.4)', 15.2, -20.2, 18, -20.3, .4);
  P(c, shadeHex(hc, .85), [9.6, -27.6, 10.4, -31.2, 12.2, -28]); P(c, mane, [10, -28.2, 10.5, -30.2, 11.4, -28.2]);
  E(c, '#fff', 13.6, -25.2, 1.1, .85); E(c, '#1a1008', 13.9, -25.2, .6, .7); L(c, shadeHex(hc, .6), 12.4, -26.1, 14.6, -25.9, .4);
  if (ct || kn) { P(c, ct ? '#c6ccd8' : '#9aa3b2', [10.2, -27.4, 16.6, -24.6, 17.6, -22.4, 15.6, -21.6, 12.2, -23.4, 11.2, -25.2]); L(c, GOLD, 10.4, -27.2, 16.8, -24.4, .6); R(c, T.a, 10.4, -31.2, 1.6, 3.4); }
  // manta / barda y silla
  const sx0 = -9.4;
  if (barded) {
    const full = ct || kn, hem = full ? -6.4 : -8.2;
    const mg = c.createLinearGradient(sx0, 0, 7, 0); mg.addColorStop(0, shadeHex(T.t, 1.15)); mg.addColorStop(1, shadeHex(T.t, .72));
    c.fillStyle = mg; c.beginPath(); c.moveTo(sx0 + .6, -17.2); c.lineTo(5.2, -17.2); c.quadraticCurveTo(7.4, -12.4, 6.6, hem + .6);
    for (let i = 0; i < 5; i++) c.quadraticCurveTo(5.4 - i * 3, hem + 2.4 - (i & 1) * .6, 4 - i * 3.2 - 1.6, hem + .4);
    c.quadraticCurveTo(sx0 - 1.6, hem - 1.6, sx0 + .6, -17.2); c.fill();
    R(c, GOLD, sx0 + .6, -17.4, 13.8, .8); L(c, T.d, sx0 + 1, hem + .2, 6.2, hem + .6, .7);
    if (ct) { chain(c, sx0 + 1, -15.6, 12, 7); R(c, '#aab3c2', sx0 + 1, -15.6, 12, .6); }
    E(c, '#1b120a', -1.6, -12.4, 2.6, 2.6); E(c, GOLD, -1.6, -12.4, 2.1, 2.1); E(c, T.t, -1.6, -12.4, 1.3, 1.3);
  } else R(c, T.d, sx0 + 2, -17.2, 10, 2.2);
  P(c, '#5a3418', [-6, -17.8, 3.6, -17.8, 3.2, -15.6, -5.2, -15.6]); R(c, '#2a1a0c', -6, -16, 9.6, .7); R(c, 'rgba(255,255,255,.2)', -5.6, -17.8, 8.6, .5); L(c, '#8d96a6', -.4, -15.4, .4, -10.4, .6); E(c, '#aab3c2', .4, -9.8, 1.1, .8);
  L(c, LEA2, 10.2, -25.6, 15.6, -22.2, .5); L(c, LEA, 15.2, -22.6, 3.4, -17.2, .4);   // cabezada y rienda
  // ---------- jinete ----------
  c.save(); c.translate(-1, -8.7);
  const th = atk * 8, lx = ct ? 34 : ln ? 38 : cav ? 30 : sc ? 21 : 24;
  const armor = ct ? '#d6dbe8' : sc ? '#a07850' : ha ? '#5b8a3c' : kn ? '#c3cad8' : ln ? '#c3c9d6' : '#9ba7b8', pantR = sc ? '#6b5434' : '#4b5163';
  if (kn || ct || ln) { const f = mvFlap(e), cg = c.createLinearGradient(-10, 0, 2, 0); cg.addColorStop(0, T.d); cg.addColorStop(1, T.t); c.fillStyle = cg; c.beginPath(); c.moveTo(-2.8, -17.4); c.lineTo(2.2, -17.4); c.quadraticCurveTo(1, -12, -1.4 - f * .3, -7); c.lineTo(-10.5 + f, -8.2); c.quadraticCurveTo(-6.6, -12.4, -2.8, -17.4); c.fill(); }
  // pierna cercana con bota y estribo
  u2tube(c, 1, -9, 5.4, -6, 3.5, pantR); u2tube(c, 5.4, -6, 3.2, -1.4, 2.9, pantR); P(c, '#2a1c10', [1.8, -2.6, 4.6, -2.6, 4.9, -.4, 7.4, .2, 7.4, 1.2, 1.7, 1.2]); 
  u2torso(c, armor, 0, kn || ct ? .3 : 0);
  if (!sc && !ha) { R(c, 'rgba(255,255,255,.25)', -3.2, -17, 1.4, 7); R(c, GOLD, -3.6, -10.4, 7.6, 1); P(c, T.t, [-2.4, -17.4, 2.8, -17.4, 3.2, -9.4, -2.8, -9.4]); P(c, T.d, [.6, -17.4, 2.8, -17.4, 3.2, -9.4, .6, -9.4]); R(c, GOLD, -2.4, -17.4, 5.2, .7); E(c, GOLD, .2, -13.4, 1.1, 1.4); }
  else { R(c, T.t, -3.6, -10.8, 7.4, 1.6); L(c, LEA2, -3.6, -17, 3.4, -10.4, 1); }
  if (ct) { chain(c, -4, -17, 8, 7); E(c, GOLD, .5, -17.9, 3.7, 1.2); }
  if (kn) { E(c, STEEL, -3.4, -16.8, 2, 1.8); E(c, STEEL, 3.6, -16.8, 2, 1.8); E(c, 'rgba(255,255,255,.4)', -3.8, -17.2, 1, .6); }
  u2head(c, 0, { hair: (cav || kn || ln || ct) ? null : sc ? '#5a3a22' : null });
  const hx = .7, hy = -21.8;
  if (sc && isRoman(e.team)) romanHelm(c, hx, hy, 'cap', T, fp);
  else if (sc) { E(c, '#b8923f', hx, hy - 2.3, 6.4, 1.9); E(c, '#e0c070', hx - .2, hy - 2.6, 6, 1.6); c.fillStyle = '#e8cc7e'; c.beginPath(); c.ellipse(hx, hy - 3.3, 3.6, 2.7, 0, Math.PI, 0); c.fill(); R(c, T.t, hx - 3.6, hy - 3.7, 7.2, 1.2); }
  else if (ha) { c.fillStyle = '#4f7a3a'; c.beginPath(); c.ellipse(hx - .1, hy - 1.4, 3.9, 3.3, 0, Math.PI, 0); c.fill(); R(c, '#2d5a2a', hx - 3.8, hy - 1.6, 2.2, 4.4); u2tube(c, hx + .6, hy - 3.4, hx - 3.4, hy - 7.6, 1.1, T.a); }
  else {
    const hm = ct ? '#e6ebf4' : kn ? '#c3cad8' : '#b8c0cc';
    if (kn) { c.fillStyle = hm; c.beginPath(); c.moveTo(hx - 3.9, hy + 3.6); c.lineTo(hx - 3.9, hy - 4.4); c.quadraticCurveTo(hx, hy - 5.8, hx + 4.2, hy - 4.4); c.lineTo(hx + 4.2, hy + 3.6); c.lineTo(hx + 2.2, hy + 3.6); c.lineTo(hx + 2.2, hy + .6); c.lineTo(hx - 3.1, hy + .6); c.closePath(); c.fill(); R(c, '#1a1d26', hx + .4, hy - 1.2, 3.8, .9); R(c, STEEL2, hx + 1, hy - 4.6, .8, 8); R(c, STEEL2, hx - 3.9, hy - 1.4, 8.1, .8); E(c, 'rgba(255,255,255,.5)', hx - 1.8, hy - 3.8, 1.4, 1); }
    else { c.fillStyle = hm; c.beginPath(); c.moveTo(hx - 3.9, hy + 1.6); c.quadraticCurveTo(hx - 4.3, hy - 4.8, hx, hy - 5.3); c.quadraticCurveTo(hx + 4.3, hy - 4.8, hx + 4, hy + .6); c.lineTo(hx + 2.6, hy - 1.4); c.lineTo(hx - 3, hy - 1.2); c.lineTo(hx - 3.4, hy + 3); c.closePath(); c.fill(); R(c, ct ? GOLD : STEEL2, hx - 3.9, hy - 1.7, 8.3, .8); if (!ln) R(c, '#5a5f6c', hx + 2.2, hy - 1, 1, 3.4); E(c, 'rgba(255,255,255,.5)', hx - 1.8, hy - 3.9, 1.4, 1); }
    if (cav) { P(c, T.t, [hx - 1.2, hy - 5.2, hx + 1.4, hy - 5.2, hx + .4, hy - 9.6, hx - 3, hy - 7.6]); P(c, T.a, [hx - .4, hy - 5.2, hx + .8, hy - 5.2, hx + .3, hy - 8.4]); }
    else if (kn) { c.fillStyle = T.t; c.beginPath(); c.moveTo(hx - 1.6, hy - 5.4); c.quadraticCurveTo(hx - 1, hy - 11, hx - 5 - fp * .4, hy - 9.4); c.quadraticCurveTo(hx - 3.4, hy - 6.2, hx + 1.8, hy - 5.4); c.fill(); R(c, GOLD, hx - 1.6, hy - 5.8, 3.4, 1); }
    else if (ln) { P(c, T.t, [hx - 1.2, hy - 5.2, hx + 1.4, hy - 5.2, hx + .4, hy - 9, hx - 2.6, hy - 7.4]); R(c, GOLD, hx - 1.2, hy - 5.6, 2.6, .9); }
    else if (ct) { P(c, T.t, [hx - 1.8, hy - 5.2, hx + 2, hy - 5.2, hx + .4, hy - 11.4, hx - 3.8, hy - 9.2]); P(c, T.a, [hx - .6, hy - 5.2, hx + 1, hy - 5.2, hx + .3, hy - 10]); R(c, GOLD, hx - 1.8, hy - 5.8, 3.8, 1.1); }
    if (isRoman(e.team)) romanHelm(c, hx, hy, 'crest', T, fp);
  }
  c.restore();
  // lanza / arco, brazos y escudo
  if (ha) {
    c.strokeStyle = '#4a2f16'; c.lineWidth = 1.9; c.beginPath(); c.arc(9, -22 - bob * .7, 7, -1.2, 1.2); c.stroke(); c.strokeStyle = '#8a5a26'; c.lineWidth = 1.2; c.beginPath(); c.arc(9, -22 - bob * .7, 7, -1.2, 1.2); c.stroke();
    L(c, '#eee', 9 + 7 * Math.cos(-1.2), -22 + 7 * Math.sin(-1.2), 6 - atk * 3, -22, .6); L(c, '#e3e8f0', 6 - atk * 3, -22, 17, -22, .8);
  } else {
    u2tube(c, -7 + th, -19.4, lx + th, -27, 1.7, '#c9a469'); L(c, 'rgba(255,255,255,.4)', -7 + th, -19.9, lx + th, -27.5, .4);
    P(c, '#aab3c2', [lx + th, -28.2, lx + 7.4 + th, -26.4, lx + th, -24.6]); P(c, '#e8edf5', [lx + th, -28.2, lx + 7.4 + th, -26.4, lx + th, -26.6]);
    if (!sc) { c.fillStyle = T.t; c.beginPath(); c.moveTo(lx - 4 + th, -26); c.quadraticCurveTo(lx - 8 + th - fp * .3, -25.4, lx - 12 - (ct || ln ? 3 : 0) + th - fp * .5, -23.6); c.lineTo(lx - 4 + th, -22.2); c.closePath(); c.fill(); P(c, T.a, [lx - 4 + th, -26, lx - 8 + th, -25.4, lx - 4 + th, -24.6]); }
    u2arm(c, 1.4, -25, 3.6 + th * .5, -21 + (th ? -.4 : 0), armor, SK, 2.3, 1, { cuff: STEEL });
    if (kn) { c.save(); c.translate(-1, -8.7); u2shield(c, -4.2, -12.6, 4.6, 6.2, T, isRoman(e.team) ? 'rround' : 'kite'); c.restore(); }
  }
  c.restore();
}
function u2beam(c, x1, y1, x2, y2, w, col) {              // viga de madera con veta, luz y sombra (extremos rectos)
  L(c, shadeHex(col, .62), x1, y1, x2, y2, w); L(c, col, x1 - .2, y1 - .3, x2 - .2, y2 - .3, w * .74); L(c, shadeHex(col, 1.28), x1 - .4, y1 - .6, x2 - .4, y2 - .6, w * .22);
  const l = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / l, uy = (y2 - y1) / l;
  for (let d = 3; d < l - 1; d += 5.5) L(c, 'rgba(40,20,5,.28)', x1 + ux * d, y1 + uy * d - w * .1, x1 + ux * (d + 2.4), y1 + uy * (d + 2.4) - w * .1, .3);
}
function u2band(c, x, y, ang, w) { const nx = -Math.sin(ang), ny = Math.cos(ang); L(c, '#2f333d', x + nx * w / 2, y + ny * w / 2, x - nx * w / 2, y - ny * w / 2, 1.1); L(c, 'rgba(255,255,255,.28)', x + nx * w / 2 - .3, y + ny * w / 2 - .3, x - nx * w / 2 - .3, y - ny * w / 2 - .3, .35); }
function drawSiegeUnit(c, e, T) {
  const t = e.type, atk = e.atk > 0 ? Math.sin(clamp(e.atk / .3, 0, 1) * Math.PI) : 0, wa = e.moving ? e.anim * .7 : 0, WD = '#a8743c', WD2 = '#6b4a2a', WD3 = '#c99f60', IR = '#3b3f4a';
  if (t === 'ram') {
    const th = atk * 9;
    u2beam(c, -17, -6.6, 15, -6.6, 2.6, WD2); wheel(c, -13, -5.4, 6, wa); wheel(c, 11, -5.4, 6, wa);
    // tronco colgado con cadenas y cabeza de hierro en forma de carnero
    u2beam(c, -23 + th, -11.6, 25 + th, -11.6, 6.4, '#7a5230'); for (let i = 0; i < 5; i++) u2band(c, -17 + i * 9 + th, -11.6, 0, 6.8);
    P(c, '#8d96a6', [24 + th, -15.4, 30.6 + th, -14.6, 33.4 + th, -12, 32 + th, -9.4, 29 + th, -8.2, 24 + th, -8.2]); P(c, '#dfe5ee', [24 + th, -15.4, 30.6 + th, -14.6, 32.4 + th, -13.2, 24 + th, -12.6]); R(c, '#2f333d', 23.4 + th, -15.6, 1.6, 7.6); E(c, '#aab3c2', 31 + th, -12.6, 1.5, 1.2);
    P(c, '#aab3c2', [30 + th, -15, 33.4 + th, -17.6, 34.4 + th, -14.8, 32 + th, -13.6]); P(c, '#aab3c2', [30 + th, -9.2, 33.4 + th, -6.6, 34.4 + th, -9.2, 32 + th, -10.2]);
    L(c, '#3a3a44', -8, -25, -8 + th * .1, -14.8, .9); L(c, '#3a3a44', 10, -25, 10 + th * .1, -14.8, .9); E(c, '#3a3a44', -8, -25, 1, 1); E(c, '#3a3a44', 10, -25, 1, 1);
    // montantes y cobertizo
    for (const x of [-19, 17]) { u2beam(c, x, -9.4, x, -26, 3, WD2); u2band(c, x, -17, Math.PI / 2, 3.4); }
    P(c, '#6e4a28', [-23, -24, 23, -24, 18.6, -36, -18.6, -36]); P(c, '#8d6238', [-23, -24, 23, -24, 21.6, -27.6, -21.6, -27.6]);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const y = -26 - r * 2.6, w = 46 - r * 3.2 - 2, x = -w / 2 + i * w / 9 + (r & 1 ? 2.4 : 0); R(c, (i + r) & 1 ? '#7a5230' : '#8d6238', x, y - 2.5, w / 9 - .3, 2.4); }
    L(c, '#3a2a18', -18.6, -36, 18.6, -36, 1.5); L(c, '#c99f60', -18, -36.4, 18, -36.4, .5);
    P(c, T.t, [-23, -24, 23, -24, 22.2, -22, -22.2, -22]); R(c, T.d, -22.2, -22.4, 44.4, .8); R(c, GOLD, -23, -24.6, 46, .6);
    for (let i = 0; i < 4; i++) { const sx = -13.5 + i * 9; E(c, '#1b120a', sx, -17.6, 3.1, 3.1); E(c, i & 1 ? T.a : T.t, sx, -17.6, 2.5, 2.5); E(c, GOLD, sx, -17.6, .9, .9); }
    for (let i = 0; i < 2; i++) { const sx = -2 + i * 11; E(c, SK, sx + 2, -20.4, 2.1, 2.1); c.fillStyle = '#b8c0cc'; c.beginPath(); c.arc(sx + 2, -20.8, 2.5, Math.PI, 0); c.fill(); E(c, 'rgba(255,255,255,.4)', sx + 1.2, -22.4, .9, .5); }
    L(c, '#6b4a2a', 14, -36, 14, -46, 1.1); c.fillStyle = T.t; c.beginPath(); c.moveTo(14, -46); c.quadraticCurveTo(19, -47.4, 24, -44.8); c.lineTo(21, -43); c.lineTo(24, -41); c.quadraticCurveTo(19, -42.6, 14, -41); c.fill(); P(c, T.a, [14, -46, 19, -47.2, 24, -44.8, 19, -44.8]); E(c, GOLD, 14, -46.6, 1.2, 1.2);
  } else if (t === 'catapult') {
    // Catapulta-torre sobre orugas: marco en A reforzado, brazo con jaula de piedra, estandarte, timón y cuerdas
    const rm = isRoman(e.team), arm = atk > 0 ? -2.0 + atk * 1.9 : -2.0, px = 0, py = -42, A = 20, B = 6;
    const LG = rm ? '#a82a24' : WD2, LG2 = rm ? '#d2453a' : WD, DK = rm ? '#5e1613' : '#4f3820', BR = rm ? GOLD : '#59606e', BR2 = rm ? '#fff0a0' : '#8e97a8';
    const brk = (x, y, w, h) => { R(c, '#1b120a', x - w / 2 - .5, y - h / 2 - .5, w + 1, h + 1); R(c, BR, x - w / 2, y - h / 2, w, h); R(c, BR2, x - w / 2, y - h / 2, w, .6); };
    // orugas: cadena con ruedas pequeñas
    R(c, '#14121a', -22, -9.4, 44, 9.6); R(c, '#2c2a34', -21.2, -8.8, 42.4, 8.4); R(c, '#3a3844', -21, -8.8, 42, 1.4);
    for (let i = 0; i < 22; i++) { const x = -20.4 + i * 1.95; R(c, '#14121a', x, -9, .5, 1.1); R(c, '#14121a', x + .9, -1.3, .5, 1.1); }
    for (let i = 0; i < 6; i++) { const x = -14.8 + i * 6.1; E(c, '#1b120a', x, -5, 3.1, 3.1); E(c, '#8a6a3c', x, -5, 2.5, 2.5); E(c, '#3a2a18', x, -5, 1.2, 1.2); for (let k = 0; k < 4; k++) { const g = wa * 1.4 + k * Math.PI / 4; L(c, '#5a4326', x - Math.cos(g) * 2.4, -5 - Math.sin(g) * 2.4, x + Math.cos(g) * 2.4, -5 + Math.sin(g) * 2.4, .4); } }
    // rueda dentada trasera y soporte
    E(c, '#1b120a', -21, -5, 3, 3); E(c, '#6b7080', -21, -5, 2.4, 2.4); for (let k = 0; k < 8; k++) { const g = wa + k * Math.PI / 4; R(c, '#6b7080', -21 + Math.cos(g) * 2.8 - .5, -5 + Math.sin(g) * 2.8 - .5, 1, 1); } E(c, '#2a2a30', -21, -5, .9, .9);
    // cubierta
    u2beam(c, -20, -12.4, 20, -12.4, 3.4, rm ? DK : WD2); u2beam(c, -19, -14.4, 19, -14.4, 1.6, LG2);
    // proa: lobo de hierro o pila de balas
    if (rm) { for (const [x, y, r] of [[19.6, -16, 2.5], [23, -15.4, 2.2], [21.2, -19.2, 2.3]]) { E(c, '#1b1b20', x, y, r + .5, r + .5); E(c, '#555a68', x, y, r, r); E(c, '#8b92a2', x - .7, y - .8, r * .4, r * .3); } }
    else { P(c, '#2a2d36', [16, -13, 21, -20, 24.4, -19, 26.6, -16.4, 25.2, -14.4, 22, -13.6, 24, -12.4, 16, -12.4]); P(c, '#8e97a8', [17.4, -13.4, 21, -19, 24, -18.2, 25.4, -16, 23.8, -15, 21, -14.6, 22.6, -13.4]); P(c, '#aab3c2', [21, -19, 22.4, -22, 23.2, -18.4]); P(c, '#6b7080', [23.4, -16.4, 25.6, -15.6, 24, -14.8]); E(c, '#ffd04a', 22.4, -17.2, .6, .6); R(c, '#14121a', 24.4, -15.2, 1.4, .5); }
    // patas del marco en A (más oscuras detrás), travesaños, cruces
    u2beam(c, -11.4, -13, -7.2, -48, 3, DK); u2beam(c, 11.4, -13, 7.2, -48, 3, DK);
    u2beam(c, -14, -13.4, -8.6, -49, 3.8, LG); u2beam(c, 14, -13.4, 8.6, -49, 3.8, LG);
    u2beam(c, -12.6, -15, 7.8, -33, 1.7, LG2); u2beam(c, 12.6, -15, -7.8, -33, 1.7, LG2); u2beam(c, -10.4, -33.4, 10.4, -33.4, 2.2, LG2); u2beam(c, -12.8, -21, 12.8, -21, 2.2, LG2);
    u2beam(c, -10.2, -34.2, 9, -45, 1.4, LG2); u2beam(c, 10.2, -34.2, -9, -45, 1.4, LG2);
    // tablones y viga superior con herrajes
    R(c, '#1b120a', -8.6, -46.6, 17.2, 7.6); R(c, DK, -8, -46, 16, 6.4); for (let i = 0; i < 4; i++) L(c, 'rgba(0,0,0,.28)', -8, -44.6 + i * 1.6, 8, -44.6 + i * 1.6, .3);
    u2beam(c, -13, -50.6, 13, -50.6, 3.2, LG2);
    brk(-11.8, -50.6, 2.6, 4); brk(11.8, -50.6, 2.6, 4); brk(-10.8, -34, 3, 2.2); brk(10.8, -34, 3, 2.2); brk(-12.6, -21, 3, 2.2); brk(12.6, -21, 3, 2.2); brk(-13.6, -13.6, 3.2, 2.6); brk(13.6, -13.6, 3.2, 2.6);
    brk(0, -33.6, 4.6, 2.6); for (const sg of [-1, 1]) { L(c, '#1b120a', sg * 3, -29, sg * -3, -23.6, 2.4); L(c, BR, sg * 3, -29, sg * -3, -23.6, 1.3); }
    // piñones pequeños en la base
    E(c, '#2a2a30', 8.4, -17.4, 2.6, 2.6); for (let k = 0; k < 6; k++) { const g = wa + k * Math.PI / 3; R(c, '#7a6a48', 8.4 + Math.cos(g) * 2.8 - .5, -17.4 + Math.sin(g) * 2.8 - .5, 1, 1); } E(c, '#8a6a3c', 8.4, -17.4, 2, 2);
    // estandarte colgante
    R(c, '#c8b078', -6.8, -35.4, 13.6, .9); P(c, '#14121a', [-6.2, -34.6, 6.2, -34.6, 6.2, -20.4, 0, -15.4, -6.2, -20.4]); P(c, T.t, [-5.4, -34, 5.4, -34, 5.4, -20.8, 0, -16.8, -5.4, -20.8]); P(c, T.d, [-5.4, -34, -1.6, -34, -1.6, -18.4, 0, -16.8, -5.4, -20.8]); P(c, T.t, [-1.6, -34, 5.4, -34, 5.4, -20.8, 0, -16.8, -1.6, -18.4]);
    L(c, GOLD, -5.4, -34, 5.4, -34, .6); L(c, GOLD, -5.4, -34, -5.4, -20.8, .5); L(c, GOLD, 5.4, -34, 5.4, -20.8, .5); L(c, GOLD, -5.4, -20.8, 0, -16.8, .5); L(c, GOLD, 5.4, -20.8, 0, -16.8, .5);
    if (rm) { c.strokeStyle = GOLD; c.lineWidth = .9; c.beginPath(); c.arc(0, -26.4, 3.8, .6, Math.PI * 2 - .6 + Math.PI); c.stroke(); c.beginPath(); c.arc(0, -26.4, 1.6, 0, 7); c.stroke(); }
    else { P(c, GOLD, [-4, -31.6, -2.6, -29.6, 2.6, -29.6, 4, -31.6, 3.4, -26.4, 1.4, -23.2, -1.4, -23.2, -3.4, -26.4]); P(c, GOLD, [-4, -31.6, -2.8, -30.2, -3.8, -29]); P(c, GOLD, [4, -31.6, 2.8, -30.2, 3.8, -29]); E(c, T.d, -1.4, -27.6, .55, .55); E(c, T.d, 1.4, -27.6, .55, .55); E(c, '#2a1a10', 0, -24.2, .6, .5); }
    // timón (torno) con radios
    const wx = -19.4, wy = -25;
    for (let k = 0; k < 8; k++) { const g = wa * 1.6 + k * Math.PI / 4; L(c, '#6b4a2a', wx, wy, wx + Math.cos(g) * 6, wy + Math.sin(g) * 6, 1); E(c, '#c99f60', wx + Math.cos(g) * 6, wy + Math.sin(g) * 6, .9, .9); }
    c.strokeStyle = '#1f1409'; c.lineWidth = 2.2; c.beginPath(); c.arc(wx, wy, 4.4, 0, 7); c.stroke(); c.strokeStyle = '#c99f60'; c.lineWidth = 1.3; c.beginPath(); c.arc(wx, wy, 4.4, 0, 7); c.stroke(); E(c, '#3a2a18', wx, wy, 1.6, 1.6);
    // brazo largo con jaula/copa de piedra
    const ex = px + Math.cos(arm) * A, ey = py + Math.sin(arm) * A, bx = px - Math.cos(arm) * B, by = py - Math.sin(arm) * B;
    L(c, '#c8b078', bx, by, wx, wy, .8); L(c, '#c8b078', ex, ey + 1, -12.4, -29, .6);
    u2beam(c, bx, by, ex, ey, 3.6, rm ? '#b0302a' : '#8a5a2b'); for (const f of [.3, .62]) u2band(c, px + Math.cos(arm) * A * f, py + Math.sin(arm) * A * f, arm, 4);
    if (rm) { c.strokeStyle = GOLD; c.lineWidth = 1.5; c.beginPath(); c.arc(ex, ey + 1, 3.4, .1, Math.PI - .1); c.stroke(); if (atk < .65) { E(c, '#2a2a30', ex, ey - 1.4, 3.8, 3.8); E(c, '#8b92a2', ex, ey - 1.4, 3.2, 3.2); E(c, '#c9d0dc', ex - 1, ey - 2.4, 1, .9); } }
    else { E(c, '#2a2d36', ex, ey, 4.4, 4.4); if (atk < .65) { E(c, '#7a7f8c', ex, ey, 3.3, 3.3); E(c, '#a9afbc', ex - 1, ey - 1, 1.4, 1); E(c, '#5b6070', ex + 1, ey + 1, 1.2, 1); } c.strokeStyle = '#59606e'; c.lineWidth = 1; c.beginPath(); c.arc(ex, ey, 3.9, 0, 7); c.stroke(); c.beginPath(); c.ellipse(ex, ey, 1.7, 3.9, 0, 0, 7); c.stroke(); }
    E(c, '#1b120a', px, py, 4.4, 4.4); E(c, rm ? GOLD : '#8e97a8', px, py, 3.6, 3.6); E(c, rm ? '#fff0a0' : '#c9d0dc', px - .8, py - .9, 1.3, 1); E(c, '#2a2a30', px, py, 1.2, 1.2);
    for (const k of [0, 1, 2, 3, 4, 5]) { const g = k * Math.PI / 3; E(c, '#14121a', px + Math.cos(g) * 3.1, py + Math.sin(g) * 3.1, .4, .4); }
    // asta y bandera
    L(c, '#6b4a2a', 5.4, -51, 5.4, -66, 1.1); E(c, GOLD, 5.4, -66.4, 1.1, 1.1); c.fillStyle = T.t; c.beginPath(); c.moveTo(5.4, -66); c.quadraticCurveTo(10.5, -67.6, 15.6, -65); c.lineTo(12.6, -63.2); c.lineTo(15.6, -61); c.quadraticCurveTo(10.5, -62.6, 5.4, -60.4); c.closePath(); c.fill();
  } else {
    // Trebuchet: marco en A alto con poste central, brazo largo con honda y barril de contrapeso
    const rm = isRoman(e.team), arm = atk > 0 ? -.2 + atk * 2.4 - 1.3 : -2.55, px = 0, py = -52, Lb = 28, La = 15;
    const LG = rm ? '#a82a24' : WD2, LG2 = rm ? '#d2453a' : WD, BR = rm ? GOLD : '#59606e';
    u2beam(c, -21, -8, 21, -8, 3.6, WD2); u2beam(c, -17, -11, 17, -11, 2.4, WD); u2beam(c, -9, -9.4, -4, -14.4, 2, WD); R(c, '#2a1c10', -12, -6.8, 24, 1.8);
    wheel(c, -17, -5.6, 6.2, wa); wheel(c, 17, -5.6, 6.2, wa);
    u2beam(c, -20, -10, -1.8, -52, 3.8, LG); u2beam(c, 20, -10, 1.8, -52, 3.8, LG); u2beam(c, 0, -10, 0, -51, 4.2, rm ? '#c03a30' : '#7a5230');
    u2beam(c, -15, -20, 15, -20, 2, LG2); u2beam(c, -10.6, -32, 10.6, -32, 2, LG2); u2beam(c, -6, -42, 6, -42, 1.8, LG2);
    u2beam(c, -16, -20.4, 7.6, -31.6, 1.4, LG2); u2beam(c, 16, -20.4, -7.6, -31.6, 1.4, LG2); 
    for (const [x, y] of [[-17.6, -20], [17.6, -20], [-10.6, -32], [10.6, -32], [-6, -42], [6, -42]]) { R(c, '#1b120a', x - 1.8, y - 1.6, 3.6, 3.2); R(c, BR, x - 1.4, y - 1.2, 2.8, 2.4); }
    const bx = px + Math.cos(arm) * Lb, by = py + Math.sin(arm) * Lb, cx2 = px - Math.cos(arm) * La, cy2 = py - Math.sin(arm) * La;
    u2beam(c, cx2, cy2, bx, by, 3.4, rm ? '#b0302a' : '#8a5a2b'); for (const f of [.25, .55, .8]) u2band(c, px + Math.cos(arm) * Lb * f, py + Math.sin(arm) * Lb * f, arm, 3.8);
    // contrapeso: barril con aros de hierro colgado de dos cuerdas
    L(c, '#c8b078', cx2 - 2, cy2, cx2 - 3.4, cy2 + 6, .6); L(c, '#c8b078', cx2 + 2, cy2, cx2 + 3.4, cy2 + 6, .6);
    const bw = 5.2, bt = cy2 + 5.6; R(c, '#1b120a', cx2 - bw - .8, bt - .6, bw * 2 + 1.6, 12.6); R(c, '#7a5230', cx2 - bw, bt, bw * 2, 11.4); for (let i = 1; i < 5; i++) L(c, 'rgba(40,20,5,.35)', cx2 - bw + i * bw * .4, bt, cx2 - bw + i * bw * .4, bt + 11.4, .3);
    R(c, 'rgba(255,255,255,.2)', cx2 - bw, bt, 1.4, 11.4); for (const y of [bt + 1.6, bt + 9]) { R(c, '#1b1b22', cx2 - bw - .6, y - .8, bw * 2 + 1.2, 2); R(c, '#8e97a8', cx2 - bw - .4, y - .6, bw * 2 + .8, .8); }
    E(c, '#1b120a', cx2, bt + .2, bw, 1.2); E(c, '#8d6238', cx2, bt, bw - .4, 1);
    // honda y piedra
    const sx2 = bx + (atk > 0 ? Math.cos(arm + 2) * 9 : 0), sy2 = by + (atk > 0 ? Math.sin(arm + 2) * 9 : 12);
    L(c, '#d0b880', bx, by, sx2 - 2.8, sy2, .6); L(c, '#d0b880', bx, by, sx2 + 2.8, sy2, .6);
    E(c, '#4a3220', sx2, sy2 + 1.2, 3.6, 2.4); E(c, '#3a2a18', sx2, sy2 + .8, 3, 1.5); if (atk < .5) { E(c, '#6e7280', sx2, sy2 - .4, 2.6, 2.6); E(c, '#9aa0ae', sx2 - .8, sy2 - 1, 1, .8); }
    E(c, '#1b120a', px, py, 3.4, 3.4); E(c, '#aab3c2', px, py, 2.4, 2.4); E(c, '#2a2a30', px, py, 1, 1);
    L(c, '#6b4a2a', 24, -9.6, 24, -23, 1.1); c.fillStyle = T.t; c.beginPath(); c.moveTo(24, -23); c.quadraticCurveTo(28.4, -24.2, 32.4, -21.8); c.lineTo(30, -20.2); c.lineTo(32.4, -18.4); c.quadraticCurveTo(28.4, -19.8, 24, -18); c.closePath(); c.fill();
  }
}
