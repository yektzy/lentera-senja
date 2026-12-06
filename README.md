# Lentera Senja

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/yektzy/lentera-senja/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/yektzy/lentera-senja/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

Game point-and-click original untuk bounty [make.fun — Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

## Cerita

Senja hampir habis di dermaga kecil. Nara, murid penjaga lentera, harus menyalakan tiga lentera dermaga sebelum malam tiba — supaya perahu-perahu pulang dengan selamat. Pak Darma, nelayan tua, tahu di mana kunci gudang yang hilang. Di dalam gudang ada kaleng minyak; di pondok ada korek api. Isi lentera dengan minyak, nyalakan dengan api, dan mercusuar akan menyala sendiri.

## Cara main

Buka `game/index.html` di desktop Chrome — langsung main, tanpa instalasi dan tanpa network request.

- **Klik hotspot** (kotak berdenyut): Pak Darma, perahu tua, gudang, pondok, tiga lentera, mercusuar.
- **Klik dermaga kosong**: Nara berjalan ke sana.
- **Klik barang di inventaris** (atau tombol `1–3`): pilih barang untuk dipakai.
- **Esc**: batal pilih / tutup dialog. **R**: main lagi.

Alur puzzle: tanya Pak Darma → cari kunci di perahu → buka gudang → ambil kaleng minyak → ambil korek api di pondok → isi tiap lentera dengan minyak, lalu nyalakan. Ketiga lentera menyala = menang.

## Yang ada di game

- Satu scene dermaga senja yang dilukis prosedural di canvas (langit, laut, mercusuar, pondok, gudang, perahu, tiga lentera).
- Dua karakter: Nara (pemain, bisa berjalan) dan Pak Darma (NPC yang mengingat apa yang sudah kamu lakukan — dialognya berubah).
- Dialog, strip inventaris (kunci kuningan, kaleng minyak, korek api), kursor yang berubah di atas hotspot.
- Suara prosedural WebAudio: klik, ambil barang, nyala lentera, debur ombak, fanfare menang. Tanpa file audio.

## Struktur kode

```
game/
  index.html        halaman game (canvas 1280x720)
  src/
    config.js       konstanta, dialog, definisi hotspot
    audio.js        suara prosedural WebAudio
    world.js        state + logika puzzle
    render.js       lukisan scene di canvas
    input.js        mouse + keyboard
    shots.js        keadaan deterministik untuk screenshot
    main.js         boot + game loop
main.ts             program entri: salin game/ + screenshots/ ke /output, tulis dossier.json
vendor/
  makefun-game.ts   dari kit, tanpa diubah
screenshots/        3 screenshot asli dari game yang berjalan
```

## Lisensi

MIT — lihat `LICENSE`.
