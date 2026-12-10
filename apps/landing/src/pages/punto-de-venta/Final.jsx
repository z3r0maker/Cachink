/**
 * The end of /punto-de-venta/ and its giro pages, as the boards draw it: the
 * questions on the left and the black sign-up box with Don Cuentas.
 */
import { Don } from '../../../home/Don.jsx';
import { signupUrl } from '../../../landing/planes.js';

const ALTA = signupUrl('xangarrito');

export function Final({ preguntas }) {
  return (
    <section className="pv-final">
      <div className="pv-preguntas" aria-labelledby="pv-preguntas">
        <h2 id="pv-preguntas">Preguntas rápidas</h2>
        {preguntas.map(([q, a]) => (
          <div key={q} className="pv-pregunta">
            <h3>{q}</h3>
            <p>{a}</p>
          </div>
        ))}
      </div>
      <aside className="pv-aside">
        <span className="pv-aside-marca">XANGARRO!</span>
        <p>Abre tu primer turno hoy. Sin tarjeta y sin instalar nada en la computadora.</p>
        <a className="pv-btn pv-btn-claro" href={ALTA}>
          Crear cuenta gratis
        </a>
        <Don pose="hola" size={150} className="pv-aside-don" />
      </aside>
    </section>
  );
}
