// Friday Finder — the hand-in program for black-friday-deal-finder-01 (Node 22,
// standard library only). The site is the static files in app/ beside this file:
// plain HTML, CSS and ES modules, no build step, no network request at view time.
// This program hands it in: it stages app/ and screenshots/ into the output
// directory and writes output/dossier.json, the summary the judge reads (the
// screenshots, the first load's files and bytes, and the source), using the
// vendored make.fun library. vendor/makefun-frontend.ts is left exactly as the
// kit shipped it: the scorer requires dossier.json to be byte for byte what its
// own copy of the library writes.
//
// Run it from the repository root:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Outside the grader's container MAKEFUN_OUTPUT_DIR stands in for /output.
// Serve the site locally with `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Start from a clean stage so a re-run never carries stale files forward.
rmSync(join(out, "app"), { recursive: true, force: true });
rmSync(join(out, "screenshots"), { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(here, "app"), join(out, "app"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the
// bytes; the others refuse an entry the scorer would refuse — more than 4
// screenshots or one over 256 KiB; more than 993 files and directories in app/
// or 16 MiB of app files (app/ counts beside /output's own 1000-entry cap, its
// screenshots/ and dossier.json).
writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

// Fail loudly instead of handing in a half-staged output: the dossier must exist
// and the staged app must open at its index, or the run is not a hand-in.
const staged = join(out, "app", "index.html");
if (!existsSync(join(out, "dossier.json")) || !existsSync(staged)) {
  throw new Error(`staging incomplete: ${out} is missing dossier.json or app/index.html`);
}

console.log(`Friday Finder staged in ${out}`);
