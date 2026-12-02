import { COBRO_CERRADO } from './cobro-cerrado';
import { DIAS_LIMITE } from './dias-limite';

/**
 * The suite's extra servers: one more `next start` of the **same build** for
 * each thing a server reads from its environment and a spec needs otherwise.
 * The edge days change the business's today (`dias-limite.ts`); the closed
 * portal changes whether charging is open (`cobro-cerrado.ts`). Each has its
 * own project, running its one spec against tenants that spec mints, so they
 * run beside everything and wait for nothing.
 */
export type Cobro = 'abierto' | 'cerrado';

export interface ServidorExtra {
  /** The Playwright project that runs `spec` against this server. */
  readonly project: string;
  readonly port: number;
  readonly spec: RegExp;
  /** `PORTAL_TODAY`; undefined is the seed's day. */
  readonly hoy?: string;
  readonly cobro: Cobro;
}

export const SERVIDORES_EXTRA: readonly ServidorExtra[] = [
  ...DIAS_LIMITE.map((dia) => ({
    ...dia,
    spec: /fechas-limite\.spec\.ts/,
    cobro: 'abierto' as const,
  })),
  { ...COBRO_CERRADO, spec: /planes-pronto\.spec\.ts/, cobro: 'cerrado' },
];

/**
 * A server's environment with charging open or closed (ADR-165). Set either
 * way, so a shell that exports `BILLING_OPEN` cannot change what a server
 * runs. The main server and the edge days run open: the selling screens are
 * what the billing specs exercise.
 */
export function conCobro(cobro: Cobro, env: Record<string, string>): Record<string, string> {
  return { ...env, BILLING_OPEN: cobro === 'abierto' ? '1' : '' };
}
