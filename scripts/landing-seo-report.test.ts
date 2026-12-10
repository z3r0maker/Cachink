/** The Search Console report (L-14): which target searches reach page one. */
import assert from 'node:assert/strict';
import { generateKeyPairSync, createVerify } from 'node:crypto';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'vitest';

import { evaluar, normalizar, objetivoDe } from '../apps/landing/seo/evaluar.js';
import { firmarJwt, leerCredenciales } from '../apps/landing/seo/gsc.js';
import { informe } from '../apps/landing/seo/informe.js';
import { OBJETIVOS } from '../apps/landing/seo/objetivos.js';
import { ROUTES } from '../apps/landing/src/routes.js';

const SITIO = 'https://xangarro.mx';
const HOY = '2027-02-01';
const ABARROTES = {
  busqueda: 'punto de venta para tienda de abarrotes',
  variantes: ['punto de venta abarrotes'],
  pagina: '/punto-de-venta/abarrotes/',
  meta: 10,
  para: '2027-04',
};
const GRATIS = {
  busqueda: 'punto de venta gratis',
  pagina: '/punto-de-venta/',
  meta: 10,
  para: '2027-12',
};
const APP = { busqueda: 'app punto de venta gratis', pagina: '/', meta: 10, para: '2027-12' };
const fila = (query: string, path: string, impressions: number, position: number, clicks = 0) => ({
  keys: [query, `${SITIO}${path}`],
  impressions,
  position,
  clicks,
});

describe('normalizar', () => {
  it('drops accents, capitals, punctuation and extra spaces', () => {
    assert.equal(normalizar('  ¿Cómo hacer un CORTE   de caja? '), 'como hacer un corte de caja');
  });
});

describe('objetivoDe', () => {
  it('matches a variant inside a longer search', () => {
    assert.equal(objetivoDe('mejor punto de venta abarrotes 2027', [ABARROTES]), ABARROTES);
  });

  it('gives the search to the target with the longest phrase', () => {
    assert.equal(objetivoDe('App punto de venta gratis', [GRATIS, APP]), APP);
  });

  it('matches whole words only', () => {
    assert.equal(objetivoDe('punto de ventas gratis', [GRATIS]), null);
  });

  it('returns null when nothing matches', () => {
    assert.equal(objetivoDe('birriamen', [ABARROTES, GRATIS]), null);
  });
});

describe('evaluar', () => {
  it('weights the position by impressions and compares it with the window before', () => {
    const ahora = [
      fila('punto de venta abarrotes', '/punto-de-venta/abarrotes/', 30, 8, 2),
      fila('punto de venta para tienda de abarrotes', '/punto-de-venta/abarrotes/', 10, 12, 1),
    ];
    const antes = [fila('punto de venta abarrotes', '/punto-de-venta/abarrotes/', 10, 15)];
    const [r] = evaluar([ABARROTES], ahora, antes, HOY).resultados;
    assert.equal(r.impresiones, 40);
    assert.equal(r.clics, 3);
    assert.equal(r.posicion, 9);
    assert.equal(r.cambio, 6);
    assert.equal(r.grupo, 'primera');
    assert.equal(r.estado, 'cumple');
    assert.equal(r.paginaCorrecta, true);
  });

  it('marks a target Google never showed as not seen', () => {
    const [r] = evaluar([ABARROTES], [], [], HOY).resultados;
    assert.equal(r.grupo, 'sin-ver');
    assert.equal(r.posicion, null);
    assert.equal(r.cambio, null);
    assert.equal(r.estado, 'en-curso');
  });

  it('flags another page of ours ranking for the target', () => {
    const ahora = [fila('punto de venta abarrotes', '/punto-de-venta/', 20, 14)];
    const [r] = evaluar([ABARROTES], ahora, [], HOY).resultados;
    assert.equal(r.grupo, 'segunda');
    assert.equal(r.paginaQueSale, '/punto-de-venta/');
    assert.equal(r.paginaCorrecta, false);
  });

  it('marks a target past its month and short of its goal as overdue', () => {
    const ahora = [fila('punto de venta abarrotes', '/punto-de-venta/abarrotes/', 5, 31)];
    const [r] = evaluar([ABARROTES], ahora, [], '2027-05-01').resultados;
    assert.equal(r.grupo, 'lejos');
    assert.equal(r.estado, 'vencida');
  });

  it('lists the searches no target covers, most seen first', () => {
    const ahora = [
      fila('birriamen', '/', 5, 4),
      fila('mi changarro', '/', 9, 60),
      fila('birriamen', '/', 2, 6),
    ];
    const { sueltas } = evaluar([ABARROTES], ahora, [], HOY);
    assert.deepEqual(
      sueltas.map((s) => [s.busqueda, s.impresiones]),
      [
        ['mi changarro', 9],
        ['birriamen', 7],
      ],
    );
  });
});

describe('informe', () => {
  it('counts the targets on page one and names a wrong page', () => {
    const ahora = [fila('punto de venta abarrotes', '/punto-de-venta/', 20, 7)];
    const texto = informe(evaluar([ABARROTES, GRATIS], ahora, [], HOY), {
      desde: '2027-01-01',
      hasta: '2027-01-28',
    });
    assert.match(texto, /1 de 2 búsquedas en la primera página/);
    assert.match(texto, /sale \/punto-de-venta\//);
  });
});

describe('OBJETIVOS', () => {
  const indexables = new Set(ROUTES.filter((r) => r.index !== false).map((r) => r.path));

  it('points every target at an indexable page of the site', () => {
    for (const o of OBJETIVOS) assert.ok(indexables.has(o.pagina), `${o.busqueda}: ${o.pagina}`);
  });

  it('gives every target a goal position and a month', () => {
    for (const o of OBJETIVOS) {
      assert.ok(Number.isInteger(o.meta) && o.meta >= 1 && o.meta <= 100, o.busqueda);
      assert.match(o.para, /^\d{4}-(0[1-9]|1[0-2])$/, o.busqueda);
    }
  });

  it('never gives one phrase to two targets', () => {
    const frases = OBJETIVOS.flatMap((o) => [o.busqueda, ...(o.variantes ?? [])].map(normalizar));
    assert.equal(new Set(frases).size, frases.length);
  });
});

describe('gsc', () => {
  it('signs a token Google can verify with the account public key', () => {
    const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
    const pem = privateKey.export({ type: 'pkcs8', format: 'pem' }).toString();
    const jwt = firmarJwt(
      { client_email: 'lector@x.iam.gserviceaccount.com', private_key: pem },
      1_000,
    );
    const [cabecera, cuerpo, firma] = jwt.split('.');
    const claims = JSON.parse(Buffer.from(cuerpo, 'base64url').toString());
    assert.equal(claims.iss, 'lector@x.iam.gserviceaccount.com');
    assert.equal(claims.exp - claims.iat, 3600);
    const v = createVerify('RSA-SHA256').update(`${cabecera}.${cuerpo}`);
    assert.ok(v.verify(publicKey, Buffer.from(firma, 'base64url')));
  });

  it('sends whoever has no saved credential to seo:login', () => {
    assert.throws(() => leerCredenciales({}, '/no/existe/gsc.json'), {
      code: 'SEO_SIN_CREDENCIALES',
      message: /pnpm seo:login/,
    });
  });

  it('refuses a file that is not a service account key', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seo-'));
    const ruta = join(dir, 'clave.json');
    writeFileSync(ruta, JSON.stringify({ client_email: 'x@y' }));
    assert.throws(() => leerCredenciales({ GSC_CREDENCIALES: ruta }), {
      code: 'SEO_CREDENCIALES_INVALIDAS',
    });
  });

  it('prefers GSC_CREDENCIALES to the default path', () => {
    assert.throws(() => leerCredenciales({ GSC_CREDENCIALES: '/no/existe.json' }), {
      message: /\/no\/existe\.json/,
    });
  });

  it('refuses a file that is not JSON', () => {
    const ruta = join(mkdtempSync(join(tmpdir(), 'seo-')), 'roto.json');
    writeFileSync(ruta, '{roto');
    assert.throws(() => leerCredenciales({ GSC_CREDENCIALES: ruta }), {
      code: 'SEO_CREDENCIALES_INVALIDAS',
    });
  });
});
