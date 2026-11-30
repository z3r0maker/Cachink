/**
 * The twelve slides a template opens with, in their sections: one per layout,
 * plus the ways «Solo título» is meant to be filled (figures, a chart, a
 * table, steps with icons, the icon set).
 */

import type { Deck, Sample } from './deck-slide-kit.js';
import { cifras, grafica, tabla } from './deck-slides-data.js';
import { iconos, pasos } from './deck-slides-icons.js';
import { cierre, columnas, imagen, mensaje, portada, seccion, texto } from './deck-slides-text.js';

/** The sections PowerPoint's slide sorter shows, and the slides in each. */
export const PLAN: readonly (readonly [string, readonly Sample[]])[] = [
  ['Inicio', [portada, texto]],
  ['Texto e imagen', [seccion, columnas, imagen, mensaje]],
  ['Datos', [cifras, grafica, tabla]],
  ['Íconos', [pasos, iconos]],
  ['Cierre', [cierre]],
];

/** Adds the sample slides to a deck whose layouts are defined. */
export function addSamples(deck: Deck): void {
  for (const [section, slides] of PLAN) {
    deck.pres.addSection({ title: section });
    for (const slide of slides) slide(deck, section);
  }
}
