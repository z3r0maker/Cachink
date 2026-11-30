/**
 * Every template, built for real by pptxgenjs with a one-pixel picture in
 * place of each of the brand's, so no browser is needed. How a slide looks in
 * PowerPoint is not tested here: `--preview` draws the sheet a person looks at.
 */

import assert from 'node:assert/strict';
import { strFromU8, unzipSync } from 'fflate';
import { beforeAll, describe, it } from 'vitest';

import { buildDeck } from './deck-build.js';
import { LAYOUT } from './deck-frame.js';
import { ICONS } from './deck-icons.js';
import { DON_POSES, type Piece, type Pieces } from './deck-pieces.js';
import { PLAN } from './deck-slides.js';
import { LOOKS, THEME, type Look } from './deck-theme.js';

const PIXEL: Piece = {
  data: 'image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  ratio: 1,
};
const each = <K extends string>(names: readonly K[]): Record<K, Piece> =>
  Object.fromEntries(names.map((name) => [name, PIXEL])) as Record<K, Piece>;
const PIECES: Pieces = {
  lockupDark: PIXEL,
  lockupLight: PIXEL,
  coinDetailed: PIXEL,
  coinFlat: PIXEL,
  mark: PIXEL,
  wordmarkDark: PIXEL,
  escena: PIXEL,
  don: each(DON_POSES),
  icon: each(Object.keys(ICONS) as (keyof typeof ICONS)[]),
};

type Parts = Record<string, string>;
const built = new Map<Look, Parts>();

beforeAll(async () => {
  for (const look of LOOKS) {
    const parts: Parts = {};
    for (const [name, data] of Object.entries(unzipSync(await buildDeck(look, PIECES)))) {
      if (name.endsWith('.xml') || name.endsWith('/')) parts[name] = strFromU8(data);
    }
    built.set(look, parts);
  }
});

const parts = (look: Look): Parts => built.get(look) ?? {};
/** The parts of one kind, in their numbered order. */
const numbered = (look: Look, kind: string): string[] =>
  Object.keys(parts(look))
    .filter((name) => new RegExp(`^ppt/${kind}/[a-zA-Z]+\\d+\\.xml$`).test(name))
    .sort((a, b) => Number(/\d+/.exec(a)?.[0]) - Number(/\d+/.exec(b)?.[0]))
    .map((name) => parts(look)[name] ?? '');
const layoutName = (xml: string): string => /<p:cSld name="([^"]*)"/.exec(xml)?.[1] ?? '';
/** A layout's placeholders, as the kinds PowerPoint matches them by. */
const kinds = (xml: string): string[] =>
  [...xml.matchAll(/<p:ph\b[^>]*\btype="([a-z]+)"/gi)].map((m) => m[1] ?? '').sort();

describe('a template: the eight layouts under «Nueva diapositiva»', () => {
  it.each(LOOKS)('$key lists the eight by name, after the blank one', (look) => {
    assert.deepEqual(numbered(look, 'slideLayouts').map(layoutName), [
      'En blanco',
      ...Object.values(LAYOUT),
    ]);
  });

  it.each(LOOKS)('$key gives each layout the placeholders Amarillo gives it', (look) => {
    const [amarillo] = LOOKS;
    assert.ok(amarillo);
    assert.deepEqual(
      numbered(look, 'slideLayouts').map(kinds),
      numbered(amarillo, 'slideLayouts').map(kinds),
    );
  });

  it.each(LOOKS)('$key opens with the twelve sample slides, in five sections', (look) => {
    const samples = PLAN.reduce((count, [, slides]) => count + slides.length, 0);
    assert.equal(samples, 12);
    assert.equal(numbered(look, 'slides').length, samples);
    const sections = [
      ...(parts(look)['ppt/presentation.xml'] ?? '').matchAll(/<p14:section name="([^"]*)"/g),
    ];
    assert.deepEqual(
      sections.map((m) => m[1]),
      PLAN.map(([name]) => name),
    );
  });
});

describe('a template: the brand in the file', () => {
  it.each(LOOKS)('$key carries the brand palette and typeface as its theme', (look) => {
    const theme = parts(look)['ppt/theme/theme1.xml'] ?? '';
    assert.ok(theme.includes(`<a:clrScheme name="${THEME.name}">`));
    assert.ok(theme.includes(`<a:accent1><a:srgbClr val="${THEME.colors.accent1}"/>`));
    assert.ok(theme.includes(`typeface="${THEME.headFontFace}"`), 'heading face');
    assert.ok(theme.includes(`typeface="${THEME.bodyFontFace}"`), 'body face');
  });

  it.each(LOOKS)('$key maps text to white only where the look is dark', (look) => {
    const master = parts(look)['ppt/slideMasters/slideMaster1.xml'] ?? '';
    assert.equal(master.includes('bg1="dk1" tx1="lt1"'), look.dark);
    assert.equal(master.includes('bg1="lt1" tx1="dk1"'), !look.dark);
  });

  it.each(LOOKS)('$key colours its slides from the palette, never off it', (look) => {
    const palette = new Set<string>(Object.values(THEME.colors));
    for (const xml of numbered(look, 'slides')) {
      for (const [, color = ''] of xml.matchAll(/srgbClr val="([0-9A-Fa-f]{6})"/g)) {
        assert.ok(palette.has(color.toUpperCase()), `${color} is not a brand colour`);
      }
    }
  });

  it.each(LOOKS)('$key keeps every shadow hard', (look) => {
    const drawn = [...numbered(look, 'slides'), ...numbered(look, 'slideLayouts')].join('');
    const blurs = [...drawn.matchAll(/blurRad="(\d+)"/g)].map((m) => Number(m[1]));
    assert.ok(blurs.length > 0 || look.dark, 'a light look has hard shadows');
    assert.ok(
      blurs.every((blur) => blur <= 127),
      `a soft shadow: ${Math.max(0, ...blurs)}`,
    );
  });
});

describe('a template: what it says', () => {
  const said = (look: Look): string =>
    [
      ...numbered(look, 'slides'),
      ...numbered(look, 'slideLayouts'),
      ...numbered(look, 'notesSlides'),
    ]
      .flatMap((xml) => [...xml.matchAll(/<a:t>([^<]*)<\/a:t>/g)].map((m) => m[1] ?? ''))
      .join('\n');

  it.each(LOOKS)(
    '$key is written in Mexican Spanish, and says so to the spelling checker',
    (look) => {
      const drawn = [...numbered(look, 'slides'), ...numbered(look, 'slideLayouts')].join('');
      assert.equal(drawn.includes('lang="en-US"'), false);
      assert.ok(drawn.includes('lang="es-MX"'));
    },
  );

  it.each(LOOKS)('$key says nothing the copy rules forbid', (look) => {
    const text = said(look);
    assert.ok(text.includes('Finanzas para emprendedores.'));
    assert.equal(text.includes('—'), false, 'an em dash');
    assert.equal(/pronto|próximamente/i.test(text), false, '«Pronto»');
  });

  it.each(LOOKS)('$key sets no text smaller than 11 points', (look) => {
    const sizes = numbered(look, 'slides').flatMap((xml) =>
      [...xml.matchAll(/\bsz="(\d+)"/g)].map((m) => Number(m[1])),
    );
    assert.ok(sizes.length > 0);
    assert.ok(Math.min(...sizes) >= 1100, `${Math.min(...sizes) / 100} pt`);
  });

  it.each(LOOKS)('$key has no folder entries in its package', (look) => {
    assert.deepEqual(
      Object.keys(parts(look)).filter((name) => name.endsWith('/')),
      [],
    );
  });
});
