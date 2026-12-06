// Lentera Senja — config.js
// Satu-satunya tempat semua konstanta, teks dialog, dan definisi hotspot.
// Tidak ada logika di sini: file ini hanya data yang dibaca world.js dan render.js.

export const GAME_TITLE = 'Lentera Senja';
export const GAME_SUBTITLE = 'Nyalakan tiga lentera dermaga sebelum malam tiba.';
export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// Garis lantai dermaga tempat Nara berjalan (sumbu y kaki karakter).
export const PIER_FLOOR_Y = 636;
// Batas kiri-kanan area jalan di dermaga.
export const WALK_MIN_X = 90;
export const WALK_MAX_X = 1210;

// Palet senja: dipakai render.js untuk melukis langit, laut, dan dermaga.
export const PALETTE = {
  skyTop: '#2b2350',
  skyMid: '#6b3a6e',
  skyLow: '#e8703f',
  horizon: '#f7a94e',
  seaDeep: '#1d3a5c',
  seaLight: '#3f6d8f',
  pierWood: '#6d4a2f',
  pierWoodDark: '#4e3018',
  pierEdge: '#8a5f3c',
  stone: '#5c5468',
  lanternGlow: '#ffca6a',
  textInk: '#2b1d12',
};

// Barang yang bisa masuk inventaris. Ikon digambar prosedural di render.js.
export const ITEMS = {
  key: { id: 'key', name: 'Kunci Kuningan', hint: 'Kunci gudang yang hilang.' },
  oil: { id: 'oil', name: 'Kaleng Minyak', hint: 'Minyak lentera, masih penuh.' },
  matches: { id: 'matches', name: 'Korek Api', hint: 'Korek kayu dari pondok.' },
};

// Semua dialog di game. Setiap baris: { who, text }.
export const LINES = {
  intro: {
    who: 'Nara',
    text: 'Senja hampir habis. Tiga lentera dermaga harus menyala sebelum gelap.',
  },
  fishermanFirst: {
    who: 'Pak Darma',
    text: 'Kunci gudang? Tadi jatuh di dekat perahu. Cari di sana, Nak.',
  },
  fishermanKey: {
    who: 'Pak Darma',
    text: 'Nah, itu dia! Gudang itu menyimpan kaleng minyak lentera.',
  },
  fishermanLit: {
    who: 'Pak Darma',
    text: 'Dermaga terang lagi. Kau memang penjaga lentera sejati, Nara!',
  },
  fishermanIdle: {
    who: 'Pak Darma',
    text: 'Laut tenang malam ini. Lentera yang menyala menuntun perahu pulang.',
  },
  boatKey: {
    who: 'Nara',
    text: 'Kunci kuningan! Pasti kunci gudang Pak Darma.',
  },
  boatEmpty: {
    who: 'Nara',
    text: 'Perahu tua ini sudah berpuluh tahun menemani Pak Darma melaut.',
  },
  shedLocked: {
    who: 'Nara',
    text: 'Terkunci rapat. Butuh kunci kuningan untuk membukanya.',
  },
  shedOpen: {
    who: 'Nara',
    text: 'Gudang terbuka! Ada kaleng minyak di dalam.',
  },
  shedOil: {
    who: 'Nara',
    text: 'Kaleng minyak didapat. Sekarang lentera bisa diisi.',
  },
  shedEmpty: {
    who: 'Nara',
    text: 'Gudang itu kini kosong, hanya bau kayu dan garam.',
  },
  cottageMatches: {
    who: 'Nara',
    text: 'Korek api di atas meja pondok. Api kecil untuk malam yang besar.',
  },
  cottageIdle: {
    who: 'Nara',
    text: 'Pondok penjaga lentera. Hangat dan berbau teh melati.',
  },
  lanternDry: {
    who: 'Nara',
    text: 'Lentera ini kering. Isi dulu dengan minyak.',
  },
  lanternOiled: {
    who: 'Nara',
    text: 'Minyak dituang. Sekarang nyalakan dengan korek api.',
  },
  lanternNoMatches: {
    who: 'Nara',
    text: 'Sudah berminyak, tapi aku tidak membawa api.',
  },
  lanternLit: {
    who: 'Nara',
    text: 'Nyala! Satu lentera menerangi dermaga.',
  },
  lanternAlready: {
    who: 'Nara',
    text: 'Lentera ini sudah menyala terang.',
  },
  wrongItem: {
    who: 'Nara',
    text: 'Benda ini tidak cocok dipakai di sana.',
  },
  lighthouseDark: {
    who: 'Nara',
    text: 'Mercusuar itu menyala sendiri saat ketiga lentera hidup.',
  },
  win: {
    who: 'Nara',
    text: 'Ketiga lentera menyala! Dermaga aman sampai pagi.',
  },
};

// Hotspot: area klik di scene. id, label, rect [x, y, w, h], dan ikon label.
export const HOTSPOTS = [
  { id: 'fisherman', label: 'Pak Darma', rect: [196, 402, 116, 168] },
  { id: 'boat', label: 'Perahu Tua', rect: [684, 452, 168, 96] },
  { id: 'shed', label: 'Gudang', rect: [462, 418, 168, 142] },
  { id: 'cottage', label: 'Pondok', rect: [1004, 372, 236, 188] },
  { id: 'lantern1', label: 'Lentera Barat', rect: [286, 448, 64, 132] },
  { id: 'lantern2', label: 'Lentera Tengah', rect: [626, 448, 64, 132] },
  { id: 'lantern3', label: 'Lentera Timur', rect: [886, 448, 64, 132] },
  { id: 'lighthouse', label: 'Mercusuar', rect: [52, 108, 128, 452] },
];

// Posisi tiang lentera (alas, puncak) untuk render dan logika.
export const LANTERNS = [
  { id: 'lantern1', x: 318, baseY: 580, topY: 452 },
  { id: 'lantern2', x: 658, baseY: 580, topY: 452 },
  { id: 'lantern3', x: 918, baseY: 580, topY: 452 },
];

// Pesan objektif yang tampil di bawah judul, berubah seiring progres.
export function objectiveFor(state) {
  const lit = state.lanterns.filter((l) => l.lit).length;
  if (state.won) return 'Semua lentera menyala — dermaga aman!';
  if (lit > 0) return `Lentera menyala: ${lit}/3 — teruskan!`;
  if (state.flags.matchesTaken) return 'Ada minyak dan api. Nyalakan lentera!';
  if (state.flags.oilTaken) return 'Minyak didapat. Cari api di pondok.';
  if (state.flags.shedOpen) return 'Gudang terbuka. Ambil kaleng minyaknya.';
  if (state.flags.keyFound) return 'Kunci didapat. Buka gudang di tengah dermaga.';
  if (state.flags.talked) return 'Kunci jatuh di dekat perahu. Periksa perahu.';
  return 'Tanya Pak Darma — penjaga dermaga tahu segalanya.';
}
