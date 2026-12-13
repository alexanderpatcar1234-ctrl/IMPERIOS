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
  const wrapCur = S.placing || S.cmd ? 'crosshair' : (S.mode === 'menu' && menuHover) ? 'pointer' : 'default';
  if (wrap.style.cursor !== wrapCur) wrap.style.cursor = wrapCur;
}
// Arte pintado desactivado: el juego usa su propio estilo dibujado con código (poner USE_ART = true para volver a usarlo)
const USE_ART = false;
if (USE_ART && window.ART) loadArt();
S = null; newGame('menu');
requestAnimationFrame(frameLoop);
