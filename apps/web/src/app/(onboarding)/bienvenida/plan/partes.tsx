'use client';

import type { PendingPaidAnswer, PlanId } from '@xangarro/domain';

import { Switch, Tag } from '@/components';
import { PENDING_ANSWER_COPY, planName, priceLabel } from '@/onboarding/plan-copy';
import { list, note, price, row, rowTitle } from '@/onboarding/ui/onboarding.css';

/** What the owner asked for in the wizard that only a paid plan gives. */
export function Pending({ items }: { readonly items: readonly PendingPaidAnswer[] }) {
  if (items.length === 0) return null;
  return (
    <ul className={list} aria-label="Lo que pediste y viene en un plan de pago">
      {items.map((p) => (
        <li key={p.answer} className={row}>
          <span className={rowTitle}>{PENDING_ANSWER_COPY[p.answer] ?? p.answer}</span>
          <Tag tone="warning">Incluido en {planName(p.includedIn)}</Tag>
        </li>
      ))}
    </ul>
  );
}

/**
 * A paid plan's price with the annual toggle; every figure is "+ IVA"
 * (ADR-067). While charging is closed (ADR-165) the plan carries «Pronto» and
 * the note says that nothing is charged, instead of how it is paid.
 */
export function Price(props: {
  readonly plan: PlanId;
  readonly annual: boolean;
  readonly onAnnual: (on: boolean) => void;
  readonly cerrado: boolean;
}) {
  const nombre = planName(props.plan);
  return (
    <>
      {props.cerrado ? (
        <span className={row} data-testid="plan-pronto">
          <span className={rowTitle}>{nombre}</span>
          <Tag>Pronto</Tag>
        </span>
      ) : null}
      <label className={row}>
        <Switch checked={props.annual} onCheckedChange={props.onAnnual} label="Pago anual" />
        <span className={note}>Pago anual: 12 meses por el precio de 10</span>
      </label>
      <span className={price} data-testid="plan-price">
        {priceLabel(props.plan, props.annual ? 'anual' : 'mensual')}
      </span>
      <p className={note}>
        {props.cerrado
          ? `${nombre} abre pronto. Hoy empiezas gratis y no se te cobra nada.`
          : 'Pagas con tarjeta. Cambias o cancelas cuando quieras.'}
      </p>
    </>
  );
}

/** The free plan while charging is closed: where the paid ones can be seen. */
export function Gratis() {
  return (
    <>
      <span className={price} data-testid="plan-price">
        Gratis
      </span>
      <p className={note}>
        Xangarrito es gratis para siempre. Xangarro y Xangarrote abren pronto; los ves en Mi
        negocio, Plan y pagos.
      </p>
    </>
  );
}
