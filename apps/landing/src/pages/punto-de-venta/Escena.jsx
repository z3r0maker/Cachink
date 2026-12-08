/**
 * The hero scene of /punto-de-venta/ (board «GrPagina»), the home's 6-second
 * loop retold for the chosen kind of business: three taps on the phone,
 * Cobrar, the stamp, the ticket prints and the sale flies into the portal.
 * A 680×600 drawing; punto-de-venta.css zooms it down on narrow screens.
 */
import { Don } from '../../../home/Don.jsx';
import { useInView } from '../../../home/use-in-view.js';
import { Telefono, TicketChico } from './Telefono.jsx';

const MENU = ['Don Cuentas', 'Ventas', 'Productos', 'Revisión de caja'];
const SEMANA = [40, 65, 50, 80, 100];

function Venta({ giro, cuando, importe, fuerte }) {
  return (
    <div className={`pv-venta${fuerte ? ' fuerte a-valB' : ''}`}>
      <span>
        Caja 1 · {giro.cajero} · {cuando}
      </span>
      <span className="mono">{importe}</span>
    </div>
  );
}

function Laptop({ giro }) {
  return (
    <div className="pv-laptop">
      <div className="pv-pantalla">
        <div className="pv-barra">
          <span className="pv-luz pv-luz-r" />
          <span className="pv-luz pv-luz-a" />
          <span className="pv-luz pv-luz-v" />
          <span className="pv-url">xangarro.mx/hoy</span>
        </div>
        <div className="pv-portal">
          <div className="pv-menu">
            <span className="pv-marca">XANGARRO!</span>
            <span className="pv-menu-on">Hoy</span>
            {MENU.map((m) => (
              <span key={m}>{m}</span>
            ))}
          </div>
          <div className="pv-hoy">
            <div className="pv-hoy-top">
              <span className="pv-hoy-t">Hoy</span>
              <span className="pv-vivo">
                <span className="pv-punto a-live" />
                En vivo
              </span>
            </div>
            <div className="pv-kpis">
              <div className="pv-kpi pv-kpi-sol">
                <span className="pv-mini">VENDISTE HOY</span>
                <div className="pv-valor">
                  <span className="a-valA mono">{giro.antes}</span>
                  <span className="a-valB mono">{giro.despues}</span>
                </div>
              </div>
              <div className="pv-kpi">
                <span className="pv-mini">ESTA SEMANA</span>
                <div className="pv-semana">
                  {SEMANA.map((h, i) => (
                    <span key={h} className={i === 4 ? 'hoy' : ''} style={{ height: `${h}%` }} />
                  ))}
                </div>
              </div>
            </div>
            <div className="pv-ultimas">
              <span className="pv-mini">ÚLTIMAS VENTAS</span>
              <Venta giro={giro} cuando="ahora" importe={`+${giro.total}`} fuerte />
              <Venta giro={giro} cuando="hace 4 min" importe={giro.previas[0]} />
              <Venta giro={giro} cuando="hace 9 min" importe={giro.previas[1]} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Escena({ giro }) {
  const ref = useInView();
  const descripcion = `Xangarro en ${giro.negocio.toLowerCase()}: ${giro.cajero} toca tres productos en el teléfono, cobra ${giro.total}, sale el ticket y la venta llega sola al portal en la computadora. Don Cuentas dice: ${giro.don}`;
  return (
    <div className="pv-escena-caja">
      <div className="pv-escena" ref={ref} data-motion="" role="img" aria-label={descripcion}>
        <div className="pv-losa" />
        <Laptop giro={giro} />
        <div className="pv-base">
          <span />
        </div>
        <Telefono giro={giro} />
        <span className="pv-sello a-stamp">¡COBRADO!</span>
        <span className="pv-vuela mono">✓ +{giro.total}</span>
        <TicketChico giro={giro} />
        <div className="pv-globo">{giro.don}</div>
        <Don pose="hola" size={160} className="pv-don" eager />
      </div>
    </div>
  );
}
