import assert from 'node:assert/strict';
import { beforeEach, describe, it, vi } from 'vitest';

/**
 * «Avísame cuando abra» (ADR-165, X-12): while charging is closed, a paid plan
 * cannot be bought and this is its one action. The claim worth a test is that
 * the tap **leaves a row** — the owner's interest is the only thing the launch
 * learns about paid demand — and that nothing else can: not the free plan, not
 * a viewer, not an open portal, where the button would be a lie.
 *
 * The use case is the real one (`SolicitarPruebaUseCase`); only the store, the
 * session and the transaction are stand-ins.
 */
const requireMember = vi.fn();
const reportError = vi.fn();
const revalidatePath = vi.fn();
const recordTrialIntent = vi.fn();
const { cobroAbierto } = vi.hoisted(() => ({ cobroAbierto: vi.fn(() => false) }));

vi.mock('next/cache', () => ({ revalidatePath }));
vi.mock('../../src/server/auth', () => ({ requireMember }));
vi.mock('../../src/server/db', () => ({
  withTenant: (_biz: string, fn: (tx: unknown) => unknown) => fn({ tx: true }),
}));
vi.mock('../../src/server/observability/report', () => ({ reportError }));
vi.mock('../../src/server/observability/last-error', () => ({ keepLastError: vi.fn() }));
vi.mock('../../src/server/onboarding/store', () => ({
  pgOnboardingStore: () => ({ recordTrialIntent }),
}));
vi.mock('../../src/server/billing/apertura', () => ({ cobroAbierto }));

const { avisarCuandoAbra } = await import('../../src/server/billing/avisar');

const coded = (code: string, message: string) => Object.assign(new Error(message), { code });

beforeEach(() => {
  vi.clearAllMocks();
  cobroAbierto.mockReturnValue(false);
  requireMember.mockResolvedValue({ business_id: 'biz-1', email: 'pedro@taqueria.mx' });
  recordTrialIntent.mockResolvedValue(undefined);
});

describe('avisarCuandoAbra', () => {
  it('keeps the owner’s interest in the plan, and refreshes the screen', async () => {
    assert.deepEqual(await avisarCuandoAbra('xangarro', 'month'), { ok: true });

    assert.equal(recordTrialIntent.mock.calls.length, 1);
    const [intent] = recordTrialIntent.mock.calls[0] as [
      { plan: string; interval: string; at: string },
    ];
    assert.equal(intent.plan, 'xangarro');
    assert.equal(intent.interval, 'mensual');
    assert.ok(!Number.isNaN(Date.parse(intent.at)), 'the moment is recorded');
    assert.deepEqual(requireMember.mock.calls[0], ['owner']);
    assert.deepEqual(revalidatePath.mock.calls, [['/suscripcion']]);
  });

  it('keeps the period the owner was looking at', async () => {
    await avisarCuandoAbra('xangarrote', 'year');
    const [intent] = recordTrialIntent.mock.calls[0] as [{ plan: string; interval: string }];
    assert.deepEqual([intent.plan, intent.interval], ['xangarrote', 'anual']);
  });

  it('refuses the free plan in the owner’s words, and records nothing', async () => {
    const r = await avisarCuandoAbra('xangarrito', 'month');
    assert.deepEqual(r, { ok: false, message: 'Xangarrito es gratis: ya lo tienes.' });
    assert.equal(recordTrialIntent.mock.calls.length, 0);
    assert.equal(reportError.mock.calls.length, 0, 'an expected refusal is not an incident');
  });

  it('refuses a period that does not exist, and records nothing', async () => {
    const r = await avisarCuandoAbra('xangarro', 'weekly' as never);
    assert.equal(r.ok, false);
    assert.equal(recordTrialIntent.mock.calls.length, 0);
  });

  it('is the owner’s alone: a refused role is shown as its sentence', async () => {
    requireMember.mockRejectedValue(coded('NOT_PERMITTED', 'Solo el dueño puede hacer esto.'));
    const r = await avisarCuandoAbra('xangarro', 'month');
    assert.deepEqual(r, { ok: false, message: 'Solo el dueño puede hacer esto.' });
    assert.equal(recordTrialIntent.mock.calls.length, 0);
  });

  it('once charging is open there is nothing to wait for', async () => {
    cobroAbierto.mockReturnValue(true);
    const r = await avisarCuandoAbra('xangarro', 'month');
    assert.deepEqual(r, { ok: false, message: 'Los planes de pago ya abrieron: elige el tuyo.' });
    assert.equal(recordTrialIntent.mock.calls.length, 0);
  });

  it('hides a storage failure behind one sentence, and reports it', async () => {
    recordTrialIntent.mockRejectedValue(new Error('connection terminated unexpectedly'));
    const r = await avisarCuandoAbra('xangarro', 'month');
    assert.deepEqual(r, {
      ok: false,
      message: 'No pudimos guardar tu aviso y no se cambió nada. Intenta otra vez.',
    });
    assert.equal(reportError.mock.calls.length, 1);
    assert.equal(revalidatePath.mock.calls.length, 0);
  });
});
