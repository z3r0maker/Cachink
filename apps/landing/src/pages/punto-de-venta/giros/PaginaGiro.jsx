/**
 * A giro page under /punto-de-venta/ (L-12), the canvas boards «GrGiro…»:
 * the hub's hero fixed on one kind of business, its four cards, its own
 * block, the guides and calculators that fit it, its questions and the
 * other giro pages. `path` picks the page from giros/datos.js.
 */
import { signupUrl } from '../../../../landing/planes.js';
import { Cabecera, Trazo } from '../../herramientas/Partes.jsx';
import { GIROS, PUNTO_DE_VENTA } from '../datos.js';
import { Escena } from '../Escena.jsx';
import { Final } from '../Final.jsx';
import { giroPorPath } from './datos.js';
import { giroSchema } from './schema.js';
import { Especial, OtrosGiros, Relacionados, Tarjetas } from './Secciones.jsx';

function Miga({ pagina }) {
  return (
    <nav className="gv-miga" aria-label="Migas">
      <a href={PUNTO_DE_VENTA.path}>Punto de venta</a>
      <span aria-hidden="true">›</span>
      <span aria-current="page">{pagina.miga}</span>
    </nav>
  );
}

function Hero({ pagina }) {
  const giro = GIROS[pagina.giro];
  return (
    <div className="pv-hero gv-hero">
      <div className="pv-texto">
        <span className="pv-pill">
          <span className="pv-punto a-live" />
          {pagina.pill}
        </span>
        <h1 className="pv-h1">
          {pagina.h1[0]} <span className="hz-sticker">{pagina.h1[1]}</span>
        </h1>
        <p className="pv-lead">{pagina.lead}</p>
        <div className="pv-ctas">
          <a className="pv-btn" href={signupUrl('xangarrito')}>
            Crear cuenta gratis
            <Trazo d="M5 12h14M13 6l6 6-6 6" size={18} />
          </a>
        </div>
        <ul className="pv-checks">
          <li>✓ Gratis para siempre</li>
          <li>✓ Sin tarjeta</li>
          <li>✓ En español y en pesos</li>
        </ul>
      </div>
      <div className="pv-demo">
        <Escena giro={giro} />
      </div>
    </div>
  );
}

export default function PaginaGiro({ path }) {
  const pagina = giroPorPath(path);
  return (
    <div className="hz pv gv">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(giroSchema(pagina)) }}
      />
      <Cabecera actual="giro" />
      <Miga pagina={pagina} />
      <main id="main-content">
        <Hero pagina={pagina} />
        <Tarjetas pagina={pagina} />
        <Especial especial={pagina.especial} />
        <Relacionados claves={pagina.relacionados} />
        <Final preguntas={pagina.preguntas} />
        <OtrosGiros titulo="¿Tienes otro negocio?" actual={pagina.slug} />
      </main>
    </div>
  );
}
