/**
 * The small things a layout or a slide is assembled from: a picture placed by
 * its height, the brand's card, a line of static text, and a placeholder.
 * Everything is in inches from the slide's corner, and every colour is a theme
 * slot (`deck-theme.ts`).
 */

import type pptxgen from 'pptxgenjs';

import type { Piece } from './deck-pieces.js';
import { hardShadow, HEAD, type Box } from './deck-theme.js';

export type Master = Parameters<pptxgen['defineSlideMaster']>[0];
export type MasterObject = NonNullable<Master['objects']>[number];
export type Slide = ReturnType<pptxgen['addSlide']>;
export type TextOptions = NonNullable<Parameters<Slide['addText']>[1]>;
export type Runs = Exclude<Parameters<Slide['addText']>[0], string>;

/** A rectangle in inches. */
export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

/** What a box asks of a shape: fill, edge and hard shadow. */
export const boxStyle = (box: Box): TextOptions => ({
  fill: { color: box.fill },
  ...(box.line ? { line: { color: box.line.color, width: box.line.width } } : {}),
  ...(box.shadow ? { shadow: hardShadow(box.shadow) } : {}),
});

const ROUND = 'roundRect' as const;

/** The brand's rounded card, as a layout object. */
export const card = (box: Box, r: Rect, radius = 0.2): MasterObject => ({
  text: { text: '', options: { shape: ROUND, ...r, rectRadius: radius, ...boxStyle(box) } },
});

/** A picture `h` inches tall, as a layout object. */
export const picture = (piece: Piece, x: number, y: number, h: number): MasterObject => ({
  image: { x, y, w: h * piece.ratio, h, data: piece.data },
});

/** A square picture whose inner disc is `share` of its side, placed by the disc's centre and size. */
export function disc(
  piece: Piece,
  share: number,
  at: { cx: number; cy: number; d: number },
): MasterObject {
  const side = at.d / share;
  return picture(piece, at.cx - side / 2, at.cy - side / 2, side);
}

/** Static text on a layout. */
export const label = (text: string, r: Rect, options: TextOptions): MasterObject => ({
  text: { text, options: { ...r, margin: 0, isTextBox: true, ...options } },
});

/** What a placeholder is, where it sits, and what it says while it is empty. */
export interface Slot {
  readonly name: string;
  readonly type: 'title' | 'body' | 'pic';
  readonly at: Rect;
  readonly prompt: string;
}

/** A placeholder: what the person fills in. */
export const slot = (s: Slot, options: TextOptions = {}): MasterObject => ({
  placeholder: {
    options: { name: s.name, type: s.type, ...s.at, margin: 0, ...options },
    text: s.prompt,
  },
});

/** A small label in capitals: the eyebrow over a title, the name over a figure. */
export const caps = (color: string, size = 12): TextOptions => ({
  fontSize: size,
  bold: true,
  color,
  charSpacing: 1.4,
});

/** Display type that is not a title: a figure, a section's number. */
export const display = (color: string, size: number): TextOptions => ({
  fontFace: HEAD,
  fontSize: size,
  color,
});

/** A title's type: the theme's heading face comes with the placeholder. */
export const title = (color: string, size: number, tracking: number): TextOptions => ({
  fontSize: size,
  color,
  align: 'left',
  charSpacing: tracking,
});

/* On a slide, the same pieces. Each takes the name PowerPoint's selection pane shows. */

export function addCard(slide: Slide, name: string, box: Box, r: Rect): void {
  slide.addText('', { shape: ROUND, ...r, rectRadius: 0.22, objectName: name, ...boxStyle(box) });
}

export function addPicture(slide: Slide, name: string, piece: Piece, at: Rect): void {
  slide.addImage({ data: piece.data, ...at, objectName: name, altText: name });
}

export function addLabel(
  slide: Slide,
  name: string,
  text: string | Runs,
  placed: { at: Rect; style: TextOptions },
): void {
  slide.addText(text, {
    ...placed.at,
    margin: 0,
    isTextBox: true,
    objectName: name,
    ...placed.style,
  });
}
