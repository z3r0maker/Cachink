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

/**
 * Each guide's own files, so its date moves when its content does and not
 * when another guide or the shared template changes.
 */
const de = (...archivos) => archivos.map((f) => `src/pages/guias/${f}`);
const FUENTES = {
  'corte-de-caja': [
    ...de('VisCorte.jsx', 'EjCorte.jsx', 'contenido/corte.js', 'contenido/corte-ejemplo.js'),
    'public/formatos',
    'scripts/formato',
  ],
  fiado: de('VisFiado.jsx', 'contenido/fiado.js'),
  inventario: de('VisInventario.jsx', 'contenido/inventario.js'),
  'precio-de-venta': de('VisPrecio.jsx', 'EjPrecio.jsx', 'contenido/precio.js'),
};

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
  sources: FUENTES[g.slug],
}));
