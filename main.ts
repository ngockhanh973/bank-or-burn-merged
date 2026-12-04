// main.ts — the hand-in: copy the game and its screenshots into the
// output directory and write the dossier the gate checks.
//
// The program does three things and nothing else:
//   1. copy game/ and screenshots/ from this repository into /output
//      (or MAKEFUN_OUTPUT_DIR outside the grader);
//   2. build the dossier from the output directory with buildDossier
//      from vendor/makefun-game.ts — the kit's copy, unchanged;
//   3. write /output/dossier.json with those exact bytes.
//
// It is deterministic: the same repository always writes the same
// bytes. No time, no randomness, no network — the dossier is a pure
// function of the files, so the grader's two runs agree byte for byte.
// If buildDossier refuses the entry (too many files, a screenshot over
// its cap, a path too long), the refusal is printed and the run exits
// non-zero instead of writing a dossier the gate would reject.
import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The game, whole: every file under game/, no build step, no filtering.
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });

// The screenshots: 3 or 4, the first by name the cover. If the folder
// is absent there is nothing to copy and buildDossier says so.
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: only text_max_bytes shapes the bytes; the
// rest refuse an entry the scorer would refuse — more than 4
// screenshots or one over 256 KiB; more than 993 files in game/ or
// 48 MiB of game files in all, or a path under game/ over 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: buildDossier refuses this entry: ${err.message}`);
  process.exitCode = 1;
}

// A one-line receipt on stdout, deterministic by construction: the
// three output entries and their byte counts. No time, no randomness
// — the grader's two runs print the same line.
if (process.exitCode !== 1) {
  const shots = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.')).sort();
  const dossierBytes = statSync(join(out, 'dossier.json')).size;
  console.log(`main.ts: wrote ${out}/dossier.json (${dossierBytes} bytes) from game/ + ${shots.length} screenshot(s): ${shots.join(', ')}`);
}
