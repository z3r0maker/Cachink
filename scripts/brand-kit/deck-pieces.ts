/**
 * The brand's pictures, as the transparent PNGs a slide places: the lockup, the
 * coin, Don Cuentas and the icons. Each is drawn from its original by the
 * repo's Chromium, so nothing is redrawn: the coin from the icon masters, Don
 * from the portal's poses, the icons from Lucide with the product's stroke.
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { chromium, type Page } from 'playwright';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { colors } from '../../packages/tokens/src/index.js';

import { coin, css, lockup } from './art-parts.js';
import { ICONS, type IconName } from './deck-icons.js';
import { coinDetailed, markFlat, ROOT, sized } from './sources.js';

/** A picture ready for a slide: its PNG as a data URI, and its width over its height. */
export interface Piece {
  readonly data: string;
  readonly ratio: number;
}

export const DON_POSES = ['pensando', 'celebrando', 'senalando'] as const;
export type DonPose = (typeof DON_POSES)[number];

export interface Pieces {
  readonly lockupDark: Piece;
  readonly lockupLight: Piece;
  /** The detailed coin, in its master's square box: the disc is 77% of it. */
  readonly coinDetailed: Piece;
  /** The flat coin with its black edge and hard shadow. */
  readonly coinFlat: Piece;
  /** The flat mark alone, in its master's square box: the disc is 77% of it. */
  readonly mark: Piece;
  readonly wordmarkDark: Piece;
  /** Don pointing, on a yellow panel: what the picture layout shows until a real picture replaces it. */
  readonly escena: Piece;
  readonly don: Readonly<Record<DonPose, Piece>>;
  readonly icon: Readonly<Record<IconName, Piece>>;
}

/** The product's icon stroke (`apps/web/src/shell/icon.tsx`): chunkier than Lucide's 2. */
const STROKE = 2.2;

const iconSvg = (name: IconName): string =>
  renderToStaticMarkup(
    createElement(ICONS[name], { size: 128, strokeWidth: STROKE, color: colors.black }),
  );

const donImg = (pose: DonPose, side: number): string => {
  const file = join(ROOT, 'apps/web/src/components/don/poses', `${pose}.webp`);
  const data = readFileSync(file).toString('base64');
  return `<img width="${side}" height="${side}" src="data:image/webp;base64,${data}">`;
};

/** An element id from a name: letters only. */
const slug = (name: string): string => name.replace(/[^a-z]/gi, '');

/** One element per piece; `pad` leaves room for a shadow that falls outside the box. */
const box = (id: string, inner: string, pad = 0): string =>
  `<div id="${id}" style="display:inline-block;padding:${pad}px;line-height:0">${inner}</div>`;

const escena = (): string =>
  `<div style="width:530px;height:430px;background:${colors.yellow};border:3px solid ${colors.black};` +
  `border-radius:22px;overflow:hidden;display:flex;align-items:flex-end;justify-content:center">` +
  `${donImg('senalando', 430)}</div>`;

const wordmark = (): string =>
  `<span class="wm" style="font-size:220px;color:${colors.black};line-height:1">Xangarro!</span>`;

/** Every piece on one page. `lockup` places itself on a page; here it sits in its box. */
function html(): string {
  const dons = DON_POSES.map((pose) => box(`don-${pose}`, donImg(pose, 480)));
  const icons = (Object.keys(ICONS) as IconName[]).map((name) =>
    box(`icon-${slug(name)}`, iconSvg(name)),
  );
  return `<!doctype html><html><head><meta charset="utf-8"><style>${css()}
    html,body{overflow:visible;background:transparent}
    .lockup{position:static}
    </style></head><body>
    ${box('lockupDark', lockup({ x: 0, y: 0, d: 88 }), 10)}
    ${box('lockupLight', lockup({ x: 0, y: 0, d: 88, light: true }), 10)}
    ${box('coinDetailed', sized(coinDetailed(), 600))}
    ${box('coinFlat', coin(440), 36)}
    ${box('mark', sized(markFlat(), 900))}
    ${box('wordmarkDark', wordmark(), 6)}
    ${box('escena', escena())}
    ${dons.join('')}${icons.join('')}
    </body></html>`;
}

async function shoot(tab: Page, id: string): Promise<Piece> {
  const element = tab.locator(`#${id}`);
  const size = await element.boundingBox();
  if (!size) throw new Error(`no piece #${id}`);
  const png = await element.screenshot({ omitBackground: true, type: 'png' });
  return { data: `image/png;base64,${png.toString('base64')}`, ratio: size.width / size.height };
}

async function shootAll<K extends string>(
  tab: Page,
  names: readonly K[],
  id: (name: K) => string,
): Promise<Record<K, Piece>> {
  const out = {} as Record<K, Piece>;
  for (const name of names) out[name] = await shoot(tab, id(name));
  return out;
}

async function load(tab: Page): Promise<void> {
  await tab.setContent(html());
  const anton = await tab.evaluate(
    `document.fonts.ready.then(() => document.fonts.check("40px 'Anton'"))`,
  );
  if (anton !== true) throw new Error('Anton did not load');
  await tab.waitForFunction(`[...document.images].every((image) => image.complete)`);
}

/** Draws every piece once. */
export async function drawPieces(): Promise<Pieces> {
  const browser = await chromium.launch();
  try {
    const tab = await browser.newPage({
      viewport: { width: 1600, height: 1200 },
      deviceScaleFactor: 2,
    });
    await load(tab);
    return {
      lockupDark: await shoot(tab, 'lockupDark'),
      lockupLight: await shoot(tab, 'lockupLight'),
      coinDetailed: await shoot(tab, 'coinDetailed'),
      coinFlat: await shoot(tab, 'coinFlat'),
      mark: await shoot(tab, 'mark'),
      wordmarkDark: await shoot(tab, 'wordmarkDark'),
      escena: await shoot(tab, 'escena'),
      don: await shootAll(tab, DON_POSES, (pose) => `don-${pose}`),
      icon: await shootAll(tab, Object.keys(ICONS) as IconName[], (name) => `icon-${slug(name)}`),
    };
  } finally {
    await browser.close();
  }
}
