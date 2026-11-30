/**
 * Finishes the file pptxgenjs writes, with what it has no option for.
 *
 * 1. The theme's colours. pptxgenjs writes Office's stock palette; this puts
 *    the brand's in its place, so every slot a slide names («text 1»,
 *    «accent 1») resolves to a brand colour, and PowerPoint's colour picker
 *    offers them.
 * 2. The dark look's colour map. The master maps «background 1» to the dark
 *    slot and «text 1» to the light one, so what a person adds to a black
 *    slide is white without their asking.
 * 3. The text's language. pptxgenjs marks every run as US English; the decks
 *    are written in Mexican Spanish, and the spelling checker should know.
 * 4. The spare layout pptxgenjs always adds, «DEFAULT», gets a name a person
 *    can read in the layout list.
 * 5. The ZIP's folder entries go, as in the .docx (`finish.ts`).
 */

import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';

import { THEME } from './deck-theme.js';

const THEME_PART = 'ppt/theme/theme1.xml';
const MASTER_PART = 'ppt/slideMasters/slideMaster1.xml';
/** The parts that hold text and layout names. */
const SLIDE_PARTS = /^ppt\/(slides|slideLayouts|slideMasters)\/[^/]+\.xml$/;

const SCHEME = /<a:clrScheme\b[\s\S]*?<\/a:clrScheme>/;

/** The brand palette as the theme's colour scheme, under the theme's name. */
export function brandTheme(xml: string): string {
  if (!SCHEME.test(xml)) throw new Error('the theme has no colour scheme to replace');
  const slots = Object.entries(THEME.colors)
    .map(([slot, color]) => `<a:${slot}><a:srgbClr val="${color}"/></a:${slot}>`)
    .join('');
  return xml
    .replace(SCHEME, `<a:clrScheme name="${THEME.name}">${slots}</a:clrScheme>`)
    .replace(/(<a:(?:theme|fontScheme)\b[^>]*?\bname=")[^"]*"/g, `$1${THEME.name}"`);
}

const LIGHT_MAP = 'bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2"';
const DARK_MAP = 'bg1="dk1" tx1="lt1" bg2="dk2" tx2="lt2"';

/** Swaps light and dark in the master's colour map. */
export function darkMap(xml: string): string {
  if (!xml.includes(LIGHT_MAP)) throw new Error('the master has no light colour map to swap');
  return xml.replace(LIGHT_MAP, DARK_MAP);
}

/** Marks the text as Mexican Spanish, and names the spare layout. */
export const spanish = (xml: string): string =>
  xml
    .replaceAll('lang="en-US"', 'lang="es-MX"')
    .replace('<p:cSld name="DEFAULT">', '<p:cSld name="En blanco">');

/** The finished .pptx, from the bytes pptxgenjs packed. */
export function finishDeck(pptx: Uint8Array, dark: boolean): Uint8Array {
  const parts: Record<string, Uint8Array> = {};
  for (const [name, data] of Object.entries(unzipSync(pptx))) {
    if (!name.endsWith('/')) parts[name] = data;
  }
  const patch = (name: string, edit: (xml: string) => string): void => {
    const part = parts[name];
    if (!part) throw new Error(`the file has no ${name}`);
    parts[name] = strToU8(edit(strFromU8(part)));
  };
  patch(THEME_PART, brandTheme);
  if (dark) patch(MASTER_PART, darkMap);
  for (const name of Object.keys(parts)) {
    if (SLIDE_PARTS.test(name)) patch(name, spanish);
  }
  return zipSync(parts, { level: 9 });
}
