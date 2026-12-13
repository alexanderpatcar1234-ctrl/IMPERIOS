'use strict';
/* ---------------- geografía táctica (río y puentes) ---------------- */
const BRIDGES_Y = [680, 1600, 2520];
const BRIDGE_HALF_H = 56;

function riverCenterX(y) {
  return WORLD * 0.5 + Math.sin(y * 0.0028) * 210 + Math.cos(y * 0.0011) * 90;
}
function isBridge(x, y) {
  const rx = riverCenterX(y);
  if (Math.abs(x - rx) > 95) return false;
  for (const by of BRIDGES_Y) {
    if (Math.abs(y - by) <= BRIDGE_HALF_H) return true;
  }
  return false;
}
function isWater(x, y) {
  if (isBridge(x, y)) return false;
  return Math.abs(x - riverCenterX(y)) < 68;
}
function nearestBridgeY(y) {
  let best = BRIDGES_Y[0], bd = 1e9;
  for (const by of BRIDGES_Y) {
    const d = Math.abs(y - by);
    if (d < bd) { bd = d; best = by; }
  }
  return best;
}

/* ---------------- mesetas: borde rocoso con rampas al norte y al sur ---------------- */
const PLATEAUS = [
  { x: 650, y: 1600, rx: 185, ry: 135 }, { x: 2550, y: 1600, rx: 185, ry: 135 },
  { x: 1100, y: 330, rx: 150, ry: 100 }, { x: 2100, y: 330, rx: 150, ry: 100 },
  { x: 1100, y: 2870, rx: 150, ry: 100 }, { x: 2100, y: 2870, rx: 150, ry: 100 }
];
const RAMP_HALF = 48, HIGH_BONUS = 1.25;
const eNorm = (p, x, y) => Math.hypot((x - p.x) / p.rx, (y - p.y) / p.ry);
function plateauAt(x, y) { for (const p of PLATEAUS) if (eNorm(p, x, y) < 1) return p; return null; }
function cliffAt(x, y) {
  const p = plateauAt(x, y);
  return p && eNorm(p, x, y) > .8 && Math.abs(x - p.x) >= RAMP_HALF ? p : null;
}
function rampRoute(u, tx, ty) {
  const P = plateauAt(u.x, u.y), Q = plateauAt(tx, ty);
  if (P === Q) return null;
  const p = P || Q, side = (P ? ty : u.y) >= p.y ? 1 : -1;
  const out = { x: p.x, y: p.y + side * (p.ry + 24) }, inn = { x: p.x, y: p.y + side * p.ry * .6 };
  const lined = Math.abs(u.x - p.x) < 24 && (u.y - p.y) * side > 0;
  if (P) return lined ? out : inn;
  return lined && Math.abs(u.y - out.y) < 40 ? inn : out;
}

