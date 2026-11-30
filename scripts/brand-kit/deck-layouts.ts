/**
 * The eight layouts a template offers under «Nueva diapositiva». Each look draws
 * the same eight, by the same names and with the same placeholders
 * (`deck-build.test.ts` holds them to that).
 *
 * The cover, the divider, the key message and the closing are the «stage»:
 * they take the look's strong ground. The other four are for content.
 */

import type pptxgen from 'pptxgenjs';

import { columnas, imagen, texto, titulo } from './deck-content.js';
import { footer, LAYOUT, lockupOf, number } from './deck-frame.js';
import type { Piece, Pieces } from './deck-pieces.js';
import {
  card,
  picture,
  slot,
  title,
  type Master,
  type MasterObject,
  type Rect,
} from './deck-parts.js';
import { HERO_WHITE, portada, seccion } from './deck-stage.js';
import { M, SLOT, type Look } from './deck-theme.js';

/**
 * Don Cuentas's place on a stage slide: a white card on yellow, a yellow one on
 * black, the bare page on paper. Only these two layouts carry him, which keeps
 * him to the key moments (`docs/design/el-mostrador.md` §5).
 */
function don(look: Look, piece: Piece, frame: Rect): MasterObject[] {
  const h = frame.h - 0.5;
  const figure = picture(piece, frame.x + (frame.w - h) / 2, frame.y + 0.3, h);
  if (look.key === 'papel') return [figure];
  const box = look.key === 'negro' ? { fill: SLOT.yellow } : HERO_WHITE;
  return [card(box, frame, 0.24), figure];
}

const mensaje = (look: Look, p: Pieces): MasterObject[] => [
  ...don(look, p.don.pensando, { x: 8.6, y: 1.25, w: 3.98, h: 4.7 }),
  slot(
    {
      name: 'title',
      type: 'title',
      at: { x: M, y: 1.25, w: 7.3, h: 3.7 },
      prompt: '«La frase que quieres que recuerden»',
    },
    { ...title(look.stageInk, 34, -0.6), valign: 'middle' },
  ),
  slot(
    { name: 'autor', type: 'body', at: { x: M, y: 5.1, w: 7.3, h: 0.5 }, prompt: 'Nombre y cargo' },
    { fontSize: 16, bold: true, color: look.stageBody },
  ),
  ...footer(look, p),
];

const cierre = (look: Look, p: Pieces): MasterObject[] => [
  ...don(look, p.don.celebrando, { x: 8.1, y: 1.05, w: 4.48, h: 5.1 }),
  slot(
    { name: 'title', type: 'title', at: { x: M, y: 1.5, w: 7.1, h: 2 }, prompt: 'Gracias' },
    { ...title(look.stageInk, 80, -2), valign: 'bottom' },
  ),
  slot(
    {
      name: 'body',
      type: 'body',
      at: { x: M, y: 3.7, w: 7.1, h: 1.6 },
      prompt: 'Tu nombre y tu correo',
    },
    { fontSize: 20, color: look.stageBody, valign: 'top' },
  ),
  picture(lockupOf(look, p), M - 0.05, 6.2, 0.66),
];

/** Defines the look's eight layouts on a presentation. The cover and the closing carry no number. */
export function defineLayouts(pres: pptxgen, look: Look, p: Pieces): void {
  const stage = { color: look.stage };
  const page = { color: look.page };
  const slideNumber = number(look);
  const layouts: Master[] = [
    { title: LAYOUT.portada, background: stage, objects: portada(look, p) },
    { title: LAYOUT.seccion, background: stage, objects: seccion(look, p), slideNumber },
    { title: LAYOUT.texto, background: page, objects: texto(look, p), slideNumber },
    { title: LAYOUT.columnas, background: page, objects: columnas(look, p), slideNumber },
    { title: LAYOUT.titulo, background: page, objects: titulo(look, p), slideNumber },
    { title: LAYOUT.imagen, background: page, objects: imagen(look, p), slideNumber },
    { title: LAYOUT.mensaje, background: stage, objects: mensaje(look, p), slideNumber },
    { title: LAYOUT.cierre, background: stage, objects: cierre(look, p) },
  ];
  for (const layout of layouts) pres.defineSlideMaster(layout);
}
