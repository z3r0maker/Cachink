import { SLUGS_GIRO, giroPath } from '../src/pages/punto-de-venta/giros/rutas.js';

/** [label, its giro page when it has one]. */
const GIROS = [
  ['Taquerías y fondas', giroPath(SLUGS_GIRO.fondas)],
  ['Panaderías y cafés'],
  ['Tiendas de abarrotes', giroPath(SLUGS_GIRO.abarrotes)],
  ['Talleres y servicios'],
  ['Consultorios'],
  ['Puestos y tianguis'],
  ['Papelerías', giroPath(SLUGS_GIRO.papelerias)],
  ['Estéticas'],
];

export function ParaQuien() {
  return (
    <section className="xh-band quien">
      <div className="xh-wrap quien-row">
        <h2>Si tienes caja, tienes Xangarro.</h2>
        <p className="xbody quien-lead">
          Punto de venta y control de caja para tiendas de abarrotes, fondas, puestos y negocios
          pequeños en México, del mostrador al estado financiero.
        </p>
        <ul className="quien-list">
          {GIROS.map(([g, href]) => {
            const clase = g === 'Tiendas de abarrotes' ? 'xtag on' : 'xtag';
            return (
              <li key={g}>
                {href ? (
                  <a className={`${clase} quien-liga`} href={href}>
                    {g}
                  </a>
                ) : (
                  <span className={clase}>{g}</span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
