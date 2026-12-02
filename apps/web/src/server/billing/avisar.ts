'use server';

import { SolicitarPruebaUseCase, type TrialCheckout } from '@xangarro/application';
import type { BillingInterval } from '@xangarro/application/billing';
import type { BusinessId, PlanId } from '@xangarro/domain';
import { revalidatePath } from 'next/cache';

import { failure, type Failure, type FailurePolicy } from '../action-errors';
import { requireMember } from '../auth';
import { withTenant } from '../db';
import { pgOnboardingStore } from '../onboarding/store';
import { cobroAbierto } from './apertura';

/**
 * «Avísame cuando abra» (ADR-165, X-12): the one action of a paid plan while
 * charging is closed. It keeps the owner's interest where the onboarding
 * already kept it (`business_onboarding.trial_intent`, through
 * `SolicitarPruebaUseCase`), so X-13 has a list to write to on opening day.
 * No Checkout, no card, nothing charged.
 */
export type AvisoResult = { ok: true } | Failure;

/** Closed: the tap is kept and nothing is sold. */
const SIN_COBRO: TrialCheckout = {
  startTrialCheckout: () => Promise.resolve({ status: 'unavailable' as const }),
};

/** Billing says month and year; the wizard's store says it in Spanish. */
const PERIODO = { month: 'mensual', year: 'anual' } as const;

const POLICY: FailurePolicy = {
  shown: ['NOT_A_PAID_PLAN'],
  copy: { NOT_A_PAID_PLAN: 'Xangarrito es gratis: ya lo tienes.' },
  retry: 'No pudimos guardar tu aviso y no se cambió nada. Intenta otra vez.',
};

export async function avisarCuandoAbra(
  plan: PlanId,
  interval: BillingInterval,
): Promise<AvisoResult> {
  let businessId: BusinessId | undefined;
  try {
    const session = await requireMember('owner');
    const id = (businessId = session.business_id as BusinessId);
    if (cobroAbierto()) {
      return { ok: false, message: 'Los planes de pago ya abrieron: elige el tuyo.' };
    }
    await withTenant(id, (tx) =>
      new SolicitarPruebaUseCase(pgOnboardingStore(tx, id), SIN_COBRO).execute({
        businessId: id,
        plan,
        interval: PERIODO[interval],
      }),
    );
    revalidatePath('/suscripcion');
    return { ok: true };
  } catch (error) {
    return failure(error, 'avisarCuandoAbra', { ...POLICY, businessId });
  }
}
