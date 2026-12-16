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

// ---- piezas de sonido realista ----
// Campana/metal: parciales inarmónicos (así suena el acero al chocar)
function ring(f, d, vol, o) { o = o || {}; [[1, 1], [2.76, .55], [5.4, .3], [8.93, .15]].forEach(([m, a], i) => nt(f * m, d / (1 + i * .6), 'sine', vol * a, Object.assign({ a: .002 }, o))); }
// Voz humana (gruñido, grito): diente de sierra pasado por dos formantes
function voice(f, d, vol, o) {
  if (!live()) return; o = o || {};
  try {
    const t = AC.currentTime + (o.at || 0), os = AC.createOscillator(); os.type = 'sawtooth';
    os.frequency.setValueAtTime(f, t); os.frequency.exponentialRampToValueAtTime(Math.max(40, f * (o.end || .7)), t + d);
    const g = AC.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, vol * sV), t + (o.a || .02)); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    for (const fr of [o.f1 || 700, o.f2 || 1150]) { const fl = AC.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = fr; fl.Q.value = 5; os.connect(fl); fl.connect(g); }
    route(g, 1, o); os.start(t); os.stop(t + d + .05);
  } catch (e) {}
}
const grunt = (vol, at) => voice(110 + Math.random() * 70, .16, vol, { f1: 650, f2: 1050, end: .75, at });
const SPEARS = ['spear', 'hoplite', 'lancer', 'cataphract'];
// qué suena al recibir un golpe según el arma y si el rival lleva escudo
function hitName(e, from, ranged) {
  if (e.kind === 'b') return 'hit_stone';
  const shield = e.type === 'hoplite' || e.type === 'swordsman';
  if (ranged) return shield && Math.random() < .5 ? 'hit_arrow_shield' : 'hit_arrow';
  if (shield && Math.random() < .5) return 'hit_shield';
  const ft = from && from.kind === 'u' ? from.type : '';
  if (!ft || ft === 'villager') return 'hit_flesh';
  if (SPEARS.includes(ft)) return 'hit_spear';
  if (HORSES.includes(ft)) return Math.random() < .5 ? 'hit_spear' : 'hit_blade_flesh';
  return e.type !== 'villager' && Math.random() < .45 ? 'hit_blade' : 'hit_blade_flesh';
}
const swingName = u => u && (SPEARS.includes(u.type) ? 'swing_spear' : u.type === 'villager' ? '' : 'swing_sword');
// ambiente de batalla: choques, gritos y flechas lejanas mientras hay combate
let ambNext = 0;
function battleAmb() {
  if (!live() || !S || S.mode !== 'play' || S.time - (S.combatT || -99) > 6) return;
  const now = AC.currentTime; if (now < ambNext) return; ambNext = now + .16 + Math.random() * .38;
  sV = .3; const r = Math.random();
  if (r < .3) { ring(1100 + Math.random() * 900, .3, .03, { wet: .5 }); nz(.05, 'highpass', 3500, 2000, .06, { wet: .4 }); }
  else if (r < .55) voice(110 + Math.random() * 60, .5, .04, { f1: 700, f2: 1150, end: 1.1, a: .1, wet: .5 });
  else if (r < .8) { nz(.07, 'lowpass', 1400, 300, .1, { wet: .4 }); nt(150, .1, 'sine', .08, { slide: -60, wet: .3 }); }
  else nz(.3, 'bandpass', 3000, 1000, .04, { q: 3, a: .06, wet: .5 });
  sV = 1;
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
    case 'hit_blade': { const f = 1300 + Math.random() * 700;                       // espada contra espada: choque metálico
      nz(.05, 'highpass', 4200, 2200, .11); ring(f, .42, .04, { wet: .3 }); nz(.14, 'bandpass', 3200, 1300, .05, { q: 3, at: .012 }); nt(110, .07, 'sine', .08, { slide: -40 }); break; }
    case 'hit_blade_flesh': nz(.05, 'highpass', 2800, 1200, .09); nz(.11, 'lowpass', 1000, 250, .12, { at: .02 }); nt(92, .1, 'sine', .09, { slide: -40 }); if (Math.random() < .35) grunt(.045, .04); break;
    case 'hit_spear': nz(.035, 'bandpass', 2200, 900, .08, { q: 2 }); nz(.1, 'lowpass', 750, 200, .13, { at: .02 }); nt(135, .11, 'sine', .1, { slide: -65 }); if (Math.random() < .4) grunt(.05, .03); break;
    case 'hit_shield': nz(.07, 'lowpass', 1500, 300, .15); nt(165, .13, 'sine', .13, { slide: -75 }); nt(98, .1, 'triangle', .08); ring(880 + Math.random() * 200, .16, .018); nz(.05, 'highpass', 2500, 1500, .04); break;
    case 'hit_flesh': nz(.09, 'lowpass', 1000, 300, .11); nt(95, .1, 'sine', .09, { slide: -40 }); if (Math.random() < .3) grunt(.04, .02); break;
    case 'hit_stone': nz(.12, 'bandpass', 520, 200, .13, { q: 2 }); nt(70, .15, 'sine', .12, { slide: -25 }); nz(.05, 'highpass', 2200, 1200, .04); break;
    case 'hit_arrow': nt(215, .07, 'triangle', .07, { slide: -100 }); nz(.05, 'bandpass', 1700, 700, .08, { q: 2 }); nz(.08, 'lowpass', 800, 250, .06, { at: .015 }); break;
    case 'hit_arrow_shield': nt(320, .05, 'square', .035, { slide: -140 }); nz(.06, 'lowpass', 1800, 450, .11); nt(140, .08, 'sine', .08, { slide: -50 }); break;
    case 'die': { const f = 150 + Math.random() * 50;
      voice(f, .42, .09, { f1: 620, f2: 1000, end: .45, a: .03 }); nz(.12, 'lowpass', 600, 150, .06, { at: .3 }); nt(68, .16, 'sine', .1, { slide: -25, at: .3 }); break; }
    case 'swing_sword': nz(.2, 'bandpass', 600, 2400, .06, { q: 1.4, a: .09 }); break;
    case 'swing_spear': nz(.13, 'highpass', 1300, 3800, .045, { a: .06 }); nz(.1, 'bandpass', 900, 1800, .03, { q: 2, a: .05 }); break;
    case 'bow': case 'arrow':                                                                // cuerda del arco + silbido de la flecha
      nt(185 + Math.random() * 25, .2, 'triangle', .075, { slide: -125 }); nt(370, .11, 'sine', .028, { slide: -190 }); nz(.04, 'highpass', 3200, 1600, .07);
      nz(.34, 'bandpass', 3400, 1100, .05, { q: 3, a: .06, at: .03 }); break;
    case 'chop': nz(.05, 'lowpass', 1500, 400, .12); nt(195, .09, 'sine', .1, { slide: -90 }); nz(.06, 'highpass', 2500, 1500, .03, { at: .01 }); break;
    case 'pick': nt(2300, .13, 'triangle', .035, { slide: -500 }); nz(.06, 'highpass', 2600, 1500, .06); nt(140, .05, 'square', .035); break;
    case 'build': nz(.04, 'bandpass', 900, 600, .09); nt(540, .06, 'square', .025, { slide: -220 }); nt(130, .08, 'sine', .07, { slide: -40, at: .0 }); break;
    case 'gallop': for (let i = 0; i < 5; i++) { const at = i * .095 + (i % 2) * .02; nt(85 + (i % 2) * 14, .07, 'sine', .1, { slide: -28, at }); nz(.05, 'bandpass', 700, 300, .07, { q: 1.5, at }); }
      if (Math.random() < .35) nt(620, .5, 'sawtooth', .014, { slide: 260, lp: 1700, a: .08, vib: 1, at: .1, wet: .3 }); break;
    case 'ram': nt(55, .5, 'sine', .27, { slide: -22 }); nz(.22, 'lowpass', 500, 80, .23); nz(.13, 'bandpass', 1200, 300, .1, { q: 2 }); nt(82, .35, 'sawtooth', .03, { lp: 300, slide: -25, at: .04 }); break;
    case 'catapult':                                                                         // crujido de la madera, tensión, disparo y piedra silbando
      nt(62, .55, 'sawtooth', .05, { slide: 28, lp: 380, a: .2, vib: 1 }); nz(.5, 'bandpass', 280, 760, .06, { q: 7, a: .25 });
      nt(52, .3, 'sine', .27, { slide: -22, at: .5 }); nz(.12, 'lowpass', 950, 180, .22, { at: .5 }); nz(.06, 'highpass', 2500, 1200, .08, { at: .5 });
      nz(.9, 'bandpass', 1100, 260, .05, { q: 1.6, at: .55, a: .15 }); break;
    case 'boom':                                                                             // impacto de roca: estruendo, grieta y escombros
      nz(.55, 'lowpass', 750, 45, .3); nt(46, .65, 'sine', .3, { slide: -20, wet: .2 }); nz(.16, 'bandpass', 1900, 380, .13, { q: 1.4 });
      for (let i = 0; i < 5; i++) nz(.08, 'bandpass', 1000 + Math.random() * 1500, 450, .04, { at: .1 + i * .07 + Math.random() * .04, q: 2 }); break;
    case 'charge': nt(196, .5, 'sawtooth', .04, { lp: 1100, slide: 70, a: .08, wet: .3 }); nt(294, .6, 'sawtooth', .033, { lp: 1300, slide: 40, a: .1, at: .12, wet: .3 });
      for (let i = 0; i < 4; i++) voice(120 + i * 17 + Math.random() * 15, .6, .035, { f1: 700, f2: 1150, end: 1.2, a: .1, at: .1 + i * .03, wet: .3 }); break;
    case 'click': nt(620, .04, 'triangle', .035); break;
    case 'zhorn': nt(82, 1.9, 'sawtooth', .06, { lp: 420, a: .25, vib: 1, wet: .45 }); nt(123, 1.7, 'sawtooth', .045, { lp: 500, a: .3, vib: 1, wet: .45, at: .18 }); nz(1.4, 'lowpass', 300, 80, .09); break;
    case 'zgroan': nt(70 + Math.random() * 25, .42, 'sawtooth', .035, { lp: 280, slide: -28 }); nz(.18, 'bandpass', 420, 160, .05, { q: 1.5 }); break;
    case 'zscream': nt(880, .7, 'sawtooth', .04, { lp: 2400, slide: 520, vib: 1 }); nt(1320, .55, 'square', .02, { lp: 2600, slide: 300, at: .05 }); nz(.5, 'highpass', 2200, 1200, .05); break;
    case 'zspit': nz(.09, 'bandpass', 1100, 350, .07, { q: 2 }); nt(320, .12, 'sine', .05, { slide: -170 }); break;
    case 'atkcmd': nt(196, .14, 'sawtooth', .04, { lp: 1200, slide: 60 }); nt(294, .22, 'sawtooth', .035, { lp: 1400, slide: 30, at: .08 }); for (let i = 0; i < 3; i++) voice(125 + i * 20 + Math.random() * 15, .4, .03, { f1: 700, f2: 1150, end: 1.15, a: .07, at: .05 + i * .03, wet: .25 }); break;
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
  battleAmb();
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

