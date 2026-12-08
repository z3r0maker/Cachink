/**
 * «Tu meta del día, en lo que vendes»: pick the product you sell most and
 * the daily minimum comes back in pieces, printed as the caja's ticket.
 */
import { metaEnPiezas } from '@xangarro/domain/herramientas';
import { DonDice, Trazo } from './Partes.jsx';
import { Ticket } from './Ticket.jsx';

export const PRODUCTOS = {
  torta: { label: 'Tortas', precio: 5_500n },
  refresco: { label: 'Refrescos', precio: 2_200n },
  cafe: { label: 'Cafés', precio: 4_500n },
  pizza: { label: 'Rebanadas', precio: 3_500n },
  corte: { label: 'Cortes', precio: 15_000n },
  cuaderno: { label: 'Cuadernos', precio: 4_500n },
};

function Chips({ prod, onPick }) {
  return (
    <div className="hz-chips">
      {Object.entries(PRODUCTOS).map(([id, p]) => (
        <button
          key={id}
          type="button"
          aria-pressed={id === prod}
          className={`hz-chip${id === prod ? ' on' : ''}`}
          onClick={() => onPick(id)}
        >
          <Trazo d={id} />
          {p.label}
        </button>
      ))}
    </div>
  );
}

export function MetaDelDia({ r, dias, ventaDia, prod, onPick, par }) {
  const producto = PRODUCTOS[prod];
  const meta = metaEnPiezas({
    ventaDiaMinima: r.ventaDiaMinima,
    precio: producto.precio,
    ventaDia,
  });
  const ok = meta.diferencia >= 0;
  const don =
    r.diaPago !== null
      ? '¡Eso! Xangarro te lleva esta cuenta solo, con tus ventas y gastos de verdad, y te dice cada día cuánto llevas.'
      : 'Aguas: con estas ventas el mes no sale. Xangarro te dice cada día cuánto te falta, para que lo veas antes de fin de mes.';
  return (
    <section className="hz-meta" aria-label="Tu meta del día">
      <div className="hz-meta-txt">
        <span className="hz-eyebrow">TU META DEL DÍA, EN LO QUE VENDES</span>
        <h2 className="hz-meta-titulo">
          Para no perder, hoy tienes que vender{' '}
          <span className="hz-meta-cifra mono">
            {meta.piezas} {producto.label.toLowerCase()}
          </span>
        </h2>
        <p className="hz-meta-lead">
          Escoge lo que más vendes y te lo damos en piezas, como sale en el ticket de la caja.
        </p>
        <Chips prod={prod} onPick={onPick} />
        <DonDice>{don}</DonDice>
      </div>
      <div className={`hz-meta-ticket ${par ? 'hz-print-a' : 'hz-print-b'}`}>
        <Ticket meta={meta} producto={producto} ventaDiaMinima={r.ventaDiaMinima} dias={dias} />
        <span className={`hz-sello ${ok ? 'ok' : 'no'}`} aria-hidden="true">
          {ok ? '¡META!' : 'NO ALCANZA'}
        </span>
      </div>
    </section>
  );
}
