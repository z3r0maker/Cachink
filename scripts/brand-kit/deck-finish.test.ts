/**
 * `finishDeck` rewrites parts of the file pptxgenjs packed with string edits
 * on its XML. These hold each edit to what PowerPoint needs, and make it fail
 * loudly when pptxgenjs stops writing what it edits.
 */

import assert from 'node:assert/strict';
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';
import { describe, it } from 'vitest';

import { brandTheme, darkMap, finishDeck, spanish } from './deck-finish.js';
import { THEME } from './deck-theme.js';

const OFFICE =
  '<a:theme name="Office Theme"><a:themeElements><a:clrScheme name="Office">' +
  '<a:dk1><a:sysClr val="windowText" lastClr="000000"/></a:dk1><a:accent1><a:srgbClr val="4472C4"/></a:accent1>' +
  '</a:clrScheme><a:fontScheme name="Office"><a:majorFont/></a:fontScheme></a:themeElements></a:theme>';
const MASTER =
  '<p:sldMaster><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1"/></p:sldMaster>';
const SLIDE = '<p:sld><a:r><a:rPr lang="en-US" sz="1800"/><a:t>Hola</a:t></a:r></p:sld>';

describe('brandTheme: the brand palette in PowerPoint’s colour slots', () => {
  it('replaces the stock scheme with every brand colour, by slot', () => {
    const xml = brandTheme(OFFICE);
    for (const [slot, color] of Object.entries(THEME.colors)) {
      assert.ok(xml.includes(`<a:${slot}><a:srgbClr val="${color}"/></a:${slot}>`), slot);
    }
    assert.equal(xml.includes('4472C4'), false, 'a stock colour survived');
    assert.equal(xml.includes('sysClr'), false, 'a system colour survived');
  });

  it('names the theme, its colours and its fonts after the brand', () => {
    const xml = brandTheme(OFFICE);
    assert.ok(xml.includes('<a:theme name="Xangarro">'));
    assert.ok(xml.includes('<a:clrScheme name="Xangarro">'));
    assert.ok(xml.includes('<a:fontScheme name="Xangarro">'));
  });

  it('refuses a theme with no colour scheme', () => {
    assert.throws(() => brandTheme('<a:theme name="Office Theme"/>'), /no colour scheme/);
  });
});

describe('darkMap: what a person adds to a black slide is white', () => {
  it('swaps the light and dark slots, and leaves the accents', () => {
    const xml = darkMap(MASTER);
    assert.ok(xml.includes('bg1="dk1" tx1="lt1" bg2="dk2" tx2="lt2" accent1="accent1"'));
  });

  it('refuses a master whose map is not the light one it expects', () => {
    assert.throws(() => darkMap(darkMap(MASTER)), /no light colour map/);
  });
});

describe('spanish: the language of the text, and the spare layout’s name', () => {
  it('marks every run as Mexican Spanish', () => {
    const xml = spanish(SLIDE + SLIDE);
    assert.equal(xml.includes('en-US'), false);
    assert.equal(xml.split('lang="es-MX"').length - 1, 2);
  });

  it('gives the layout pptxgenjs calls DEFAULT a name a person can read', () => {
    assert.equal(spanish('<p:cSld name="DEFAULT">'), '<p:cSld name="En blanco">');
    assert.equal(spanish('<p:cSld name="Portada">'), '<p:cSld name="Portada">');
  });
});

describe('finishDeck: the package', () => {
  const packed = (parts: Record<string, string>): Uint8Array =>
    zipSync(Object.fromEntries(Object.entries(parts).map(([name, xml]) => [name, strToU8(xml)])));
  const full = {
    'ppt/': '',
    'ppt/theme/theme1.xml': OFFICE,
    'ppt/slideMasters/slideMaster1.xml': MASTER,
    'ppt/slides/slide1.xml': SLIDE,
    'ppt/media/image1.png': 'not xml: lang="en-US"',
  };
  const part = (deck: Uint8Array, name: string): string =>
    strFromU8(unzipSync(deck)[name] ?? new Uint8Array());

  it('writes the brand theme and the language, and drops the folder entries', () => {
    const deck = finishDeck(packed(full), false);
    assert.equal(part(deck, 'ppt/theme/theme1.xml'), brandTheme(OFFICE));
    assert.equal(part(deck, 'ppt/slides/slide1.xml'), spanish(SLIDE));
    assert.equal(
      Object.keys(unzipSync(deck)).some((name) => name.endsWith('/')),
      false,
    );
  });

  it('leaves the colour map light for a light look, and swaps it for a dark one', () => {
    assert.equal(
      part(finishDeck(packed(full), false), 'ppt/slideMasters/slideMaster1.xml'),
      MASTER,
    );
    assert.equal(
      part(finishDeck(packed(full), true), 'ppt/slideMasters/slideMaster1.xml'),
      darkMap(MASTER),
    );
  });

  it('touches nothing that is not a slide, a layout, a master or the theme', () => {
    assert.equal(
      part(finishDeck(packed(full), true), 'ppt/media/image1.png'),
      full['ppt/media/image1.png'],
    );
  });

  it('refuses a package without a theme', () => {
    assert.throws(
      () => finishDeck(packed({ 'ppt/slides/slide1.xml': SLIDE }), false),
      /no ppt\/theme/,
    );
  });

  it('refuses a dark look when the package has no master to swap', () => {
    assert.throws(
      () => finishDeck(packed({ 'ppt/theme/theme1.xml': OFFICE }), true),
      /no ppt\/slideMasters/,
    );
  });
});
