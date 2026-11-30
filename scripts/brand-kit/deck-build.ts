/**
 * One look and the brand's pictures, as a finished PowerPoint template: the
 * eight layouts, the twelve sample slides, and the brand's theme.
 */

import { basename } from 'node:path';

import pptxgen from 'pptxgenjs';

import { finishDeck } from './deck-finish.js';
import { defineLayouts } from './deck-layouts.js';
import type { Pieces } from './deck-pieces.js';
import { addSamples } from './deck-slides.js';
import { THEME, type Look } from './deck-theme.js';

/** A presentation on the look's layouts and theme fonts, with no slides yet. */
export function newDeck(look: Look, p: Pieces, name: string): pptxgen {
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE';
  pres.author = 'Xangarro';
  pres.company = 'Xangarro';
  pres.title = name;
  pres.subject = 'Plantilla de marca de Xangarro';
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  defineLayouts(pres, look, p);
  return pres;
}

/** Packs a deck and finishes it for its look. */
export async function pack(pres: pptxgen, look: Look): Promise<Uint8Array> {
  const packed = await pres.write({ outputType: 'uint8array' });
  if (!(packed instanceof Uint8Array)) throw new Error('pptxgenjs did not return bytes');
  return finishDeck(packed, look.dark);
}

/** The template for a look. */
export function buildDeck(look: Look, p: Pieces): Promise<Uint8Array> {
  const pres = newDeck(look, p, basename(look.file, '.pptx'));
  addSamples({ pres, look, p });
  return pack(pres, look);
}
