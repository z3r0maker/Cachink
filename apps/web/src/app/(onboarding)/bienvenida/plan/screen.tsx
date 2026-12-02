'use client';

import type { PendingPaidAnswer, PlanId } from '@xangarro/domain';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';

import { Banner, Button, Card } from '@/components';
import { planName, planPitch, type Interval } from '@/onboarding/plan-copy';
import { Stage } from '@/onboarding/ui/stage';
import { hint, question } from '@/onboarding/ui/stage.css';
import { TOTAL_STEPS } from '@/onboarding/wizard-steps';
import { actions, stack } from '@/onboarding/ui/onboarding.css';
import { probarGratis, seguirGratis } from '@/server/actions/onboarding';

import { Gratis, Pending, Price } from './partes';

export interface PlanScreenProps {
  readonly plan: PlanId;
  readonly headline: string;
  readonly pending: readonly PendingPaidAnswer[];
  /** ADR-165: charging is closed, so a paid plan reads «Pronto» and cannot be bought. */
  readonly cerrado: boolean;
}

type Notice = {
  readonly tone: 'info' | 'critical' | 'success';
  readonly title: string;
  readonly body?: string;
};

const SOON: Notice = {
  tone: 'info',
  title: 'Pronto podrás contratar este plan',
  body: 'Guardamos tu elección y te avisaremos. Mientras tanto, sigue gratis: no pierdes nada.',
};

/** ADR-165: the choice is kept and the business is configured; nothing is charged. */
const avisado = (plan: PlanId): Notice => ({
  tone: 'success',
  title: `Listo, te avisamos cuando abra ${planName(plan)}.`,
  body: 'Guardamos tu elección. Mientras tanto sigues gratis: no pierdes nada.',
});

const SIN_AVISO: Notice = {
  tone: 'critical',
  title:
    'No pudimos guardar tu aviso. Intenta otra vez, o empieza gratis y pídelo después en Plan y pagos.',
};

function usePlanActions(plan: PlanId, interval: Interval, cerrado: boolean) {
  const [notice, setNotice] = useState<Notice | null>(null);
  const [pedido, setPedido] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const probar = () =>
    startTransition(async () => {
      const r = await probarGratis(plan, interval);
      if (!r.ok) return setNotice(cerrado ? SIN_AVISO : { tone: 'critical', title: r.message });
      if (r.redirect !== null) return window.location.assign(r.redirect);
      setPedido(r.cerrado);
      setNotice(r.cerrado ? avisado(plan) : SOON);
    });
  const gratis = () =>
    startTransition(async () => {
      const r = await seguirGratis();
      if (!r.ok) return setNotice({ tone: 'critical', title: r.message });
      router.push('/como-empiezo');
    });
  return { notice, pending, pedido, probar, gratis };
}

/**
 * A paid plan that can be bought offers «Contratar este plan» first. One that
 * cannot yet (ADR-165) puts «Empezar gratis» first and «Avísame cuando abra»
 * beside it, until the owner has asked.
 */
function Acciones(p: {
  readonly a: ReturnType<typeof usePlanActions>;
  readonly free: boolean;
  readonly cerrado: boolean;
}) {
  const esperar = !p.free && p.cerrado;
  const empezar = p.free || esperar;
  return (
    <div className={actions}>
      {p.free || (esperar && p.a.pedido) ? null : (
        <Button
          variant={esperar ? 'secondary' : 'primary'}
          onClick={p.a.probar}
          disabled={p.a.pending}
        >
          {esperar ? 'Avísame cuando abra' : 'Contratar este plan'}
        </Button>
      )}
      <Button
        variant={empezar ? 'primary' : 'secondary'}
        onClick={p.a.gratis}
        disabled={p.a.pending}
      >
        {empezar ? 'Empezar gratis' : 'Seguir gratis'}
      </Button>
    </div>
  );
}

function Resumen(p: {
  readonly plan: PlanId;
  readonly cerrado: boolean;
  readonly annual: boolean;
  readonly onAnnual: (on: boolean) => void;
}) {
  if (p.plan !== 'xangarrito') {
    return <Price plan={p.plan} annual={p.annual} onAnnual={p.onAnnual} cerrado={p.cerrado} />;
  }
  return p.cerrado ? <Gratis /> : null;
}

export function PlanScreen({ plan, headline, pending, cerrado }: PlanScreenProps) {
  const [annual, setAnnual] = useState(false);
  const interval: Interval = annual ? 'anual' : 'mensual';
  const a = usePlanActions(plan, interval, cerrado);
  return (
    <Stage
      fase="Tu plan ideal"
      paso="Último paso"
      done={TOTAL_STEPS}
      total={TOTAL_STEPS}
      don={{
        pose: 'celebrando',
        text: '¡Listo! Con lo que me contaste, este es el plan que te queda.',
      }}
    >
      <h1 className={question}>{headline}</h1>
      <p className={hint}>{planPitch(plan)}</p>
      <Card>
        <div className={stack}>
          <Resumen plan={plan} cerrado={cerrado} annual={annual} onAnnual={setAnnual} />
          <Pending items={pending} />
          {a.notice ? <Banner {...a.notice} /> : null}
          <Acciones a={a} free={plan === 'xangarrito'} cerrado={cerrado} />
        </div>
      </Card>
    </Stage>
  );
}
