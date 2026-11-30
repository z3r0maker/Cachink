/**
 * The cover and the section divider, where each look is most itself.
 *
 * Amarillo: the detailed coin and a white card, as on the yellow cover page.
 * Negro: the mark, oversized and cropped, over a yellow band.
 * Papel: the coin and the wordmark beside a title held between two rules, the
 * Moneda cover turned on its side.
 */

import { footer, LEMA, SHARE, W } from './deck-frame.js';
import type { Pieces } from './deck-pieces.js';
import {
  caps,
  card,
  disc,
  display,
  label,
  picture,
  slot,
  title,
  type MasterObject,
  type Rect,
} from './deck-parts.js';
import { M, SLOT, type Look } from './deck-theme.js';

/** The white card with the thick black edge and the hard shadow. */
export const HERO_WHITE = {
  fill: SLOT.bg1,
  line: { color: SLOT.text1, width: 3 },
  shadow: 6,
} as const;

/** Date and presenter, side by side. */
function meta(x: number, y: number, ink: { label: string; value: string }): MasterObject[] {
  const value = { fontSize: 16, bold: true, color: ink.value, valign: 'middle' as const };
  const field = (name: string, at: number, w: number, prompt: string): MasterObject =>
    slot({ name, type: 'body', at: { x: at, y: y + 0.3, w, h: 0.42 }, prompt }, value);
  return [
    label('FECHA', { x, y, w: 3.2, h: 0.26 }, caps(ink.label, 11)),
    field('fecha', x, 3.4, 'DD de mes de AAAA'),
    label('PRESENTA', { x: x + 3.7, y, w: 3.2, h: 0.26 }, caps(ink.label, 11)),
    field('autor', x + 3.7, 3.9, 'Nombre de quien presenta'),
  ];
}

interface CoverText {
  readonly title: Rect;
  readonly size: number;
  readonly subtitle: Rect;
  readonly ink: string;
  readonly muted: string;
}

const coverText = (t: CoverText): MasterObject[] => [
  slot(
    { name: 'title', type: 'title', at: t.title, prompt: 'Título de la presentación' },
    { ...title(t.ink, t.size, -0.8), valign: 'bottom' },
  ),
  slot(
    { name: 'subtitle', type: 'body', at: t.subtitle, prompt: 'Subtítulo o descripción breve' },
    { fontSize: 18, color: t.muted, valign: 'top' },
  ),
];

const lema = (color: string): MasterObject =>
  label(LEMA, { x: M, y: 1.28, w: 6, h: 0.36 }, display(color, 14));

const portadaAmarillo = (p: Pieces): MasterObject[] => [
  disc(p.coinDetailed, SHARE.detailed, { cx: 10.95, cy: 3.7, d: 4.4 }),
  picture(p.lockupDark, M - 0.05, 0.5, 0.66),
  lema(SLOT.text2),
  card(HERO_WHITE, { x: M, y: 2, w: 7.45, h: 3.5 }, 0.24),
  ...coverText({
    title: { x: M + 0.45, y: 2.2, w: 6.55, h: 2 },
    size: 38,
    subtitle: { x: M + 0.45, y: 4.3, w: 6.55, h: 0.95 },
    ink: SLOT.text1,
    muted: SLOT.gray,
  }),
  ...meta(M, 5.95, { label: SLOT.text2, value: SLOT.text1 }),
];

/** Under the dark colour map «background 1» is black, which is what sits on the yellow band. */
const portadaNegro = (p: Pieces): MasterObject[] => [
  disc(p.mark, SHARE.mark, { cx: 11.3, cy: 2.5, d: 6.4 }),
  picture(p.lockupLight, M - 0.05, 0.5, 0.66),
  lema(SLOT.yellow),
  ...coverText({
    title: { x: M, y: 2, w: 6.5, h: 2.55 },
    size: 44,
    subtitle: { x: M, y: 4.65, w: 6.5, h: 0.95 },
    ink: SLOT.text1,
    muted: SLOT.text2,
  }),
  { rect: { x: 0, y: 6.05, w: W, h: 1.45, fill: { color: SLOT.yellow } } },
  ...meta(M, 6.28, { label: SLOT.bg2, value: SLOT.bg1 }),
];

function portadaPapel(p: Pieces): MasterObject[] {
  const left = 5.35;
  const rule = (y: number): MasterObject => ({
    line: { x: left, y, w: W - M - left, h: 0, line: { color: SLOT.text1, width: 2 } },
  });
  const wide = 0.62 * p.wordmarkDark.ratio;
  return [
    disc(p.coinFlat, SHARE.flat, { cx: 2.75, cy: 2.85, d: 2.2 }),
    picture(p.wordmarkDark, 2.75 - wide / 2, 4.3, 0.62),
    label(
      LEMA,
      { x: 0.75, y: 5.15, w: 4, h: 0.36 },
      { ...display(SLOT.text2, 13), align: 'center' },
    ),
    rule(1.55),
    ...coverText({
      title: { x: left, y: 1.8, w: 7.23, h: 2.25 },
      size: 40,
      subtitle: { x: left, y: 4.15, w: 7.23, h: 0.95 },
      ink: SLOT.text1,
      muted: SLOT.gray,
    }),
    rule(5.45),
    ...meta(left, 5.75, { label: SLOT.gray, value: SLOT.text1 }),
  ];
}

export function portada(look: Look, p: Pieces): MasterObject[] {
  if (look.key === 'amarillo') return portadaAmarillo(p);
  return look.key === 'negro' ? portadaNegro(p) : portadaPapel(p);
}

/** A divider's name and its one line, `w` inches wide from `x`. */
function sectionText(look: Look, at: { x: number; y: number; w: number }): MasterObject[] {
  const { x, y, w } = at;
  const valign = look.key === 'papel' ? 'bottom' : 'top';
  return [
    slot(
      { name: 'title', type: 'title', at: { x, y, w, h: 1.55 }, prompt: 'Nombre de la sección' },
      { ...title(look.stageInk, 44, -1), valign },
    ),
    slot(
      {
        name: 'descripcion',
        type: 'body',
        at: { x, y: y + 1.65, w, h: 0.8 },
        prompt: 'Una línea sobre esta parte',
      },
      { fontSize: 18, color: look.stageBody, valign: 'top' },
    ),
  ];
}

/** On paper the number sits on a yellow chip, the one place the page spends its yellow. */
function seccionPapel(look: Look, p: Pieces): MasterObject[] {
  const chip: Rect = { x: M, y: 2.35, w: 2.9, h: 2.3 };
  const yellow = { fill: SLOT.yellow, line: { color: SLOT.text1, width: 3 }, shadow: 6 };
  return [
    card(yellow, chip, 0.24),
    slot(
      { name: 'numero', type: 'body', at: chip, prompt: '01' },
      { ...display(SLOT.text1, 96), align: 'center', valign: 'middle' },
    ),
    ...sectionText(look, { x: 4.25, y: 2.35, w: 8.3 }),
    ...footer(look, p),
  ];
}

export function seccion(look: Look, p: Pieces): MasterObject[] {
  if (look.key === 'papel') return seccionPapel(look, p);
  const negro = look.key === 'negro';
  const coin = negro
    ? disc(p.mark, SHARE.mark, { cx: 11.9, cy: 1.5, d: 6 })
    : disc(p.coinFlat, SHARE.flat, { cx: 11.9, cy: 3.75, d: 4.8 });
  const ink = negro ? SLOT.yellow : SLOT.text1;
  return [
    coin,
    slot(
      { name: 'numero', type: 'body', at: { x: M, y: 0.85, w: 5.4, h: 2.5 }, prompt: '01' },
      { ...display(ink, 138), valign: 'bottom', charSpacing: -4 },
    ),
    ...sectionText(look, { x: M, y: 3.55, w: 7.4 }),
    ...footer(look, p),
  ];
}
