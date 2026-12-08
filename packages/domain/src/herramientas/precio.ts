/**
 * Precio y margen for the free calculator on xangarro.mx (L-12): the counter
 * price that leaves a margin of the price, rounded up to the half peso, and
 * the trap of adding the margin to the cost instead. Centavos throughout.
 */
import type { Money } from '../money/index.js';
import { ceilDiv, exigirMonto, exigirPorcentaje, roundDiv } from './errors.js';

export interface Precio {
  /** cost ÷ (1 − margin), rounded to the centavo. */
  readonly exacto: Money;
  /** The exact price rounded up to the half peso: easier change, never a lower margin. */
  readonly mostrador: Money;
  /** mostrador − cost: what each sale leaves. */
  readonly ganancia: Money;
  /** The margin the counter price really leaves, whole percent. */
  readonly margenRealPct: number;
  /** cost + margin % of the cost: the usual mistake. */
  readonly trampa: Money;
  /** The margin of the price that the mistake really leaves, whole percent. */
  readonly trampaPct: number;
  /** Of every $10 charged, the tenths of a peso that go back into stock (0–100). */
  readonly surtirDecimos: number;
  /** Pieces to sell to keep $1,000 clean; null when the price leaves nothing. */
  readonly piezasPara1000: number | null;
}

const MEDIO_PESO = 50n;
const MIL_PESOS = 100_000n;

export function calcularPrecio(e: { readonly costo: Money; readonly margenPct: number }): Precio {
  exigirMonto('costo', e.costo, 1n);
  exigirPorcentaje('margenPct', e.margenPct, 0, 99);

  const queda = BigInt(100 - e.margenPct);
  const exacto = roundDiv(e.costo * 100n, queda);
  const mostrador = ceilDiv(e.costo * 100n, queda * MEDIO_PESO) * MEDIO_PESO;
  const ganancia = mostrador - e.costo;
  const trampa = roundDiv(e.costo * BigInt(100 + e.margenPct), 100n);
  return {
    exacto,
    mostrador,
    ganancia,
    margenRealPct: Number(roundDiv(ganancia * 100n, mostrador)),
    trampa,
    trampaPct: Number(roundDiv((trampa - e.costo) * 100n, trampa)),
    surtirDecimos: Number(roundDiv(e.costo * 100n, mostrador)),
    piezasPara1000: ganancia > 0n ? Number(ceilDiv(MIL_PESOS, ganancia)) : null,
  };
}
