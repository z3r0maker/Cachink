/**
 * /punto-de-venta/ (L-12), the canvas board «GrPagina»: the free point of
 * sale for any business with a caja. The hero switches between five kinds of
 * business; the rest of the page is the same for all of them.
 */
import { useState } from 'react';
import { Don } from '../../../home/Don.jsx';
import { Ticker } from '../../../home/Ticker.jsx';
import { signupUrl } from '../../../landing/planes.js';
import { Cabecera, Trazo } from '../herramientas/Partes.jsx';
import { Escena } from './Escena.jsx';
import { GIROS, NEGOCIOS, PREGUNTAS, PUNTO_DE_VENTA, TARJETAS } from './datos.js';
import { ICONOS } from './iconos.js';
import { puntoDeVentaSchema } from './schema.js';

const ALTA = signupUrl('xangarrito');

function Giros({ id, onPick }) {
  return (
    <div className="pv-giros" role="group" aria-label="¿Qué vendes?">
      <span className="pv-giros-t">¿Qué vendes? Así se ve tu caja:</span>
      {Object.entries(GIROS).map(([clave, g]) => (
        <button
          key={clave}
          type="button"
          className="pv-chip"
          aria-pressed={clave === id}
          onClick={() => onPick(clave)}
        >
          <Trazo d={ICONOS[clave]} size={16} />
          {g.label}
        </button>
      ))}
    </div>
  );
}

function Hero() {
  const [id, setId] = useState('comida');
  const { h1 } = PUNTO_DE_VENTA;
  return (
    <div className="pv-hero">
      <div className="pv-texto">
        <span className="pv-pill">
          <span className="pv-punto a-live" />
          Punto de venta gratis
        </span>
        <h1 className="pv-h1">
          {h1[0]} <span className="hz-sticker">{h1[1]}</span>
        </h1>
        <p className="pv-lead">
          Cobra en la computadora, la tablet o el teléfono que ya tienes, lleva tu caja y tu
          inventario aunque se vaya el internet, y ve tus números al momento. Para tiendas, comida,
          papelerías, servicios y cualquier negocio con caja.
        </p>
        <div className="pv-ctas">
          <a className="pv-btn" href={ALTA}>
            Crear cuenta gratis
            <Trazo d="M5 12h14M13 6l6 6-6 6" size={18} />
          </a>
          <a className="pv-btn pv-btn-blanco" href="#pv-caja">
            Ver cómo se cobra
          </a>
        </div>
        <ul className="pv-checks">
          <li>✓ Gratis para siempre</li>
          <li>✓ Sin tarjeta</li>
          <li>✓ En español y en pesos</li>
        </ul>
      </div>
      <div className="pv-demo" id="pv-caja">
        <Giros id={id} onPick={setId} />
        <Escena key={id} giro={GIROS[id]} />
      </div>
    </div>
  );
}

function Mostrador() {
  return (
    <section className="pv-mostrador" aria-labelledby="pv-mostrador">
      <h2 id="pv-mostrador">Lo que hace por ti en el mostrador</h2>
      <div className="pv-tarjetas">
        {TARJETAS.map(([dibujo, fondo, titulo, texto]) => (
          <article key={dibujo} className="pv-tarjeta">
            <span className="pv-dibujo" style={{ background: fondo }}>
              <img
                src={`/assets/punto-de-venta/${dibujo}.webp`}
                alt=""
                width="170"
                height="170"
                loading="lazy"
                decoding="async"
              />
            </span>
            <h3>{titulo}</h3>
            <p>{texto}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function Final() {
  return (
    <section className="pv-final">
      <div className="pv-preguntas" aria-labelledby="pv-preguntas">
        <h2 id="pv-preguntas">Preguntas rápidas</h2>
        {PREGUNTAS.map(([q, a]) => (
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

export default function PuntoDeVenta() {
  return (
    <div className="hz pv">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(puntoDeVentaSchema()) }}
      />
      <Cabecera actual="punto-de-venta" />
      <main id="main-content">
        <Hero />
        <Ticker words={NEGOCIOS} grande />
        <Mostrador />
        <Final />
      </main>
    </div>
  );
}
