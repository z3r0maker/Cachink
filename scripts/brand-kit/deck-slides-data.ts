/**
 * The sample slides that show numbers on «Solo título»: figures, a chart and a
 * table. Every number on them is an example, and each slide's notes say so.
 * The chart and the table are PowerPoint's own, so their data can be edited.
 */

import { CONTENT, GAP, LAYOUT, PAD } from './deck-frame.js';
import { addCard, addLabel, caps, display, type Rect, type Slide } from './deck-parts.js';
import { heading, start, type Sample } from './deck-slide-kit.js';
import { BODY, resolve, THEME, type Look } from './deck-theme.js';

/** The figure to remember, on the look's one hero card. */
function heroFigure(slide: Slide, look: Look, box: Rect): void {
  const x = box.x + PAD;
  const ink = look.hero.text;
  addCard(slide, 'Tarjeta principal', look.hero, box);
  addLabel(slide, 'Principal, nombre', 'UTILIDAD DEL MES', {
    at: { x, y: box.y + 0.5, w: 4.4, h: 0.3 },
    style: caps(ink),
  });
  addLabel(slide, 'Principal, cifra', '$53,450.00', {
    at: { x, y: box.y + 1, w: 4.5, h: 1 },
    style: { ...display(ink, 46), charSpacing: -1 },
  });
  addLabel(
    slide,
    'Principal, nota',
    'La cifra que quieres que recuerden va en la tarjeta grande.',
    {
      at: { x, y: box.y + 2.3, w: 4.4, h: 1.4 },
      style: { fontSize: 16, color: ink, valign: 'top' },
    },
  );
}

/** A figure that explains the main one, on a quiet panel. */
function quietFigure(
  slide: Slide,
  look: Look,
  box: Rect,
  text: readonly [string, string, string],
): void {
  const [name, figure, note] = text;
  const x = box.x + PAD;
  addCard(slide, `Tarjeta ${name}`, look.panel, box);
  addLabel(slide, `${name}, nombre`, name.toUpperCase(), {
    at: { x, y: box.y + 0.35, w: box.w - 2 * PAD, h: 0.3 },
    style: caps(look.muted),
  });
  addLabel(slide, `${name}, cifra`, figure, {
    at: { x, y: box.y + 0.75, w: 3.4, h: 0.75 },
    style: { ...display(look.ink, 32), charSpacing: -0.6 },
  });
  addLabel(slide, `${name}, nota`, note, {
    at: { x: box.x + 3.9, y: box.y + 0.75, w: box.w - 4.35, h: 0.75 },
    style: { fontSize: 14, color: look.body, valign: 'middle' },
  });
}

/** One hero figure and two quiet ones: the one to remember, and what explains it. */
export const cifras: Sample = (deck, section) => {
  const { look } = deck;
  const slide = start(
    deck,
    { layout: LAYOUT.titulo, section },
    'Cifras de ejemplo: cámbialas por las tuyas. Solo una tarjeta lleva el énfasis.',
  );
  heading(slide, 'CIFRAS', 'Tres números que cuentan la historia');
  const hero: Rect = { ...CONTENT, w: 5.3 };
  heroFigure(slide, look, hero);
  const x = hero.x + hero.w + GAP;
  const side = { x, w: CONTENT.x + CONTENT.w - x, h: (CONTENT.h - GAP) / 2 };
  quietFigure(slide, look, { ...side, y: CONTENT.y }, [
    'Ventas',
    '$128,400.00',
    '12 % más que el mes pasado',
  ]);
  quietFigure(slide, look, { ...side, y: CONTENT.y + side.h + GAP }, [
    'Egresos',
    '$74,950.00',
    '4 % menos que el mes pasado',
  ]);
};

/**
 * A chart's dress: yellow bars with the black edge, values on the bars in
 * place of an axis, and the theme's own face. PowerPoint takes these colours
 * as hex only, so they are read from the theme for the look's colour map.
 */
function chartStyle(look: Look) {
  const ink = resolve(look.ink, look.dark);
  const body = resolve(look.body, look.dark);
  return {
    barDir: 'col' as const,
    barGapWidthPct: 55,
    chartColors: [THEME.colors.accent1],
    ...(look.dark ? {} : { dataBorder: { pt: 1.5, color: THEME.colors.dk1 } }),
    showLegend: false,
    showTitle: true,
    title: 'Ventas por mes, en pesos',
    titleFontFace: BODY,
    titleFontSize: 13,
    titleColor: body,
    showValue: true,
    dataLabelPosition: 'outEnd' as const,
    dataLabelFormatCode: '$#,##0',
    dataLabelFontFace: BODY,
    dataLabelFontSize: 12,
    dataLabelColor: ink,
    catAxisLabelFontFace: BODY,
    catAxisLabelFontSize: 13,
    catAxisLabelColor: body,
    valAxisHidden: true,
    valGridLine: { style: 'none' as const },
    catGridLine: { style: 'none' as const },
  };
}

const VENTAS = {
  name: 'Ventas',
  labels: ['Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
  values: [82400, 91200, 88600, 104300, 117800, 128400],
};

export const grafica: Sample = (deck, section) => {
  const { pres, look } = deck;
  const slide = start(
    deck,
    { layout: LAYOUT.titulo, section },
    'Gráfica de ejemplo. Clic derecho, Editar datos, para poner los tuyos.',
  );
  heading(slide, 'GRÁFICAS', 'Una gráfica, un mensaje');
  const frame: Rect = { ...CONTENT, w: 7.7 };
  addCard(slide, 'Marco de la gráfica', look.panel, frame);
  slide.addChart(pres.ChartType.bar, [VENTAS], {
    x: frame.x + 0.3,
    y: frame.y + 0.25,
    w: frame.w - 0.6,
    h: frame.h - 0.45,
    ...chartStyle(look),
    objectName: 'Gráfica de ventas',
    altText: 'Gráfica de barras: ventas por mes, de julio a diciembre',
  });
  const x = frame.x + frame.w + GAP;
  const w = CONTENT.x + CONTENT.w - x;
  addLabel(slide, 'Qué mirar, título', 'Qué mirar', {
    at: { x, y: frame.y + 0.2, w, h: 0.5 },
    style: display(look.ink, 22),
  });
  addLabel(
    slide,
    'Qué mirar, texto',
    'Di en una frase lo que la gráfica demuestra. Si necesitas dos frases, son dos gráficas.',
    {
      at: { x, y: frame.y + 0.85, w, h: 2.2 },
      style: { fontSize: 16, color: look.body, valign: 'top' },
    },
  );
};

const MESES = ['Concepto', 'Octubre', 'Noviembre', 'Diciembre'];
const RENGLONES = [
  ['Ventas', '$104,300.00', '$117,800.00', '$128,400.00'],
  ['Egresos', '$71,200.00', '$78,100.00', '$74,950.00'],
  ['Utilidad', '$33,100.00', '$39,700.00', '$53,450.00'],
];

/** Names to the left, money to the right. The head wears the chip's colours; the last row is the total. */
function tableRows(look: Look) {
  const align = (column: number) => (column === 0 ? ('left' as const) : ('right' as const));
  const head = MESES.map((text, c) => ({
    text,
    options: {
      bold: true,
      color: look.chip.text,
      fill: { color: look.chip.fill },
      align: align(c),
    },
  }));
  const body = RENGLONES.map((row, r) =>
    row.map((text, c) => ({
      text,
      options: {
        bold: r === RENGLONES.length - 1,
        color: look.ink,
        fill: { color: look.panel.fill },
        align: align(c),
      },
    })),
  );
  return [head, ...body];
}

export const tabla: Sample = (deck, section) => {
  const { look } = deck;
  const slide = start(
    deck,
    { layout: LAYOUT.titulo, section },
    'Tabla de ejemplo. El dinero va como $1,234.00 y alineado a la derecha.',
  );
  heading(slide, 'TABLAS', 'Una tabla clara, sin adornos');
  const money = (CONTENT.w - 4.433) / 3;
  slide.addTable(tableRows(look), {
    x: CONTENT.x,
    y: CONTENT.y + 0.1,
    w: CONTENT.w,
    colW: [4.433, money, money, money],
    rowH: 0.72,
    fontSize: 16,
    valign: 'middle',
    // Inches, unlike a text box's margin, which is points.
    margin: [0, 0.2, 0, 0.2],
    border: { type: 'solid', pt: 1, color: resolve(look.dark ? 'accent2' : 'bg2', look.dark) },
    objectName: 'Tabla de ejemplo',
  });
};
