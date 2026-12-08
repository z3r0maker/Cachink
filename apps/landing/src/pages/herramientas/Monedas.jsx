/**
 * The price calculator's picture: ten coins, as many grey as go back into
 * stock and the rest yellow, then «la trampa» beside «lo correcto».
 */
import { Trazo } from './Partes.jsx';
import { decimos, mxn } from './formato.js';

function Diez({ surtirDecimos, par }) {
  return (
    <div className="hz-monedas">
      {Array.from({ length: 10 }, (_, i) => {
        const gris = Math.min(1, Math.max(0, surtirDecimos / 10 - i)) * 100;
        return (
          <span
            key={i}
            className={`hz-moneda ${par ? 'hz-in-a' : 'hz-in-b'}`}
            style={{
              animationDelay: `${(i * 0.05).toFixed(2)}s`,
              background: `linear-gradient(90deg, var(--gray-200) ${gris.toFixed(0)}%, var(--yellow) ${gris.toFixed(0)}%)`,
            }}
          >
            $
          </span>
        );
      })}
    </div>
  );
}

export function Monedas({ p, costo, par }) {
  return (
    <div className="hz-card">
      <span className="hz-eyebrow">CADA VEZ QUE COBRAS {mxn(p.mostrador, 2)}</span>
      <span className="hz-cal-titulo">
        De cada 10 pesos, {decimos(p.surtirDecimos)} son para volver a surtir y{' '}
        <mark className="hz-marca">{decimos(100 - p.surtirDecimos)} son tuyos</mark>.
      </span>
      <Diez surtirDecimos={p.surtirDecimos} par={par} />
      <div className="hz-dos">
        <div className="hz-tile gris fila">
          <span className="hz-tile-icono">
            <Trazo d="caja" size={17} />
          </span>
          <span className="hz-tile-txt">
            <span>Para volver a surtir</span>
            <strong className="mono">{mxn(costo, 2)}</strong>
          </span>
        </div>
        <div className="hz-tile amarillo">
          <span>Para ti, en cada venta</span>
          <strong className="mono">{mxn(p.ganancia, 2)}</strong>
        </div>
      </div>
      {p.piezasPara1000 !== null ? (
        <span className="hz-mil">
          Para ganar <strong className="mono">$1,000</strong> limpios, vende{' '}
          <strong className="mono">{p.piezasPara1000}</strong> piezas.
        </span>
      ) : null}
    </div>
  );
}

export function TrampaYCorrecto({ p, margen }) {
  return (
    <div className="hz-dos">
      <div className="hz-caso">
        <span className="hz-caso-tag rojo">LA TRAMPA</span>
        <span className="hz-caso-que">Sumarle el {margen} % al costo</span>
        <span className="hz-caso-cifra mono">{mxn(p.trampa, 2)}</span>
        <span className="hz-caso-nota">
          Te queda el {p.trampaPct} % del precio, no el {margen} %.
        </span>
        <span className="hz-sellito no" aria-hidden="true">
          ✗
        </span>
      </div>
      <div className="hz-caso">
        <span className="hz-caso-tag verde">LO CORRECTO</span>
        <span className="hz-caso-que">
          Dividir el costo entre {((100 - margen) / 100).toFixed(2)}
        </span>
        <span className="hz-caso-cifra mono">{mxn(p.exacto, 2)}</span>
        <span className="hz-caso-nota">Te queda justo el {margen} % del precio.</span>
        <span className="hz-sellito ok" aria-hidden="true">
          ✓
        </span>
      </div>
    </div>
  );
}
