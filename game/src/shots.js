// Lentera Senja — shots.js
// Keadaan game yang deterministik untuk screenshot: tiap nama shot mengatur
// state persis seperti setelah rangkaian aksi pemain yang sah, lalu render
// menggambar frame itu. Dipakai ?shot=<nama> di URL saat memotret.
// Bukan mockup: ini state nyata game yang dirender kode game sendiri.

import { LINES } from './config.js';

// Terapkan keadaan shot ke state. Kembalikan true bila nama dikenal.
export function applyShot(state, name) {
  if (name === 'start') {
    state.dialogue = LINES.intro;
    return true;
  }
  if (name === 'cover') {
    // Sampul: kunci + minyak sudah di inventaris, gudang terbuka,
    // Pak Darma baru memberi petunjuk — dialog + 2 objek terlihat.
    state.flags.talked = true;
    state.flags.keyFound = true;
    state.flags.shedOpen = true;
    state.flags.oilTaken = true;
    state.inventory = ['key', 'oil'];
    state.dialogue = LINES.fishermanKey;
    state.naraX = 560;
    return true;
  }
  if (name === 'play') {
    // Tengah bermain: satu lentera menyala, satu sudah berminyak,
    // korek api di tangan.
    state.flags.talked = true;
    state.flags.keyFound = true;
    state.flags.shedOpen = true;
    state.flags.oilTaken = true;
    state.flags.matchesTaken = true;
    state.inventory = ['key', 'oil', 'matches'];
    state.selected = 'matches';
    state.lanterns[0] = { oiled: true, lit: true };
    state.lanterns[1] = { oiled: true, lit: false };
    state.dialogue = LINES.lanternLit;
    state.naraX = 640;
    return true;
  }
  if (name === 'end') {
    // Akhir: ketiga lentera menyala, mercusuar menyala, overlay menang.
    state.flags.talked = true;
    state.flags.keyFound = true;
    state.flags.shedOpen = true;
    state.flags.oilTaken = true;
    state.flags.matchesTaken = true;
    state.inventory = ['key', 'oil', 'matches'];
    state.lanterns = [
      { oiled: true, lit: true },
      { oiled: true, lit: true },
      { oiled: true, lit: true },
    ];
    state.won = true;
    state.winAt = state.startedAt + 95000;
    state.moves = 14;
    state.dialogue = LINES.win;
    state.naraX = 660;
    return true;
  }
  return false;
}

// Daftar shot resmi + nama file screenshot-nya (dipakai shots.json).
export const SHOTS = [
  { name: '1-cover.jpg', query: '?shot=cover&seed=1' },
  { name: '2-play.jpg', query: '?shot=play&seed=1' },
  { name: '3-end.jpg', query: '?shot=end&seed=1' },
];
