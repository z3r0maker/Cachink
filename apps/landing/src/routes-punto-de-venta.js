/**
 * /punto-de-venta/ and its giro pages' entries in the route manifest
 * (routes.js). The giro pages share the hub's social card; each one's smoke
 * is its own block's heading, which no other page has.
 */
import { PREGUNTAS, PUNTO_DE_VENTA } from './pages/punto-de-venta/datos.js';
import { PAGINAS_GIRO } from './pages/punto-de-venta/giros/datos.js';

export const RUTAS_PUNTO_DE_VENTA = [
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
  ...PAGINAS_GIRO.map((g) => ({
    path: g.path,
    outDir: `dist/${PUNTO_DE_VENTA.slug}/${g.slug}`,
    title: g.title,
    description: g.descripcion,
    smoke: g.especial.h2,
    og: { slug: PUNTO_DE_VENTA.slug, alt: g.titulo },
    type: 'website',
    changefreq: 'monthly',
    priority: '0.8',
    sources: [
      'src/pages/punto-de-venta',
      'src/pages/herramientas/Partes.jsx',
      'src/pages/herramientas/Ticket.jsx',
    ],
  })),
];
