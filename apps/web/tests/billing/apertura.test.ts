import assert from 'node:assert/strict';
import { afterEach, describe, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

const { COBRO_CERRADO_MESSAGE, cobroAbierto } = await import('../../src/server/billing/apertura');

/**
 * ADR-165: charging is closed unless it is opened on purpose. The default is
 * the claim. A switch that reads «open» when nobody set it puts a payment
 * button that cannot work in front of a customer, which is the failure the
 * old `BILLING_BETA_NO_CHARGE` (open when unset) allowed.
 */
describe('cobroAbierto', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('is open only when BILLING_OPEN is exactly 1', () => {
    vi.stubEnv('BILLING_OPEN', '1');
    assert.equal(cobroAbierto(), true);
  });

  it('is closed when nothing is set: the launch state needs no configuration', () => {
    vi.stubEnv('BILLING_OPEN', undefined);
    assert.equal(cobroAbierto(), false);
  });

  it('is closed for an empty value, as `.env.example` ships it', () => {
    vi.stubEnv('BILLING_OPEN', '');
    assert.equal(cobroAbierto(), false);
  });

  it('is closed for anything that only looks like yes', () => {
    for (const value of ['true', 'TRUE', 'yes', '0', ' 1', '1 ', '01']) {
      vi.stubEnv('BILLING_OPEN', value);
      assert.equal(cobroAbierto(), false, `«${value}» must not open charging`);
    }
  });

  it('ignores the retired beta switch: neither of its values opens anything', () => {
    for (const value of ['1', '0', '']) {
      vi.stubEnv('BILLING_OPEN', undefined);
      vi.stubEnv('BILLING_BETA_NO_CHARGE', value);
      assert.equal(cobroAbierto(), false, `BILLING_BETA_NO_CHARGE=«${value}»`);
    }
  });

  it('tells the owner in one sentence that the choice was kept, and promises no date', () => {
    assert.match(COBRO_CERRADO_MESSAGE, /abren pronto/);
    assert.match(COBRO_CERRADO_MESSAGE, /te avisamos/);
    assert.doesNotMatch(COBRO_CERRADO_MESSAGE, /beta|\d/i);
    assert.doesNotMatch(COBRO_CERRADO_MESSAGE, /—/);
  });
});
