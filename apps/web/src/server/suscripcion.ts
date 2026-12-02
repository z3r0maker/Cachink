import 'server-only';

import { billingStatusSnapshot, type BillingStatusSnapshot } from '@xangarro/application/billing';
import { getBusiness, subscriptionsOfBusiness } from '@xangarro/data-pg';
import { datosFiscalesCompletos, type PlanId } from '@xangarro/domain';
import { sql } from 'drizzle-orm';

import { cobroAbierto } from './billing/apertura';
import { tenantEntitlement } from './billing/plan';
import { withTenant } from './db';
import { pgOnboardingStore } from './onboarding/store';
import { usageFor } from './usage/live';

/**
 * Suscripción's read model (P-10): Stripe's status as the webhook stored it,
 * this month's real consumption, and the entitlement the phones are signed —
 * one tenant transaction, plus the metering counter when it is configured
 * (`null` renders as «—», never as a made-up number).
 */
export interface SuscripcionData {
  readonly estado: BillingStatusSnapshot | null;
  readonly uso: {
    readonly operadores: number;
    readonly dispositivos: number;
    readonly registros: number | null;
    readonly productos: number | null;
  };
  readonly recibe: { readonly plan: PlanId; readonly validUntil: string };
  /** Whether a payment can be invoiced by name now (RFC, razón social, CP, régimen). */
  readonly fiscalCompleto: boolean;
  /** ADR-165: closed, the paid plans read «Pronto» and cannot be bought. */
  readonly cobroAbierto: boolean;
  /** The paid plan the owner asked to be told about («Avísame cuando abra»), if any. */
  readonly aviso: PlanId | null;
}

type Counts = { operadores: number; dispositivos: number };

export async function loadSuscripcion(businessId: string): Promise<SuscripcionData> {
  const now = new Date();
  const base = await withTenant(businessId, async (tx) => {
    // A-05: `users` holds operators only (no role column) — every active,
    // non-deleted row is one.
    const [c] = await tx.execute<Counts>(sql`
      SELECT (SELECT count(*)::int FROM users WHERE active AND deleted_at IS NULL) AS operadores,
             (SELECT count(*)::int FROM devices WHERE revoked_at IS NULL) AS dispositivos`);
    const ent = await tenantEntitlement(tx, businessId, now);
    const b = await getBusiness(tx);
    const onboarding = await pgOnboardingStore(tx, businessId).find();
    return {
      fiscalCompleto: b !== undefined && datosFiscalesCompletos(b),
      estado: billingStatusSnapshot(await subscriptionsOfBusiness(tx, businessId)),
      counts: c ?? { operadores: 0, dispositivos: 0 },
      recibe: { plan: ent.plan, validUntil: ent.validUntil },
      aviso: onboarding?.trialIntent?.plan ?? null,
    };
  });
  const uso = await usageFor(businessId, now).catch(() => null);
  return {
    estado: base.estado,
    uso: { ...base.counts, registros: uso?.transactions ?? null, productos: uso?.products ?? null },
    recibe: base.recibe,
    fiscalCompleto: base.fiscalCompleto,
    cobroAbierto: cobroAbierto(),
    aviso: base.aviso,
  };
}
