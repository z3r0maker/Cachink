/**
 * The four how-to guides under /recursos/ (L-12), in the order «Otras guías»
 * lists them. Plain data, no JSX: routes.js and the llms files read it too.
 */
import { CORTE } from './contenido/corte.js';
import { FIADO } from './contenido/fiado.js';
import { INVENTARIO } from './contenido/inventario.js';
import { PRECIO } from './contenido/precio.js';

export const GUIAS = [CORTE, FIADO, INVENTARIO, PRECIO];

export const GUIA_POR_SLUG = Object.fromEntries(GUIAS.map((g) => [g.slug, g]));

/** The side card under each guide: one of the two free calculators. */
export const CALCULADORAS = {
  equilibrio: {
    titulo: '¿Cuánto tienes que vender al día para no perder?',
    texto: 'Tus gastos fijos y tu margen: te da la venta mínima del día.',
    href: '/herramientas/punto-de-equilibrio/',
    fondo: 'var(--yellow-soft)',
  },
  precio: {
    titulo: '¿A cuánto lo vendes para ganarle?',
    texto: 'El costo y lo que quieres ganar: te da el precio de mostrador.',
    href: '/herramientas/precio-y-margen/',
    fondo: 'var(--peach)',
  },
};

/** The printable sheet the corte guide offers, built by scripts/generate-formato.mjs. */
export const FORMATO_CORTE = {
  pdf: '/formatos/corte-de-caja.pdf',
  miniatura: '/formatos/corte-de-caja.webp',
  qr: 'https://xangarro.mx/punto-de-venta/',
};
