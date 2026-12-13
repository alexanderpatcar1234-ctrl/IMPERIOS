'use strict';
/* ---------------- sonido ---------------- */
let AC = null;
let master = null, sfxBus = null, musicBus = null, verbIn = null, noiseBuf = null, sV = 1, musicOn = true;

/* ---------------- ajustes del jugador (se guardan en el navegador) ---------------- */
const SET_DEFAULTS = { music: true, sfx: true, mv: 0.8, sv: 0.8, edge: true, cs: 1 / 3, fps: false };
const SET = Object.assign({}, SET_DEFAULTS, (() => { try { return JSON.parse(localStorage.getItem('caw-ajustes')) || {}; } catch (e) { return {}; } })());
function saveSet() { try { localStorage.setItem('caw-ajustes', JSON.stringify(SET)); } catch (e) {} }
function resetSet() { Object.assign(SET, SET_DEFAULTS); saveSet(); applyAudio(); }
const camSpd = () => 0.5 + 1.5 * SET.cs;   // velocidad de cámara: 0,5x a 2x
function applyAudio() {                      // 0.8 = volumen original del juego
  musicOn = !!SET.music;
  if (sfxBus) sfxBus.gain.value = SET.sfx ? SET.sv / 0.8 : 0;
  if (musicBus) musicBus.gain.value = 0.55 * SET.mv / 0.8;
}
musicOn = !!SET.music;
function audio() {
  if (!AC) {
    try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
    if (AC) {
      const comp = AC.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 4;
      master = AC.createGain(); master.gain.value = .9; master.connect(comp); comp.connect(AC.destination);
      sfxBus = AC.createGain(); sfxBus.connect(master);
      musicBus = AC.createGain(); musicBus.gain.value = .55; musicBus.connect(master); applyAudio();
      const len = Math.floor(AC.sampleRate * 1.7), ir = AC.createBuffer(2, len, AC.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
      verbIn = AC.createConvolver(); verbIn.buffer = ir;
      const wet = AC.createGain(); wet.gain.value = .3; verbIn.connect(wet); wet.connect(master);
      noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
      const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    }
  }
  if (AC && AC.state === 'suspended') AC.resume();
}
const live = () => !!(AC && master && !(S && S.mute));
function route(node, vol, o) {
  const g = AC.createGain(); g.gain.value = vol; node.connect(g); g.connect(o.bus || sfxBus);
  if (o.wet && verbIn) { const w = AC.createGain(); w.gain.value = o.wet; g.connect(w); w.connect(verbIn); }
}
// Ráfaga de ruido filtrado (golpes, viento de flecha, piedra)
function nz(d, type, f0, f1, vol, o) {
  if (!live()) return; o = o || {};
  try {
    const t = AC.currentTime + (o.at || 0), src = AC.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    const fl = AC.createBiquadFilter(); fl.type = type; fl.Q.value = o.q || 1;
    fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + d);
    const g = AC.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, vol * sV), t + (o.a || .004)); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    src.connect(fl); fl.connect(g); route(g, 1, o); src.start(t); src.stop(t + d + .05);
  } catch (e) {}
}
// Nota con ataque, caída, deslizamiento y filtro
function nt(f, d, type, vol, o) {
  if (!live()) return; o = o || {};
  try {
    const t = AC.currentTime + (o.at || 0), os = AC.createOscillator(), g = AC.createGain(); os.type = type; os.frequency.setValueAtTime(f, t);
    if (o.slide) os.frequency.exponentialRampToValueAtTime(Math.max(30, f + o.slide), t + d);
    if (o.vib) { const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = 5.2; lg.gain.value = f * .012; l.connect(lg); lg.connect(os.frequency); l.start(t); l.stop(t + d + .1); }
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, vol * sV), t + (o.a || .005)); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    let out = os; if (o.lp) { const fl = AC.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = o.lp; os.connect(fl); out = fl; }
    out.connect(g); route(g, 1, o); os.start(t); os.stop(t + d + .05);
  } catch (e) {}
}
const tone = (f, d, type, v, slide) => nt(f, d, type || 'square', v || .05, { slide });

// Qué tan fuerte se oye algo según dónde está respecto a la pantalla (fuera de la vista = silencio)
function earVol(x, y) {
  if (x === undefined || !S || S.mode !== 'play') return 1;
  const nx = Math.abs(x - (S.cam + vw() / 2)) / (vw() / 2), ny = Math.abs(y - (S.camY + vh() / 2)) / (vh() / 2), d = Math.max(nx, ny);
  return d < 1 ? 1 : clamp(1 - (d - 1) * 1.6, 0, 1);
}
const sfxLast = {};
function sfx(n, x, y) {
  if (S && S.cur !== S.me) return;
  const v = earVol(x, y); if (v < .06) return;
  const now = performance.now();
  if (sfxLast[n] && now - sfxLast[n] < (n === 'die' ? 40 : 65)) return; sfxLast[n] = now;
  sV = v;
  switch (n) {
    case 'hit_blade': nz(.07, 'highpass', 3200, 1600, .09); nt(1850, .16, 'triangle', .04, { slide: -300, wet: .2 }); nt(2780, .09, 'sine', .022); nt(120, .08, 'sine', .08, { slide: -50 }); break;
    case 'hit_flesh': nz(.09, 'lowpass', 1000, 300, .11); nt(95, .1, 'sine', .09, { slide: -40 }); break;
    case 'hit_stone': nz(.11, 'bandpass', 520, 200, .13, { q: 2 }); nt(70, .14, 'sine', .11, { slide: -25 }); break;
    case 'hit_arrow': nz(.05, 'bandpass', 1500, 800, .08, { q: 2 }); nt(230, .06, 'triangle', .06, { slide: -90 }); break;
    case 'die': nz(.2, 'lowpass', 700, 200, .09); nt(150, .25, 'sine', .07, { slide: -90 }); break;
    case 'arrow': nt(260, .16, 'triangle', .045, { slide: -140 }); nz(.28, 'bandpass', 2600, 700, .055, { q: 3, at: .02 }); break;
    case 'chop': nz(.05, 'lowpass', 1500, 400, .12); nt(195, .09, 'sine', .1, { slide: -90 }); break;
    case 'pick': nt(2300, .13, 'triangle', .035, { slide: -500 }); nz(.06, 'highpass', 2600, 1500, .06); nt(140, .05, 'square', .035); break;
    case 'build': nz(.04, 'bandpass', 900, 600, .09); nt(540, .06, 'square', .025, { slide: -220 }); nt(130, .08, 'sine', .07, { slide: -40, at: .0 }); break;
    case 'gallop': for (let i = 0; i < 4; i++) { nt(95, .07, 'sine', .09, { slide: -30, at: i * .11 }); nz(.05, 'lowpass', 600, 250, .05, { at: i * .11 }); } break;
    case 'ram': nz(.16, 'lowpass', 400, 90, .2); nt(62, .3, 'sine', .22, { slide: -30 }); nz(.08, 'bandpass', 900, 300, .1, { q: 2 }); break;
    case 'catapult': nz(.22, 'bandpass', 500, 180, .08, { q: 2 }); nt(90, .25, 'triangle', .08, { slide: 60 }); nz(.3, 'bandpass', 1500, 300, .05, { q: 2, at: .08 }); break;
    case 'boom': nz(.35, 'lowpass', 500, 60, .24); nt(55, .4, 'sine', .22, { slide: -25 }); nz(.12, 'highpass', 2000, 900, .05); break;
    case 'click': nt(620, .04, 'triangle', .035); break;
    case 'done': nt(784, .6, 'sine', .055, { wet: .5 }); nt(1175, .5, 'sine', .028, { wet: .5, at: .09 }); nt(1568, .45, 'sine', .016, { wet: .5, at: .18 }); break;
    case 'alert': nt(110, 1, 'sawtooth', .06, { lp: 700, a: .12, vib: 1, wet: .35 }); nt(165, 1, 'sawtooth', .04, { lp: 700, a: .14, vib: 1, wet: .35 }); break;
    case 'win': [[392, 0], [523, .22], [659, .44], [784, .7]].forEach(([f, at], i) => { nt(f, i === 3 ? 1.4 : .35, 'sawtooth', .06, { lp: 1400, a: .03, at, wet: .35 }); nt(f / 2, i === 3 ? 1.4 : .35, 'triangle', .05, { at }); }); break;
    case 'lose': [[330, 0], [294, .45], [262, .9], [196, 1.4]].forEach(([f, at], i) => nt(f, i === 3 ? 1.6 : .5, 'sawtooth', .05, { lp: 600, a: .06, at, wet: .45 })); break;
    default: break;
  }
  sV = 1;
}

/* ---- música y ambiente (se genera con código, sin archivos) ---- */
const DORIAN = [146.83, 164.81, 174.61, 196, 220, 246.94, 261.63, 293.66, 329.63, 349.23, 392];
let musicNext = 0, musicBeat = 0, melodyAt = 4, birdNext = 0;
function pad(f, t0, d) {
  for (const [mul, ty] of [[1, 'triangle'], [1.5, 'sine'], [2, 'sine']]) nt(f * mul, d, ty, .03, { a: 1.6, lp: 700, at: t0 - AC.currentTime, bus: musicBus, wet: .5 });
}
function drum(t0, f, v) { nt(f, .35, 'sine', v, { slide: -f * .55, a: .003, at: t0 - AC.currentTime, bus: musicBus, wet: .25 }); nz(.12, 'lowpass', 500, 150, v * .5, { at: t0 - AC.currentTime, bus: musicBus }); }
function musicStep() {
  if (typeof musicaActiva === 'function' && musicaActiva()) return;   // hay música propia (js/musica.js): no suena la generada
  if (!live() || !musicOn || !S || S.mode !== 'play') { musicNext = 0; return; }
  const now = AC.currentTime; if (musicNext < now) musicNext = now + .15;
  const fight = S.time - (S.combatT || -99) < 7;
  sV = 1;
  while (musicNext < now + .5) {
    const t = musicNext, beat = fight ? .4 : .8, b = musicBeat++;
    if (b % 8 === 0) pad([146.83, 130.81, 110, 123.47][(b / 8 | 0) % 4], t, beat * 8.5);
    if (fight) {
      if (b % 2 === 0) drum(t, 72, .17); else if (b % 4 === 3) drum(t, 110, .09);
      if (b % 8 === 0) nt(146.83, beat * 4, 'sawtooth', .025, { lp: 500, a: .2, at: t - now, bus: musicBus });
    } else if (Math.random() < .5) {
      melodyAt = clamp(melodyAt + [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)], 0, DORIAN.length - 1);
      nt(DORIAN[melodyAt] * 2, 1.1, 'triangle', .04, { lp: 2400, a: .004, at: t - now, bus: musicBus, wet: .55 });
    }
    musicNext += beat;
  }
  if (!fight && now > birdNext) {
    birdNext = now + 7 + Math.random() * 10;
    const f0 = 2600 + Math.random() * 1200;
    for (let i = 0; i < 2 + Math.floor(Math.random() * 3); i++) nt(f0 + i * 90, .09, 'sine', .01, { slide: 700, at: i * .13, a: .01, wet: .2 });
  }
}

