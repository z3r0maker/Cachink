/** The change log (L-14): whether each change to the site moved its pages in Google. */
import assert from 'node:assert/strict';
import { describe, it } from 'vitest';

import { CAMBIOS } from '../apps/landing/seo/cambios.js';
import {
  lecturaDe,
  medirCambio,
  seccionCambios,
  totalDePaginas,
  ventanasDeCambio,
  vigentes,
} from '../apps/landing/seo/medir-cambios.js';
import { ROUTES } from '../apps/landing/src/routes.js';

const dia = (f: string) => Date.parse(`${f}T12:00:00Z`);
const fila = (pagina: string, impresiones: number, posicion: number, clics = 0) => ({
  keys: [`https://xangarro.mx${pagina}`],
  impressions: impresiones,
  clicks: clics,
  position: posicion,
});
const GIROS = {
  fecha: '2026-12-10',
  que: 'Páginas por giro',
  paginas: ['/punto-de-venta/abarrotes/', '/punto-de-venta/papelerias/'],
};

describe('ventanasDeCambio', () => {
  it('compares the 28 days before a change with the days after, up to 28', () => {
    const v = ventanasDeCambio('2026-12-10', dia('2027-02-01'));
    assert.deepEqual(v.antes, { desde: '2026-11-12', hasta: '2026-12-09' });
    assert.deepEqual(v.despues, { desde: '2026-12-11', hasta: '2027-01-07' });
    assert.equal(v.dias, 28);
  });

  it('stops the after window where Search Console data ends, three days back', () => {
    const v = ventanasDeCambio('2026-12-10', dia('2026-12-20'));
    assert.deepEqual(v.despues, { desde: '2026-12-11', hasta: '2026-12-17' });
    assert.equal(v.dias, 7);
  });

  it('has no after window while the change is too recent to have data', () => {
    const v = ventanasDeCambio('2026-12-10', dia('2026-12-12'));
    assert.equal(v.despues, null);
    assert.equal(v.dias, 0);
  });
});

describe('vigentes', () => {
  it('keeps the changes of the last 90 days, newest first', () => {
    const viejo = { ...GIROS, fecha: '2026-08-01' };
    const medio = { ...GIROS, fecha: '2026-12-01' };
    const lista = vigentes([viejo, GIROS, medio], dia('2026-12-20'));
    assert.deepEqual(
      lista.map((c) => c.fecha),
      ['2026-12-10', '2026-12-01'],
    );
  });

  it('leaves out a change dated in the future', () => {
    assert.deepEqual(vigentes([{ ...GIROS, fecha: '2027-01-05' }], dia('2026-12-20')), []);
  });
});

describe('totalDePaginas', () => {
  it("adds up only the change's pages, the position weighted by impressions", () => {
    const filas = [
      fila('/punto-de-venta/abarrotes/', 30, 10, 2),
      fila('/punto-de-venta/papelerias/', 10, 30),
      fila('/', 500, 5, 40),
    ];
    const t = totalDePaginas(filas, GIROS.paginas);
    assert.equal(t.impresiones, 40);
    assert.equal(t.clics, 2);
    assert.equal(t.posicion, 15);
  });

  it('has no position when the pages had no impressions', () => {
    assert.deepEqual(totalDePaginas([], GIROS.paginas), {
      impresiones: 0,
      clics: 0,
      posicion: null,
    });
  });
});

describe('medirCambio and lecturaDe', () => {
  const ventanas = ventanasDeCambio('2026-12-10', dia('2027-02-01'));
  const antes = [fila('/punto-de-venta/abarrotes/', 28, 40)];
  const despues = [fila('/punto-de-venta/abarrotes/', 280, 12, 3)];
  const ambas = new Map([
    ['/punto-de-venta/abarrotes/', '2026-12-10T20:49:00Z'],
    ['/punto-de-venta/papelerias/', '2026-12-12T08:00:00Z'],
  ]);

  it('counts the pages Google crawled on or after the change', () => {
    const una = new Map([...ambas, ['/punto-de-venta/papelerias/', '2026-12-01T00:00:00Z']]);
    assert.equal(medirCambio(GIROS, ventanas, antes, despues, ambas).rastreadas, 2);
    assert.equal(medirCambio(GIROS, ventanas, antes, despues, una).rastreadas, 1);
  });

  it('reads a rise in impressions or position as an improvement', () => {
    assert.equal(lecturaDe(medirCambio(GIROS, ventanas, antes, despues, ambas)), 'mejora');
  });

  it('reads a fall as worse', () => {
    assert.equal(lecturaDe(medirCambio(GIROS, ventanas, despues, antes, ambas)), 'empeora');
  });

  it('waits while a page has not been crawled since the change', () => {
    const sinRastreo = new Map([['/punto-de-venta/abarrotes/', '2026-12-10T20:49:00Z']]);
    const m = medirCambio(GIROS, ventanas, antes, despues, sinRastreo);
    assert.equal(lecturaDe(m), 'esperando rastreo');
  });

  it('calls it early with fewer than 14 days measured', () => {
    const pronto = ventanasDeCambio('2026-12-10', dia('2026-12-20'));
    assert.equal(lecturaDe(medirCambio(GIROS, pronto, antes, despues, ambas)), 'pronto');
  });

  it('sees no clear change when the figures barely move', () => {
    assert.equal(lecturaDe(medirCambio(GIROS, ventanas, antes, antes, ambas)), 'sin cambio claro');
  });
});

describe('seccionCambios', () => {
  it('writes one row per change, impressions per day before and after', () => {
    const ventanas = ventanasDeCambio('2026-12-10', dia('2027-02-01'));
    const m = medirCambio(
      GIROS,
      ventanas,
      [fila('/punto-de-venta/abarrotes/', 28, 40)],
      [fila('/punto-de-venta/abarrotes/', 280, 12, 3)],
      new Map(GIROS.paginas.map((p) => [p, '2026-12-11T00:00:00Z'])),
    );
    const texto = seccionCambios([m]).join('\n');
    assert.match(texto, /## Cambios recientes/);
    assert.match(
      texto,
      /\| 2026-12-10 \| Páginas por giro \| 2 de 2 \| 28 \| 1\.0 → 10\.0 \| 0 → 3 \| 40\.0 → 12\.0 \| mejora \|/,
    );
  });

  it('writes nothing when no change is recent', () => {
    assert.deepEqual(seccionCambios([]), []);
  });

  it('says «sin datos» for a position with no impressions', () => {
    const v = ventanasDeCambio('2026-12-10', dia('2026-12-12'));
    const texto = seccionCambios([medirCambio(GIROS, v, [], [], new Map())]).join('\n');
    assert.match(texto, /sin datos → sin datos/);
  });
});

describe('CAMBIOS', () => {
  const indexables = new Set(ROUTES.filter((r) => r.index !== false).map((r) => r.path));

  it('dates every change and names what changed', () => {
    for (const c of CAMBIOS) {
      assert.match(c.fecha, /^\d{4}-\d{2}-\d{2}$/, c.que);
      assert.ok(c.que.length > 0);
    }
  });

  it('points every change at indexable pages of the site', () => {
    for (const c of CAMBIOS) {
      assert.ok(c.paginas.length > 0, c.que);
      for (const p of c.paginas) assert.ok(indexables.has(p), `${c.que}: ${p}`);
    }
  });

  it('keeps the log in date order, oldest first', () => {
    const fechas = CAMBIOS.map((c) => c.fecha);
    assert.deepEqual(fechas, [...fechas].sort());
  });
});
