// Tally & Thyme — the hand-in program (Node 22, standard library only).
//
// The site itself is the static files under app/ (index.html, CSS and ES
// modules, no build step, nothing fetched from the network). This program's
// whole job is to hand those files in: copy app/ and screenshots/ from
// beside this file into /output, then write /output/dossier.json — the
// summary the judge reads (screenshots, first-load bytes, source) — with the
// vendored make.fun library. Leave vendor/makefun-frontend.ts untouched:
// the scorer rebuilds the dossier with its own copy and compares bytes.
//
// Run it outside the grader with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's own caps, as the kit's reference/gate.json states them: the
// dossier text is capped at 160 KiB; at most 4 screenshots of 256 KiB;
// app/ at most 993 files and directories and 16 MiB in all.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function handIn() {
  mkdirSync(outDir, { recursive: true });
  cpSync(join(repoRoot, 'app'), join(outDir, 'app'), { recursive: true });
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  if (existsSync(join(repoRoot, 'screenshots'))) {
    cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
  }
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, DOSSIER_CAPS));
}

handIn();
