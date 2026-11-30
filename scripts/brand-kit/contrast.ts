/**
 * WCAG 2 contrast, for the tests that hold the brand kit's text to 4.5:1
 * (`docs/design/el-mostrador.md` §7).
 */

/** Relative luminance of `RRGGBB`, with or without its «#». */
function luminance(color: string): number {
  const rgb = color.replace('#', '');
  const channel = (at: number): number => {
    const c = Number.parseInt(rgb.slice(at, at + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
}

/** The contrast ratio between two colours, from 1 to 21. */
export function contrast(a: string, b: string): number {
  const [light = 0, dark = 0] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}
