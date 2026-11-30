/**
 * Generates the brand kit's PowerPoint templates into `brand-kit/presentacion/`.
 *
 *   pnpm brand:presentaciones                 # rewrite the three templates
 *   pnpm brand:presentaciones negro           # only the files whose name has «negro»
 *   pnpm brand:presentaciones --preview       # also redraw each .png through PowerPoint
 *   pnpm brand:presentaciones --out <dir>     # somewhere else
 *
 * Each template is a real one: eight layouts under «Nueva diapositiva», the
 * brand palette as its theme colours, and twelve sample slides that show how
 * each layout is meant to be filled. The three looks (`deck-theme.ts`) share
 * the layouts and their placeholder names.
 *
 * The typeface is not in the file: pptxgenjs cannot embed one. A machine
 * without Plus Jakarta Sans shows Calibri (measured, PowerPoint for Mac
 * 16.115). The wordmark is a picture, so the logo is safe either way.
 *
 * Checked by eye and not by any test: how each slide looks in PowerPoint.
 * `--preview` redraws the sheet to look at.
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { parseArgs } from 'node:util';

import { buildDeck } from './deck-build.js';
import { drawPieces } from './deck-pieces.js';
import { previewSheet } from './deck-preview.js';
import { LOOKS } from './deck-theme.js';
import { ROOT } from './sources.js';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { out: { type: 'string' }, preview: { type: 'boolean', default: false } },
});
const out = resolve(values.out ?? join(ROOT, 'brand-kit'));
const chosen = LOOKS.filter(
  (look) =>
    positionals.length === 0 ||
    positionals.some((word) => basename(look.file).toLowerCase().includes(word.toLowerCase())),
);
if (chosen.length === 0) {
  console.error(`No template is named like: ${positionals.join(', ')}`);
  process.exit(1);
}

const pieces = await drawPieces();
for (const look of chosen) {
  const path = join(out, look.file);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, await buildDeck(look, pieces));
  console.log(`Wrote ${relative(process.cwd(), path)}`);
  if (values.preview) console.log(`  ${relative(process.cwd(), await previewSheet(path))}`);
}
