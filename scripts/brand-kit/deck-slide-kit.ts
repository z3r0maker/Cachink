/**
 * What the sample slides share: the deck they are added to, the brand's
 * bullet, the heading's two placeholders and an icon on its tile.
 */

import type pptxgen from 'pptxgenjs';

import type { IconName } from './deck-icons.js';
import type { Pieces } from './deck-pieces.js';
import { addPicture, boxStyle, type Runs, type Slide } from './deck-parts.js';
import type { Box, Look } from './deck-theme.js';

export interface Deck {
  readonly pres: pptxgen;
  readonly look: Look;
  readonly p: Pieces;
}

/** A sample slide: it adds itself to the deck, in the section it is told. */
export type Sample = (deck: Deck, section: string) => void;

/** A new slide on a layout, with the notes that say what to replace on it. */
export function start(
  deck: Deck,
  where: { layout: string; section: string },
  notes: string,
): Slide {
  const slide = deck.pres.addSlide({ masterName: where.layout, sectionTitle: where.section });
  slide.addNotes(notes);
  return slide;
}

/** The brand's bullet: a small black square. */
export const bullets = (lines: readonly string[]): Runs =>
  lines.map((text, i) => ({
    text,
    options: { bullet: { characterCode: '25A0', indent: 22 }, breakLine: i < lines.length - 1 },
  }));

/** Fills the small line over the title, and the title. */
export function heading(slide: Slide, eyebrow: string, title: string): void {
  slide.addText(eyebrow, { placeholder: 'eyebrow' });
  slide.addText(title, { placeholder: 'title' });
}

/** An icon on its tile, `side` inches square. The two are separate shapes: copy them together. */
export function iconTile(
  deck: Deck,
  slide: Slide,
  name: IconName,
  at: { x: number; y: number; side: number; tile?: Box },
): void {
  const { x, y, side } = at;
  slide.addText('', {
    shape: 'roundRect',
    x,
    y,
    w: side,
    h: side,
    rectRadius: side * 0.22,
    objectName: `Mosaico ${name}`,
    ...boxStyle(at.tile ?? deck.look.tile),
  });
  const inset = side * 0.2;
  const inner = side - 2 * inset;
  addPicture(slide, `Ícono ${name}`, deck.p.icon[name], {
    x: x + inset,
    y: y + inset,
    w: inner,
    h: inner,
  });
}
