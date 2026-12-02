import { useState } from 'react';

import { Don } from './Don.jsx';
import { PlanCard } from './PlanCard.jsx';
import { COBRO_ABIERTO, PLANES, notaIva, notaPago } from '../landing/planes.js';

/** Under the heading: what the free plan is, and how the paid ones are reached today. */
const ENTRADA = COBRO_ABIERTO
  ? 'Xangarrito es gratis para siempre. Cuando necesites más, cambias de plan en un clic.'
  : 'Xangarrito es gratis para siempre. Xangarro y Xangarrote abren pronto: empieza gratis hoy y te avisamos el día que puedas cambiar.';

function Toggle({ anual, setAnual }) {
  return (
    <div role="group" aria-label="Periodo de pago" className="pr-toggle">
      <button
        type="button"
        aria-pressed={!anual}
        className={anual ? '' : 'on'}
        onClick={() => setAnual(false)}
      >
        Mensual
      </button>
      <button
        type="button"
        aria-pressed={anual}
        className={anual ? 'on' : ''}
        onClick={() => setAnual(true)}
      >
        Anual · 2 meses gratis
      </button>
    </div>
  );
}

export default function Precios() {
  const [anual, setAnual] = useState(false);
  return (
    <section id="precios" className="xh-sec pr">
      <div className="xh-wrap pr-inner">
        <div className="pr-head">
          <Don pose="senalando" size={120} />
          <span className="xeyebrow">Precios honestos, en pesos</span>
          <h2 className="xh2">Empieza gratis. Crece cuando crezcas.</h2>
          <p className="xlead" style={{ color: 'var(--gray-600)' }}>
            {ENTRADA}
          </p>
        </div>
        <Toggle anual={anual} setAnual={setAnual} />
        <div className="pr-grid">
          {PLANES.map((p) => (
            <PlanCard key={p.id} p={p} anual={anual} />
          ))}
        </div>
        <p className="num pr-nota">
          {notaIva(anual ? 'anual' : 'mensual')} · {notaPago}
        </p>
      </div>
    </section>
  );
}
