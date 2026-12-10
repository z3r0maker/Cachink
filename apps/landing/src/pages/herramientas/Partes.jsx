/**
 * The pieces both calculators share, as the board draws them: the page frame
 * (header, title, questions), a slider, the yellow result card with its
 * WhatsApp button, and Don Cuentas's black message box.
 */
import { useState } from 'react';
import { Brand } from '../../../home/Nav.jsx';
import { signupUrl } from '../../../landing/planes.js';
import { TRAZOS } from './iconos.js';
import { whatsappUrl } from './formato.js';
import { herramientaSchema } from './schema.js';
import { Video } from './Video.jsx';

/** A Lucide path at `size` px, in the current colour. */
export function Trazo({ d, size = 18 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className="hz-trazo" aria-hidden="true">
      <path d={TRAZOS[d] ?? d} />
    </svg>
  );
}

/** Flips on every change, so a class pair (a/b) restarts its animation. */
export function useParidad() {
  const [par, setPar] = useState(false);
  return [par, () => setPar((p) => !p)];
}

/**
 * The header every standalone landing page shares: logo, Precios, Punto de
 * venta, Guías and the CTA. `actual` names the page it sits on, which its
 * link marks: 'punto-de-venta' is that page, 'giro' one of its giro pages.
 */
const MARCA_PV = { 'punto-de-venta': 'page', giro: 'true' };

export function Cabecera({ actual }) {
  return (
    <header className="hz-header">
      <Brand size={38} />
      <span className="hz-flex" />
      <a className="hz-navlink" href="/#precios">
        Precios
      </a>
      <a className="hz-navlink" href="/punto-de-venta/" aria-current={MARCA_PV[actual]}>
        Punto de venta
      </a>
      <a className="hz-navlink" href="/recursos/">
        Guías
      </a>
      <a className="hz-cta" href={signupUrl('xangarrito')}>
        Crear cuenta gratis
      </a>
    </header>
  );
}

export function Marco({ herramienta, children }) {
  const { h1, lead } = herramienta;
  return (
    <div className="hz">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(herramientaSchema(herramienta)) }}
      />
      <Cabecera />
      <main id="main-content">
        <div className="hz-cabeza">
          <h1 className="hz-h1">
            {h1[0]} <span className="hz-sticker">{h1[1]}</span>
          </h1>
          <p className="hz-lead">{lead}</p>
        </div>
        {children}
        {herramienta.video ? <Video video={herramienta.video} /> : null}
        <section className="hz-faq" aria-label="Preguntas frecuentes">
          {herramienta.preguntas.map(([q, a]) => (
            <div key={q} className="hz-faq-item">
              <h2>{q}</h2>
              <p>{a}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}

/** One slider: label and help on the left, the value on the right, the bar below. */
export function Barra({ label, ayuda, texto, valor, min, max, paso, onChange }) {
  return (
    <label className="hz-barra">
      <span className="hz-barra-fila">
        <span className="hz-barra-txt">
          <span className="hz-barra-label">{label}</span>
          <span className="hz-barra-ayuda">{ayuda}</span>
        </span>
        <output className="hz-barra-valor mono">{texto}</output>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={paso}
        value={valor}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}

/** The yellow card: the figure, a line under it and the WhatsApp button. */
export function Resultado({ titulo, grande, sufijo, chico, mensaje, pop }) {
  return (
    <div className="hz-resultado">
      <span className="hz-res-titulo">{titulo}</span>
      <span className={`hz-res-grande mono ${pop}`}>
        {grande}
        {sufijo ? <span className="hz-res-sufijo">{sufijo}</span> : null}
      </span>
      <span className="hz-res-chico">{chico}</span>
      <div className="hz-compartir">
        <a className="hz-wa" href={whatsappUrl(mensaje)} target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d={TRAZOS.globo} strokeWidth="2" />
            <g transform="translate(7.2 7.2) scale(.4)">
              <path d={TRAZOS.tel} strokeWidth="4.6" />
            </g>
          </svg>
          Mándalo por WhatsApp
        </a>
        <span className="hz-compartir-nota">A tu socio, a tu contador o a quien te preste.</span>
      </div>
    </div>
  );
}

/** Don Cuentas in the black box, as he speaks across the site. */
export function DonDice({ children }) {
  return (
    <div className="hz-don">
      <img
        className="hz-feliz"
        src="/assets/don/celebrando.webp"
        alt="Don Cuentas"
        width="76"
        height="76"
      />
      <p>{children}</p>
    </div>
  );
}
