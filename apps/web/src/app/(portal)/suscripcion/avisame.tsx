'use client';

import { useState, useTransition } from 'react';

import type { BillingInterval } from '@xangarro/application/billing';
import type { PlanId } from '@xangarro/domain';

import { avisarCuandoAbra } from '@/server/billing/avisar';

import { IconoCheck } from './iconos';
import { avisado } from './pronto.css';
import { btn, errorTexto, lleno } from './suscripcion.css';

/**
 * «Avísame cuando abra» (ADR-165): the one action of a paid plan while
 * charging is closed. It keeps the owner's interest and says so; it opens no
 * Checkout. One interest is kept per business, so asking for another plan
 * moves it, and `avisado` comes from the card's parent, which knows which.
 */
interface AvisameProps {
  readonly planId: PlanId;
  readonly nombre: string;
  readonly interval: BillingInterval;
  readonly avisado: boolean;
  readonly onAvisado: (plan: PlanId) => void;
}

function useAvisar(props: AvisameProps) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const avisar = () =>
    startTransition(async () => {
      setError(null);
      const r = await avisarCuandoAbra(props.planId, props.interval);
      if (r.ok) props.onAvisado(props.planId);
      else setError(r.message);
    });
  return { error, pending, avisar };
}

export function Avisame(props: AvisameProps) {
  const { error, pending, avisar } = useAvisar(props);
  if (props.avisado) {
    return (
      <p role="status" className={avisado} data-testid={`avisado-${props.planId}`}>
        <IconoCheck />
        Listo, te avisamos cuando abra {props.nombre}.
      </p>
    );
  }
  return (
    <>
      <button
        type="button"
        className={`${btn.secundario} ${lleno}`}
        disabled={pending}
        aria-busy={pending}
        onClick={avisar}
      >
        {pending ? 'Guardando…' : 'Avísame cuando abra'}
      </button>
      {error === null ? null : (
        <p role="alert" className={errorTexto}>
          {error}
        </p>
      )}
    </>
  );
}
