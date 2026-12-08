import { MARK_BOX, MARK_X } from './icons.jsx';
import { useInView } from './use-in-view.js';

const WORDS = [
  'Ventas',
  'Gastos',
  'Caja y turnos',
  'Inventario',
  'Fiado y cobranza',
  'Estados NIF',
  'Metas',
  'Don Cuentas',
  'Cortes',
  'Excel',
];

function X() {
  return (
    <svg viewBox={MARK_BOX} width="13" height="13" aria-hidden="true">
      <path d={MARK_X} fill="var(--yellow)" />
    </svg>
  );
}

/**
 * The scrolling strip under the hero. Decorative: the words repeat the page's
 * sections. `grande` is /punto-de-venta/'s version: the kinds of business, in
 * Anton, with a yellow star between them.
 */
export function Ticker({ words: lista = WORDS, grande = false }) {
  const ref = useInView();
  const words = [...lista, ...lista];
  return (
    <div
      className={`ticker${grande ? ' ticker-grande' : ''}`}
      ref={ref}
      data-motion=""
      aria-hidden="true"
    >
      <div className="ticker-track a-marquee">
        {words.map((w, i) => (
          <span key={i} className="ticker-item">
            {w}
            {grande ? <span className="ticker-estrella">✦</span> : <X />}
          </span>
        ))}
      </div>
    </div>
  );
}
