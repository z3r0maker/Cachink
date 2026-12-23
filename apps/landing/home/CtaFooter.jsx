import { Brand } from './Nav.jsx';
import { ContactoLegal } from './ContactoLegal.jsx';
import { Don } from './Don.jsx';
import { Icon } from './icons.jsx';
import { SOCIAL_PROFILES } from '../landing/social.js';
import { LOGIN_URL, signupUrl } from '../landing/planes.js';

const COLS = [
  [
    'Producto',
    [
      ['#portal', 'El portal'],
      ['#como', 'La caja'],
      ['#asesor', 'Don Cuentas'],
      ['#precios', 'Precios'],
      ['/punto-de-venta/', 'Punto de venta gratis'],
    ],
  ],
  [
    'Recursos',
    [
      ['/recursos/', 'Guías'],
      ['/recursos/corte-de-caja/', 'Cómo hacer el corte de caja'],
      ['/recursos/precio-de-venta/', 'Cómo calcular el precio'],
      ['/recursos/sin-excel/', 'Cómo dejar el Excel'],
      ['/recursos/vs-excel/', 'Xangarro vs. Excel'],
      ['/recursos/nif/', '¿Qué es la NIF?'],
    ],
  ],
  [
    'Legal',
    [
      ['/acerca/', 'Acerca de'],
      ['/soporte/', 'Soporte'],
      ['/privacidad/', 'Aviso de privacidad'],
      ['/privacidad/arco/', 'Derechos ARCO'],
      ['/terminos/', 'Términos y condiciones'],
    ],
  ],
];

function Cta() {
  return (
    <section id="contacto" className="cta">
      <div className="xh-wrap cta-row">
        <Don pose="celebrando" size={170} className="cta-don" />
        <div className="cta-copy">
          <h2>¿Listo para que suene la caja?</h2>
          <p className="xlead">Crea tu cuenta en dos minutos y registra tu primera venta hoy.</p>
        </div>
        <div className="cta-actions">
          <a className="xbtn xbtn-dark cta-btn" href={signupUrl('xangarrito')}>
            Crear cuenta gratis
          </a>
          <span>
            ¿Ya tienes cuenta? <a href={LOGIN_URL}>Entra aquí</a>
          </span>
        </div>
      </div>
    </section>
  );
}

export default function CtaFooter() {
  return (
    <>
      <Cta />
      <footer className="foot">
        <div className="xh-wrap">
          <div className="foot-row">
            <div className="foot-brand">
              <Brand light />
              <p>Finanzas para emprendedores. Hecho en México, en español y en pesos.</p>
              <nav aria-label="Redes sociales" className="foot-redes">
                {SOCIAL_PROFILES.map((p) => (
                  <a
                    key={p.name}
                    className="foot-red"
                    href={p.url}
                    target="_blank"
                    rel="me noopener"
                    aria-label={`Xangarro en ${p.name}`}
                  >
                    <Icon name={p.name} size={20} />
                  </a>
                ))}
              </nav>
            </div>
            <div className="foot-cols">
              {COLS.map(([title, links]) => (
                <nav key={title} aria-label={title}>
                  <span className="xeyebrow">{title}</span>
                  {links.map(([href, label]) => (
                    <a key={href} href={href}>
                      {label}
                    </a>
                  ))}
                </nav>
              ))}
            </div>
          </div>
          <ContactoLegal className="foot-legal" prefijo="© 2026 " />
        </div>
      </footer>
    </>
  );
}
