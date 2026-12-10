/**
 * The giro pages under /punto-de-venta/ (L-12): one per kind of business,
 * each a board «GrGiro…» on the canvas. routes.js, the llms files, the
 * pages and the hub's links read this list.
 */
import { ABARROTES } from './abarrotes.js';
import { FONDAS } from './fondas.js';
import { PAPELERIAS } from './papelerias.js';
import { giroPath } from './rutas.js';

export const PAGINAS_GIRO = [ABARROTES, FONDAS, PAPELERIAS].map((p) => ({
  ...p,
  path: giroPath(p.slug),
  titulo: p.h1.join(' '),
}));

export const giroPorPath = (path) => PAGINAS_GIRO.find((p) => p.path === path);
