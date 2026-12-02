/**
 * Snapshot tests for every template (B-14 acceptance): the HTML and its
 * plain-text alternative are pinned, and the lines that matter are asserted
 * so a snapshot update cannot quietly drop them.
 */
import assert from 'node:assert/strict';
import { describe, expect, it } from 'vitest';

import {
  pesos,
  renderActivationCodeEmail,
  renderEmailConfirmationEmail,
  renderFacturaIssuedEmail,
  renderGenericNoticeEmail,
  renderPaymentFailedEmail,
  renderWelcomeEmail,
  renderMagicLinkEmail,
  renderPasswordResetEmail,
  renderStaffDigestEmail,
  renderTrialEmail,
  renderUsageThresholdEmail,
} from '../src/index.js';

const SUSCRIPCION = 'https://portal.xangarro.mx/suscripcion';
const TRIAL_END = '2026-09-21T03:00:00.000Z'; // 20 Sep, 21:00 in Mexico City

describe('trial emails (N-01)', () => {
  it('day 11: ending in 3 days, card or SPEI, prices + IVA', async () => {
    const e = await renderTrialEmail({
      stage: 'ending',
      plan: 'xangarro',
      trialEnd: TRIAL_END,
      subscriptionUrl: SUSCRIPCION,
      name: 'Tacos Don Pepe',
    });
    assert.equal(e.subject, 'Tu prueba termina en 3 días');
    assert.match(e.text, /20 de septiembre de 2026/);
    assert.match(e.text, /SPEI/);
    assert.match(e.text, /\$199 \+ IVA al mes/);
    assert.match(e.html, /href="https:\/\/portal\.xangarro\.mx\/suscripcion"/);
    expect(e).toMatchSnapshot();
  });

  it('day 14: ended, the business fell to Xangarrito and keeps its data', async () => {
    const e = await renderTrialEmail({
      stage: 'ended',
      plan: 'xangarrote',
      trialEnd: TRIAL_END,
      subscriptionUrl: SUSCRIPCION,
      name: null,
    });
    assert.equal(e.subject, 'Tu prueba terminó: tu negocio sigue en Xangarrito');
    assert.match(e.text, /Xangarrito/);
    assert.match(e.text, /\$399 \+ IVA al mes/);
    expect(e).toMatchSnapshot();
  });
});

describe('usage threshold (N-03)', () => {
  it.each([80, 100] as const)('%i %% is celebratory, lists prices + IVA', async (threshold) => {
    const e = await renderUsageThresholdEmail({
      threshold,
      metric: 'transactions',
      used: threshold === 80 ? 1_200 : 1_500,
      limit: 1_500,
      plansUrl: SUSCRIPCION,
      name: 'Tacos Don Pepe',
      cobroAbierto: true,
    });
    assert.match(e.subject, /creciendo/);
    assert.doesNotMatch(e.text, /bloque|suspend|multa|penal/i);
    assert.match(e.text, /IVA/);
    assert.match(e.text, /Xangarrote: \$399 \+ IVA/);
    expect(e).toMatchSnapshot();
  });

  /** ADR-165: while charging is closed there is no plan to change to. */
  const cerrado = (over: { threshold: 80 | 100; metric: 'transactions' | 'activeProducts' }) =>
    renderUsageThresholdEmail({
      ...over,
      used: over.threshold === 80 ? 240 : 300,
      limit: 300,
      plansUrl: SUSCRIPCION,
      name: 'Tacos Don Pepe',
      cobroAbierto: false,
    });

  it.each([80, 100] as const)(
    'at %i percent, closed: the bigger plans open soon and there is nothing to change to',
    async (threshold) => {
      const e = await cerrado({ threshold, metric: 'transactions' });
      assert.match(e.text, /Los planes con más espacio abren pronto/);
      assert.doesNotMatch(e.text, /cambiar de plan cuando quieras/);
      assert.doesNotMatch(e.text, /antes de pagar/);
      // The prices stay: the plans are visible, only not for sale.
      assert.match(e.text, /Xangarro: \$199 \+ IVA/);
      // The plans page is where «Avísame» lives. Matched by its path: a substring
      // test on a whole URL reads to CodeQL as a URL check that can be bypassed.
      assert.match(e.text, /\/suscripcion\b/);
      // Movements are never blocked, so nobody is asked to write in.
      assert.doesNotMatch(e.text, /Ya no te caben tus productos/);
      assert.doesNotMatch(e.text, /bloque|suspend|multa|penal|beta/i);
      expect(e).toMatchSnapshot();
    },
  );

  it('at the product cap, closed, the owner is asked to reply: it is the one limit that stops them', async () => {
    const e = await cerrado({ threshold: 100, metric: 'activeProducts' });
    assert.match(e.text, /300 de 300 productos activos/);
    assert.match(
      e.text,
      /¿Ya no te caben tus productos\? Responde a este correo y lo vemos contigo/,
    );
    expect(e).toMatchSnapshot();
  });

  it('at 80 % of products, closed, nobody is asked to write in yet', async () => {
    const e = await cerrado({ threshold: 80, metric: 'activeProducts' });
    assert.doesNotMatch(e.text, /Ya no te caben tus productos/);
  });

  it('open, the product cap offers the plan change and no reply', async () => {
    const e = await renderUsageThresholdEmail({
      threshold: 100,
      metric: 'activeProducts',
      used: 50,
      limit: 50,
      plansUrl: SUSCRIPCION,
      name: null,
      cobroAbierto: true,
    });
    assert.match(e.text, /puedes cambiar de plan cuando quieras/);
    assert.doesNotMatch(e.text, /Ya no te caben tus productos|abren pronto/);
  });
});

describe('auth links (ADR-080)', () => {
  it('password reset carries the link, its lifetime and a fallback', async () => {
    const url = 'https://portal.xangarro.mx/restablecer?t=abc';
    const e = await renderPasswordResetEmail({ url, expiresInMinutes: 30 });
    assert.equal(e.subject, 'Restablece tu contraseña de Xangarro');
    assert.match(e.text, /30 minutos/);
    assert.ok(e.text.includes(url));
    expect(e).toMatchSnapshot();
  });

  it('magic link', async () => {
    const url = 'https://portal.xangarro.mx/entrar?t=xyz';
    const e = await renderMagicLinkEmail({ url, expiresInMinutes: 15 });
    assert.equal(e.subject, 'Tu enlace para entrar a Xangarro');
    assert.ok(e.html.includes(url));
    expect(e).toMatchSnapshot();
  });
});

describe('email confirmation (N-83, board SgCorreo)', () => {
  const url = 'https://portal.xangarro.mx/signup/confirmar?token=abc';
  const base = { url, expiresInHours: 24, nombreNegocio: 'Taquería Don Pedro' } as const;

  it('greets by name, names the business, carries the link and its lifetime', async () => {
    const e = await renderEmailConfirmationEmail({ ...base, name: 'Pedro' });
    assert.equal(e.subject, 'Confirma tu correo de Xangarro');
    assert.match(e.text, /Hola, Pedro:/);
    assert.match(e.text, /Creaste una cuenta de Xangarro para Taquería Don Pedro\./);
    assert.match(e.text, /una sola vez durante 24 horas/);
    assert.match(e.html, /Confirmar mi correo/);
    // The link has one parameter, so nothing in it is HTML-escaped: it appears as written.
    assert.ok(e.html.includes(url));
    expect(e).toMatchSnapshot();
  });

  it('says what to do when the reader did not create the account', async () => {
    const e = await renderEmailConfirmationEmail({ ...base, name: 'Pedro' });
    assert.match(e.text, /Si no creaste esta cuenta, ignora este correo/);
    assert.match(e.text, /sin confirmar, nadie puede entrar con tu dirección/);
    assert.match(e.text, /alguien creó una cuenta de Xangarro con esta dirección/);
  });

  it('greets without a name when the person gave none', async () => {
    const e = await renderEmailConfirmationEmail({ ...base, name: null });
    assert.match(e.text, /Hola:/);
    assert.doesNotMatch(e.text, /Hola, /);
  });

  it('keeps the plain-text fallback link for when the button does not work', async () => {
    const e = await renderEmailConfirmationEmail({ ...base, name: null });
    assert.match(e.text, /Si el botón no funciona, copia este enlace en tu navegador/);
    assert.ok(e.text.includes(url));
    assert.doesNotMatch(e.text, /—/, 'no em dash in copy');
  });
});

describe('staff digest (N-10)', () => {
  it('renders sections with links, urgent tags, empty lines and notes', async () => {
    const e = await renderStaffDigestEmail({
      subject: 'Xangarro · Resumen del 17 sep — 1 nuevo · 1 urgente',
      sections: [
        {
          title: 'Nuevos · Soporte (1)',
          empty: null,
          lines: [
            { label: 'No sincroniza', href: 'https://admin.xangarro.mx/inbox/i1', urgent: true },
          ],
          note: null,
        },
        { title: 'Urgentes abiertos (0)', empty: 'Ningún urgente abierto.', lines: [], note: null },
        {
          title: 'Rechazos (24 h): 2',
          empty: null,
          lines: [{ label: 'FK_PRODUCT_MISSING: 2' }],
          note: 'Revisa el detalle en Studio.',
        },
      ],
    });
    assert.match(e.text, /URGENTE/);
    assert.match(e.text, /Ningún urgente abierto/);
    assert.match(e.html, /href="https:\/\/admin\.xangarro\.mx\/inbox\/i1"/);
    expect(e).toMatchSnapshot();
  });
});

describe('generic notice', () => {
  it('escapes text and renders an optional CTA', async () => {
    const e = await renderGenericNoticeEmail({
      subject: 'Recibimos tu solicitud ARCO',
      preview: 'Te respondemos en 20 días hábiles.',
      paragraphs: ['Hola:', 'Recibimos tu solicitud <b>ARCO</b>.'],
      cta: { label: 'Ver solicitud', href: 'https://portal.xangarro.mx/privacidad' },
      reason: 'Recibes este correo porque hiciste una solicitud ARCO.',
    });
    assert.ok(e.html.includes('&lt;b&gt;ARCO&lt;/b&gt;'));
    assert.ok(!e.html.includes('<b>ARCO</b>'));
    expect(e).toMatchSnapshot();
  });

  it('renders without a CTA', async () => {
    const e = await renderGenericNoticeEmail({
      subject: 'Aviso',
      preview: 'Aviso',
      paragraphs: ['Solo texto.'],
    });
    const links = [...e.html.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(
      links,
      ['https://xangarro.mx/privacidad/', 'https://xangarro.mx/terminos/'],
      'only the footer links: no button',
    );
  });
});

describe('pesos', () => {
  it('shows whole pesos without decimals and fractions with two', () => {
    assert.equal(pesos(19_900), '$199');
    assert.equal(pesos(199_000), '$1,990');
    assert.equal(pesos(23_084), '$230.84');
  });
});

describe('activation code email (P-06)', () => {
  it('carries the code, the business and the single-use window', async () => {
    const e = await renderActivationCodeEmail({
      code: 'K7M3DQ9P',
      negocio: 'Taquería Don Pedro',
      expiresInHours: 47,
    });
    assert.equal(e.subject, 'Tu código para conectar una caja a Taquería Don Pedro');
    assert.match(e.text, /K7M3DQ9P/);
    assert.match(e.text, /vence en 47 horas/);
    assert.match(e.text, /una sola vez/);
    expect(e).toMatchSnapshot();
  });
});

describe('payment failed (B-10 step 3, B-14)', () => {
  it('names the plan, the grace deadline, both ways to pay, and what a lapse means', async () => {
    const e = await renderPaymentFailedEmail({
      plan: 'xangarro',
      graceUntil: '2026-09-25T03:00:00.000Z', // 24 Sep, 21:00 in Mexico City
      subscriptionUrl: SUSCRIPCION,
      name: 'Tacos Don Pepe',
    });
    assert.equal(e.subject, 'No pudimos cobrar tu suscripción a Xangarro');
    assert.match(e.text, /24 de septiembre de 2026/);
    assert.match(e.text, /SPEI/);
    assert.match(e.text, /Xangarrito/);
    assert.match(e.text, /\$199 \+ IVA al mes/);
    assert.match(e.html, /href="https:\/\/portal\.xangarro\.mx\/suscripcion"/);
    expect(e).toMatchSnapshot();
  });
});

describe('welcome (B-14)', () => {
  it('greets by name, names the business, lists the three steps, links the checklist', async () => {
    const e = await renderWelcomeEmail({
      name: 'Pedro',
      nombreNegocio: 'Taquería Don Pedro',
      comoEmpiezoUrl: 'https://portal.xangarro.mx/como-empiezo',
    });
    assert.equal(e.subject, 'Taquería Don Pedro ya está en Xangarro');
    assert.match(e.text, /Hola, Pedro:/);
    assert.match(e.text, /1\. Agrega tus productos/);
    assert.match(e.text, /3\. Registra tu primera venta/);
    assert.doesNotMatch(e.text, /\$\d/, 'no prices: the welcome sells nothing');
    assert.match(e.html, /href="https:\/\/portal\.xangarro\.mx\/como-empiezo"/);
    expect(e).toMatchSnapshot();
  });
});

describe('factura issued (B-14, N-33)', () => {
  it('states amount, payment date and folio fiscal, links the facturas page, attaches nothing', async () => {
    const e = await renderFacturaIssuedEmail({
      name: null,
      uuid: '6A1B2C3D-4E5F-4A6B-8C7D-9E0F1A2B3C4D',
      totalCentavos: 23_084,
      paidAt: '2026-09-21T03:00:00.000Z',
      facturasUrl: SUSCRIPCION,
    });
    assert.equal(e.subject, 'Tu factura de Xangarro está lista');
    assert.match(e.text, /\$230\.84/);
    assert.match(e.text, /20 de septiembre de 2026/);
    assert.match(e.text, /6A1B2C3D-4E5F-4A6B-8C7D-9E0F1A2B3C4D/);
    assert.match(e.text, /^Hola:/m);
    expect(e).toMatchSnapshot();
  });
});
