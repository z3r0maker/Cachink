/**
 * The four how-to guides' entries in the route manifest (routes.js): their
 * description is the Article's, their smoke the page's last question.
 */
import { GUIAS } from './pages/guias/datos.js';
import { ARTICLE_BY_SLUG } from './articles.js';

/** Each guide's <title>: at most 60 characters with the brand. */
const TITULOS = {
  'corte-de-caja': 'Cómo hacer el corte de caja, paso a paso · Xangarro',
  fiado: 'Cómo llevar el fiado sin perder dinero · Xangarro',
  inventario: 'Cómo llevar el inventario de tu tienda · Xangarro',
  'precio-de-venta': 'Cómo calcular el precio de venta sin perder · Xangarro',
};

/** The corte guide also offers the printable sheet. */
const FUENTES_EXTRA = { 'corte-de-caja': ['public/formatos', 'scripts/formato'] };

export const RUTAS_GUIAS = GUIAS.map((g) => ({
  path: `/recursos/${g.slug}/`,
  outDir: `dist/recursos/${g.slug}`,
  title: TITULOS[g.slug],
  description: ARTICLE_BY_SLUG[g.slug].description,
  // The last question proves the whole page rendered, down to the FAQ.
  smoke: g.preguntas.at(-1)[0],
  type: 'article',
  changefreq: 'monthly',
  priority: '0.8',
  sources: [
    'src/pages/guias',
    'src/pages/herramientas/Ticket.jsx',
    ...(FUENTES_EXTRA[g.slug] ?? []),
  ],
}));
