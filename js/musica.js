'use strict';
/* ---------------- música de fondo personalizada ----------------
   1) Crea una carpeta llamada "musica" junto a index.html y copia ahí tus archivos (.mp3, .ogg o .wav).
   2) Escribe abajo sus nombres, uno por línea. Se reproducen en orden y en bucle, en el menú y en la partida.
   Si la lista queda vacía, el juego usa su música generada de siempre.
   Tip: usa nombres simples, sin tildes ni espacios (ej. 'musica/batalla_1.mp3'). */
const PISTAS = [
  'musica/arribal_to_eart.mp3'
];

/* ---- no hace falta tocar nada de aquí para abajo ---- */
let musicaEl = null, musicaI = 0, musicaIniciada = false;
const musicaMalas = new Set();                         // pistas que no se pudieron cargar
const musicaActiva = () => PISTAS.length > musicaMalas.size;
function musicaSiguiente() {
  for (let k = 1; k <= PISTAS.length; k++) { const j = (musicaI + k) % PISTAS.length; if (!musicaMalas.has(j)) { musicaI = j; return; } }
}
function musicaCargar() {
  if (!musicaActiva()) return;
  if (!musicaEl) {
    musicaEl = new Audio(); musicaEl.preload = 'auto';
    musicaEl.addEventListener('ended', () => { musicaSiguiente(); musicaCargar(); musicaEl.play().catch(() => {}); });
    musicaEl.addEventListener('error', () => {
      musicaMalas.add(musicaI); console.warn('No se pudo cargar la música: ' + PISTAS[musicaI]);
      if (musicaActiva()) { musicaSiguiente(); musicaCargar(); musicaEl.play().catch(() => {}); }
    });
  }
  musicaEl.src = encodeURI(PISTAS[musicaI]);
}
function musicaSync() {                                // respeta Música sí/no, volumen y silencio (M)
  if (!musicaIniciada || !musicaActiva() || !musicaEl) return;
  const quiere = SET.music && !(S && S.mute);
  musicaEl.volume = clamp(SET.mv, 0, 1);
  if (quiere && musicaEl.paused) musicaEl.play().catch(() => {});
  else if (!quiere && !musicaEl.paused) musicaEl.pause();
}
function musicaArrancar() {                            // el navegador solo deja sonar tras un clic o tecla
  if (musicaIniciada || !musicaActiva()) return;
  musicaIniciada = true; musicaCargar(); musicaSync();
}
addEventListener('pointerdown', musicaArrancar); addEventListener('keydown', musicaArrancar);
setInterval(musicaSync, 250);
