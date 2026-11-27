// Hearth — the make.fun entrypoint (Node 22, standard library only).
// Copies app/ and screenshots/ from beside this file to /output and writes
// /output/dossier.json, the summary the judge reads (screenshots, the first
// load's files and bytes, and the source), using the vendored make.fun library.
// vendor/makefun-frontend.ts is the kit's copy, byte for byte: the scorer
// requires dossier.json to be exactly what its own copy writes.
//
// Run locally: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve the site: node serve.ts, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// Fail loudly instead of shipping a broken entry: the judge needs 3–4 real
// screenshots, each a JPEG/PNG under the 256 KiB cap, and an index.html that
// actually opens. A silent bad build would waste the one entry in this round.
const shotFiles = existsSync(join(here, 'screenshots')) ? readdirSync(join(here, 'screenshots')) : [];
if (shotFiles.length < 3 || shotFiles.length > 4) {
  throw new Error(`Hearth: expected 3-4 screenshots, found ${shotFiles.length}`);
}
for (const f of shotFiles) {
  const size = statSync(join(here, 'screenshots', f)).size;
  if (size > 262144) throw new Error(`Hearth: screenshot ${f} is ${size} bytes, over the 256 KiB cap`);
  if (!/\.(jpe?g|png)$/i.test(f)) throw new Error(`Hearth: screenshot ${f} is not a JPEG or PNG`);
}
if (!existsSync(join(here, 'app', 'index.html'))) {
  throw new Error('Hearth: app/index.html is missing');
}

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the
// bytes; the others refuse an entry the scorer would refuse (more than 4
// screenshots or one over 256 KiB; more than 993 files and directories in app/
// or 16 MiB of app files).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);

const shots = readdirSync(join(out, 'screenshots'));
console.log(`Hearth: ${shots.length} screenshot(s), dossier written to ${join(out, 'dossier.json')}`);
