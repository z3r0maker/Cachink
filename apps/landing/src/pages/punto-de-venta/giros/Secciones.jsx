/**
 * The sections of a giro page below its hero, as the boards «GrGiro…» draw
 * them: the four cards, the page's own block, the guides and calculators,
 * and the links to the other kinds of business.
 */
import { Trazo } from '../../herramientas/Partes.jsx';
import { PUNTO_DE_VENTA } from '../datos.js';
import { ICONOS } from '../iconos.js';
import { PAGINAS_GIRO } from './datos.js';
import { RELACIONADOS } from './relacionados.js';

const FLECHA = 'M5 12h14M13 6l6 6-6 6';

export function Tarjetas({ pagina }) {
  return (
    <section className="pv-mostrador" aria-labelledby="gv-pide">
      <h2 id="gv-pide">{pagina.tarjetasH2}</h2>
      <div className="pv-tarjetas">
        {pagina.tarjetas.map(([icono, fondo, titulo, texto]) => (
          <article key={titulo} className="pv-tarjeta">
            <span className="gv-tile" style={{ background: fondo }}>
              <Trazo d={ICONOS[icono]} size={30} />
            </span>
            <h3>{titulo}</h3>
            <p>{texto}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Especial({ especial }) {
  return (
    <section className="gv-sec" aria-labelledby="gv-esp">
      <div className="gv-esp">
        <div className="gv-esp-texto">
          <span className="gv-lbl">{especial.etiqueta}</span>
          <h2 id="gv-esp">{especial.h2}</h2>
          <p>{especial.texto}</p>
          <ul className="gv-puntos">
            {especial.puntos.map((t) => (
              <li key={t}>
                <i aria-hidden="true">✓</i>
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="gv-panel">
          <span className="gv-lbl">{especial.panel}</span>
          {especial.filas.map(([n, d, v, fuerte]) => (
            <div key={n} className={fuerte ? 'gv-fila fuerte' : 'gv-fila'}>
              <strong>{n}</strong>
              <span className="d">{d}</span>
              <span className="v mono">{v}</span>
            </div>
          ))}
          <span className="gv-nota">{especial.nota}</span>
        </div>
      </div>
    </section>
  );
}

export function Relacionados({ claves }) {
  return (
    <section className="gv-sec" aria-labelledby="gv-rel">
      <h2 id="gv-rel">Guías y calculadoras para tu negocio</h2>
      <div className="gv-rel">
        {claves.map((k) => {
          const r = RELACIONADOS[k];
          return (
            <a key={k} href={r.href}>
              <span className="gv-lbl">{r.etiqueta}</span>
              <strong>{r.titulo}</strong>
              <span className="t">{r.texto}</span>
              <span className="ir">
                {r.accion}
                <Trazo d={FLECHA} size={18} />
              </span>
            </a>
          );
        })}
      </div>
    </section>
  );
}

/**
 * Chips to the giro pages. On a giro page (`actual`) the other two, then
 * «Cualquier negocio con caja» back to /punto-de-venta/; on the hub, all three.
 */
export function OtrosGiros({ titulo, actual }) {
  const otros = PAGINAS_GIRO.filter((p) => p.slug !== actual).map((p) => [
    p.path,
    ICONOS[p.giro],
    p.miga,
  ]);
  if (actual) otros.push([PUNTO_DE_VENTA.path, ICONOS.todos, 'Cualquier negocio con caja']);
  return (
    <section className="gv-sec gv-otros" aria-labelledby="gv-otros">
      <h2 id="gv-otros">{titulo}</h2>
      <div className="gv-chips">
        {otros.map(([href, icono, label]) => (
          <a key={href} className="gv-otro" href={href}>
            <Trazo d={icono} size={18} />
            {label}
          </a>
        ))}
      </div>
    </section>
  );
}
