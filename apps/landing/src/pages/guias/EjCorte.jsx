/**
 * The corte guide's two worked sections, after the printable sheet: a day
 * with two shifts, and what the size of a difference tells you.
 */
import { DIA, PISTAS } from './contenido/corte-ejemplo.js';
import { Barra2, Equis, Palomita } from './Bloques.jsx';
import { PapelCorte } from './Papel.jsx';

function Turno({ t, n }) {
  return (
    <div className="gu-col">
      <h3 className="gu-lbl gu-gris">
        TURNO {n} · {t.quien.toUpperCase()}
      </h3>
      <PapelCorte t={t} sub={`Caja 1 · Turno de ${t.quien}`} quieto />
      <span className={`gu-res ${t.falta ? 'mal' : 'bien'}`}>
        {t.falta ? <Equis /> : <Palomita />}
        {t.falta ? 'Faltan $20' : 'Cuadra'}
      </span>
      <dl className="gu-destino">
        <div>
          <dt>Se guarda</dt>
          <dd className="mono">{t.guarda}</dd>
        </div>
        <div>
          <dt>Se queda de fondo</dt>
          <dd className="mono">$500</dd>
        </div>
      </dl>
    </div>
  );
}

export function DiaDosTurnos() {
  return (
    <section id="dia" className="gu-sec" aria-labelledby="dia-h">
      <h2 id="dia-h">Ejemplo: un día completo, con dos turnos</h2>
      <p className="gu-tx">
        Beto abre, Lupe cierra, y los dos usan la misma caja. Al terminar cada turno se guarda todo
        menos los $500, y la siguiente persona empieza con el mismo fondo.
      </p>
      <div className="gu-panel gu-dos">
        {DIA.map((t, i) => (
          <Turno key={t.quien} t={t} n={i + 1} />
        ))}
      </div>
      <p className="gu-tx">
        Con un solo corte en la noche también habrían faltado $20, pero nadie sabría de qué turno.
      </p>
      <div className="gu-panel">
        <div className="gu-suma">
          <span className="gu-lbl gu-gris">LA VENTA DE ESE DÍA</span>
          <strong className="mono">$10,410</strong>
        </div>
        <Barra2
          partes={[
            { texto: 'Efectivo $7,780', peso: 7780, tuyo: true },
            { texto: 'Tarjeta y transferencia $2,630', peso: 2630 },
          ]}
        />
        <p className="gu-tx">El corte revisa sólo el efectivo. La venta del día suma todo.</p>
      </div>
    </section>
  );
}

export function Pistas() {
  return (
    <section id="diferencia" className="gu-sec" aria-labelledby="diferencia-h">
      <h2 id="diferencia-h">¿Qué te dice la diferencia?</h2>
      <p className="gu-tx">
        Antes de recontar por tercera vez, mira la cantidad. Muchas veces ella sola te dice dónde
        buscar.
      </p>
      <ul className="gu-panel gu-pistas">
        {PISTAS.map(([tipo, cantidad, h, p]) => (
          <li key={`${tipo}${cantidad}`}>
            <span className={`gu-cant ${tipo === 'SOBRAN' ? 'sobra' : 'falta'}`}>
              <span>{tipo}</span> <strong className="mono">{cantidad}</strong>
            </span>
            <div>
              <h3>{h}</h3>
              <p>{p}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="gu-tx">
        Son pistas, no pruebas: revisa el registro antes de hablar con nadie. Si no lo encuentras,
        anota la diferencia tal cual y sigue.
      </p>
    </section>
  );
}
