// The Tide Lantern — the hand-in program (Node 22, standard library only).
// It copies this repository's game/ and screenshots/ to /output and writes
// /output/dossier.json, the summary the judge reads, with the vendored
// make.fun library. The game itself is plain static files under game/ that a
// desktop browser loads offline, and the screenshots are real renders of it.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps: only text_max_bytes shapes the dossier's bytes; the
// others refuse an entry the scorer would refuse (more than 4 screenshots or
// one over 256 KiB; more than 993 files in game/ or 48 MiB of game files in
// all, or a path under game/ over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Stage the entry into the output directory: the game files and the
// screenshots, beside the dossier the library writes. Returns how many files
// and bytes were staged, so the run can say what it handed in.
function stageEntry(from: string, to: string): { files: number; bytes: number } {
  mkdirSync(to, { recursive: true });
  cpSync(join(from, 'game'), join(to, 'game'), { recursive: true });
  mkdirSync(join(to, 'screenshots'), { recursive: true });
  if (existsSync(join(from, 'screenshots'))) {
    cpSync(join(from, 'screenshots'), join(to, 'screenshots'), { recursive: true });
  }
  let files = 0;
  let bytes = 0;
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.isFile()) {
        files += 1;
        bytes += statSync(path).size;
      }
    }
  };
  walk(join(to, 'game'));
  walk(join(to, 'screenshots'));
  return { files, bytes };
}

const staged = stageEntry(here, out);

try {
  const dossierPath = join(out, 'dossier.json');
  writeFileSync(dossierPath, buildDossier(out, caps));
  const dossierBytes = statSync(dossierPath).size;
  console.log(`dossier written to ${dossierPath} (${dossierBytes} bytes; ${staged.files} files, ${staged.bytes} bytes staged)`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
