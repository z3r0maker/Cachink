'use client';

import { useState } from 'react';
import type { BillingInterval } from '@xangarro/application/billing';
import { PLAN_IDS, type PlanId } from '@xangarro/domain';

import { PLAN_CARDS } from '@/data/planes';
import { useSession } from '@/session/provider';

import { accionDePlan, speiDePlan } from './acciones';
import { IconoReloj } from './iconos';
import { PlanCard, type Relacion, type Venta } from './plan-card';
import * as p from './planes.css';
import { abrenPronto } from './pronto.css';
import { notaDerecha, seccion, seccionHead, seccionTitulo } from './suscripcion.css';

/** «Mensual» or «Anual» (N-01): a radio pair; SPEI is offered on annual only. */
function Periodo(props: {
  readonly value: BillingInterval;
  readonly onChange: (v: BillingInterval) => void;
}) {
  return (
    <div className={p.seg} role="radiogroup" aria-label="Periodo de pago">
      <button
        type="button"
        role="radio"
        aria-checked={props.value === 'month'}
        className={p.segBoton}
        onClick={() => props.onChange('month')}
      >
        Mensual
      </button>
      <button
        type="button"
        role="radio"
        aria-checked={props.value === 'year'}
        className={p.segBoton}
        onClick={() => props.onChange('year')}
      >
        Anual <span className={p.gratisTag}>2 meses gratis</span>
      </button>
    </div>
  );
}

const GRATIS: PlanId = PLAN_IDS[0];
const rango = (id: string) => PLAN_IDS.indexOf(id as (typeof PLAN_IDS)[number]);

function relacion(id: string, actual: string): Relacion {
  if (id === actual) return 'actual';
  return rango(id) > rango(actual) ? 'sube' : 'baja';
}

/** ADR-165: why nothing can be bought today, said once above the cards. */
function AbrenPronto() {
  return (
    <p className={abrenPronto} data-testid="planes-pronto">
      <IconoReloj />
      Xangarro y Xangarrote abren pronto. Hoy sigues en Xangarrito, gratis, y te avisamos el día que
      puedas cambiar.
    </p>
  );
}

interface PlanesProps {
  readonly owner: boolean;
  /** ADR-165: closed, a paid plan reads «Pronto» and offers «Avísame cuando abra». */
  readonly cobroAbierto: boolean;
  /** The paid plan the owner already asked to be told about. */
  readonly aviso: PlanId | null;
}

/** How each card may be had: told about while charging is closed, bought once it is open. */
function useVenta(props: PlanesProps, interval: BillingInterval) {
  const { planId } = useSession();
  const [aviso, setAviso] = useState(props.aviso);
  return (id: PlanId): Venta => {
    if (!props.cobroAbierto && id !== GRATIS) {
      return { tipo: 'pronto', owner: props.owner, avisado: aviso === id, onAvisado: setAviso };
    }
    const vende = props.owner && id !== planId;
    return {
      tipo: 'abierta',
      accion: vende ? accionDePlan(id, interval) : null,
      spei: vende && interval === 'year' && id !== GRATIS ? speiDePlan(id) : null,
    };
  };
}

export function Planes(props: PlanesProps) {
  const session = useSession();
  const [interval, setInterval] = useState<BillingInterval>('month');
  const venta = useVenta(props, interval);
  return (
    <section id="planes" className={seccion} aria-labelledby="planes-t">
      <div className={seccionHead}>
        <h2 id="planes-t" className={seccionTitulo}>
          Planes
        </h2>
        <Periodo value={interval} onChange={setInterval} />
        <span className={notaDerecha}>Precios en pesos, más IVA.</span>
      </div>
      {props.cobroAbierto ? null : <AbrenPronto />}
      <div className={p.grid}>
        {PLAN_CARDS.map((c) => (
          <PlanCard
            key={c.id}
            plan={c}
            interval={interval}
            relacion={relacion(c.id, session.planId)}
            venta={venta(c.id)}
          />
        ))}
      </div>
    </section>
  );
}
