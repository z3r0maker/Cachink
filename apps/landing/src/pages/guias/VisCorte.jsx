/**
 * The corte guide's picture: Beto's corte printed as the caja's ticket, a
 * FALTAN $20 stamp, and what he counted, bill by bill. Then the printable
 * sheet the guide offers.
 */
import { Borde, Fila, Moneda, diente } from '../herramientas/Ticket.jsx';
import { FORMATO_CORTE } from './datos.js';

const ARRIBA = diente(true);
const ABAJO = diente(false);

const CONTADO = [
  ['$500', '2', '$1,000'],
  ['$200', '4', '$800'],
  ['$100', '5', '$500'],
  ['$50', '6', '$300'],
  ['$20', '7', '$140'],
  ['Monedas', '', '$30'],
];

function TicketCorte() {
  return (
    <div
      className="tk-papel"
      role="img"
      aria-label="Corte de caja del turno de Beto: debe haber $2,790.00, se contaron $2,770.00, faltan $20.00"
    >
      <Borde puntos={ARRIBA} />
      <div className="tk-hoja">
        <div className="tk-banda">
          <Moneda size={40} trazo={4.2} />
          <span className="tk-banda-txt">
            <strong>CORTE DE CAJA</strong>
            <span>Caja 1 · Turno de Beto · 9 dic</span>
          </span>
        </div>
        <div className="tk-filas">
          <Fila izq="FONDO INICIAL" der="$500.00" />
          <Fila izq="+ VENTAS EN EFECTIVO" der="$3,420.00" />
          <Fila izq="+ ABONOS DE FIADO" der="$150.00" />
          <Fila izq="− GASTOS DE LA CAJA" der="$280.00" />
          <Fila izq="− RETIROS" der="$1,000.00" />
          <div className="tk-corte" />
          <div className="tk-total">
            <span>DEBE HABER</span>
            <strong className="mono">$2,790.00</strong>
          </div>
          <Fila izq="CONTADO" der="$2,770.00" fuerte />
          <div className="gu-rojo">
            <Fila izq="FALTANTE" der="−$20.00" fuerte />
          </div>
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

export function VisCorte() {
  return (
    <div className="gu-vc">
      <div className="gu-vc-ticket">
        <TicketCorte />
        <span className="gu-sello gu-sello-falta" aria-hidden="true">
          FALTAN
          <br />
          $20
        </span>
      </div>
      <div className="gu-vc-cuenta">
        <span className="gu-lbl gu-gris">LO QUE CONTÓ BETO</span>
        <div>
          {CONTADO.map(([d, n, t]) => (
            <div key={d} className="gu-vc-fila">
              <span>{d}</span>
              <span className="mono gu-gris">{n ? `× ${n}` : ''}</span>
              <span className="mono">{t}</span>
            </div>
          ))}
          <div className="gu-vc-total">
            <span>Contado</span>
            <span className="mono">$2,770</span>
          </div>
        </div>
        <p className="gu-vc-formula">
          Fondo + ventas en efectivo + abonos − gastos − retiros = <mark>lo que debe haber</mark>
        </p>
      </div>
    </div>
  );
}

const Lapiz = () => (
  <svg viewBox="0 0 120 24" width="150" height="30" className="gu-lapiz" aria-hidden="true">
    <path d="M14 4h88v16H14z" fill="#FFD60A" />
    <path d="M102 4l14 8-14 8z" fill="#F2D4B0" />
    <path d="M112 9.7l4 2.3-4 2.3z" fill="#0D0D0D" stroke="none" />
    <path d="M4 4h10v16H4a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z" fill="#FFB3B8" />
  </svg>
);

export function Descarga() {
  return (
    <section id="formato" className="gu-sec" aria-labelledby="formato-h">
      <h2 id="formato-h">El formato para imprimir</h2>
      <div className="gu-dl">
        <div className="gu-mini-hoja" aria-hidden="true">
          <span className="gu-hoja-atras" />
          <img
            className="gu-hoja-frente"
            src={FORMATO_CORTE.miniatura}
            alt=""
            width="204"
            height="264"
            loading="lazy"
          />
          <Lapiz />
          <span className="gu-sello gu-sello-pdf">
            PDF
            <br />
            GRATIS
          </span>
        </div>
        <div className="gu-dl-txt">
          <strong>Formato de corte de caja, gratis</strong>
          <p>
            La hoja de Xangarro, tamaño carta: cuentas billetes y monedas, sumas lo que debe haber,
            anotas la diferencia y lo que se queda de fondo, y firman quien entrega y quien recibe.
          </p>
          <a
            className="gu-btn"
            href={FORMATO_CORTE.pdf}
            download="formato-corte-de-caja-xangarro.pdf"
          >
            Descargar el formato (PDF)
            <svg viewBox="0 0 24 24" width="18" height="18" className="gu-trazo" aria-hidden="true">
              <path d="M12 4v12M6 11l6 6 6-6M5 20h14" />
            </svg>
          </a>
          <span className="gu-dl-nota">PDF · 1 página · sin registrarte</span>
        </div>
      </div>
    </section>
  );
}
