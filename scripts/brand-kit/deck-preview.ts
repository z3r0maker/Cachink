/**
 * Pictures of a .pptx as Microsoft PowerPoint shows it.
 *
 * PowerPoint does the rendering, for the reason Word renders the covers
 * (`preview.ts`): it is where the file will be opened. This needs a Mac with
 * PowerPoint, the brand typeface installed, and poppler. macOS asks twice the
 * first time: to let this process script PowerPoint, and to let it read the
 * PDF out of PowerPoint's own folder, the one place a sandboxed PowerPoint
 * saves without asking. That second question comes back each time the app
 * that runs this is restarted, and the command waits on it without a word.
 */

import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { basename, join } from 'node:path';

import { chromium } from 'playwright';

import { colors } from '../../packages/tokens/src/index.js';

const BOX = join(
  homedir(),
  'Library/Containers/com.microsoft.Powerpoint/Data/Documents/xangarro-brand-kit',
);
const EXPORT = join(import.meta.dirname, 'powerpoint-pdf.applescript');
const SLIDE = /^slide-\d+\.png$/;

const run = (command: string, args: readonly string[]): string =>
  execFileSync(command, [...args], { encoding: 'utf8' });

/** Writes `slide-NN.png` into `dir`, at `dpi`, and returns their paths in order. */
export function previewSlides(pptx: string, dir: string, dpi = 110): string[] {
  if (process.platform !== 'darwin') throw new Error('previews need Microsoft PowerPoint for Mac');
  const name = basename(pptx);
  const pdf = join(BOX, name.replace(/\.pptx$/, '.pdf'));
  mkdirSync(BOX, { recursive: true });
  mkdirSync(dir, { recursive: true });
  rmSync(pdf, { force: true });
  try {
    run('open', ['-g', '-a', 'Microsoft PowerPoint', pptx]);
    run('osascript', [EXPORT, name, pdf]);
    run('pdftoppm', ['-png', '-r', String(dpi), pdf, join(dir, 'slide')]);
  } finally {
    rmSync(pdf, { force: true });
  }
  return readdirSync(dir)
    .filter((file) => SLIDE.test(file))
    .sort()
    .map((file) => join(dir, file));
}

/** Every slide on one sheet, three to a row, drawn by the repo's Chromium. */
async function sheet(slides: readonly string[]): Promise<Buffer> {
  const tiles = slides
    .map((path) => `<img src="data:image/png;base64,${readFileSync(path).toString('base64')}">`)
    .join('');
  const browser = await chromium.launch();
  try {
    const tab = await browser.newPage({ viewport: { width: 1984, height: 400 } });
    await tab.setContent(
      `<!doctype html><style>body{margin:0;padding:16px;background:${colors.gray400};display:grid;` +
        `grid-template-columns:repeat(3,640px);gap:16px}img{width:640px;height:360px;display:block}</style>${tiles}`,
    );
    return await tab.screenshot({ fullPage: true, type: 'png' });
  } finally {
    await browser.close();
  }
}

/** Writes `<name>.png` beside the .pptx, a sheet of all its slides, and returns its path. */
export async function previewSheet(pptx: string): Promise<string> {
  const dir = mkdtempSync(join(tmpdir(), 'xangarro-deck-'));
  try {
    const png = pptx.replace(/\.pptx$/, '.png');
    writeFileSync(png, await sheet(previewSlides(pptx, dir)));
    return png;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
