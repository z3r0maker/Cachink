/**
 * Generates the printable corte de caja sheet the corte guide offers (L-12):
 *   public/formatos/corte-de-caja.pdf   — letter size, one page, vector
 *   public/formatos/corte-de-caja.webp  — the thumbnail on the guide's card
 *
 * The sheet is an HTML page (formato/hoja.mjs) printed by Playwright's
 * Chromium with the site's fonts inlined. Committed, not built on deploy:
 * re-run this after changing the sheet.
 *
 * Run:  node scripts/generate-formato.mjs
 */
import { chromium } from 'playwright';
import sharp from 'sharp';
import { mkdirSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { hojaHtml } from './formato/hoja.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const base = resolve(root, 'public/formatos/corte-de-caja');
const kb = (f) => Math.round(statSync(f).size / 1024);

/** The card shows the sheet at 204 × 264; twice that for sharp screens. */
const MINIATURA = { width: 408, height: 528 };

mkdirSync(dirname(base), { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 816, height: 1056 },
  deviceScaleFactor: 2,
});
await page.setContent(await hojaHtml(), { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);

const desborde = await page.evaluate(() => {
  const fm = document.querySelector('.fm');
  return fm.scrollHeight - fm.clientHeight;
});
if (desborde > 0) throw new Error(`La hoja no cabe en carta: sobran ${desborde}px`);

await page.pdf({ path: `${base}.pdf`, preferCSSPageSize: true, printBackground: true });
const png = await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: 816, height: 1056 } });
await sharp(png).resize(MINIATURA).webp({ quality: 85 }).toFile(`${base}.webp`);
await browser.close();

console.log(
  `✓  public/formatos/corte-de-caja.pdf ${kb(`${base}.pdf`)} KB · .webp ${kb(`${base}.webp`)} KB`,
);
