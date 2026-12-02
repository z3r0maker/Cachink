import 'server-only';

/**
 * ADR-165 (owner, 2026-12-01): charging is closed unless it is opened on
 * purpose. Closed, no Stripe Checkout opens, the paid plans read «Pronto» and
 * «Avísame cuando abra» keeps the owner's choice. `BILLING_OPEN=1` opens it,
 * the day X-13 ships; any other value, or none, is closed, so a forgotten
 * variable can only produce a «Pronto» card and never a payment button that
 * fails.
 *
 * Replaces P-36 D-1's `BILLING_BETA_NO_CHARGE`, which was open when unset.
 */
export const cobroAbierto = (): boolean => process.env.BILLING_OPEN === '1';

export const COBRO_CERRADO_MESSAGE =
  'Los planes de pago abren pronto: guardamos tu elección y te avisamos ese día.';
