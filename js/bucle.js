'use strict';
/* ---------------- bucle ---------------- */
let last = 0;
const fpsT = [];
function frameLoop(ts) {
  requestAnimationFrame(frameLoop);                 // siempre se reprograma: un error de dibujo ya no congela el juego
  try { frameStep(ts); } catch (err) { if (!frameLoop.err) { frameLoop.err = true; console.error(err); } }
}
function frameStep(ts) {
  const dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
  if (S.mode === 'play') {
    if (S.online) netStep(); else tick(dt);
    musicStep();
    let v = 0;
    if (keys['arrowleft'] || keys['a']) v -= 1; if (keys['arrowright'] || keys['d']) v += 1;
    if (SET.edge && mx >= 0 && mx < 20 && my > 60 && my < PANEL && !(S.drag && S.drag.on)) v -= 1;
    if (SET.edge && mx > UW - 20 && my > 60 && my < PANEL && !(S.drag && S.drag.on)) v += 1;
    let vy = 0; if (keys['arrowup'] || keys['w']) vy -= 1; if (keys['arrowdown'] || keys['s']) vy += 1;
    if (SET.edge && !(S.drag && S.drag.on) && mx >= 0) { if (my > 52 && my < 64) vy -= 1; if (my > PANEL - 12 && my < PANEL) vy += 1; }   // bordes superior e inferior
    S.cam += v * 420 * camSpd() * dt / S.zoom; S.camY += vy * 420 * camSpd() * dt / S.zoom; clampCam();
  } else if (S.mode === 'menu') {
    S.menuT += dt; S.cam = (Math.sin(S.menuT * 0.12) * 0.5 + 0.5) * (WORLD - W);
    S.time += dt;
  }
  if (S.mode === 'story') S.storyT += dt;
  drawWorld(); drawUI();
  fpsT.push(ts); while (fpsT.length && ts - fpsT[0] > 1000) fpsT.shift();
  if (SET.fps && S.mode !== 'story') { K.save(); K.font = 'bold 16px Georgia, serif'; K.textAlign = 'right'; K.fillStyle = 'rgba(0,0,0,.55)'; K.fillRect(UW - 92, 60, 84, 24); K.fillStyle = '#7fe08a'; K.fillText(fpsT.length + ' FPS', UW - 16, 78); K.restore(); }
  const wrapCur = S.cmd === 'amove' || (S.mode === 'play' && !S.placing && !S.cmd && S.hovFoe) ? ATK_CUR : S.placing || S.cmd ? 'crosshair' : (S.mode === 'menu' && menuHover) ? 'pointer' : 'default';
  if (wrap.style.cursor !== wrapCur) wrap.style.cursor = wrapCur;
}
// Arte pintado desactivado: el juego usa su propio estilo dibujado con código (poner USE_ART = true para volver a usarlo)
const USE_ART = false;
if (USE_ART && window.ART) loadArt();
S = null; newGame('menu');
requestAnimationFrame(frameLoop);
// Cursor de espadas cruzadas: aparece al apuntar a un enemigo con unidades seleccionadas (clic derecho = atacar)
const ATK_CUR = 'url("data:image/svg+xml,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'><g fill='none' stroke-linecap='round'><path d='M5 5L24 24M27 5L8 24M17 25L25 17M7 17L15 25' stroke='#000' stroke-width='4.6'/><path d='M5 5L24 24M27 5L8 24' stroke='#ff4a38' stroke-width='2.6'/><path d='M17 25L25 17M7 17L15 25' stroke='#ffd9a0' stroke-width='2'/></g><circle cx='26' cy='26' r='2.4' fill='#ffd34a' stroke='#000' stroke-width='1'/><circle cx='6' cy='26' r='2.4' fill='#ffd34a' stroke='#000' stroke-width='1'/></svg>") + '") 16 16, crosshair';
