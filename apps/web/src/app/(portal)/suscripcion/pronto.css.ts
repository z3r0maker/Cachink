import { style } from '@vanilla-extract/css';
import { borders, colors, portalFontSizes, radii, shapeRadii, typography } from '@xangarro/tokens';

/**
 * ADR-165: a paid plan while charging is closed. It rides the edge where «Tu
 * plan» does, and it is white: black with yellow text is the selection.
 */
export const prontoTag = style({
  position: 'absolute',
  top: -14,
  right: 20,
  padding: '5px 12px',
  border: borders.thin,
  borderRadius: shapeRadii.pill,
  background: colors.white,
  fontSize: portalFontSizes.tag,
  fontWeight: typography.weights.extraBold,
  letterSpacing: typography.letterSpacing.widest,
  textTransform: 'uppercase',
  color: colors.black,
});

/** The one line that says why nothing can be bought today. */
export const abrenPronto = style({
  margin: 0,
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  padding: '12px 16px',
  border: borders.quiet,
  borderRadius: radii[4],
  background: colors.white,
  fontSize: portalFontSizes.md,
  lineHeight: 1.45,
  fontWeight: typography.weights.bold,
  color: colors.black,
});

/** «Listo, te avisamos…»: a green statement where the button was. */
export const avisado = style({
  margin: 0,
  boxSizing: 'border-box',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 6,
  minHeight: 44,
  padding: '6px 12px',
  border: `2px solid ${colors.greenText}`,
  borderRadius: radii[2],
  background: colors.greenSoft,
  fontSize: portalFontSizes.md,
  fontWeight: typography.weights.extraBold,
  color: colors.black,
});
