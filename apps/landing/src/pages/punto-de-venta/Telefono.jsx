/**
 * The phone half of the hero scene (board «GrPagina»): the caja taps three
 * products, the lines fill the cuenta, Cobrar is pressed, and the caja's
 * ticket prints under the computer.
 */
import { Trazo } from '../herramientas/Partes.jsx';
import { Borde, Fila, Moneda, diente } from '../herramientas/Ticket.jsx';
import { ICONOS } from './iconos.js';

const TOQUES = ['pv-t1', 'pv-t2', 'pv-t3'];
const LINEAS = ['pv-l1', 'pv-l2', 'pv-l3'];

export function Telefono({ giro }) {
  return (
    <div className="pv-tel">
      <div className="pv-tel-pantalla">
        <span className="pv-isla" />
        <div className="pv-tel-head">
          <div>
            <div className="pv-caja">Caja 1</div>
            <div className="pv-turno">{giro.cajero} · turno abierto</div>
          </div>
          <span className="pv-ini">{giro.ini}</span>
        </div>
        <div className="pv-tiles">
          {giro.productos.map(([nombre, precio, icono, fondo], i) => (
            <div key={nombre + i} className={`pv-tile ${TOQUES[i] ?? ''}`}>
              <span className="pv-tile-ico" style={{ background: fondo }}>
                <Trazo d={ICONOS[icono]} size={14} />
              </span>
              <span className="pv-tile-pie">
                <span className="pv-tile-n">{nombre}</span>
                <span className="mono">{precio}</span>
              </span>
            </div>
          ))}
        </div>
        <div className="pv-cuenta">
          {giro.cuenta.map(([linea, importe], i) => (
            <div key={linea} className={`pv-linea ${LINEAS[i]}`}>
              <span>{linea}</span>
              <span className="mono">{importe}</span>
            </div>
          ))}
        </div>
        <div className="pv-cobrar a-pay">
          <span>Cobrar</span>
          <span className="mono">{giro.total}</span>
        </div>
      </div>
    </div>
  );
}

const ARRIBA = diente(true, 200);
const ABAJO = diente(false, 200);

/** The caja's ticket (the same one as the calculators'), 200 px wide. */
export function TicketChico({ giro }) {
  return (
    <div className="tk-papel tk-chico pv-tkt">
      <Borde puntos={ARRIBA} ancho={200} />
      <div className="tk-hoja">
        <div className="tk-banda">
          <Moneda size={26} trazo={4.2} />
          <span className="tk-banda-txt">
            <strong>{giro.negocio}</strong>
            <span>Caja 1 · {giro.cajero}</span>
          </span>
        </div>
        <div className="tk-filas">
          {giro.cuenta.map(([linea, importe]) => (
            <Fila key={linea} izq={linea} der={importe} />
          ))}
          <div className="tk-corte" />
          <div className="tk-total">
            <span>TOTAL MXN</span>
            <strong className="mono">{giro.total}</strong>
          </div>
          <Fila izq="EFECTIVO" der={giro.total} />
          <div className="tk-corte" />
          <span className="tk-hecho">
            <Moneda size={12} trazo={5} />
            Hecho con Xangarro!
          </span>
        </div>
      </div>
      <Borde puntos={ABAJO} ancho={200} />
    </div>
  );
}
