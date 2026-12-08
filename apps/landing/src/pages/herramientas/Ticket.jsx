/**
 * The daily goal printed as the caja's real ticket (portal:
 * negocio/comprobantes/ticket): torn edges, the yellow band, mono rows with
 * dotted leaders, the TOTAL box and «Hecho con Xangarro!».
 */
import { mxn } from './formato.js';

/** The torn edge's points: a tooth every 10 px across `ancho`. */
export const diente = (arriba, ancho = 340) =>
  Array.from(
    { length: ancho / 10 + 1 },
    (_, i) => `${i * 10},${(i % 2 === 0) === arriba ? 8 : 0}`,
  ).join(' ');
const ARRIBA = diente(true);
const ABAJO = diente(false);

export function Borde({ puntos, ancho = 340 }) {
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${ancho} 8`}
      preserveAspectRatio="none"
      className="tk-borde"
    >
      <polygon points={puntos} />
    </svg>
  );
}

export function Fila({ izq, der, fuerte }) {
  return (
    <div className={`tk-fila${fuerte ? ' fuerte' : ''}`}>
      <span>{izq}</span>
      <span className="tk-puntos" aria-hidden="true" />
      <span className="mono">{der}</span>
    </div>
  );
}

export function Moneda({ size, trazo }) {
  return (
    <span className="tk-moneda" style={{ width: size, height: size }}>
      <svg viewBox="0 0 24 24" width={size / 2} height={size / 2} aria-hidden="true">
        <path d="M5 5L19 19M19 5L5 19" strokeWidth={trazo} />
      </svg>
    </span>
  );
}

/** `meta` comes from metaEnPiezas; `producto` is { label, precio (centavos) }. */
export function Ticket({ meta, producto, ventaDiaMinima, dias }) {
  const ok = meta.diferencia >= 0;
  const nombre = producto.label.toUpperCase();
  return (
    <div
      className="tk-papel"
      role="img"
      aria-label={`Ticket de la meta del día: ${meta.piezas} ${producto.label.toLowerCase()} para no perder`}
    >
      <Borde puntos={ARRIBA} />
      <div className="tk-hoja">
        <div className="tk-banda">
          <Moneda size={40} trazo={4.2} />
          <span className="tk-banda-txt">
            <strong>META DEL DÍA</strong>
            <span>Para no perder este mes</span>
          </span>
        </div>
        <div className="tk-filas">
          <Fila izq="VENTA MÍNIMA" der={mxn(ventaDiaMinima)} fuerte />
          <Fila izq="DÍAS QUE ABRES" der={dias} />
          <div className="tk-corte" />
          <Fila
            izq={`${meta.piezas} X ${nombre}`}
            der={mxn(BigInt(meta.piezas) * producto.precio)}
            fuerte
          />
          <span className="tk-nota">{mxn(producto.precio)} c/u</span>
          <div className="tk-corte" />
          <Fila
            izq="POR HORA (TURNO DE 10 H)"
            der={`≈ ${Math.max(1, Math.round(meta.piezas / 10))}`}
          />
          <div className="tk-total">
            <span>META HOY</span>
            <strong className="mono">{meta.piezas} PZAS</strong>
          </div>
          <Fila izq="HOY VENDES" der={`${meta.piezasHoy} PZAS`} />
          <Fila
            izq={ok ? 'TE SOBRAN' : 'TE FALTAN'}
            der={`${ok ? '+' : ''}${Math.abs(meta.diferencia)} PZAS`}
            fuerte
          />
          <div className="tk-corte" />
          <span className="tk-pie">
            Cálculo de xangarro.mx/herramientas
            <br />
            No es un comprobante fiscal
          </span>
          <div className="tk-corte" />
          <span className="tk-hecho">
            <Moneda size={14} trazo={5} />
            Hecho con Xangarro!
          </span>
        </div>
      </div>
      <Borde puntos={ABAJO} />
    </div>
  );
}
