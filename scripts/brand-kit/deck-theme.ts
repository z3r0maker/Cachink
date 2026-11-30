/**
 * The presentation templates' theme and their three looks.
 *
 * The theme is the brand palette written into PowerPoint's own colour slots, so
 * the colour picker of a deck made from a template offers the brand's colours.
 * Slides name colours by slot, never by hex, which is what lets one generator
 * draw a light deck and a dark one: the dark look swaps the master's colour
 * map, and «text 1» becomes white.
 */

import { colors } from '../../packages/tokens/src/index.js';

import { hex, SANS, SANS_EXTRABOLD } from './sources.js';

/** PowerPoint's widescreen slide, in inches. */
export const SLIDE = { w: 13.333, h: 7.5 } as const;
/** The side margin every layout keeps. */
export const M = 0.75;

export const THEME = {
  name: 'Xangarro',
  headFontFace: SANS_EXTRABOLD,
  bodyFontFace: SANS,
  colors: {
    dk1: hex(colors.black),
    lt1: hex(colors.white),
    dk2: hex(colors.ink),
    lt2: hex(colors.gray200),
    accent1: hex(colors.yellow),
    accent2: hex(colors.gray600),
    accent3: hex(colors.green),
    accent4: hex(colors.red),
    accent5: hex(colors.blue),
    accent6: hex(colors.purple),
    hlink: hex(colors.blueText),
    folHlink: hex(colors.gray600),
  },
} as const;

/** The theme's slots, by what they hold in a light deck. */
export const SLOT = {
  text1: 'tx1',
  text2: 'tx2',
  bg1: 'bg1',
  bg2: 'bg2',
  yellow: 'accent1',
  gray: 'accent2',
} as const;

const LIGHT_MAP = { tx1: 'dk1', tx2: 'dk2', bg1: 'lt1', bg2: 'lt2' } as const;
const DARK_MAP = { tx1: 'lt1', tx2: 'lt2', bg1: 'dk1', bg2: 'dk2' } as const;

/** A slot's colour as `RRGGBB`, under a light or a dark colour map. */
export function resolve(slot: string, dark: boolean): string {
  const map: Readonly<Record<string, string>> = dark ? DARK_MAP : LIGHT_MAP;
  const palette: Readonly<Record<string, string>> = THEME.colors;
  const color = palette[map[slot] ?? slot];
  if (color === undefined) throw new Error(`the theme has no slot ${slot}`);
  return color;
}

/** The theme's heading face, for text that is not a title. */
export const HEAD = '+mj-lt';
/** The theme's body face, where PowerPoint would otherwise write Arial: charts. */
export const BODY = '+mn-lt';

/** A filled shape: its fill, its edge, and its hard shadow's offset in points. */
export interface Box {
  readonly fill: string;
  readonly line?: { readonly color: string; readonly width: number };
  readonly shadow?: number;
}

export interface Look {
  readonly key: 'amarillo' | 'negro' | 'papel';
  /** Where the file goes, under `brand-kit/`. */
  readonly file: string;
  /** Swaps the master's colour map: text 1 is white, background 1 is black. */
  readonly dark: boolean;
  /** The ground of the content slides; and of the cover, the dividers and the closing. */
  readonly page: string;
  readonly stage: string;
  /** Titles, body text and small labels on the page. */
  readonly ink: string;
  readonly body: string;
  readonly muted: string;
  /** Titles and body text on the stage. */
  readonly stageInk: string;
  readonly stageBody: string;
  /** The quiet container, the one emphasised card, and an icon's tile. */
  readonly panel: Box;
  readonly hero: Box & { readonly text: string };
  readonly tile: Box;
  /** An icon's tile when it sits on the hero card. */
  readonly heroTile: Box;
  /** The slide number's chip. */
  readonly chip: { readonly fill: string; readonly text: string };
  readonly lockup: 'dark' | 'light';
}

const edge = (width: number) => ({ color: SLOT.text1, width });

/** The product's own look: the gray page, white panels, one yellow hero. */
const amarillo: Look = {
  key: 'amarillo',
  file: 'presentacion/Presentación Xangarro - Amarillo.pptx',
  dark: false,
  page: SLOT.bg2,
  stage: SLOT.yellow,
  ink: SLOT.text1,
  body: SLOT.text2,
  muted: SLOT.gray,
  stageInk: SLOT.text1,
  stageBody: SLOT.text2,
  panel: { fill: SLOT.bg1 },
  hero: { fill: SLOT.yellow, line: edge(2.5), shadow: 5, text: SLOT.text1 },
  tile: { fill: SLOT.yellow, line: edge(2), shadow: 3 },
  heroTile: { fill: SLOT.bg1, line: edge(2) },
  chip: { fill: SLOT.text1, text: SLOT.yellow },
  lockup: 'dark',
};

/** Black throughout, with yellow for the one thing that matters. */
const negro: Look = {
  key: 'negro',
  file: 'presentacion/Presentación Xangarro - Negro.pptx',
  dark: true,
  page: SLOT.bg1,
  stage: SLOT.bg1,
  ink: SLOT.text1,
  body: SLOT.text2,
  muted: SLOT.text2,
  stageInk: SLOT.text1,
  stageBody: SLOT.text2,
  panel: { fill: SLOT.bg2, line: { color: SLOT.gray, width: 1 } },
  hero: { fill: SLOT.yellow, text: SLOT.bg1 },
  tile: { fill: SLOT.yellow },
  heroTile: { fill: SLOT.text1 },
  chip: { fill: SLOT.yellow, text: SLOT.bg1 },
  lockup: 'light',
};

/** White paper and black ink, for decks that get printed. Yellow only where it earns it. */
const papel: Look = {
  key: 'papel',
  file: 'presentacion/Presentación Xangarro - Papel.pptx',
  dark: false,
  page: SLOT.bg1,
  stage: SLOT.bg1,
  ink: SLOT.text1,
  body: SLOT.text2,
  muted: SLOT.gray,
  stageInk: SLOT.text1,
  stageBody: SLOT.gray,
  panel: { fill: SLOT.bg1, line: { color: SLOT.bg2, width: 1.5 } },
  hero: { fill: SLOT.bg1, line: edge(2.5), shadow: 5, text: SLOT.text1 },
  tile: { fill: SLOT.bg1, line: edge(2), shadow: 3 },
  heroTile: { fill: SLOT.yellow, line: edge(2), shadow: 3 },
  chip: { fill: SLOT.text1, text: SLOT.yellow },
  lockup: 'dark',
};

export const LOOKS: readonly Look[] = [amarillo, negro, papel];

/**
 * The brand's hard shadow: no blur, straight down and right. Its colour is hex
 * by PowerPoint's rule. The blur is a hundredth of a point, not zero, because
 * pptxgenjs reads a zero as «not given» and writes eight points.
 */
export const hardShadow = (offset: number) => ({
  type: 'outer' as const,
  color: THEME.colors.dk1,
  blur: 0.01,
  offset,
  angle: 45,
  opacity: 1,
});
