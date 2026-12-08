import assert from 'node:assert/strict';
import { describe, it } from 'vitest';

import { calcularPrecio } from '../../src/herramientas/precio.js';
import { EntradaHerramientaError } from '../../src/herramientas/errors.js';

describe('calcularPrecio', () => {
  it('divides the cost by what is left, and rounds the counter price up to the half peso', () => {
    const r = calcularPrecio({ costo: 1_200n, margenPct: 30 });
    assert.equal(r.exacto, 1_714n); // $12 ÷ 0.70 = $17.142…
    assert.equal(r.mostrador, 1_750n);
    assert.equal(r.ganancia, 550n);
    assert.equal(r.margenRealPct, 31); // 5.50 ÷ 17.50 = 31.4 %
    assert.equal(r.surtirDecimos, 69); // of every $10, $6.90 restocks
    assert.equal(r.piezasPara1000, 182); // $1,000 ÷ $5.50 = 181.8
  });

  it('shows what adding the margin to the cost really leaves', () => {
    const r = calcularPrecio({ costo: 1_200n, margenPct: 30 });
    assert.equal(r.trampa, 1_560n); // $12 + 30 %
    assert.equal(r.trampaPct, 23); // 3.60 ÷ 15.60
  });

  it('keeps a price already on the half peso', () => {
    const r = calcularPrecio({ costo: 3_500n, margenPct: 30 });
    assert.equal(r.exacto, 5_000n);
    assert.equal(r.mostrador, 5_000n);
    assert.equal(r.margenRealPct, 30);
  });

  it('has no piece count when the price leaves nothing', () => {
    const r = calcularPrecio({ costo: 1_000n, margenPct: 0 });
    assert.equal(r.mostrador, 1_000n);
    assert.equal(r.ganancia, 0n);
    assert.equal(r.piezasPara1000, null);
  });

  it('rejects a product that costs nothing', () => {
    assert.throws(() => calcularPrecio({ costo: 0n, margenPct: 30 }), EntradaHerramientaError);
  });

  it('rejects a margin of the whole price', () => {
    assert.throws(() => calcularPrecio({ costo: 1_200n, margenPct: 100 }), EntradaHerramientaError);
  });

  it('rejects a negative or fractional margin', () => {
    assert.throws(() => calcularPrecio({ costo: 1_200n, margenPct: -5 }), EntradaHerramientaError);
    assert.throws(
      () => calcularPrecio({ costo: 1_200n, margenPct: 30.5 }),
      EntradaHerramientaError,
    );
  });
});
