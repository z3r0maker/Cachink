import { E2E_PORT } from './base-url';

/**
 * The portal with charging closed (ADR-165, X-12), which is how it launches.
 *
 * Closed is the default: `cobroAbierto()` reads `BILLING_OPEN` on every
 * request and only `1` opens it. The suite's main server runs with it open,
 * because the selling screens (Checkout, SPEI, «Cambiar a anual») are what
 * most of the billing specs are about. So the closed state is the **same
 * build** served by one more `next start` without the variable, the way the
 * edge days are served (`dias-limite.ts`): no test-only override in the app.
 *
 * Its one spec, `planes-pronto.spec.ts`, mints its own tenants, so the project
 * runs beside everything and waits for nothing. The port sits above the edge
 * days', out of the range sibling sessions give `E2E_PORT`.
 */
export const COBRO_CERRADO = {
  project: 'cobro-cerrado',
  port: E2E_PORT + 1002,
} as const;
