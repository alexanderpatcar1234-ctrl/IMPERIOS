'use strict';
/* ============================================================
   CASTLES AT WAR  -  RTS de mapa cuadrado grande con geografía y niebla de guerra
   El mundo se dibuja a 640x360 y se escala.
   La interfaz se dibuja aparte a 1280x720.
   ============================================================ */
const cv = document.getElementById('game'), ui = document.getElementById('ui'), wrap = document.getElementById('wrap');
let g = cv.getContext('2d'); const K = ui.getContext('2d'), gMain = g;   // g es 'let' para poder dibujar el terreno en losetas
const W = 640, H = 360, UW = 1280, UH = 720;
cv.width = W * 2; cv.height = H * 2; cv.style.imageRendering = 'auto';
g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'medium';   // 'high' es muy lento al dibujar cientos de sprites reducidos

/* ---------------- dimensiones cuadradas del mundo ---------------- */
const WORLD = 3200;            // Mapa cuadrado grande (3200x3200 px)
const B0 = 40, B1 = WORLD - 40;// Límites jugables norte-sur y este-oeste
const PANEL = 610;
const POP_MAX = 50;

/* ---------------- niebla de guerra ---------------- */
const FOG_TILE = 40;
const FOG_N = Math.ceil(WORLD / FOG_TILE); // Grilla 80x80
let fogGrid = null;

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
let rngState = 1;
const rnd = () => { let t = rngState = (rngState + 0x6D2B79F5) | 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const rand = (a, b) => a + rnd() * (b - a);
const hash = n => { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };

let scl = 1;
function fit() {
  let w = innerWidth, h = innerHeight, cw = w, ch = w * 9 / 16;
  if (ch > h) { ch = h; cw = h * 16 / 9; }
  wrap.style.width = cw + 'px'; wrap.style.height = ch + 'px'; scl = cw / UW;
}
addEventListener('resize', fit); fit();

