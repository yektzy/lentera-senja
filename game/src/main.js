// Lentera Senja — main.js
// Boot game: siapkan canvas, state, suara, input, lalu loop render.
// Membaca ?shot=<nama> di URL untuk memotret keadaan tertentu (lihat shots.js),
// dan ?seed=<n> untuk determinisme visual saat dibutuhkan.

import { CANVAS_H, CANVAS_W, LINES } from './config.js';
import { SoundEngine } from './audio.js';
import { installInput } from './input.js';
import { render } from './render.js';
import { applyShot } from './shots.js';
import { freshState, tick } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

const sound = new SoundEngine();
let state = freshState();

// Shot deterministik dari URL, bila ada — sebelum frame pertama.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  applyShot(state, shot);
  // Dialog pembuka untuk shot 'start' bila belum ada dialog.
  if (shot === 'start' && !state.dialogue) state.dialogue = LINES.intro;
} else {
  state.dialogue = LINES.intro;
}

// Ulang dari awal (tombol R / klik overlay menang).
// Mutasi objek yang sama: input.js memegang referensi state ini.
function restart() {
  const keepShot = params.get('shot');
  const next = freshState();
  if (keepShot) applyShot(next, keepShot);
  Object.assign(state, next);
  if (!keepShot) state.dialogue = null;
}

installInput(canvas, state, sound, restart);

// Loop utama: update jalan Nara, lalu gambar frame.
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  tick(state, dt);
  render(ctx, state, now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Hooks untuk pengujian otomatis (Playwright): state game yang hidup.
window.__game = {
  get state() {
    return state;
  },
  restart,
  ready: true,
};
