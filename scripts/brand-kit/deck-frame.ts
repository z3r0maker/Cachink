/**
 * What every layout of a template shares: the layouts' names, the content
 * area, the heading and the foot of the slide.
 */

import type { Pieces } from './deck-pieces.js';
import {
  caps,
  card,
  picture,
  slot,
  title,
  type MasterObject,
  type Rect,
  type TextOptions,
} from './deck-parts.js';
import { M, SLIDE, type Look } from './deck-theme.js';

/** The eight layouts, by the name PowerPoint lists them under. */
export const LAYOUT = {
  portada: 'Portada',
  seccion: 'Sección',
  texto: 'Título y texto',
  columnas: 'Dos columnas',
  titulo: 'Solo título',
  imagen: 'Imagen y texto',
  mensaje: 'Mensaje clave',
  cierre: 'Cierre',
} as const;

export const W = SLIDE.w;
export const LEMA = 'Finanzas para emprendedores.';
/** How much of each master's square box its disc fills. */
export const SHARE = { detailed: 0.766, mark: 0.7715, flat: 440 / 512 } as const;

/** Where content goes under the heading, and the gap between two things in it. */
export const CONTENT: Rect = { x: M, y: 2.15, w: W - 2 * M, h: 4.3 };
export const GAP = 0.4;
/** The padding inside a panel. */
export const PAD = 0.45;

const CHIP: Rect = { x: W - M - 0.66, y: 6.83, w: 0.66, h: 0.32 };

export const lockupOf = (look: Look, p: Pieces) =>
  look.lockup === 'dark' ? p.lockupDark : p.lockupLight;

/** The logo and the slide number's chip, at the foot of every slide but the cover and the closing. */
export const footer = (look: Look, p: Pieces): MasterObject[] => [
  picture(lockupOf(look, p), M - 0.05, 6.75, 0.48),
  card({ fill: look.chip.fill }, CHIP, 0.16),
];

/** The slide number, on its chip. */
export const number = (look: Look) => ({
  ...CHIP,
  fontSize: 11,
  bold: true,
  color: look.chip.text,
  align: 'center' as const,
});

/** The small line over a title, and the title. */
export const heading = (look: Look): MasterObject[] => [
  slot(
    { name: 'eyebrow', type: 'body', at: { x: M, y: 0.55, w: 9.5, h: 0.32 }, prompt: 'TEMA' },
    caps(look.muted),
  ),
  slot(
    {
      name: 'title',
      type: 'title',
      at: { x: M, y: 0.92, w: 10.8, h: 1 },
      prompt: 'Escribe el título',
    },
    { ...title(look.ink, 32, -0.5), valign: 'top' },
  ),
];

/** Body text on the page. */
export const bodyText = (look: Look): TextOptions => ({
  fontSize: 18,
  color: look.body,
  valign: 'top',
  paraSpaceAfter: 10,
});
