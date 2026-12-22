/**
 * The caja's paper ticket, as the guides print it: torn edges, the yellow
 * band, dotted rows, the black-ruled total. The corte guide prints its cortes
 * on it and the precio guide the cost of a batch.
 */
import { Borde, Fila, Moneda, diente } from '../herramientas/Ticket.jsx';

const ARRIBA = diente(true);
const ABAJO = diente(false);

/** `filas` are `[left, right]` pairs; `quieto` drops the hard shadow; `children` follow the total. */
export function Papel({ titulo, sub, aria, filas, total, quieto = false, children }) {
  return (
    <div className={`tk-papel${quieto ? ' gu-papel-quieto' : ''}`} role="img" aria-label={aria}>
      <Borde puntos={ARRIBA} />
      <div className="tk-hoja">
        <div className="tk-banda">
          <Moneda size={quieto ? 36 : 40} trazo={4.2} />
          <span className="tk-banda-txt">
            <strong>{titulo}</strong>
            <span>{sub}</span>
          </span>
        </div>
        <div className="tk-filas">
          {filas.map(([izq, der]) => (
            <Fila key={izq} izq={izq} der={der} />
          ))}
          <div className="tk-corte" />
          <div className="tk-total">
            <span>{total[0]}</span>
            <strong className="mono">{total[1]}</strong>
          </div>
          {children}
        </div>
      </div>
      <Borde puntos={ABAJO} />
    </div>
  );
}

/** One shift's corte. `t` is a turno from contenido/corte.js. */
export function PapelCorte({ t, sub, quieto, children }) {
  const cuadra = t.falta === null;
  return (
    <Papel
      titulo="CORTE DE CAJA"
      sub={sub}
      aria={`Corte de caja del turno de ${t.quien}: debe haber ${t.debe}, se contaron ${t.contado}, ${cuadra ? 'cuadra' : `faltan ${t.falta}`}`}
      filas={t.filas}
      total={['DEBE HABER', t.debe]}
      quieto={quieto}
    >
      <Fila izq="CONTADO" der={t.contado} fuerte />
      <div className={cuadra ? 'gu-verde' : 'gu-rojo'}>
        <Fila
          izq={cuadra ? 'DIFERENCIA' : 'FALTANTE'}
          der={cuadra ? '$0.00' : `−${t.falta}`}
          fuerte
        />
      </div>
      {children}
    </Papel>
  );
}
