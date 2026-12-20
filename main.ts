// Hands in The Understudy: copies game/ and screenshots/ to the output folder and writes dossier.json with the
// vendored make.fun library. Node 22, standard library only.
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts </dev/null
// To play it: serve game/ from any web server and open index.html. There is nothing to build.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

for (const folder of ['game', 'screenshots']) {
  mkdirSync(join(out, folder), { recursive: true });
  if (existsSync(join(here, folder))) cpSync(join(here, folder), join(out, folder), { recursive: true });
}

// The scorer's own caps: up to 163,840 bytes of source text, 4 screenshots of 256 KiB, 993 game files, 48 MiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (problem) {
  if (!(problem instanceof DossierError)) throw problem;
  console.error(`The dossier was refused: ${problem.message}`);
  process.exitCode = 1;
}
