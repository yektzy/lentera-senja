// Lentera Senja — world.js
// State game dan semua logika puzzle. Tidak ada drawing di sini.
// Render.js hanya membaca state; input.js hanya memanggil fungsi di sini.

import { HOTSPOTS, ITEMS, LINES, WALK_MIN_X, WALK_MAX_X } from './config.js';

export function freshState() {
  return {
    // Posisi Nara di dermaga (x), arah hadap, dan tujuan jalan.
    naraX: 150,
    naraFacing: 1,
    walkTarget: null,
    walkBob: 0,
    // Inventaris: daftar id item, sesuai urutan didapat.
    inventory: [],
    selected: null,
    // Bendera progres cerita.
    flags: {
      talked: false,
      keyFound: false,
      shedOpen: false,
      oilTaken: false,
      matchesTaken: false,
    },
    // Tiap lentera: { oiled, lit }.
    lanterns: [
      { oiled: false, lit: false },
      { oiled: false, lit: false },
      { oiled: false, lit: false },
    ],
    // Dialog yang sedang tampil: { who, text } atau null.
    dialogue: null,
    // Menang ketika ketiga lentera menyala.
    won: false,
    winAt: 0,
    startedAt: Date.now(),
    moves: 0,
    // Hotspot yang sedang di-hover (untuk kursor + label).
    hover: null,
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function litCount(state) {
  return state.lanterns.filter((l) => l.lit).length;
}

export function checkWin(state, sound) {
  if (!state.won && litCount(state) === 3) {
    state.won = true;
    state.winAt = Date.now();
    state.dialogue = LINES.win;
    if (sound) sound.win();
  }
}

// Cari hotspot pada koordinat canvas (x, y). Kembalikan id atau null.
export function hotspotAt(x, y) {
  for (const h of HOTSPOTS) {
    const [hx, hy, hw, hh] = h.rect;
    if (x >= hx && x <= hx + hw && y >= hy && y <= hy + hh) return h.id;
  }
  return null;
}

// Apakah sebuah titik berada di strip inventaris (bar bawah)?
export function inventorySlotAt(x, y) {
  // Strip: y 648..706, tiga slot mulai x 480.
  if (y < 648 || y > 706) return -1;
  const slot = Math.floor((x - 480) / 62);
  if (slot < 0 || slot > 2) return -1;
  return slot;
}

// Aksi utama: klik pada hotspot. Mengubah state + dialog + suara.
// Kembalikan true bila klik itu sebuah aksi game (bukan jalan kosong).
export function actOn(state, hotspotId, sound) {
  state.moves += 1;
  const say = (line) => {
    state.dialogue = line;
  };

  if (hotspotId === 'fisherman') {
    if (state.won) say(LINES.fishermanLit);
    else if (!state.flags.talked) {
      state.flags.talked = true;
      say(LINES.fishermanFirst);
    } else if (state.flags.keyFound && !state.flags.shedOpen) say(LINES.fishermanKey);
    else say(LINES.fishermanIdle);
    if (sound) sound.click();
    return true;
  }

  if (hotspotId === 'boat') {
    if (!state.flags.keyFound) {
      state.flags.keyFound = true;
      giveItem(state, 'key');
      say(LINES.boatKey);
      if (sound) sound.pickup();
    } else {
      say(LINES.boatEmpty);
      if (sound) sound.click();
    }
    return true;
  }

  if (hotspotId === 'shed') {
    if (!state.flags.shedOpen) {
      if (hasItem(state, 'key')) {
        state.flags.shedOpen = true;
        say(LINES.shedOpen);
        if (sound) sound.unlock();
      } else {
        say(LINES.shedLocked);
        if (sound) sound.denied();
      }
    } else if (!state.flags.oilTaken) {
      state.flags.oilTaken = true;
      giveItem(state, 'oil');
      say(LINES.shedOil);
      if (sound) sound.pickup();
    } else {
      say(LINES.shedEmpty);
      if (sound) sound.click();
    }
    return true;
  }

  if (hotspotId === 'cottage') {
    if (!state.flags.matchesTaken) {
      state.flags.matchesTaken = true;
      giveItem(state, 'matches');
      say(LINES.cottageMatches);
      if (sound) sound.pickup();
    } else {
      say(LINES.cottageIdle);
      if (sound) sound.click();
    }
    return true;
  }

  if (hotspotId === 'lighthouse') {
    say(state.won ? LINES.fishermanLit : LINES.lighthouseDark);
    if (sound) sound.click();
    return true;
  }

  if (hotspotId.startsWith('lantern')) {
    const idx = Number(hotspotId.slice(-1)) - 1;
    const lantern = state.lanterns[idx];
    // Bila pemain memilih item di inventaris, pakai item itu secara eksplisit.
    const chosen = state.selected;
    if (chosen === 'key') {
      say(LINES.wrongItem);
      if (sound) sound.denied();
      return true;
    }
    if (lantern.lit) {
      say(LINES.lanternAlready);
      if (sound) sound.click();
      return true;
    }
    if (!lantern.oiled) {
      if (chosen === 'matches') {
        say(LINES.lanternDry);
        if (sound) sound.denied();
        return true;
      }
      if (hasItem(state, 'oil')) {
        lantern.oiled = true;
        say(LINES.lanternOiled);
        if (sound) sound.click();
      } else {
        say(LINES.lanternDry);
        if (sound) sound.denied();
      }
      return true;
    }
    // Sudah berminyak: butuh api.
    if (hasItem(state, 'matches')) {
      lantern.lit = true;
      say(LINES.lanternLit);
      if (sound) sound.light();
      checkWin(state, sound);
    } else {
      say(LINES.lanternNoMatches);
      if (sound) sound.denied();
    }
    return true;
  }

  return false;
}

// Klik di area kosong dermaga: Nara berjalan ke sana.
export function walkTo(state, x) {
  const target = Math.max(WALK_MIN_X, Math.min(WALK_MAX_X, x));
  state.walkTarget = target;
}

// Satu langkah animasi (dipanggil tiap frame): gerakkan Nara ke tujuan.
export function tick(state, dt) {
  if (state.walkTarget === null) return;
  const speed = 260; // px per detik
  const dx = state.walkTarget - state.naraX;
  const step = speed * dt;
  if (Math.abs(dx) <= step) {
    state.naraX = state.walkTarget;
    state.walkTarget = null;
    state.walkBob = 0;
  } else {
    state.naraX += Math.sign(dx) * step;
    state.naraFacing = Math.sign(dx);
    state.walkBob += dt * 14;
  }
}

// Item apa saja yang terlihat di strip inventaris (untuk render + screenshot).
export function inventoryItems(state) {
  return state.inventory.map((id) => ITEMS[id]);
}
