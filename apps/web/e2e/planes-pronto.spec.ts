import { expect, test } from './test';

import { mintTenant, signIn, type Tenant } from './tenant';

/**
 * ADR-165, X-12: the portal with charging closed, which is how it launches.
 * Xangarro and Xangarrote stay on screen with their prices, read «Pronto» and
 * cannot be bought; the owner's one action is «Avísame cuando abra», which
 * leaves a row the screen reads back.
 *
 * Runs in the `cobro-cerrado` project, against the server that has no
 * `BILLING_OPEN` (e2e/cobro-cerrado.ts). Every tenant here is minted: the
 * spec writes, and the seed is reference data (ADR-128).
 */
const PAGAR = /Cambiar a|Bajar a|Contratar|Pagar por transferencia|Administrar pago/;

test.describe('the owner of a free business', () => {
  let t: Tenant;

  test.beforeAll(async () => {
    t = await mintTenant({ label: 'Pronto', plan: 'free' });
  });

  test('sees both paid plans as «Pronto», with their prices and no way to pay', async ({
    page,
  }) => {
    await signIn(page, t);
    await page.goto('/suscripcion');
    const main = page.locator('main');

    await expect(main.getByTestId('planes-pronto')).toContainText(
      'Xangarro y Xangarrote abren pronto.',
    );
    await expect(main.getByTestId('pronto-xangarro')).toHaveText('Pronto');
    await expect(main.getByTestId('pronto-xangarrote')).toHaveText('Pronto');
    // The plan the business is on is not «Pronto»: it is theirs.
    await expect(main.getByTestId('pronto-xangarrito')).toHaveCount(0);
    await expect(main.getByRole('button', { name: 'Este es tu plan' })).toBeDisabled();

    // Visible, not for sale: the prices stay, in both periods.
    await expect(main.getByTestId('precio-xangarro')).toContainText('199');
    await main
      .getByRole('radiogroup', { name: 'Periodo de pago' })
      .getByRole('radio', { name: /Anual/ })
      .click();
    await expect(main.getByTestId('precio-xangarrote')).toContainText('3,990');

    await expect(main.getByRole('button', { name: PAGAR })).toHaveCount(0);
    await expect(main.getByRole('link', { name: 'Ver planes' })).toBeVisible();
    await expect(main.getByRole('link', { name: 'Cambiar plan' })).toHaveCount(0);
    await expect(main.getByText(/beta/i)).toHaveCount(0);
  });

  test('«Avísame cuando abra» keeps the choice, and a reload reads it back', async ({ page }) => {
    await signIn(page, t);
    await page.goto('/suscripcion');
    const main = page.locator('main');
    const xangarro = main.getByRole('article', { name: 'Xangarro', exact: true });
    const xangarrote = main.getByRole('article', { name: 'Xangarrote', exact: true });

    await xangarro.getByRole('button', { name: 'Avísame cuando abra' }).click();
    await expect(main.getByTestId('avisado-xangarro')).toHaveText(
      'Listo, te avisamos cuando abra Xangarro.',
    );
    await expect(xangarro.getByRole('button', { name: 'Avísame cuando abra' })).toHaveCount(0);
    // The other paid plan still offers its own.
    await expect(xangarrote.getByRole('button', { name: 'Avísame cuando abra' })).toBeVisible();

    // The claim that matters: it is a row, not a toast.
    await page.reload();
    await expect(main.getByTestId('avisado-xangarro')).toBeVisible();

    // One interest per business: asking for the other moves it.
    await xangarrote.getByRole('button', { name: 'Avísame cuando abra' }).click();
    await expect(main.getByTestId('avisado-xangarrote')).toBeVisible();
    await page.reload();
    await expect(main.getByTestId('avisado-xangarrote')).toBeVisible();
    await expect(main.getByTestId('avisado-xangarro')).toHaveCount(0);
    await expect(xangarro.getByRole('button', { name: 'Avísame cuando abra' })).toBeVisible();
  });

  test('is shown a paid plan as «Pronto» on «Tu plan ideal», and starts free', async ({ page }) => {
    await signIn(page, t);
    // The landing's «Empieza gratis» on a paid card arrives here with its plan.
    await page.goto('/bienvenida/plan?plan=xangarro');

    await expect(page.getByTestId('plan-pronto')).toContainText('Pronto');
    await expect(page.getByTestId('plan-price')).toHaveText('$199 al mes + IVA');
    await expect(
      page.getByText('Xangarro abre pronto. Hoy empiezas gratis y no se te cobra nada.'),
    ).toBeVisible();
    await expect(page.getByRole('button', { name: 'Contratar este plan' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Avísame cuando abra' })).toBeEnabled();
    await expect(page.getByRole('button', { name: 'Empezar gratis' })).toBeEnabled();
    await expect(page.getByText(/beta/i)).toHaveCount(0);
  });
});

test.describe('a viewer', () => {
  let t: Tenant;

  test.beforeAll(async () => {
    t = await mintTenant({ label: 'Mira', plan: 'free', role: 'viewer' });
  });

  test('sees «Pronto» and gets no button: the interest is the owner’s to give', async ({
    page,
  }) => {
    await signIn(page, t);
    await page.goto('/suscripcion');
    const main = page.locator('main');
    await expect(main.getByTestId('pronto-xangarro')).toHaveText('Pronto');
    await expect(main.getByRole('button', { name: 'Avísame cuando abra' })).toHaveCount(0);
    await expect(main.getByRole('button', { name: PAGAR })).toHaveCount(0);
  });
});
