/**
 * «Tu mes, día por día»: the days the business opens as a wall calendar.
 * Grey while the sales pay the fixed costs, black with a check on the day
 * they are paid, yellow after it; all red when the month never covers them.
 */
import { Trazo } from './Partes.jsx';
import { mxn } from './formato.js';

function celda(d, diaPago) {
  if (diaPago === null) return { cls: 'mal', marca: '' };
  if (d === diaPago) return { cls: 'pago', marca: '✓' };
  if (d > diaPago) return { cls: 'gana', marca: '$' };
  return { cls: 'paga', marca: '' };
}

function titulo(r, dias) {
  if (r.diaPago === null) return `Así el mes no sale: te faltan ${mxn(r.faltaDia)} al día.`;
  if (r.diaPago >= dias) return 'Sales tablas justo el último día.';
  return `Desde el día ${r.diaPago + 1}, todo lo que vendes es ganancia.`;
}

function Dias({ dias, diaPago, par }) {
  return (
    <div className="hz-cal">
      <span className="hz-cal-aro izq" aria-hidden="true" />
      <span className="hz-cal-aro der" aria-hidden="true" />
      <div className="hz-cal-banda">LOS {dias} DÍAS QUE ABRES</div>
      <div className="hz-cal-dias">
        {Array.from({ length: dias }, (_, i) => {
          const { cls, marca } = celda(i + 1, diaPago);
          return (
            <div
              key={i}
              className={`hz-dia ${cls} ${par ? 'hz-in-a' : 'hz-in-b'}`}
              style={{ animationDelay: `${(i * 0.025).toFixed(3)}s` }}
            >
              <span className="mono">{i + 1}</span>
              <span className="hz-dia-marca">{marca}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Leyenda({ diaPago }) {
  return (
    <div className="hz-leyenda">
      <span>
        <i className="hz-cuadro paga" />
        Lo que vendes paga tus gastos
      </span>
      {diaPago !== null ? (
        <>
          <span>
            <i className="hz-cuadro pago" />
            Día {diaPago}: ya pagaste todo
          </span>
          <span>
            <i className="hz-cuadro gana" />
            Lo que vendes ya es ganancia
          </span>
        </>
      ) : null}
    </div>
  );
}

export function Calendario({ r, dias, gastosFijos, par }) {
  const bien = r.diaPago !== null;
  return (
    <div className="hz-card">
      <div className="hz-cal-cabeza">
        <div className="hz-cal-textos">
          <span className="hz-eyebrow">TU MES, DÍA POR DÍA</span>
          <span className={`hz-cal-titulo${bien ? '' : ' rojo'}`}>{titulo(r, dias)}</span>
        </div>
        {bien ? (
          <img
            className="hz-cal-don hz-feliz"
            src="/assets/don/celebrando.webp"
            alt="Don Cuentas celebrando"
            width="104"
            height="104"
          />
        ) : (
          <img
            className="hz-cal-don hz-nervioso"
            src="/assets/don/numeros-rojos.webp"
            alt="Don Cuentas preocupado, con un recibo en números rojos"
            width="104"
            height="104"
          />
        )}
      </div>
      <Dias dias={dias} diaPago={r.diaPago} par={par} />
      <Leyenda diaPago={r.diaPago} />
      <div className="hz-dos">
        <div className="hz-tile gris">
          <span className="hz-tile-iconos">
            {['casa', 'luz', 'gente'].map((d) => (
              <span key={d} className="hz-tile-icono">
                <Trazo d={d} size={17} />
              </span>
            ))}
          </span>
          <span className="hz-tile-txt">
            <span>Renta, luz y sueldos del mes</span>
            <strong className="mono">{mxn(gastosFijos)}</strong>
          </span>
        </div>
        {bien ? (
          <div className={`hz-tile amarillo ${par ? 'hz-pop-a' : 'hz-pop-b'}`}>
            <span>Te queda este mes</span>
            <strong className="mono">+{mxn(r.resultadoMes)}</strong>
          </div>
        ) : (
          <div className={`hz-tile rojo ${par ? 'hz-pop-a' : 'hz-pop-b'}`}>
            <span>Te faltan este mes</span>
            <strong className="mono">{mxn(-r.resultadoMes)}</strong>
          </div>
        )}
      </div>
    </div>
  );
}
