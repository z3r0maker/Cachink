import assert from 'node:assert/strict';
import { describe, it } from 'vitest';

import { calcularEquilibrio, metaEnPiezas } from '../../src/herramientas/equilibrio.js';
import { EntradaHerramientaError } from '../../src/herramientas/errors.js';

const BASE = { gastosFijos: 1_800_000n, costoPct: 60, dias: 26, ventaDia: 240_000n };

describe('calcularEquilibrio', () => {
  it('says what to sell a month and a day, and the day the fixed costs are paid', () => {
    const r = calcularEquilibrio(BASE);
    assert.equal(r.ventaMes, 4_500_000n); // $45,000: $18,000 ÷ 40 %
    assert.equal(r.ventaDiaMinima, 173_100n); // $1,730.77 rounded up to $1,731
    assert.equal(r.resultadoMes, 696_000n); // $2,400 × 40 % × 26 − $18,000
    assert.equal(r.diaPago, 19); // $18,000 ÷ $960 = 18.75
    assert.equal(r.faltaDia, 0n);
  });

  it('has no day of payment when the month does not cover the fixed costs', () => {
    const r = calcularEquilibrio({ ...BASE, ventaDia: 150_000n });
    assert.equal(r.resultadoMes, -240_000n);
    assert.equal(r.diaPago, null);
    assert.equal(r.faltaDia, 23_100n); // $1,731 − $1,500
  });

  it('breaks even on the last day when the month covers the costs exactly', () => {
    const r = calcularEquilibrio({
      gastosFijos: 100_000n,
      costoPct: 0,
      dias: 10,
      ventaDia: 10_000n,
    });
    assert.equal(r.resultadoMes, 0n);
    assert.equal(r.diaPago, 10);
  });

  it('treats a day with no sales as a month that loses all the fixed costs', () => {
    const r = calcularEquilibrio({ ...BASE, ventaDia: 0n });
    assert.equal(r.resultadoMes, -1_800_000n);
    assert.equal(r.diaPago, null);
  });

  it('rejects a cost that takes the whole sale', () => {
    assert.throws(() => calcularEquilibrio({ ...BASE, costoPct: 100 }), EntradaHerramientaError);
  });

  it('rejects a percentage that is not a whole number', () => {
    assert.throws(() => calcularEquilibrio({ ...BASE, costoPct: 60.5 }), EntradaHerramientaError);
  });

  it('rejects a month with no open days or more than 31', () => {
    assert.throws(() => calcularEquilibrio({ ...BASE, dias: 0 }), EntradaHerramientaError);
    assert.throws(() => calcularEquilibrio({ ...BASE, dias: 32 }), EntradaHerramientaError);
  });

  it('rejects negative money', () => {
    assert.throws(
      () => calcularEquilibrio({ ...BASE, gastosFijos: -1n }),
      (e: unknown) => e instanceof EntradaHerramientaError && e.code === 'ENTRADA_INVALIDA',
    );
    assert.throws(() => calcularEquilibrio({ ...BASE, ventaDia: -1n }), EntradaHerramientaError);
  });
});

describe('metaEnPiezas', () => {
  it('turns the daily minimum into pieces of one product', () => {
    const r = metaEnPiezas({ ventaDiaMinima: 173_100n, precio: 5_500n, ventaDia: 240_000n });
    assert.equal(r.piezas, 32); // $1,731 ÷ $55 = 31.5
    assert.equal(r.piezasHoy, 43); // $2,400 ÷ $55 = 43.6
    assert.equal(r.diferencia, 11);
  });

  it('gives a negative difference when the day falls short', () => {
    const r = metaEnPiezas({ ventaDiaMinima: 173_100n, precio: 5_500n, ventaDia: 100_000n });
    assert.equal(r.piezasHoy, 18);
    assert.equal(r.diferencia, -14);
  });

  it('rejects a product with no price', () => {
    assert.throws(
      () => metaEnPiezas({ ventaDiaMinima: 173_100n, precio: 0n, ventaDia: 0n }),
      EntradaHerramientaError,
    );
  });

  it('rejects negative sales', () => {
    assert.throws(
      () => metaEnPiezas({ ventaDiaMinima: 173_100n, precio: 5_500n, ventaDia: -5n }),
      EntradaHerramientaError,
    );
  });
});
