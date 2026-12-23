/**
 * The three parts of the sin-excel guide that show rather than tell: what
 * moves to the app and what stays, the week plan, and why the two totals
 * can differ. Drawn as the canvas board «GrSinExcel» lays them out.
 */
import { A, H2, P } from '../shared.jsx';
import { DIFERENCIAS, PASA, PASOS, SE_QUEDA } from './datos.js';

const ICONOS = { pasa: 'M5 12.5l4.5 4.5L19 7.5', queda: 'M3 6h18M5 6v14h14V6M10 11h4' };

function Grupo({ tipo, titulo, filas }) {
  return (
    <div className="sx-caja">
      <h3 className={`sx-banda ${tipo}`}>
        <span aria-hidden="true">
          <svg viewBox="0 0 24 24" width="13" height="13">
            <path d={ICONOS[tipo]} />
          </svg>
        </span>
        {titulo}
      </h3>
      <ul>
        {filas.map(([hoja, nota, como]) => (
          <li key={hoja}>
            <div>
              <strong>{hoja}</strong>
              {nota && <small>{nota}</small>}
            </div>
            <p>{como}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function QuePasas() {
  return (
    <>
      <H2>¿Qué pasas de tu Excel y qué dejas ahí?</H2>
      <P>
        No tienes que pasar todo. Pasa lo que vas a usar mañana y deja en el archivo lo que ya pasó.
      </P>
      <Grupo tipo="pasa" titulo="Pásalo a la app" filas={PASA} />
      <Grupo tipo="queda" titulo="Déjalo en el archivo" filas={SE_QUEDA} />
      <P>
        Antes de subir tu lista de productos, dale una limpiada: borra los que ya no vendes, junta
        los repetidos («Coca 600» y «Coca-Cola 600 ml» son uno solo) y revisa que cada uno tenga
        costo. El plan gratis lleva hasta 50 productos activos: si tienes más, empieza por los que
        más vendes.
      </P>
    </>
  );
}

/** A step's text, with its `enlace` words as a link. */
function TextoDelPaso({ d, enlace }) {
  if (!enlace) return d;
  const [antes, despues] = d.split(enlace[0]);
  return (
    <>
      {antes}
      <A href={enlace[1]}>{enlace[0]}</A>
      {despues}
    </>
  );
}

/** The week plan, one card per step, each anchored `#paso-n` for the HowTo. */
export function Semana() {
  return (
    <>
      <H2>Cómo dejar las hojas de cálculo en una semana</H2>
      <div className="sx-semana">
        {PASOS.map((s, i) => (
          <div key={s.t} id={`paso-${i + 1}`}>
            <span>0{i + 1}</span>
            <h3>{s.t}</h3>
            <p>
              <TextoDelPaso {...s} />
            </p>
          </div>
        ))}
      </div>
    </>
  );
}

export function NoDanLoMismo() {
  return (
    <>
      <H2>¿Y si la app y tu Excel no dan lo mismo?</H2>
      <P>Es normal la primera semana, y casi siempre se explica rápido. Un ejemplo, el viernes:</P>
      <div className="sx-vs">
        <p>
          <span>LA APP</span> <strong>$3,180</strong> <b>34 ventas</b>
        </p>
        <p>
          <span>TU EXCEL</span> <strong>$3,065</strong> <b>32 ventas</b>
        </p>
      </div>
      <p className="sx-falta">
        Faltan 2 ventas y $115 en la hoja: las que cobraste con fila y ya no anotaste.
      </p>
      <table className="sx-tabla">
        <thead>
          <tr>
            <th scope="col">Lo que ves</th>
            <th scope="col">Lo más probable</th>
          </tr>
        </thead>
        <tbody>
          {DIFERENCIAS.map(([ves, causa]) => (
            <tr key={ves}>
              <th scope="row">{ves}</th>
              <td>{causa}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
