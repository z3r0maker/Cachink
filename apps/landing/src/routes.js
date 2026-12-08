/**
 * The route manifest — the one list every crawler-facing artifact is built
 * from: the prerendered HTML (title, description, canonical, OG/Twitter
 * card), sitemap.xml and the smoke test that proves each page rendered.
 *
 * `sources` are the paths (relative to apps/landing) whose last commit dates
 * the page's `<lastmod>`; `type` picks the Open Graph object type. A route
 * with `index: false` is written but kept out of the sitemap and marked
 * noindex; `outFile` names the file when it is not index.html. `absent` lists
 * text a page must not publish.
 */
import { COBRO_ABIERTO, PLANES, esPronto, signupUrl } from '../landing/planes.js';
import { LISTA_HERRAMIENTAS, herramientaPath } from './pages/herramientas/datos.js';
import { PREGUNTAS, PUNTO_DE_VENTA } from './pages/punto-de-venta/datos.js';
import { RUTAS_GUIAS } from './routes-guias.js';

/** ADR-165: a plan that cannot be bought yet has no button, so no link to its signup. */
const SIN_BOTON = PLANES.filter(esPronto).map((p) => `href="${signupUrl(p.id)}"`);

export const ROUTES = [
  {
    path: '/',
    outDir: 'dist',
    title: 'Punto de venta gratis para tu negocio en México · Xangarro',
    description:
      'Punto de venta gratis para emprendedores y negocios pequeños en México: cobra, lleva tu caja e inventario sin internet y ve tus estados NIF.',
    smoke: 'El mostrador cobra',
    // ADR-165: while charging is closed the page offers no paid plan to choose.
    absent: COBRO_ABIERTO ? [] : ['Elegir este plan', 'Recomendado', ...SIN_BOTON],
    type: 'website',
    changefreq: 'weekly',
    priority: '1.0',
    sources: ['home', 'landing', 'index.html', 'src/structured-data.js'],
  },
  {
    path: '/recursos/',
    outDir: 'dist/recursos',
    title: 'Recursos para pequeños negocios · Xangarro',
    description:
      'Guías prácticas sobre control de caja, estados financieros NIF y comparativas para dueños de pequeños negocios en México.',
    smoke: 'Guías para llevar mejor',
    type: 'website',
    changefreq: 'weekly',
    priority: '0.8',
    sources: ['src/pages/Recursos.jsx', 'src/pages/herramientas/EnRecursos.jsx'],
  },
  {
    path: '/recursos/sin-excel/',
    outDir: 'dist/recursos/sin-excel',
    title: 'Cómo dejar de llevar tu contabilidad en Excel · Xangarro',
    description:
      'Guía para dejar de llevar la contabilidad de tu negocio en Excel u hojas de cálculo: qué usar en su lugar y cómo hacer el cambio en una semana.',
    smoke: 'Cómo dejar de llevar la contabilidad',
    type: 'article',
    changefreq: 'monthly',
    priority: '0.7',
    sources: ['src/pages/articles/SinExcel.jsx'],
  },
  {
    path: '/recursos/nif/',
    outDir: 'dist/recursos/nif',
    title: 'Estados financieros NIF sin ser contador · Xangarro',
    description:
      'Qué son los estados financieros NIF que piden contadores y bancos en México, y cómo generarlos desde tu app de caja, en lenguaje simple.',
    smoke: 'Estados financieros NIF',
    type: 'article',
    changefreq: 'monthly',
    priority: '0.7',
    sources: ['src/pages/articles/NIF.jsx'],
  },
  {
    path: '/recursos/errores-caja/',
    outDir: 'dist/recursos/errores-caja',
    title: '5 errores al registrar ventas en efectivo · Xangarro',
    description:
      'Los errores más frecuentes al llevar la caja en efectivo de un pequeño negocio, y cómo un registro simple los elimina.',
    smoke: '5 errores comunes',
    type: 'article',
    changefreq: 'monthly',
    priority: '0.7',
    sources: ['src/pages/articles/ErroresCaja.jsx'],
  },
  {
    path: '/recursos/vs-excel/',
    outDir: 'dist/recursos/vs-excel',
    title: 'Xangarro vs hojas de cálculo: comparativa honesta',
    description:
      'Comparación directa entre usar Excel o Google Sheets y una app de caja especializada para el control financiero de pequeños negocios en México.',
    smoke: 'comparativa honesta',
    type: 'article',
    changefreq: 'monthly',
    priority: '0.7',
    sources: ['src/pages/articles/VsExcel.jsx'],
  },
  ...RUTAS_GUIAS,
  {
    path: PUNTO_DE_VENTA.path,
    outDir: `dist/${PUNTO_DE_VENTA.slug}`,
    title: 'Punto de venta gratis para cualquier negocio · Xangarro',
    description: PUNTO_DE_VENTA.descripcion,
    smoke: PREGUNTAS[0][0],
    og: { slug: PUNTO_DE_VENTA.slug, alt: PUNTO_DE_VENTA.titulo },
    type: 'website',
    changefreq: 'monthly',
    priority: '0.9',
    sources: [
      'src/pages/punto-de-venta',
      'src/pages/herramientas/Partes.jsx',
      'src/pages/herramientas/Ticket.jsx',
      'home/Ticker.jsx',
    ],
  },
  ...LISTA_HERRAMIENTAS.map((h) => ({
    path: herramientaPath(h.slug),
    outDir: `dist/herramientas/${h.slug}`,
    title: `${h.nombre} gratis · Xangarro`,
    description: h.descripcion,
    smoke: h.preguntas[0][0],
    og: { slug: h.slug, alt: h.titulo },
    type: 'website',
    changefreq: 'monthly',
    priority: '0.8',
    sources: ['src/pages/herramientas', '../../packages/domain/src/herramientas'],
  })),
  {
    path: '/privacidad/',
    outDir: 'dist/privacidad',
    title: 'Aviso de privacidad · Xangarro',
    description:
      'Cómo trata Xangarro tus datos personales, con quién los comparte y cómo ejercer tus derechos ARCO.',
    smoke: 'Aviso de Privacidad Integral',
    // The draft's banner and its notes for counsel are never published.
    absent: ['BORRADOR', 'Nota:', 'Nota para revisión'],
    type: 'website',
    changefreq: 'monthly',
    priority: '0.3',
    sources: ['src/pages/legal', '../../docs/legal/aviso/aviso-integral.md'],
  },
  {
    path: '/privacidad/arco/',
    outDir: 'dist/privacidad/arco',
    title: 'Derechos ARCO · Xangarro',
    description:
      'Cómo pedir acceso, rectificación, cancelación u oposición sobre tus datos personales en Xangarro, y en qué plazos respondemos.',
    smoke: 'derechos ARCO',
    // Section B is the staff's internal annex.
    absent: ['BORRADOR', 'Anexo interno', 'Nota:'],
    type: 'website',
    changefreq: 'monthly',
    priority: '0.3',
    sources: ['src/pages/legal', '../../docs/legal/aviso/arco-procedimiento.md'],
  },
  {
    path: '/terminos/',
    outDir: 'dist/terminos',
    title: 'Términos y Condiciones · Xangarro',
    description:
      'Las condiciones para usar Xangarro: tu cuenta, planes y cobros recurrentes, cancelación, el Asesor con IA y tus datos.',
    smoke: 'Quién te presta el servicio',
    // The draft's title note, banner and open questions for counsel are never published.
    absent: [
      'borrador',
      'Borrador',
      'Preguntas abiertas',
      'OQ-T1',
      '](http',
      'Revisión:',
      'Nota para revisión',
    ],
    type: 'website',
    changefreq: 'monthly',
    priority: '0.3',
    sources: ['src/pages/legal', '../../docs/legal/aviso/terminos-borrador.md'],
  },
  {
    path: '/soporte/',
    outDir: 'dist/soporte',
    title: 'Soporte · Xangarro',
    description:
      'Cómo pedir ayuda con Xangarro: el correo de soporte, vincular un dispositivo, un NIP olvidado, y cómo llevarte tus datos o eliminar tu cuenta.',
    // Google Play's account-deletion URL points at this section (ADR-136).
    smoke: 'id="eliminar-tu-cuenta"',
    // A link or bold the page renderer failed to parse would show its Markdown.
    absent: ['](http', '](#', '**'],
    type: 'website',
    changefreq: 'monthly',
    priority: '0.4',
    sources: [
      'src/pages/Soporte.jsx',
      'src/pages/soporte',
      'src/pages/legal',
      '../../docs/store/soporte.md',
    ],
  },
  {
    path: '/acerca/',
    outDir: 'dist/acerca',
    title: 'Acerca de Xangarro · Hecho en Zapopan',
    description:
      'Por qué existe Xangarro, quiénes lo construyen y qué creemos: finanzas para los negocios mexicanos que apenas empiezan.',
    smoke: 'Por qué existe Xangarro',
    type: 'website',
    changefreq: 'monthly',
    priority: '0.5',
    sources: ['src/pages/Acerca.jsx', 'landing/authors.js', 'landing/empresa.js'],
  },
  {
    path: '/404',
    outDir: 'dist',
    outFile: '404.html',
    title: 'Esta página no cuadra · Xangarro',
    description:
      'Corte de caja: página esperada 1, encontrada 0. Don Cuentas ya lo revisó. Vuelve al inicio o a las guías.',
    smoke: 'Esta página no cuadra',
    type: 'website',
    index: false,
    sources: ['src/pages/NotFound.jsx'],
  },
];
