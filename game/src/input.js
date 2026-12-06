// Lentera Senja — input.js
// Semua input pemain: klik mouse, hover (kursor + label hotspot),
// klik slot inventaris, dan keyboard (1-3 pilih item, Esc batal, R ulang).
// File ini yang mengubah event browser menjadi panggilan world.js.

import { actOn, hotspotAt, inventoryItems, inventorySlotAt, walkTo } from './world.js';

export function installInput(canvas, state, sound, onRestart) {
  // Ubah koordinat client (CSS) ke koordinat canvas 1280x720.
  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    const { x, y } = toCanvas(event);
    state.hover = hotspotAt(x, y);
    canvas.style.cursor = state.hover ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerleave', () => {
    state.hover = null;
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('pointerdown', (event) => {
    sound.ensure();
    sound.startAmbient();
    const { x, y } = toCanvas(event);

    // Klik pada overlay menang: mulai ulang.
    if (state.won) {
      onRestart();
      return;
    }

    // Klik pada slot inventaris: pilih / batal pilih item.
    const slot = inventorySlotAt(x, y);
    if (slot >= 0) {
      const items = inventoryItems(state);
      const item = items[slot];
      if (item) {
        state.selected = state.selected === item.id ? null : item.id;
        sound.click();
      }
      return;
    }

    // Klik pada hotspot: jalankan aksi puzzle.
    const hot = hotspotAt(x, y);
    if (hot) {
      // Nara berjalan mendekati hotspot yang diklik (kecuali lentera jauh).
      state.walkTarget = null;
      actOn(state, hot, sound);
      return;
    }

    // Klik kosong di dermaga: Nara berjalan ke sana, dialog tetap.
    if (y > 560) walkTo(state, x);
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      state.selected = null;
      state.dialogue = null;
    }
    if (event.key >= '1' && event.key <= '3') {
      const items = inventoryItems(state);
      const item = items[Number(event.key) - 1];
      if (item) {
        state.selected = state.selected === item.id ? null : item.id;
        sound.ensure();
        sound.click();
      }
    }
    if (event.key === 'r' || event.key === 'R') onRestart();
  });
}
