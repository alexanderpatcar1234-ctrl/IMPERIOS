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
function bake(key, ox, oy, w, h, drawFn, shadow) {
  let sp = sprCache.get(key); if (sp) return sp;
  const big = mkCanvas(w * SPS, h * SPS), bc = big.getContext('2d');
  bc.scale(SPS, SPS); bc.translate(ox, oy);
  BAKING = true; try { drawFn(bc); } finally { BAKING = false; }
  const W0 = big.width, H0 = big.height, d = bc.getImageData(0, 0, W0, H0).data;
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
  const key = 'u|' + e.type + '|' + e.team + '|' + aq + '|' + atkq + '|' + (e.carry > 0 ? (e.carryT || 1) : 0) + '|' + (wk ? 1 : 0) + '|' + (mv ? 1 : 0);
  const sgz = isSiege(e.type), k = USC(e.type);
  return bake(key, (sgz ? 70 : hz ? 70 : 45) * k, (sgz ? 74 : hz ? 80 : 60) * k, (sgz ? 150 : hz ? 160 : 110) * k, (sgz ? 110 : hz ? 100 : 90) * k, c => {
    drawUnitRaw(c, { type: e.type, team: e.team, atk: atkq ? [0, .05, .15, .25][atkq] : 0, carry: e.carry > 0 ? e.carry : 0, carryT: e.carryT, work: wk, moving: mv, anim: aq >= 0 ? (aq + .5) / 8 * TAU : 0, face: 1 });
  });
}
function bldSprite(b) {
  const d = BDEF[b.type], bigC = b.type === 'castle', open = b.type === 'gate' ? Math.round((b.open || 0) * 4) / 4 : 0;
  const w = bigC ? 260 : d.w + 120, h = bigC ? 210 : d.h + 90;
  return bake('b|' + b.type + '|' + b.team + '|' + ((b.type==='wall'||b.type==='gate') ? 0 : S.pl[b.team].age) + '|' + open, w / 2, h - 16, w, h,
    c => drawBld(c, { type: b.type, team: b.team, built: true, flash: 0, open, w: d.w, h: d.h, prog: 1 }, 0, 0), true);
}
function treeSprite(r) { return bake('t|' + Math.round(r.s * 10), 40, 78, 80, 100, c => drawTree(c, 0, 0, r.s, 0), true); }
function mineSprite(r) { return bake('m|' + r.rtype, 40, 52, 80, 70, c => drawMine(c, 0, 0, r.rtype), true); }
function animalSprite() { return bake('a|alive', 40, 48, 80, 70, c => drawAnimal(c, 0, 0, 1, false, 0)); }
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
function unitTop(type) { const a = artReady && unitArt(type); return a ? a[0].ay * a[0].s + 3 : (isSiege(type) ? (type === 'ram' ? 30 : type === 'catapult' ? 38 : 56) : (isHorse(type) ? 43 : 35)) * USC(type); }
function unitHW(type) { const a = artReady && unitArt(type); return a ? Math.max(7, a[0].w * a[0].s * .3) : (isSiege(type) ? 17 : (isHorse(type) ? 11 : 7)) * USC(type); }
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
  if (b.type === 'wall' || b.type === 'gate') { castShadow(c, wallSprite(b), sx, b.y, .3); return; }
  const sp = bldArt(b);
  if (!sp) { castShadow(c, bldSprite(b), sx, b.y, .30); return; }
  if (!sp.sh) { const sh = mkCanvas(sp.w, sp.h), s3 = sh.getContext('2d'); try { s3.filter = 'blur(1.5px)'; } catch (e) {} s3.drawImage(sp.cv, 0, 0); s3.filter = 'none'; s3.globalCompositeOperation = 'source-in'; s3.fillStyle = '#10140a'; s3.fillRect(0, 0, sp.w, sp.h); sp.sh = sh; }
  c.save(); c.translate(sx, b.y); c.transform(1, 0, -0.5, -0.24, 0, 0); c.globalAlpha = .32;
  c.drawImage(sp.sh, -sp.ax * sp.s, -sp.ay * sp.s, sp.w * sp.s, sp.h * sp.s); c.restore();
}
function drawBldConstruct(c, b, sx) {
  if (b.type === 'wall' || b.type === 'gate') { const pr = clamp(b.prog || 0, 0, 1); c.save(); c.globalAlpha = .4 + .5 * pr; drawWallPiece(c, b, sx, b.y); c.restore(); R(c, '#111', sx - 10, b.y + 5, 20, 3); R(c, '#e6c14a', sx - 9, b.y + 5.5, 18 * pr, 2); return; }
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
  if (b.type === 'wall' || b.type === 'gate') { const w2 = b.len ? b : { type: b.type, team: b.team, ang: 0, len: b.type === 'gate' ? GATE_L : 44, open: 0 }, sp2 = wallSprite(w2), ww = sp2.cv.width / SPS, hh = sp2.cv.height / SPS, k = Math.min(maxW / ww, maxH / hh); c.drawImage(sp2.cv, cx - ww * k / 2, cy - hh * k / 2, ww * k, hh * k); return; }
  const sp = bldArt(b);
  if (sp) { const w = sp.w * sp.s, h = sp.h * sp.s, k = Math.min(maxW / w, maxH / h); c.drawImage(sp.cv, cx - w * k / 2, cy - h * k / 2, w * k, h * k); return; }
  const d = BDEF[b.type], k = Math.min(maxW / (d.w + 20), maxH / (d.h + 20));
  drawBldProc(c, Object.assign({}, b, { y: 0, built: true, flash: 0, open: 0 }), cx, cy + d.h * k / 2, k);
}
function drawUnitProc(c, e, x, y, sc, ring, noShadow) {
  sc = sc || 1;
  const uk = USC(e.type);
  if (c === g && !noShadow) softShadow(c, x + 2, y + .5, (isSiege(e.type) ? 19 : isHorse(e.type) ? 13 : 7.5) * uk, (isSiege(e.type) ? 4.4 : 3.2) * uk, .5);
  if (ring) { c.save(); c.translate(x, y); c.scale(sc, sc); c.fillStyle = 'rgba(90,255,60,.30)'; c.beginPath(); c.ellipse(0, 0, (isSiege(e.type) ? 22 : isHorse(e.type) ? 14 : 10) * uk, 3.8 * uk, 0, 0, TAU); c.fill(); c.strokeStyle = '#8dff58'; c.lineWidth = 1.2; c.stroke(); c.restore(); }
  const sp = unitSprite(e);
  c.save(); c.translate(x, y); if (e.face < 0) c.scale(-1, 1);
  c.drawImage(sp.cv, -sp.ox * sc, -sp.oy * sc, sp.cv.width / SPS * sc, sp.cv.height / SPS * sc); c.restore();
}
function drawUnitRaw(c, e) {
  const T = TC(e.team), mv = e.moving, sw = mv ? Math.sin(e.anim) * 3 : 0, bob = mv ? Math.abs(Math.sin(e.anim)) * 1.2 : 0, k = USC(e.type);
  c.save(); c.scale(k, k);
  if (isSiege(e.type)) drawSiegeUnit(c, e, T); else if (isHorse(e.type)) drawKnight(c, e, T, sw, bob); else drawHuman(c, e, T, sw, bob);
  c.restore();
}
const GOLD = '#e0b84a', GOLD2 = '#a88426', STEEL = '#c9d0dc', STEEL2 = '#8d96a6', LEA = '#6b4a2a', LEA2 = '#4a3220';
function legsH(c, sw, pant, boot, near) {
  const x = near ? 1 - sw : -3 + sw;
  R(c, near ? '#463420' : pant, x, -8, 3, 6.4); if (near) R(c, pant, x, -8, 2, 6.4);
  R(c, boot, x - .4, -2.6, 3.8, 2.6); R(c, 'rgba(255,255,255,.2)', x - .4, -2.6, 3.8, .7); R(c, '#120d07', x + (near ? .5 : -.4), -.5, 3.3, .6);
}
function headH(c, bob, hair) {
  R(c, '#d9a97a', -1.2, -19 - bob, 3, 2); E(c, SK, .5, -21.5 - bob, 3.4, 3.4);
  R(c, 'rgba(170,100,60,.3)', 2.2, -20.4 - bob, 1.2, 1.8); R(c, '#222', 2.2, -22 - bob, 1, 1); R(c, '#d29a6b', 3.7, -21 - bob, .9, 1.1);
  if (hair) { R(c, hair, -3, -24.6 - bob, 5.6, 1.6); R(c, hair, -3, -24 - bob, 2.2, 4.2); }
}
function chain(c, x, y, w, h) { c.fillStyle = 'rgba(40,50,70,.35)'; for (let yy = y; yy < y + h; yy += 2) for (let xx = x + ((yy - y) & 2 ? 1 : 0); xx < x + w; xx += 2) c.fillRect(xx, yy, .7, .7); }
function drawHuman(c, e, T, sw, bob) {
  const t = e.type, atk = e.atk > 0 ? Math.sin(clamp(e.atk / 0.3, 0, 1) * Math.PI) : 0, tier = t.startsWith('archer') ? (+t.slice(6) || 1) : 0;
  const heavy = t === 'swordsman' || t === 'hoplite' || t === 'general', mvn = e.moving ? 1 : 0, fl = mvn ? Math.sin(e.anim * 2) * 2 + 2 : .6;
  const pant = t === 'villager' ? '#6b5434' : tier ? '#4a3a24' : heavy ? '#454a5a' : '#5a4430', boot = heavy ? '#2f3340' : '#2a1c10';
  legsH(c, sw, pant, boot, false);
  // capa
  if (t === 'general' || t === 'hoplite' || t === 'swordsman' || tier >= 3) {
    const ln = t === 'general' ? 3 : 7;
    P(c, T.d, [-3, -17 - bob, 3, -17 - bob, 2, -ln - bob * .5, -8 - fl, -ln + 1]); P(c, T.t, [-3, -17 - bob, -1, -17 - bob, -3 - fl * .4, -ln - bob * .5, -8 - fl, -ln + 1]);
  }
  // torso
  const body = t === 'villager' ? '#c2a064' : t === 'archer' ? '#5b8a3c' : tier === 2 ? '#4f7f38' : tier === 3 ? '#466e34' : tier === 4 ? '#3c5f2e' : t === 'swordsman' ? '#9aa6bb' : t === 'sword' ? '#a07850' : t === 'hoplite' ? '#b98a4e' : t === 'general' ? '#cfd4e0' : '#9aa5b6';
  R(c, body, -4, -17 - bob, 8, 9); R(c, 'rgba(0,0,0,.18)', -4, -12 - bob, 8, 4); R(c, 'rgba(255,255,255,.16)', -4, -17 - bob, 2, 8);
  if (t === 'villager') {
    R(c, T.t, -4, -17 - bob, 8, 2); R(c, '#d8c9a0', -2.5, -11 - bob, 5, 4.5); R(c, 'rgba(90,60,30,.3)', 0, -11 - bob, .6, 4.5); R(c, LEA, -4, -10.5 - bob, 8, 1.6); R(c, GOLD, .3, -10.5 - bob, 1.6, 1.6);
    R(c, T.t, 2, -10 - bob, 2, 3); L(c, '#b08e52', -4, -16 - bob, -4, -12 - bob, 1.2);
  } else if (t === 'archer' || tier) {
    R(c, LEA, -4, -10.6 - bob, 8, 1.8); R(c, GOLD, .2, -10.6 - bob, 1.6, 1.8); R(c, LEA2, -3.5, -16.5 - bob, 3, 6);
    L(c, T.t, -4, -17 - bob, 4, -9 - bob, 1.6);
    if (tier >= 2) { R(c, '#c9a469', -4, -17 - bob, 8, 1.2); }
    if (tier >= 3) { R(c, T.t, -4, -18 - bob, 8, 2); R(c, GOLD, -4, -16.2 - bob, 8, .7); }
    if (tier >= 4) { R(c, GOLD, -4.2, -13 - bob, 1.4, 3); R(c, GOLD, 3, -13 - bob, 1.4, 3); }
  } else if (t === 'sword') {
    L(c, T.t, -4, -17 - bob, 4, -9 - bob, 1.7); R(c, LEA2, -4, -10.6 - bob, 8, 1.8); R(c, GOLD, .2, -10.6 - bob, 1.6, 1.8);
    L(c, '#6b4a2a', -2, -16 - bob, 1, -13 - bob, .5); L(c, '#6b4a2a', -2, -14.5 - bob, 1, -17 - bob, .5);
    R(c, '#8a8f9c', -4.4, -16.5 - bob, 1.6, 4); R(c, '#8a8f9c', 2.8, -16.5 - bob, 1.6, 2);
  } else {
    R(c, T.t, -2, -17 - bob, 5, 9); R(c, T.d, -2, -17 - bob, 5, 1); R(c, T.d, -2, -9 - bob, 5, 1.2);
    R(c, LEA2, -4, -10.6 - bob, 8, 1.8); R(c, GOLD, .2, -10.6 - bob, 1.6, 1.8);
    if (t === 'swordsman') { chain(c, -4, -17 - bob, 2, 8); R(c, STEEL, -5.2, -17.6 - bob, 3.4, 3); R(c, STEEL, 2.6, -17.6 - bob, 3.2, 3); R(c, 'rgba(0,0,0,.2)', -5.2, -15 - bob, 3.4, .6); R(c, STEEL2, -4, -8.3 - bob, 8, 1.6); }
    if (t === 'hoplite') { R(c, '#d8b259', -4, -17 - bob, 8, .9); R(c, '#8a6430', -3.4, -14 - bob, 1.2, 3); R(c, '#8a6430', 2.2, -14 - bob, 1.2, 3); R(c, '#d8b259', -4, -8.5 - bob, 8, 1.2); R(c, '#d8b259', -5.2, -17.6 - bob, 3, 2.4); }
    if (t === 'general') { R(c, GOLD, -4, -17 - bob, 8, 1); R(c, GOLD, -4, -9.4 - bob, 8, 1.2); E(c, GOLD, .5, -14 - bob, 1.6, 1.6); R(c, GOLD, -5.4, -17.8 - bob, 3.4, 3); R(c, GOLD, 2.6, -17.8 - bob, 3.2, 3); R(c, T.t, -4, -8.5 - bob, 8, 2); }
  }
  if (tier) { const qv = tier >= 3 ? GOLD2 : '#6b4a2a'; R(c, qv, -6.6, -18 - bob, 2.8, 8.5); R(c, '#4a3220', -6.6, -18 - bob, 2.8, 1); for (let i = 0; i < 3; i++) { R(c, '#e8d9b0', -6.2 + i * .9, -20.4 - bob, .6, 2.6); R(c, tier >= 2 ? T.a : '#e8d9b0', -6.3 + i * .9, -21.4 - bob, .9, 1.2); } }
  if (t === 'villager' && e.carry > 0) {
    if (e.carryT === 'mine') { E(c, '#a68a4a', -6, -12 - bob, 3.5, 3.5); E(c, '#bba064', -6.6, -12.8 - bob, 1.8, 1.4); R(c, '#ffd34a', -7, -14 - bob, 2, 2); R(c, '#fff3b0', -6.6, -13.6 - bob, .8, .8); }
    else { R(c, '#8a5a2b', -8, -16 - bob, 4, 3); R(c, '#a8733a', -8, -13 - bob, 4, 3); R(c, '#8a5a2b', -8, -10 - bob, 4, 3); R(c, '#d9b27a', -4.2, -15.6 - bob, .8, 2.2); R(c, '#d9b27a', -4.2, -9.6 - bob, .8, 2.2); L(c, '#c9a469', -8, -12.4 - bob, -4, -12.4 - bob, .5); }
  }
  legsH(c, sw, pant, boot, true);
  headH(c, bob, t === 'villager' ? '#6a4524' : t === 'sword' ? null : tier ? '#6a4524' : null);
  c.fillStyle = '#b8c0cc';
  const arm = (th, x2, y2) => { L(c, t === 'swordsman' || t === 'hoplite' || t === 'general' ? STEEL2 : T.t, 2, -15 - bob, x2, y2, 2); R(c, SK, x2 - .6, y2 - 1, 2, 2); };
  if (t === 'spear' || t === 'hoplite') {
    const hop = t === 'hoplite';
    c.fillStyle = hop ? '#c58b46' : '#b8c0cc'; c.beginPath(); c.arc(0.5, -22 - bob, 3.8, Math.PI, 0); c.fill();
    R(c, hop ? '#e3b25e' : '#eef1f6', -3, -23.5 - bob, 7, 1.5); R(c, '#5a5f6c', 2.4, -22.4 - bob, 1, 3.6);
    if (hop) { R(c, '#8a5a2b', -.8, -29.5 - bob, 3.2, 5); R(c, T.a, -.8, -30.5 - bob, 3.2, 2); R(c, T.t, -2.5, -28 - bob, 2, 5); } else R(c, T.a, 0, -27.5 - bob, 2, 3);
    const th = atk * 7, x0 = -3 + th, y0 = -5 - bob, x1 = 15 + th, y1 = (atk > 0 ? -12 : -20) - bob;
    L(c, '#c9a469', x0, y0, x1, y1, 1.4); L(c, 'rgba(255,255,255,.35)', x0, y0 - .5, x1, y1 - .5, .4);
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
    P(c, '#e3e8f0', [x1 + ux * 5.5, y1 + uy * 5.5, x1 - uy * 1.8, y1 + ux * 1.8, x1 + uy * 1.8, y1 - ux * 1.8]);
    P(c, T.a, [x1 - ux * 2, y1 - uy * 2, x1 - ux * 6 - uy * 1, y1 - uy * 6 + ux * 1 + 1.5, x1 - ux * 2 - uy * 3, y1 - uy * 2 + ux * 3]);
    arm(0, 5 + th * .6, -10 - bob);
    if (hop) { E(c, '#2a1c10', -5, -13 - bob, 5.2, 6.2); E(c, '#c58b46', -5, -13 - bob, 4.4, 5.4); E(c, T.t, -5, -13 - bob, 3.4, 4.4); E(c, GOLD, -5, -13 - bob, 1.5, 1.7); L(c, '#e3b25e', -5, -18 - bob, -5, -8 - bob, .5); }
  } else if (tier) {
    c.fillStyle = tier >= 3 ? '#35652f' : '#3f7a3a'; c.beginPath(); c.arc(0.5, -22 - bob, 3.9, Math.PI, 0); c.fill(); R(c, tier >= 3 ? '#27501f' : '#2d5a2a', -3.5, -22 - bob, 2, 4.4);
    if (tier >= 2) { L(c, T.a, 1, -25 - bob, -3, -29 - bob, 1.1); L(c, '#fff', 1, -25 - bob, -2.4, -28.4 - bob, .4); }
    if (tier >= 4) { R(c, GOLD, -3.5, -22.4 - bob, 8, .8); }
    const pull = atk > 0 ? 1 : 0, bx = 6 - pull, by = -13 - bob, bl = tier >= 4 ? 8.5 : 7;
    c.strokeStyle = tier >= 3 ? '#8a5a26' : '#7a4a22'; c.lineWidth = 1.3 + (tier >= 4 ? .3 : 0); c.beginPath(); c.arc(bx, by, bl, -1.15, 1.15); c.stroke();
    if (tier >= 3) { c.strokeStyle = GOLD; c.lineWidth = .5; c.beginPath(); c.arc(bx, by, bl, -1.15, 1.15); c.stroke(); }
    const tx = bx + bl * Math.cos(-1.15), ty = by + bl * Math.sin(-1.15), bx2 = bx + bl * Math.cos(1.15), by2 = by + bl * Math.sin(1.15), hx = pull ? 1 : bx + bl;
    L(c, '#eee', tx, ty, hx - (pull ? 0 : bl), by, .7); L(c, '#eee', hx - (pull ? 0 : bl), by, bx2, by2, .7);
    if (pull) { L(c, '#e8d9b0', 1, by, 13, by, 1); R(c, '#dfe5ee', 13, by - 1, 2, 2); } else { L(c, '#e8d9b0', 3, by, 12, by - 1, .6); }
    arm(0, 6, -13 - bob);
  } else if (t === 'sword') {
    c.fillStyle = '#4a3322'; c.beginPath(); c.arc(0.5, -22 - bob, 3.8, Math.PI, 0); c.fill(); R(c, T.t, -3, -23 - bob, 7, 1.5); R(c, T.t, -4.6, -22.6 - bob, 2, 3); R(c, T.d, -4.6, -20.6 - bob, 2, .8);
    const sa = atk * 10, sx0 = 4 + sa * .5, sy0 = -13 - bob;
    L(c, '#f4f7fb', sx0, sy0, sx0 + 13 + sa, sy0 - (atk > 0 ? 7 : 15), 2); L(c, '#aab3c2', sx0, sy0 + .6, sx0 + 13 + sa, sy0 - (atk > 0 ? 7 : 15) + .6, .6); R(c, GOLD, sx0 - 2, sy0 - 1, 5, 2); E(c, GOLD, sx0 - 2.4, sy0, 1, 1);
    arm(0, 5 + sa * .5, -13 - bob);
  } else if (t === 'swordsman') {
    c.fillStyle = '#b4bccb'; c.beginPath(); c.arc(0.5, -22 - bob, 3.9, Math.PI, 0); c.fill();
    R(c, '#8d96a6', -3.5, -22 - bob, 8, 1.4); R(c, '#8d96a6', 3, -22 - bob, 1.2, 3.4); R(c, '#2a2f3c', 2.6, -21.4 - bob, 1.6, .8); R(c, T.a, -0.5, -27.4 - bob, 2.6, 2.6); R(c, T.t, -2.2, -26 - bob, 2, 4); R(c, 'rgba(255,255,255,.4)', -2.5, -25 - bob, 1, 2);
    const sw2 = atk * 9, sx0 = 4 + sw2 * .5, sy0 = -13 - bob;
    L(c, '#f1f4f8', sx0, sy0, sx0 + 10 + sw2, sy0 - (atk > 0 ? 8 : 12), 1.8); L(c, '#aab3c2', sx0, sy0 + .5, sx0 + 10 + sw2, sy0 - (atk > 0 ? 8 : 12) + .5, .5); R(c, GOLD, sx0 - 1.5, sy0 - .5, 4, 2); R(c, '#7a4a22', sx0 - 2, sy0, 2.5, 2);
    arm(0, 5 + sw2 * .5, -13 - bob);
    E(c, '#2a1c10', -5, -13 - bob, 4.8, 5.6); E(c, '#b4bccb', -5, -13 - bob, 4, 4.8); E(c, T.t, -5, -13 - bob, 3, 3.8); E(c, GOLD, -5, -13 - bob, 1.4, 1.6); R(c, T.d, -5.4, -17 - bob, .8, 8);
  } else if (t === 'general') {
    c.fillStyle = '#e2c25a'; c.beginPath(); c.arc(0.5, -22 - bob, 4.1, Math.PI, 0); c.fill(); R(c, GOLD2, -3.5, -22 - bob, 8, 1.2); R(c, '#2a2f3c', 2.6, -21.4 - bob, 1.6, .8);
    P(c, T.t, [-2, -26 - bob, 3, -26 - bob, 1 - fl * .2, -31 - bob, -3 - fl * .4, -30 - bob]); P(c, T.a, [-.5, -26 - bob, 1.5, -26 - bob, .6, -30 - bob]); R(c, GOLD, -1, -27 - bob, 3, 1.2);
    const sa = atk * 11, sx0 = 4 + sa * .5, sy0 = -13 - bob;
    L(c, '#f4f7fb', sx0, sy0, sx0 + 15 + sa, sy0 - (atk > 0 ? 7 : 17), 2.3); L(c, '#aab3c2', sx0, sy0 + .6, sx0 + 15 + sa, sy0 - (atk > 0 ? 7 : 17) + .6, .6);
    R(c, GOLD, sx0 - 2.4, sy0 - 1.4, 6, 2.4); E(c, '#d33a2e', sx0 - 2.8, sy0, 1.1, 1.1);
    arm(0, 5 + sa * .5, -13 - bob);
    L(c, LEA, -6, -8 - bob, -6, -31 - bob, 1); P(c, T.t, [-6, -31 - bob, -12 - fl * .5, -30 - bob, -11 - fl * .6, -27.5 - bob, -12 - fl * .5, -25 - bob, -6, -25.5 - bob]); R(c, GOLD, -6, -31.6 - bob, 1.6, 1.6);
  } else {
    E(c, '#d8b259', 0.5, -24 - bob, 5.8, 1.5); c.fillStyle = '#c79e45'; c.beginPath(); c.arc(0.5, -24.5 - bob, 3.1, Math.PI, 0); c.fill(); R(c, T.t, -2.4, -25 - bob, 5.8, 1); E(c, 'rgba(255,255,255,.3)', -.6, -26.6 - bob, 1.3, .8);
    const a = -1.1 + ((e.work || atk > 0) ? Math.sin(e.anim * 1.1) * 1.1 : 0);
    const hx = 4, hy = -12 - bob, tx = hx + Math.cos(a) * 8, ty = hy + Math.sin(a) * 8;
    arm(0, hx, hy); L(c, '#7a4a22', hx, hy, tx, ty, 1.3);
    if (e.carryT === 'mine') { P(c, '#aab3c2', [tx - 3, ty - 1.6, tx + 3, ty - 1.6, tx + 3.6, ty - .4, tx - 3.6, ty - .4]); P(c, '#aab3c2', [tx - .8, ty - 1.6, tx + 1.2, ty - 1.6, tx + .4, ty + 2.4]); }
    else { P(c, '#aab3c2', [tx - 1, ty - 3, tx + 3.2, ty - .8, tx + 2.4, ty + 2.2, tx - 1, ty + 1]); R(c, '#e3e8f0', tx + 2, ty - .6, .8, 2); }
  }
}
function drawKnight(c, e, T, sw, bob) {
  const t = e.type, atk = e.atk > 0 ? Math.sin(clamp(e.atk / 0.3, 0, 1) * Math.PI) : 0;
  const cav = t === 'cavalry', sc = t === 'scout', kn = t === 'knight', ln = t === 'lancer', ct = t === 'cataphract', ha = t === 'horsearcher';
  const hc = ct ? '#6e5f4c' : cav ? '#d9d3c5' : sc ? '#c9a26a' : ha ? '#6a4326' : kn ? '#2f2a28' : ln ? '#8b5a2b' : '#7a4a24';
  const hd = ct ? '#453b2e' : cav ? '#9b9482' : sc ? '#8f6a3c' : ha ? '#442a15' : kn ? '#17130f' : ln ? '#5a3418' : '#5a3418';
  const mane = kn ? '#0d0b09' : cav ? '#f1ece0' : '#2a1a0c', fp = mvFlap(e);
  // cola
  P(c, mane, [-11, -15 - bob, -13, -13 - bob, -17 + fp, -10, -16 + fp * 1.3, -3, -13, -9, -11.5, -12 - bob]);
  // patas lejanas
  R(c, hd, -9 + sw, -7, 2.6, 7); R(c, '#17110a', -9 + sw, -1.2, 2.8, 1.2); R(c, hd, -6 - sw, -7, 2.6, 7); R(c, '#17110a', -6 - sw, -1.2, 2.8, 1.2);
  // cuerpo
  c.fillStyle = hc; c.beginPath(); c.ellipse(-1, -11.5 - bob, 10.5, 5.2, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(-1, -9 - bob, 9.5, 2.6, 0, 0, Math.PI); c.fill(); E(c, 'rgba(255,255,255,.14)', -5, -14 - bob, 4, 1.8);
  // manta / barda
  if (ct || kn || ln || cav) {
    const mc = T.t;
    P(c, mc, [-8, -16 - bob, 5, -16 - bob, 5.5, -8 - bob, 3, -6 - bob, -6, -6 - bob, -9, -9 - bob]); R(c, T.d, -9, -9.4 - bob, 14, 1.2); R(c, GOLD, -8, -15.8 - bob, 13, .9);
    if (ct) { for (let i = 0; i < 5; i++) R(c, '#aab3c2', -8 + i * 2.8, -14 - bob, 1.6, 6); R(c, GOLD, -3, -12.5 - bob, 3, 3); }
    else E(c, GOLD, -1.5, -12 - bob, 1.6, 1.6);
  } else if (sc || ha) { R(c, T.d, -6, -16.2 - bob, 9, 2); }
  // sillín
  R(c, '#5a3418', -5, -17.2 - bob, 8, 1.8); R(c, '#2a1a0c', -5, -15.6 - bob, 8, .7);
  // patas cercanas
  R(c, hd, 4 + sw, -7, 2.6, 7); R(c, '#17110a', 4 + sw, -1.2, 2.8, 1.2); R(c, hd, 7 - sw, -7, 2.6, 7); R(c, '#17110a', 7 - sw, -1.2, 2.8, 1.2);
  if (cav || sc) { R(c, '#efe9dc', 4 + sw, -3, 2.6, 1.8); R(c, '#efe9dc', -9 + sw, -3, 2.6, 1.8); }
  // cuello, cabeza, crin
  const hh = ct ? '#b3bbc9' : hc;
  P(c, hh, [5, -15 - bob, 9.5, -25 - bob, 13.5, -23.5 - bob, 10, -13 - bob]); P(c, mane, [5, -15 - bob, 8, -25.5 - bob, 9.8, -24.6 - bob, 7.4, -14 - bob]);
  P(c, hh, [10, -26.4 - bob, 17.5, -24.3 - bob, 18, -21 - bob, 12.4, -21.6 - bob]); R(c, hd, 16, -23 - bob, 2.4, 2.2); R(c, '#111', 13.6, -24.8 - bob, 1, 1); R(c, mane, 9.4, -28.2 - bob, 2, 3);
  L(c, ct || kn ? GOLD : T.t, 11, -26 - bob, 15.5, -22.4 - bob, .8); L(c, T.t, 14, -24.2 - bob, 13, -20.6 - bob, .5);
  if (ct) { P(c, '#c6ccd8', [10, -26.4 - bob, 17.5, -24.3 - bob, 18, -21 - bob, 12.4, -21.6 - bob]); R(c, GOLD, 10, -26.4 - bob, 8, .8); R(c, T.a, 12.2, -29.4 - bob, 1.6, 3); }
  // jinete
  const arm = '#9aa5b6', cape = (kn || ct || ln);
  if (cape) { const f = mvFlap(e); P(c, T.d, [-3, -25 - bob, 2, -25 - bob, 0, -17, -9 + f, -15 - f * .3]); P(c, T.t, [-3, -25 - bob, -1, -25 - bob, -3 - f * .3, -17, -9 + f, -15 - f * .3]); }
  R(c, ct ? '#d3d8e6' : sc ? '#a07850' : ha ? '#5b8a3c' : kn ? '#b7bfce' : ln ? '#c3c9d6' : '#9aa5b6', -3, -25 - bob, 6, 9);
  if (!sc && !ha) { R(c, 'rgba(255,255,255,.22)', -3, -25 - bob, 1.6, 8); R(c, GOLD, -3, -17.6 - bob, 6, 1); }
  R(c, T.t, -3, -19 - bob, 6, 2); if (cav) R(c, T.t, -3, -25 - bob, 6, 6); if (ct) { R(c, T.t, -3, -25 - bob, 6, 4); R(c, GOLD, -3, -21 - bob, 6, .8); }
  if (kn) { R(c, STEEL, -4.2, -25.6 - bob, 2.8, 3); R(c, STEEL, 2, -25.6 - bob, 2.8, 3); }
  E(c, SK, 0, -28.5 - bob, 3, 3); R(c, '#222', 1.5, -28.8 - bob, .9, .9);
  if (sc) { E(c, '#d8b259', 0, -30.5 - bob, 5.4, 1.4); R(c, T.t, -3, -29.6 - bob, 6, 1.4); c.fillStyle = '#c79e45'; c.beginPath(); c.arc(0, -30.7 - bob, 3, Math.PI, 0); c.fill(); }
  else if (ha) { c.fillStyle = '#4f7a3a'; c.beginPath(); c.arc(0, -29 - bob, 3.6, Math.PI, 0); c.fill(); }
  else {
    c.fillStyle = ct ? '#e6ebf4' : kn ? '#c3cad8' : '#b8c0cc'; c.beginPath(); c.arc(0, -29 - bob, 3.6, Math.PI, 0); c.fill(); R(c, '#2a2f3c', 1.4, -28.6 - bob, 2, .8); R(c, ct ? GOLD : STEEL2, -3.6, -29.2 - bob, 7.2, .8);
    if (cav) { R(c, T.a, -1, -37 - bob, 2, 4); R(c, T.t, -2.4, -35 - bob, 2, 4); }
    else if (kn) { P(c, T.t, [-1.4, -33 - bob, 1.6, -33 - bob, 0.2 - mvFlap(e) * .2, -37 - bob, -3 - mvFlap(e) * .3, -35 - bob]); R(c, GOLD, -1.4, -33.6 - bob, 3, 1); }
    else if (ln) { R(c, T.a, -1, -35.6 - bob, 2, 3.2); R(c, GOLD, -1.2, -33.5 - bob, 2.4, .9); }
    else if (ct) { P(c, T.t, [-1.6, -33 - bob, 1.8, -33 - bob, 0.2 - mvFlap(e) * .2, -39 - bob, -3.4 - mvFlap(e) * .3, -36.5 - bob]); P(c, T.a, [-.2, -33 - bob, 1.2, -33 - bob, .6, -37 - bob]); R(c, GOLD, -1.6, -33.6 - bob, 3.4, 1.2); }
  }
  const th = atk * 8;
  if (ha) {
    c.strokeStyle = '#7a4a22'; c.lineWidth = 1.6; c.beginPath(); c.arc(9, -22 - bob, 7, -1.2, 1.2); c.stroke();
    L(c, '#eee', 9 + 7 * Math.cos(-1.2), -22 - bob + 7 * Math.sin(-1.2), 6 - atk * 3, -22 - bob, .8); L(c, '#e3e8f0', 6 - atk * 3, -22 - bob, 17, -22 - bob, .9);
  } else {
    const lx = ct ? 34 : ln ? 38 : cav ? 30 : sc ? 20 : 24;
    L(c, '#c9a469', -6 + th, -20 - bob, lx + th, -26 - bob, sc ? 1 : ln ? 1.6 : 1.4); L(c, 'rgba(255,255,255,.35)', -6 + th, -20.6 - bob, lx + th, -26.6 - bob, .4);
    P(c, '#e3e8f0', [lx + th, -27.4 - bob, lx + 6.5 + th, -26 - bob, lx + th, -24.6 - bob]);
    if (!sc) P(c, T.a, [lx - 4 + th, -26 - bob, lx - 4 + th, -22 - bob, lx - 10 - (ct || ln ? 3 : 0) + th - mvFlap(e) * .3, -24 - bob]);
    L(c, arm, 2, -22 - bob, -2 + th * .5, -19.6 - bob, 1.8);
    if (kn || (!cav && !sc && !ct && !ln)) { E(c, T.t, -2, -20 - bob, 3.2, 4.8); c.strokeStyle = GOLD; c.lineWidth = .7; c.beginPath(); c.ellipse(-2, -20 - bob, 3.2, 4.8, 0, 0, TAU); c.stroke(); E(c, GOLD, -2, -20 - bob, 1, 1.2); }
  }
}
function wheel(c, x, y, r, a) {
  E(c, '#2a1c10', x, y, r + 1, r + 1); E(c, '#7a5230', x, y, r, r); E(c, '#3a2a18', x, y, r - 1.6, r - 1.6);
  c.strokeStyle = '#a07a45'; c.lineWidth = .9; for (let i = 0; i < 4; i++) { const t = a + i * Math.PI / 4; c.beginPath(); c.moveTo(x - Math.cos(t) * (r - 1), y - Math.sin(t) * (r - 1)); c.lineTo(x + Math.cos(t) * (r - 1), y + Math.sin(t) * (r - 1)); c.stroke(); }
  E(c, '#c9a469', x, y, 1.5, 1.5); c.strokeStyle = '#4a4f5a'; c.lineWidth = .7; c.beginPath(); c.arc(x, y, r - .3, 0, TAU); c.stroke();
}
function drawSiegeUnit(c, e, T) {
  const t = e.type, atk = e.atk > 0 ? Math.sin(clamp(e.atk / 0.3, 0, 1) * Math.PI) : 0, wa = e.moving ? e.anim * .7 : 0, WD = '#9a6a38', WD2 = '#6b4a2a', WD3 = '#c19a5e';
  if (t === 'ram') {
    const th = atk * 9;
    wheel(c, -11, -5, 5.4, wa); wheel(c, 9, -5, 5.4, wa);
    // tronco con cabeza de hierro
    R(c, '#5a3b1c', -22 + th, -13.6, 46, 6); R(c, '#8a5e30', -22 + th, -13.6, 46, 2.2); R(c, '#4a2f16', -22 + th, -9, 46, 1.4);
    for (let i = 0; i < 5; i++) R(c, '#3a3a44', -16 + i * 9 + th, -14, 1.6, 7);
    P(c, '#aab3c2', [24 + th, -14.2, 31 + th, -12.6, 31 + th, -9.6, 24 + th, -8.2]); P(c, '#dfe5ee', [24 + th, -14.2, 31 + th, -12.6, 29 + th, -12.2, 24 + th, -13]); R(c, '#4a4f5a', 23 + th, -14.4, 1.8, 6.6);
    L(c, '#3a2a18', -8, -23, -8 + th * .1, -14, .8); L(c, '#3a2a18', 10, -23, 10 + th * .1, -14, .8);
    // cobertizo
    R(c, WD2, -17, -9.6, 2.4, 11); R(c, WD2, 15, -9.6, 2.4, 11); R(c, WD2, -17, -26, 2.4, 11); R(c, WD2, 15, -26, 2.4, 11);
    P(c, '#7a5230', [-21, -22, 21, -22, 17, -33, -17, -33]); P(c, '#8d6238', [-21, -22, 21, -22, 20, -25, -20, -25]);
    for (let i = 0; i < 5; i++) L(c, '#4a3220', -17 + i * 8.5, -33, -20 + i * 10, -22, .7);
    R(c, T.t, -21, -23, 42, 2.2); R(c, T.d, -21, -21, 42, .8); R(c, GOLD, -21, -23.6, 42, .5);
    for (let i = 0; i < 4; i++) { E(c, '#d8d2c0', -12 + i * 8, -28, 1.3, 1.1); }
    L(c, '#6b4a2a', 13, -33, 13, -41, .9); P(c, T.t, [13, -41, 21, -39, 13, -36]); P(c, T.a, [13, -41, 21, -39, 18, -40.2, 13, -39.8]);
    for (let i = 0; i < 2; i++) { const sx = -3 + i * 10; E(c, SK, sx + 2, -16, 2, 2); c.fillStyle = '#b8c0cc'; c.beginPath(); c.arc(sx + 2, -16.4, 2.3, Math.PI, 0); c.fill(); R(c, T.t, sx, -14, 4, 3); }
  } else if (t === 'catapult') {
    const arm = atk > 0 ? -1.15 + atk * 1.9 : -2.05 + 0 * wa;     // brazo: atrás (cargado) → adelante
    // base
    R(c, '#4a3220', -17, -10, 34, 3.4); R(c, WD, -17, -10, 34, 1.4); R(c, WD2, -15, -6.6, 5, 5); R(c, WD2, 10, -6.6, 5, 5);
    wheel(c, -11, -5, 5.6, wa); wheel(c, 11, -5, 5.6, wa);
    // marco
    P(c, WD2, [-13, -10, -9, -10, -3, -25, -6, -25]); P(c, WD2, [13, -10, 9, -10, 3, -25, 6, -25]); R(c, WD3, -7, -26, 14, 2.6); R(c, WD2, -7, -23.6, 14, 1); L(c, '#3a3a44', -9, -10, 5, -24, .6); L(c, '#3a3a44', 9, -10, -5, -24, .6);
    R(c, T.t, -2.6, -22, 5.2, 10); R(c, T.d, -2.6, -22, 5.2, 1.2);
    // brazo
    const px = 0, py = -25, L1 = 19, ex = px + Math.cos(arm) * L1, ey = py + Math.sin(arm) * L1;
    L(c, '#4a2f16', px, py, ex, ey, 3.2); L(c, WD3, px, py - .5, ex, ey - .5, 1.3); R(c, '#4a4f5a', px - 1.4, py - 1.4, 2.8, 2.8);
    const bx = ex, by = ey;
    if (!atk) { E(c, '#4a3220', bx, by + 1, 3.4, 2.4); E(c, '#6e7280', bx, by - .6, 2.4, 2.4); E(c, '#9aa0ae', bx - .6, by - 1.2, 1, 1); } else { E(c, '#4a3220', bx, by + 1, 3.4, 2.4); }
    L(c, '#c9a469', px + Math.cos(arm + Math.PI) * 6, py + Math.sin(arm + Math.PI) * 6, -8, -11, .7);
    L(c, '#6b4a2a', -9, -26, -9, -33, .9); P(c, T.t, [-9, -33, -1, -31, -9, -28]);
  } else {
    const arm = atk > 0 ? -.2 + atk * 2.4 - 1.3 : -2.55;
    // base en A
    R(c, '#4a3220', -20, -6.4, 40, 3.2); R(c, WD, -20, -6.4, 40, 1.2);
    wheel(c, -14, -3.6, 4.2, wa); wheel(c, 14, -3.6, 4.2, wa);
    P(c, WD2, [-15, -6, -11, -6, 0, -40, -3, -40]); P(c, WD2, [15, -6, 11, -6, 0, -40, 3, -40]); P(c, '#8a5e30', [-13, -6, -11, -6, -1.6, -38, -3, -38]);
    L(c, '#3a3a44', -12, -9, 9, -22, .6); L(c, '#3a3a44', 12, -9, -9, -22, .6); R(c, WD3, -4, -42, 8, 2.8); R(c, '#4a4f5a', -2, -41.6, 4, 2);
    const px = 0, py = -40, Lb = 26, La = 9, bx = px + Math.cos(arm) * Lb, by = py + Math.sin(arm) * Lb, cx2 = px - Math.cos(arm) * La, cy2 = py - Math.sin(arm) * La;
    L(c, '#4a2f16', cx2, cy2, bx, by, 3); L(c, WD3, cx2, cy2 - .5, bx, by - .5, 1.2);
    // contrapeso
    R(c, '#3a3a44', cx2 - 5.4, cy2 - .4, 10.8, 10); R(c, T.t, cx2 - 4.6, cy2 + .4, 9.2, 8.4); R(c, T.d, cx2 - 4.6, cy2 + .4, 9.2, 1.6); R(c, GOLD, cx2 - 4.6, cy2 + 4.4, 9.2, .8); L(c, '#aab3c2', cx2, cy2 - .4, cx2, cy2 - 2, .8);
    // honda
    const sx2 = bx + (atk > 0 ? Math.cos(arm + 2) * 7 : 0), sy2 = by + (atk > 0 ? Math.sin(arm + 2) * 7 + 0 : 9);
    L(c, '#c9a469', bx, by, sx2, sy2, .7); if (!atk) E(c, '#6e7280', sx2, sy2 + 1, 2.3, 2.3);
    L(c, '#6b4a2a', 14, -6, 14, -16, .9); P(c, T.t, [14, -16, 22, -14, 14, -11]);
  }
}
function mvFlap(e) { return e.moving ? Math.sin(e.anim * 2) * 2 + 2 : .5; }

