// Lentera Senja — main.ts
// Program entri: menyalin game/ dan screenshots/ dari repo ke /output,
// lalu menulis /output/dossier.json persis seperti yang ditulis
// buildDossier dari vendor/makefun-game.ts (kit, tanpa diubah).
// Berjalan di Node 22, standard library saja, tanpa network.

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// Repo ini (root tempat main.ts berada) dibaca sebagai sumber.
const repoRoot = resolve(fileURLToPath(new URL('.', import.meta.url)));

// Di luar grader, MAKEFUN_OUTPUT_DIR menggantikan /output.
const outDir = process.env.MAKEFUN_OUTPUT_DIR
  ? resolve(process.env.MAKEFUN_OUTPUT_DIR)
  : '/output';

// Batas gate dari RULES.txt kompetisi ini.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function main(): void {
  mkdirSync(outDir, { recursive: true });
  // Salin utuh: game/ (file statis) dan screenshots/ (3-4 gambar).
  cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), {
    recursive: true,
  });
  // Dossier ditulis dari direktori output yang sudah lengkap.
  const dossier = buildDossier(outDir, CAPS);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`wrote ${outDir}/dossier.json (${dossier.length} bytes)`);
}

main();
