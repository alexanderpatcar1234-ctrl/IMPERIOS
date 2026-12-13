'use strict';
/* ---------------- historia ---------------- */
const STORY = [
  { title: 'La corona vacía', cast: [['swordsman', 0]], castle: true,
    text: 'Durante cien años, el rey Aldren, llamado el Gran Lobo, mantuvo en paz el valle del Río de Plata. Pero una noche de invierno murió sin dejar heredero, y su corona quedó vacía.' },
  { title: 'Los dos traidores', cast: [['swordsman', 1], ['cataphract', 1]],
    text: 'El Barón Corvo, desde las tierras del noreste, y el General Brunco, desde el sureste, juraron repartirse el reino. Sus aldeas arden en forjas: cada día arman más soldados.' },
  { title: 'La última alianza', cast: [['swordsman', 0], ['swordsman', 2]],
    text: 'Tú eres el último capitán de la Casa del Lobo Azul. Solo la Dama Sayra, de la Casa del Sol, al noroeste, ha respondido a tu llamado. Juntos son la última esperanza del valle.' },
  { title: 'Tu misión', cast: [['spear', 0], ['sword', 0], ['archer', 0]],
    text: 'Reúne madera, oro y piedra. Explora entre la niebla, toma las mesetas, cruza los puentes del río y derriba los dos castillos enemigos. ¡Que aúlle el Lobo!' }
];
const CPS = 45;                       // letras por segundo del texto
function startStory() { restart(); S.mode = 'story'; S.page = 0; S.storyT = 0; }
function storyNext() {
  if (S.storyT * CPS < STORY[S.page].text.length) { S.storyT = 1e3; return; }
  sfx('click');
  if (S.page < STORY.length - 1) { S.page++; S.storyT = 0; } else S.mode = 'play';
}
function drawStory() {
  const pg = STORY[S.page];
  K.fillStyle = 'rgba(5,7,14,.9)'; K.fillRect(0, 0, UW, UH);
  frame(190, 70, 900, 560);
  txt('LA CORONA DEL LOBO · ' + (S.page + 1) + ' de ' + STORY.length, 640, 118, 18, '#c9a24a', 'center', false);
  txt(pg.title, 640, 170, 46, '#ffe27a', 'center');
  // escena con los personajes
  const n = pg.cast.length, step = 150, x0 = 640 - (n - 1) * step / 2 + (pg.castle ? 90 : 0);
  if (pg.castle) drawBldFit(K, { type: 'castle', team: S.me }, 540, 280, 190, 170);
  pg.cast.forEach(([type, team], i) => drawUnit(K, { type, team, face: i > (n - 1) / 2 ? -1 : 1, anim: 0, moving: false, atk: 0, carry: 0, work: false }, x0 + i * step, 360, 150 / unitTop(type), false));
  // texto que se va escribiendo, línea por línea
  K.font = 'bold 24px Georgia, serif';
  const lines = [''];
  for (const w of pg.text.split(' ')) {
    const t = lines[lines.length - 1] ? lines[lines.length - 1] + ' ' + w : w;
    if (K.measureText(t).width > 800) lines.push(w); else lines[lines.length - 1] = t;
  }
  let left = Math.floor(S.storyT * CPS);
  lines.forEach((l, i) => { if (left > 0) txt(l.slice(0, left), 240, 418 + i * 38, 24, '#f4ead2', 'left', false); left -= l.length + 1; });
  txt('Clic o Enter: continuar · Esc: saltar la historia', 640, 600, 17, '#cfc3a6', 'center', false);
}

