/**
 * The four content layouts: title and text, two columns, title only, and
 * image and text. Amarillo and Negro seat the text on a panel, as the product
 * does; Papel leaves it on the paper.
 */

import { bodyText, CONTENT, footer, GAP, heading, PAD, W } from './deck-frame.js';
import type { Pieces } from './deck-pieces.js';
import { card, slot, type MasterObject, type Rect } from './deck-parts.js';
import { M, type Look } from './deck-theme.js';

const PROMPT = 'Escribe aquí, un punto por renglón';
/** The text column of «Título y texto»: the room to its right is for a card or a picture. */
const TEXT_W = 7.9;

/** The rectangle left inside a panel once its padding is taken. */
const inside = (r: Rect): Rect => ({
  x: r.x + PAD,
  y: r.y + 0.4,
  w: r.w - 2 * PAD,
  h: r.h - 0.8,
});

export function texto(look: Look, p: Pieces): MasterObject[] {
  const panel: Rect = { ...CONTENT, w: TEXT_W };
  const bare: Rect = { x: M, y: 2.25, w: TEXT_W - 0.3, h: 4.1 };
  const onPaper = look.key === 'papel';
  return [
    ...heading(look),
    ...(onPaper ? [] : [card(look.panel, panel, 0.22)]),
    slot(
      { name: 'body', type: 'body', at: onPaper ? bare : inside(panel), prompt: PROMPT },
      bodyText(look),
    ),
    ...footer(look, p),
  ];
}

export function columnas(look: Look, p: Pieces): MasterObject[] {
  const w = (CONTENT.w - GAP) / 2;
  const column = (name: string, x: number): MasterObject[] => {
    const panel: Rect = { ...CONTENT, x, w };
    return [
      card(look.panel, panel, 0.22),
      slot({ name, type: 'body', at: inside(panel), prompt: 'Escribe aquí' }, bodyText(look)),
    ];
  };
  return [
    ...heading(look),
    ...column('left', M),
    ...column('right', M + w + GAP),
    ...footer(look, p),
  ];
}

export const titulo = (look: Look, p: Pieces): MasterObject[] => [
  ...heading(look),
  ...footer(look, p),
];

/** Where the picture goes in «Imagen y texto». */
export const PICTURE: Rect = { ...CONTENT, w: 5.3 };

export const imagen = (look: Look, p: Pieces): MasterObject[] => [
  ...heading(look),
  slot({ name: 'picture', type: 'pic', at: PICTURE, prompt: 'Imagen' }),
  slot(
    {
      name: 'body',
      type: 'body',
      at: { x: 6.5, y: 2.3, w: W - M - 6.5, h: 4 },
      prompt: 'Escribe aquí',
    },
    bodyText(look),
  ),
  ...footer(look, p),
];
