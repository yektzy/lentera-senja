// Lentera Senja — render.js
// Semua lukisan scene digambar prosedural di canvas: langit senja, laut,
// dermaga, mercusuar, pondok, gudang, perahu, dua karakter, tiga lentera,
// kotak dialog, dan strip inventaris. Tidak ada aset gambar eksternal.

import { CANVAS_W, CANVAS_H, GAME_TITLE, HOTSPOTS, LANTERNS, PALETTE, PIER_FLOOR_Y, objectiveFor } from './config.js';
import { inventoryItems, litCount } from './world.js';

// Gambar bintang kecil yang berkelip pelan di langit atas.
function drawStars(ctx, t) {
  const stars = [
    [90, 60], [210, 40], [330, 80], [470, 45], [620, 70], [760, 38],
    [880, 66], [1010, 42], [1150, 78], [1240, 50], [540, 110], [980, 110],
  ];
  ctx.save();
  for (const [x, y] of stars) {
    const a = 0.35 + 0.3 * Math.sin(t * 1.4 + x);
    ctx.globalAlpha = a;
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(x, y, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 430);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(0.85, PALETTE.skyLow);
  g.addColorStop(1, PALETTE.horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, 430);
  drawStars(ctx, t);
  // Matahari senja yang turun, setengah tenggelam di cakrawala.
  const sunY = 330 + Math.sin(t * 0.1) * 2;
  const sg = ctx.createRadialGradient(1060, sunY, 8, 1060, sunY, 130);
  sg.addColorStop(0, 'rgba(255,214,130,0.95)');
  sg.addColorStop(0.35, 'rgba(255,170,90,0.55)');
  sg.addColorStop(1, 'rgba(255,170,90,0)');
  ctx.fillStyle = sg;
  ctx.fillRect(900, 180, 320, 260);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(1060, sunY, 42, 0, Math.PI * 2);
  ctx.fill();
  // Awan senja: elips lembut berlapis.
  ctx.fillStyle = 'rgba(90,50,90,0.55)';
  const clouds = [[180, 120, 150], [520, 90, 190], [820, 150, 170], [1180, 110, 140]];
  for (const [cx, cy, cw] of clouds) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, cw, 22, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 40, cy + 10, cw * 0.6, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSea(ctx, t) {
  const g = ctx.createLinearGradient(0, 420, 0, 570);
  g.addColorStop(0, PALETTE.seaLight);
  g.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 420, CANVAS_W, 150);
  // Kilau matahari di air.
  ctx.fillStyle = 'rgba(255,190,110,0.35)';
  for (let i = 0; i < 8; i++) {
    const w = 60 + i * 26;
    const y = 432 + i * 14;
    ctx.fillRect(1060 - w / 2 + Math.sin(t + i) * 8, y, w, 3);
  }
  // Gelombang kecil.
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const y = 448 + i * 18;
    ctx.beginPath();
    for (let x = 0; x <= CANVAS_W; x += 16) {
      const yy = y + Math.sin(x * 0.02 + t * 1.6 + i * 2) * 3;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Bukit jauh di cakrawala kiri.
  ctx.fillStyle = '#3a2d55';
  ctx.beginPath();
  ctx.moveTo(0, 420);
  ctx.quadraticCurveTo(180, 330, 380, 420);
  ctx.closePath();
  ctx.fill();
}

function drawLighthouse(ctx, state, t) {
  // Batu karang.
  ctx.fillStyle = PALETTE.stone;
  ctx.beginPath();
  ctx.moveTo(20, 560);
  ctx.quadraticCurveTo(60, 470, 120, 470);
  ctx.quadraticCurveTo(180, 470, 210, 560);
  ctx.closePath();
  ctx.fill();
  // Badan mercusuar bergaris.
  ctx.fillStyle = '#e8ddc8';
  ctx.fillRect(72, 170, 72, 310);
  ctx.fillStyle = '#b8433a';
  ctx.fillRect(72, 230, 72, 34);
  ctx.fillRect(72, 330, 72, 34);
  ctx.fillRect(72, 430, 72, 30);
  // Puncak dan lampu.
  ctx.fillStyle = '#3a2d45';
  ctx.beginPath();
  ctx.moveTo(64, 170);
  ctx.lineTo(152, 170);
  ctx.lineTo(140, 128);
  ctx.lineTo(76, 128);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = state.won ? '#ffe9a8' : '#8a7f6a';
  ctx.beginPath();
  ctx.arc(108, 152, 12, 0, Math.PI * 2);
  ctx.fill();
  // Sorot cahaya saat menang: menyapu pelan.
  if (state.won) {
    const ang = Math.sin(t * 0.5) * 0.35;
    ctx.save();
    ctx.translate(108, 152);
    ctx.rotate(ang);
    const beam = ctx.createLinearGradient(0, 0, 560, 0);
    beam.addColorStop(0, 'rgba(255,233,168,0.55)');
    beam.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(560, -70);
    ctx.lineTo(560, 70);
    ctx.lineTo(0, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawCottage(ctx, state, t) {
  // Pondok penjaga lentera di kanan.
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(1010, 420, 224, 140);
  ctx.fillStyle = '#5d3a1e';
  ctx.beginPath();
  ctx.moveTo(992, 424);
  ctx.lineTo(1122, 348);
  ctx.lineTo(1252, 424);
  ctx.closePath();
  ctx.fill();
  // Jendela hangat.
  const flick = 0.85 + 0.15 * Math.sin(t * 3.1);
  ctx.fillStyle = `rgba(255,196,110,${flick})`;
  ctx.fillRect(1040, 452, 44, 44);
  ctx.fillRect(1150, 452, 44, 44);
  ctx.strokeStyle = '#4e3018';
  ctx.lineWidth = 4;
  ctx.strokeRect(1040, 452, 44, 44);
  ctx.strokeRect(1150, 452, 44, 44);
  // Pintu.
  ctx.fillStyle = '#3f2412';
  ctx.fillRect(1096, 480, 52, 80);
  ctx.fillStyle = '#ffca6a';
  ctx.beginPath();
  ctx.arc(1140, 522, 4, 0, Math.PI * 2);
  ctx.fill();
  // Cerobong + asap.
  ctx.fillStyle = '#4e3018';
  ctx.fillRect(1196, 372, 22, 52);
  ctx.fillStyle = 'rgba(230,220,210,0.35)';
  for (let i = 0; i < 3; i++) {
    const y = 360 - i * 18 - ((t * 12 + i * 30) % 30);
    ctx.beginPath();
    ctx.arc(1207 + Math.sin(t + i) * 6, y, 9 + i * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  void state;
}

function drawShed(ctx, state) {
  // Gudang kayu di tengah dermaga.
  ctx.fillStyle = state.flags.shedOpen ? '#8a5f3c' : '#6d4a2f';
  ctx.fillRect(466, 424, 160, 136);
  ctx.fillStyle = '#4e3018';
  ctx.beginPath();
  ctx.moveTo(452, 428);
  ctx.lineTo(546, 372);
  ctx.lineTo(640, 428);
  ctx.closePath();
  ctx.fill();
  // Papan-papan kayu.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let x = 486; x < 626; x += 20) {
    ctx.beginPath();
    ctx.moveTo(x, 428);
    ctx.lineTo(x, 556);
    ctx.stroke();
  }
  if (!state.flags.shedOpen) {
    // Pintu tertutup + gembok.
    ctx.fillStyle = '#4e3018';
    ctx.fillRect(516, 470, 60, 90);
    ctx.fillStyle = '#d8b25a';
    ctx.beginPath();
    ctx.arc(546, 500, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(538, 500, 16, 16);
  } else {
    // Pintu terbuka: gelap di dalam, kaleng minyak terlihat bila belum diambil.
    ctx.fillStyle = '#1d1208';
    ctx.fillRect(516, 470, 60, 90);
    if (!state.flags.oilTaken) {
      ctx.fillStyle = '#c8a03a';
      ctx.fillRect(532, 522, 28, 26);
      ctx.fillStyle = '#8a6d1f';
      ctx.fillRect(540, 512, 12, 12);
    }
  }
}

function drawBoat(ctx, state, t) {
  // Perahu tua mengapung di samping dermaga.
  const bob = Math.sin(t * 1.2) * 3;
  ctx.save();
  ctx.translate(0, bob);
  ctx.fillStyle = '#5d3a1e';
  ctx.beginPath();
  ctx.moveTo(690, 500);
  ctx.quadraticCurveTo(770, 540, 850, 500);
  ctx.lineTo(830, 530);
  ctx.quadraticCurveTo(770, 556, 710, 530);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(700, 488, 140, 14);
  // Tiang + layar terlipat.
  ctx.fillStyle = '#4e3018';
  ctx.fillRect(766, 430, 8, 70);
  ctx.fillStyle = '#e8ddc8';
  ctx.beginPath();
  ctx.moveTo(774, 436);
  ctx.lineTo(820, 496);
  ctx.lineTo(774, 496);
  ctx.closePath();
  ctx.fill();
  // Kunci kuningan berkilau bila belum diambil.
  if (!state.flags.keyFound) {
    const tw = 0.6 + 0.4 * Math.sin(t * 4);
    ctx.fillStyle = `rgba(255,215,110,${tw})`;
    ctx.beginPath();
    ctx.arc(724, 512, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3c0';
    ctx.beginPath();
    ctx.arc(724, 512, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  void state;
}

function drawPier(ctx) {
  // Dermaga kayu: papan horizontal + tiang penyangga.
  ctx.fillStyle = PALETTE.pierWood;
  ctx.fillRect(0, 560, CANVAS_W, 160);
  ctx.fillStyle = PALETTE.pierEdge;
  ctx.fillRect(0, 560, CANVAS_W, 10);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let y = 590; y < 720; y += 26) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_W, y);
    ctx.stroke();
  }
  for (let x = 40; x < CANVAS_W; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 566);
    ctx.lineTo(x + 14, 566);
    ctx.lineTo(x + 14, 716);
    ctx.lineTo(x, 716);
    ctx.closePath();
    ctx.stroke();
  }
  // Tiang penyangga ke laut.
  ctx.fillStyle = PALETTE.pierWoodDark;
  for (const x of [120, 420, 720, 1020, 1220]) {
    ctx.fillRect(x, 570, 18, 150);
  }
}

function drawLanternPost(ctx, cfg, lantern, t) {
  const { x, baseY, topY } = cfg;
  // Tiang besi.
  ctx.strokeStyle = '#2e2438';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.lineTo(x, topY + 26);
  ctx.stroke();
  // Lampu gantung.
  ctx.fillStyle = '#2e2438';
  ctx.beginPath();
  ctx.moveTo(x - 16, topY + 26);
  ctx.lineTo(x + 16, topY + 26);
  ctx.lineTo(x + 10, topY);
  ctx.lineTo(x - 10, topY);
  ctx.closePath();
  ctx.fill();
  if (lantern.lit) {
    // Cahaya hangat + halo berdenyut.
    const pulse = 0.75 + 0.25 * Math.sin(t * 3 + x);
    const glow = ctx.createRadialGradient(x, topY + 14, 4, x, topY + 14, 90);
    glow.addColorStop(0, `rgba(255,202,106,${0.85 * pulse})`);
    glow.addColorStop(1, 'rgba(255,202,106,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 90, topY - 76, 180, 180);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(x, topY + 14, 9, 0, Math.PI * 2);
    ctx.fill();
    // Genangan cahaya di papan dermaga.
    ctx.fillStyle = 'rgba(255,202,106,0.25)';
    ctx.beginPath();
    ctx.ellipse(x, baseY + 8, 46, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (lantern.oiled) {
    ctx.fillStyle = '#c8a03a';
    ctx.beginPath();
    ctx.arc(x, topY + 14, 8, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#5c5468';
    ctx.beginPath();
    ctx.arc(x, topY + 14, 8, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Dua karakter: digambar sebagai siluet yang mudah dibaca.
function drawFisherman(ctx, t) {
  const x = 254;
  const y = PIER_FLOOR_Y - 6;
  const sway = Math.sin(t * 1.1) * 2;
  ctx.save();
  ctx.translate(x + sway, y);
  // Joran.
  ctx.strokeStyle = '#3a2d1e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(8, -96);
  ctx.lineTo(52, -150);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(240,230,200,0.7)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(52, -150);
  ctx.quadraticCurveTo(70, -90, 58, -30);
  ctx.stroke();
  // Badan: jubah nelayan.
  ctx.fillStyle = '#3f5a6e';
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.quadraticCurveTo(-20, -70, -8, -96);
  ctx.lineTo(10, -96);
  ctx.quadraticCurveTo(22, -70, 18, 0);
  ctx.closePath();
  ctx.fill();
  // Kepala + topi + janggut.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(1, -108, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e2d0';
  ctx.beginPath();
  ctx.arc(1, -98, 8, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#6d4a2f';
  ctx.beginPath();
  ctx.ellipse(1, -118, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-7, -132, 16, 12);
  ctx.restore();
}

function drawNara(ctx, state) {
  const bob = state.walkTarget !== null ? Math.abs(Math.sin(state.walkBob)) * 4 : Math.sin(Date.now() / 600) * 1.2;
  const x = state.naraX;
  const y = PIER_FLOOR_Y - bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(state.naraFacing, 1);
  // Bayangan.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 6 + bob, 18, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Jubah teal + ikat pinggang emas.
  ctx.fillStyle = '#2f7d6e';
  ctx.beginPath();
  ctx.moveTo(-14, 4);
  ctx.quadraticCurveTo(-17, -58, -6, -78);
  ctx.lineTo(8, -78);
  ctx.quadraticCurveTo(19, -58, 16, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d8b25a';
  ctx.fillRect(-13, -30, 28, 5);
  // Kepala + tudung.
  ctx.fillStyle = '#f0c49a';
  ctx.beginPath();
  ctx.arc(2, -88, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2f7d6e';
  ctx.beginPath();
  ctx.arc(0, -90, 14, Math.PI * 0.95, Math.PI * 2.05);
  ctx.quadraticCurveTo(16, -78, 12, -66);
  ctx.lineTo(-12, -66);
  ctx.quadraticCurveTo(-16, -78, -14, -90);
  ctx.closePath();
  ctx.fill();
  // Lentera kecil di tangan.
  ctx.strokeStyle = '#3a2d1e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(12, -52);
  ctx.lineTo(24, -40);
  ctx.stroke();
  ctx.fillStyle = '#ffca6a';
  ctx.beginPath();
  ctx.arc(26, -36, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Cincin denyut di hotspot + label saat hover.
function drawHotspots(ctx, state, t) {
  for (const h of HOTSPOTS) {
    const [hx, hy, hw, hh] = h.rect;
    const cx = hx + hw / 2;
    const cy = hy + hh / 2;
    const isHover = state.hover === h.id;
    const pulse = 0.45 + 0.3 * Math.sin(t * 2.4 + cx);
    ctx.save();
    ctx.strokeStyle = isHover ? 'rgba(255,220,140,0.95)' : `rgba(255,220,140,${pulse})`;
    ctx.lineWidth = isHover ? 3 : 2;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(hx, hy, hw, hh);
    ctx.setLineDash([]);
    // Titik kecil di tengah hotspot.
    ctx.fillStyle = isHover ? '#ffdc8c' : `rgba(255,220,140,${pulse})`;
    ctx.beginPath();
    ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
    ctx.fill();
    if (isHover) {
      // Label nama hotspot di atas kursor area.
      ctx.font = '600 15px system-ui, sans-serif';
      const w = ctx.measureText(h.label).width + 20;
      const lx = Math.max(8, Math.min(CANVAS_W - w - 8, cx - w / 2));
      const ly = hy - 30;
      ctx.fillStyle = 'rgba(20,14,8,0.85)';
      ctx.beginPath();
      ctx.roundRect(lx, ly, w, 24, 12);
      ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(h.label, lx + w / 2, ly + 13);
    }
    ctx.restore();
  }
}

function drawDialogue(ctx, state) {
  if (!state.dialogue) return;
  const { who, text } = state.dialogue;
  const boxW = 760;
  const boxH = 64;
  const bx = (CANVAS_W - boxW) / 2;
  // Di atas scene (langit), supaya karakter dan hotspot di dermaga tetap terlihat.
  const by = 88;
  ctx.save();
  ctx.fillStyle = 'rgba(24,16,10,0.88)';
  ctx.beginPath();
  ctx.roundRect(bx, by, boxW, boxH, 12);
  ctx.fill();
  ctx.strokeStyle = '#d8b25a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffca6a';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(who, bx + 20, by + 24);
  ctx.fillStyle = '#f5ead2';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText(text, bx + 20, by + 48);
  ctx.restore();
}

// Ikon item inventaris, digambar prosedural (bukan gambar).
function drawItemIcon(ctx, id, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'key') {
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-6, 0, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1, 0);
    ctx.lineTo(16, 0);
    ctx.moveTo(11, 0);
    ctx.lineTo(11, 7);
    ctx.moveTo(16, 0);
    ctx.lineTo(16, 7);
    ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = '#c8a03a';
    ctx.fillRect(-12, -6, 24, 18);
    ctx.fillStyle = '#8a6d1f';
    ctx.fillRect(-4, -14, 8, 8);
    ctx.fillStyle = '#e8c85a';
    ctx.fillRect(-12, -6, 24, 5);
  } else if (id === 'matches') {
    ctx.fillStyle = '#b8433a';
    ctx.fillRect(-12, -10, 24, 20);
    ctx.strokeStyle = '#e8ddc8';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 8, -8);
      ctx.lineTo(i * 8 + 3, 8);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawInventory(ctx, state) {
  const items = inventoryItems(state);
  const stripY = 646;
  ctx.save();
  ctx.fillStyle = 'rgba(24,16,10,0.82)';
  ctx.beginPath();
  ctx.roundRect(8, stripY - 4, 700, 64, 12);
  ctx.fill();
  ctx.fillStyle = '#ffca6a';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTARIS', 22, stripY + 16);
  // Tiga slot: item yang dimiliki digambar, sisanya kosong bergaris.
  for (let i = 0; i < 3; i++) {
    const sx = 480 + i * 62;
    const sy = stripY + 26;
    ctx.strokeStyle = state.selected === items[i]?.id ? '#ffca6a' : 'rgba(245,234,210,0.5)';
    ctx.lineWidth = state.selected === items[i]?.id ? 3 : 2;
    ctx.beginPath();
    ctx.roundRect(sx - 24, sy - 24, 48, 48, 8);
    ctx.stroke();
    if (items[i]) {
      drawItemIcon(ctx, items[i].id, sx, sy);
    }
  }
  // Nama item yang dipilih / jumlah lentera.
  ctx.fillStyle = '#f5ead2';
  ctx.font = '14px system-ui, sans-serif';
  const sel = state.selected ? items.find((it) => it.id === state.selected) : null;
  const right = sel ? sel.name : `Lentera: ${litCount(state)}/3 menyala`;
  ctx.textAlign = 'right';
  ctx.fillText(right, CANVAS_W - 22, stripY + 28);
  ctx.textAlign = 'left';
  ctx.restore();
}

function drawHeader(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(24,16,10,0.55)';
  ctx.beginPath();
  ctx.roundRect(16, 14, 430, 62, 12);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '700 26px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(GAME_TITLE.toUpperCase(), 32, 42);
  ctx.fillStyle = '#f5ead2';
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText(objectiveFor(state), 32, 64);
  ctx.restore();
}

function drawWinOverlay(ctx, state) {
  if (!state.won) return;
  ctx.save();
  ctx.fillStyle = 'rgba(20,12,30,0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = 'rgba(24,16,10,0.92)';
  ctx.beginPath();
  ctx.roundRect(340, 220, 600, 220, 16);
  ctx.fill();
  ctx.strokeStyle = '#ffca6a';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '700 38px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('SENJA MENYALA!', CANVAS_W / 2, 292);
  ctx.fillStyle = '#f5ead2';
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillText('Ketiga lentera dermaga menyala. Perahu pulang dengan selamat.', CANVAS_W / 2, 332);
  const secs = Math.max(1, Math.round((state.winAt - state.startedAt) / 1000));
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText(`Selesai dalam ${secs} detik · ${state.moves} aksi · klik untuk bermain lagi`, CANVAS_W / 2, 368);
  ctx.fillStyle = '#ffca6a';
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillText('▶  MAIN LAGI', CANVAS_W / 2, 410);
  ctx.restore();
}

// Gambar satu frame penuh.
export function render(ctx, state, t) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  drawSky(ctx, t);
  drawSea(ctx, t);
  drawLighthouse(ctx, state, t);
  drawCottage(ctx, state, t);
  drawShed(ctx, state);
  drawBoat(ctx, state, t);
  drawPier(ctx);
  for (let i = 0; i < LANTERNS.length; i++) {
    drawLanternPost(ctx, LANTERNS[i], state.lanterns[i], t);
  }
  drawFisherman(ctx, t);
  drawNara(ctx, state);
  drawHotspots(ctx, state, t);
  drawHeader(ctx, state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  drawWinOverlay(ctx, state);
}
