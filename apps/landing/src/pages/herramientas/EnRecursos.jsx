/**
 * The calculators as the guides index lists them, below the guides: one card
 * each, in the guides' card style, so the pages have a link from the site.
 */
import { LISTA_HERRAMIENTAS, herramientaPath } from './datos.js';

const tarjeta = {
  display: 'block',
  textDecoration: 'none',
  background: 'var(--white)',
  border: '2.5px solid var(--black)',
  borderRadius: 16,
  boxShadow: '5px 5px 0 var(--black)',
  padding: 'clamp(20px, 4vw, 28px)',
  color: 'var(--black)',
};
const etiqueta = {
  display: 'inline-block',
  background: 'var(--yellow)',
  border: '2px solid var(--black)',
  borderRadius: 6,
  padding: '3px 9px',
  fontSize: 10,
  fontWeight: 800,
  letterSpacing: '0.1em',
  textTransform: 'uppercase',
  marginBottom: 10,
};

export function CalculadorasEnRecursos() {
  return (
    <section aria-labelledby="calculadoras" style={{ marginTop: 48 }}>
      <h2
        id="calculadoras"
        style={{ fontSize: 26, fontWeight: 900, letterSpacing: '-0.03em', margin: '0 0 16px' }}
      >
        Calculadoras gratis
      </h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {LISTA_HERRAMIENTAS.map((h) => (
          <a key={h.slug} href={herramientaPath(h.slug)} style={tarjeta}>
            <span style={etiqueta}>Calculadora · sin cuenta</span>
            <h3
              style={{
                fontSize: 'clamp(17px, 3vw, 21px)',
                fontWeight: 800,
                letterSpacing: '-0.02em',
                margin: '0 0 10px',
                lineHeight: 1.25,
              }}
            >
              {h.titulo}
            </h3>
            <p style={{ fontSize: 14, lineHeight: 1.6, margin: '0 0 16px' }}>{h.descripcion}</p>
            <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.04em' }}>
              Abrir la calculadora →
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
