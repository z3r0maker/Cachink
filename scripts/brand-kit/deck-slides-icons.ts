/**
 * The sample slides for the icons: a process told in four steps, and the whole
 * set on one slide to copy from.
 */

import { ICONS, type IconName } from './deck-icons.js';
import { CONTENT, GAP, LAYOUT } from './deck-frame.js';
import { addCard, addLabel, caps, display } from './deck-parts.js';
import { heading, iconTile, start, type Deck, type Sample } from './deck-slide-kit.js';

interface Paso {
  readonly icon: IconName;
  readonly name: string;
  readonly text: string;
}

const PASOS: readonly Paso[] = [
  { icon: 'Cobrar', name: 'Cobra', text: 'Registra cada venta al momento de cobrar.' },
  { icon: 'Egresos', name: 'Anota', text: 'Apunta lo que sale, con su comprobante.' },
  { icon: 'Caja', name: 'Cuenta', text: 'Cuenta el efectivo al cerrar el turno.' },
  { icon: 'Reportes', name: 'Revisa', text: 'Mira cómo va tu negocio, con números claros.' },
];

/** One step: its panel, its icon, its number, its name and a line about it. */
function paso(deck: Deck, slide: ReturnType<typeof start>, step: Paso, i: number): void {
  const { look } = deck;
  const w = (CONTENT.w - 3 * GAP) / 4;
  const x = CONTENT.x + i * (w + GAP);
  const inner = { x: x + 0.4, w: w - 0.8 };
  const label = `Paso ${i + 1}`;
  addCard(slide, label, look.panel, { x, y: CONTENT.y, w, h: CONTENT.h });
  iconTile(deck, slide, step.icon, { x: inner.x, y: CONTENT.y + 0.45, side: 1.2 });
  addLabel(slide, `${label}, número`, `0${i + 1}`, {
    at: { x: x + w - 1.1, y: CONTENT.y + 0.45, w: 0.7, h: 0.4 },
    style: { ...caps(look.muted, 13), align: 'right' },
  });
  addLabel(slide, `${label}, nombre`, step.name, {
    at: { ...inner, y: CONTENT.y + 2.05, h: 0.55 },
    style: display(look.ink, 24),
  });
  addLabel(slide, `${label}, texto`, step.text, {
    at: { ...inner, y: CONTENT.y + 2.7, h: 1.35 },
    style: { fontSize: 16, color: look.body, valign: 'top' },
  });
}

export const pasos: Sample = (deck, section) => {
  const slide = start(
    deck,
    { layout: LAYOUT.titulo, section },
    'Pasos. Cambia el ícono copiando otro de la diapositiva de íconos.',
  );
  heading(slide, 'PASOS', 'Explica un proceso con íconos');
  PASOS.forEach((step, i) => paso(deck, slide, step, i));
};

/** Eight to a row. */
const COLUMNS = 8;
const TILE = 0.84;
const ROW = 1.46;

export const iconos: Sample = (deck, section) => {
  const slide = start(
    deck,
    { layout: LAYOUT.titulo, section },
    'Íconos de Lucide con el trazo del producto. Copia el mosaico y su ícono juntos.',
  );
  heading(slide, 'ÍCONOS', 'Los íconos de la marca, listos para copiar');
  const w = CONTENT.w / COLUMNS;
  (Object.keys(ICONS) as IconName[]).forEach((name, i) => {
    const x = CONTENT.x + (i % COLUMNS) * w;
    const y = CONTENT.y + Math.floor(i / COLUMNS) * ROW;
    iconTile(deck, slide, name, { x: x + (w - TILE) / 2, y, side: TILE });
    addLabel(slide, `Nombre ${name}`, name, {
      at: { x, y: y + 0.94, w, h: 0.3 },
      style: { fontSize: 11, color: deck.look.body, align: 'center' },
    });
  });
};
