/**
 * The blocks every guide repeats, in the order the boards lay them out:
 * the steps, the mistakes, the black Xangarro box, the questions, the side
 * cards and «Otras guías». Guia.jsx puts them on the page.
 */
import { signupUrl } from '../../../landing/planes.js';
import { ARTICLE_BY_SLUG } from '../../articles.js';
import { CALCULADORAS, GUIAS } from './datos.js';

export const Flecha = ({ size = 18 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} className="gu-trazo" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export const Equis = () => (
  <span className="gu-ico">
    <svg viewBox="0 0 24 24" width="10" height="10" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  </span>
);

export const Palomita = () => (
  <span className="gu-ico">
    <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  </span>
);

/** An amount split in two, with its key below; `tuyo` paints a part yellow. */
export function Barra2({ partes }) {
  return (
    <div className="gu-barra2">
      <div aria-hidden="true">
        {partes.map((p) => (
          <span key={p.texto} className={p.tuyo ? 'tuyo' : undefined} style={{ flex: p.peso }} />
        ))}
      </div>
      <ul>
        {partes.map((p) => (
          <li key={p.texto} className={p.tuyo ? 'tuyo' : undefined}>
            {p.texto}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Pasos({ g }) {
  return (
    <section id="pasos" className="gu-sec" aria-labelledby="pasos-h">
      <h2 id="pasos-h">{g.pasosH2}</h2>
      <ol className="gu-pasos">
        {g.pasos.map(([h, p], i) => (
          <li key={h} id={`paso-${i + 1}`} className="gu-paso">
            <span className="gu-num">{i + 1}</span>
            <div>
              <h3>{h}</h3>
              <p>{p}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Errores({ errores }) {
  return (
    <section id="errores" className="gu-sec" aria-labelledby="errores-h">
      <h2 id="errores-h">Los errores que más cuestan</h2>
      <ul className="gu-errores">
        {errores.map(([mal, bien]) => (
          <li key={mal} className="gu-err">
            <div className="gu-mal">
              <span className="gu-rot">
                <Equis />
                EL ERROR
              </span>
              <strong>{mal}</strong>
            </div>
            <div className="gu-bien">
              <span className="gu-rot">
                <Palomita />
                MEJOR ASÍ
              </span>
              <span className="gu-t">{bien}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Xangarro({ xg }) {
  return (
    <section className="gu-xg" aria-labelledby="xg-h">
      <span className="gu-dib" style={{ background: xg.fondo }}>
        <img src={xg.img} alt="" width="200" height="200" loading="lazy" />
      </span>
      <div className="gu-xg-txt">
        <span className="gu-marca">XANGARRO!</span>
        <h2 id="xg-h">{xg.h2}</h2>
        <p>{xg.p}</p>
        <a className="gu-btn" href={signupUrl('xangarrito')}>
          Crear cuenta gratis
        </a>
      </div>
    </section>
  );
}

export function Preguntas({ preguntas }) {
  return (
    <section id="preguntas" className="gu-sec" aria-labelledby="preguntas-h">
      <h2 id="preguntas-h">Preguntas frecuentes</h2>
      <div className="gu-faq">
        {preguntas.map(([q, a]) => (
          <div key={q} className="gu-preg">
            <h3>{q}</h3>
            <p>{a}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/** The two side cards: a free calculator and the free point of sale. */
export function Tarjetas({ calc }) {
  const c = CALCULADORAS[calc];
  return (
    <>
      <div className="gu-mini" style={{ background: c.fondo }}>
        <span className="gu-lbl">CALCULADORA GRATIS</span>
        <strong>{c.titulo}</strong>
        <span className="gu-t">{c.texto}</span>
        <a className="gu-btn gu-btn-blanco" href={c.href}>
          Abrir la calculadora
        </a>
      </div>
      <div className="gu-mini gu-mini-pv">
        <span className="gu-lbl">PUNTO DE VENTA GRATIS</span>
        <strong>Cobra, lleva tu caja y ve tus números.</strong>
        <span className="gu-t">En el teléfono o la computadora que ya tienes. Sin tarjeta.</span>
        <a className="gu-btn gu-btn-blanco" href="/punto-de-venta/">
          Ver el punto de venta
        </a>
      </div>
    </>
  );
}

/** The other three guides, so no guide is a dead end for a reader or a crawler. */
export function Otras({ slug }) {
  return (
    <section className="gu-sec gu-otras" aria-labelledby="otras-h">
      <h2 id="otras-h">Otras guías</h2>
      <div className="gu-rel">
        {GUIAS.filter((g) => g.slug !== slug).map((g) => (
          <a key={g.slug} href={`/recursos/${g.slug}/`}>
            <span className="gu-lbl">GUÍA</span>
            <strong>{ARTICLE_BY_SLUG[g.slug].title}</strong>
            <span className="gu-d">{g.resumen}</span>
            <span className="gu-ir">
              Leer la guía
              <Flecha />
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
