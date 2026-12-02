/**
 * The landing while charging is closed (ADR-165, X-12): the paid plans stay on
 * the page with «Pronto» and cannot be bought, and a store whose listing is
 * not public links nowhere. One constant and one list decide both, so these
 * tests read the modules the page is built from.
 */
import assert from 'node:assert/strict';
import { describe, it } from 'vitest';

import { FAQ_ITEMS } from '../apps/landing/landing/copy.jsx';
import {
  AVISO_CERRADO,
  COBRO_ABIERTO,
  DISPONIBLE,
  PLANES,
  SELLO,
  esPronto,
  notaPago,
  signupUrl,
} from '../apps/landing/landing/planes.js';
import {
  TIENDAS,
  etiquetaApp,
  fraseApps,
  ligaValida,
  resumenApps,
} from '../apps/landing/landing/tiendas.js';
import { ROUTES } from '../apps/landing/src/routes.js';
import { structuredData } from '../apps/landing/src/structured-data.js';

const tienda = (id: string, url: string | null) => ({ ...TIENDAS.find((t) => t.id === id)!, url });
const SOLO_APPLE = [
  tienda('app-store', 'https://apps.apple.com/mx/app/id6836591900'),
  tienda('google-play', null),
];
const LAS_DOS = [
  tienda('app-store', 'https://apps.apple.com/mx/app/id6836591900'),
  tienda('google-play', 'https://play.google.com/store/apps/details?id=mx.xangarro.mobile'),
];

describe('the paid plans while charging is closed', () => {
  it('the launch ships closed', () => {
    assert.equal(COBRO_ABIERTO, false, 'opening is X-13’s change, with the portal’s BILLING_OPEN');
  });

  it('every paid plan is «Pronto» and the free one is not', () => {
    assert.deepEqual(
      PLANES.map((p) => [p.id, esPronto(p)]),
      [
        ['xangarrito', false],
        ['xangarro', true],
        ['xangarrote', true],
      ],
    );
  });

  it('a plan that cannot be bought is stamped and says so in words that promise no date', () => {
    assert.equal(SELLO, 'Próximamente');
    assert.equal(AVISO_CERRADO, 'Todavía no se puede contratar. Te avisamos cuando abra.');
    assert.equal(DISPONIBLE, 'Disponible hoy');
    assert.doesNotMatch(`${SELLO} ${AVISO_CERRADO}`, /\d|—|beta/i);
  });

  it('the home page refuses to publish a link to a paid plan’s signup, and only those', () => {
    const home = ROUTES.find((r) => r.path === '/')!;
    // Compared whole, not searched: a substring test on a URL reads to CodeQL as a URL check.
    const sinLiga = (home.absent ?? []).filter((texto: string) => texto.startsWith('href='));
    assert.deepEqual(sinLiga, [
      `href="${signupUrl('xangarro')}"`,
      `href="${signupUrl('xangarrote')}"`,
    ]);
  });

  it('no plan promises how to pay, and no feature is labelled as coming (ADR-117)', () => {
    assert.equal(notaPago, 'Los planes de pago abren pronto.');
    const rasgos = PLANES.flatMap((p) => p.features);
    assert.deepEqual(
      rasgos.filter((f) => /pr[oó]ximamente|pronto/i.test(f)),
      [],
    );
  });

  it('search engines are not told a paid plan is in stock', () => {
    const app = structuredData['@graph'].find(
      (n: { '@type': string }) => n['@type'] === 'SoftwareApplication',
    );
    const disponibles = app.offers
      .filter((o: { availability?: string }) => o.availability !== undefined)
      .map((o: { name: string }) => o.name);
    assert.deepEqual(disponibles, ['Xangarrito']);
    assert.equal(app.offers.length, 3, 'the paid plans are still listed, with their prices');
  });

  it('the price question says the paid plans open soon, not that you can switch today', () => {
    const cuesta = FAQ_ITEMS.find((f) => f.q === '¿Cuánto cuesta Xangarro?')!.a;
    assert.match(cuesta, /abren pronto/);
    assert.match(cuesta, /\$199 MXN/);
    assert.doesNotMatch(cuesta, /cambias de plan cuando quieras/);
  });
});

describe('the stores', () => {
  it('today neither listing is public, so neither links anywhere', () => {
    assert.deepEqual(
      TIENDAS.map((t) => [t.id, t.url]),
      [
        ['app-store', null],
        ['google-play', null],
      ],
    );
    assert.equal(etiquetaApp(), 'Próximamente');
    assert.match(fraseApps(), /llegan muy pronto a App Store y Google Play/);
  });

  it('every link on the page is its own store’s https address', () => {
    for (const t of [...TIENDAS, ...SOLO_APPLE, ...LAS_DOS]) assert.ok(ligaValida(t), t.id);
  });

  it('refuses a link that is not the store’s own', () => {
    assert.equal(ligaValida(tienda('app-store', 'http://apps.apple.com/mx/app/id1')), false);
    assert.equal(ligaValida(tienda('app-store', 'https://play.google.com/store/apps')), false);
    assert.equal(ligaValida(tienda('google-play', 'https://xangarro.mx/descarga')), false);
    assert.equal(ligaValida(tienda('google-play', 'pronto')), false);
  });

  it('the day the App Store listing resolves, only its badge turns on', () => {
    assert.equal(etiquetaApp(SOLO_APPLE), 'iPhone y iPad · hoy');
    assert.match(fraseApps(SOLO_APPLE), /ya está en el App Store/);
    assert.match(fraseApps(SOLO_APPLE), /Android llega muy pronto a Google Play/);
    assert.match(resumenApps(SOLO_APPLE), /Android próximamente/);
  });

  it('with both public, nothing says «próximamente» any more', () => {
    assert.equal(etiquetaApp(LAS_DOS), 'Hoy');
    for (const texto of [fraseApps(LAS_DOS), resumenApps(LAS_DOS)]) {
      assert.doesNotMatch(texto, /pr[oó]ximamente|pronto/i);
    }
  });
});
