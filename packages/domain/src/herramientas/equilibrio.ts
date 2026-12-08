/**
 * Punto de equilibrio for the free calculator on xangarro.mx (L-12): what a
 * business has to sell to pay its fixed costs, a month and a day, and on
 * which open day of the month the sales have paid them. All money is
 * centavos (bigint); the page formats it.
 */
import type { Money } from '../money/index.js';
import { ceilDiv, exigirMonto, exigirPorcentaje, EntradaHerramientaError } from './errors.js';

export interface EntradaEquilibrio {
  /** Rent, power, wages: paid whether it sells or not. Centavos a month. */
  readonly gastosFijos: Money;
  /** Of every $100 sold, how many go to merchandise or inputs. 0–99. */
  readonly costoPct: number;
  /** Days open in the month, 1–31. */
  readonly dias: number;
  /** A normal day's sales, in centavos. */
  readonly ventaDia: Money;
}

export interface Equilibrio {
  /** Sales a month that pay the fixed costs, rounded up to the peso. Centavos. */
  readonly ventaMes: Money;
  /** The same, a day, rounded up to the peso. Centavos. */
  readonly ventaDiaMinima: Money;
  /** What the month leaves (positive) or lacks (negative) at `ventaDia`. Centavos. */
  readonly resultadoMes: Money;
  /** The open day whose sales finish paying the fixed costs; null when the month never does. */
  readonly diaPago: number | null;
  /** How much a day falls short of the minimum; 0 when it does not. Centavos. */
  readonly faltaDia: Money;
}

const PESO = 100n;

export function calcularEquilibrio(e: EntradaEquilibrio): Equilibrio {
  exigirMonto('gastosFijos', e.gastosFijos, 0n);
  exigirMonto('ventaDia', e.ventaDia, 0n);
  exigirPorcentaje('costoPct', e.costoPct, 0, 99);
  exigirPorcentaje('dias', e.dias, 1, 31);

  const queda = BigInt(100 - e.costoPct);
  const dias = BigInt(e.dias);
  const ventaMes = ceilDiv(e.gastosFijos * 100n, queda * PESO) * PESO;
  const ventaDiaMinima = ceilDiv(e.gastosFijos * 100n, queda * dias * PESO) * PESO;
  // What each day leaves after merchandise, in hundredths of a centavo, to keep it exact.
  const dejaDia = e.ventaDia * queda;
  const resultadoMes = (dejaDia * dias) / 100n - e.gastosFijos;
  const cubre = e.ventaDia > 0n && resultadoMes >= 0n;
  const diaPago = cubre ? Math.max(1, Number(ceilDiv(e.gastosFijos * 100n, dejaDia))) : null;
  const faltaDia = ventaDiaMinima > e.ventaDia ? ventaDiaMinima - e.ventaDia : 0n;
  return { ventaMes, ventaDiaMinima, resultadoMes, diaPago, faltaDia };
}

export interface MetaEnPiezas {
  /** Pieces of the product that make the daily minimum, rounded up. */
  readonly piezas: number;
  /** Pieces that a normal day's sales come to, rounded down. */
  readonly piezasHoy: number;
  /** piezasHoy − piezas: positive is to spare, negative is short. */
  readonly diferencia: number;
}

/** The daily minimum in pieces of one product, as the caja's ticket counts them. */
export function metaEnPiezas(e: {
  readonly ventaDiaMinima: Money;
  readonly precio: Money;
  readonly ventaDia: Money;
}): MetaEnPiezas {
  if (e.precio <= 0n) throw new EntradaHerramientaError('precio', 'el producto necesita precio');
  exigirMonto('ventaDiaMinima', e.ventaDiaMinima, 0n);
  exigirMonto('ventaDia', e.ventaDia, 0n);
  const piezas = Number(ceilDiv(e.ventaDiaMinima, e.precio));
  const piezasHoy = Number(e.ventaDia / e.precio);
  return { piezas, piezasHoy, diferencia: piezasHoy - piezas };
}
