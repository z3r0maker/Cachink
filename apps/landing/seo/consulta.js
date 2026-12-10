/**
 * The MCP server's free queries over Search Console (L-14): its arguments
 * turned into a Search Analytics request, and the answers into Markdown.
 */
import { ErrorSeo } from './gsc.js';
import { ventanas } from './ventanas.js';

export const DIMENSIONES = ['query', 'page', 'country', 'device', 'date', 'searchAppearance'];
const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const LIMITE = { porDefecto: 100, maximo: 1000 };

const malo = (mensaje) => new ErrorSeo('SEO_ARGUMENTO', mensaje);

function rango(args, hoy) {
  const { ahora } = ventanas(hoy);
  const desde = args.desde ?? ahora.desde;
  const hasta = args.hasta ?? ahora.hasta;
  if (!FECHA.test(desde) || !FECHA.test(hasta)) throw malo('desde y hasta van como YYYY-MM-DD.');
  if (desde > hasta) throw malo(`desde (${desde}) es posterior a hasta (${hasta}).`);
  return { desde, hasta };
}

function filtros(args) {
  const lista = [];
  if (args.busqueda)
    lista.push({ dimension: 'query', operator: 'contains', expression: args.busqueda });
  if (args.pagina) lista.push({ dimension: 'page', operator: 'contains', expression: args.pagina });
  const pais = (args.pais ?? 'mex').toLowerCase();
  if (pais !== 'todos') {
    if (!/^[a-z]{3}$/.test(pais))
      throw malo('pais va como código ISO de tres letras (mex) o «todos».');
    lista.push({ dimension: 'country', operator: 'equals', expression: pais });
  }
  return lista;
}

/** The Search Analytics request for the tool's arguments; the last 28 days in Mexico by default. */
export function cuerpoDeConsulta(args = {}, hoy = Date.now()) {
  const { desde, hasta } = rango(args, hoy);
  const dimensiones = args.dimensiones ?? ['query', 'page'];
  const otra = dimensiones.find((d) => !DIMENSIONES.includes(d));
  if (otra) throw malo(`Dimensión desconocida: ${otra}. Válidas: ${DIMENSIONES.join(', ')}.`);
  const lista = filtros(args);
  return {
    startDate: desde,
    endDate: hasta,
    dimensions: dimensiones,
    type: 'web',
    ...(lista.length > 0 && { dimensionFilterGroups: [{ filters: lista }] }),
  };
}

/** How many rows to bring: 100 by default, never more than 1,000. */
export function limiteDe(args = {}) {
  const n = args.limite ?? LIMITE.porDefecto;
  if (!Number.isInteger(n) || n < 1) throw malo('limite va como entero positivo.');
  return Math.min(n, LIMITE.maximo);
}

const celda = (dimension, valor) => {
  if (dimension !== 'page') return valor;
  try {
    return new URL(valor).pathname;
  } catch {
    return valor;
  }
};

/** Rows as a Markdown table, a page shown by its path. */
export function tablaDeFilas(filas, dimensiones) {
  if (filas.length === 0) return 'Sin filas para esos filtros y fechas.';
  const cabecera = [...dimensiones, 'Clics', 'Impresiones', 'CTR', 'Posición'];
  const lineas = filas.map((f) => {
    const claves = f.keys.map((v, i) => celda(dimensiones[i], v));
    const ctr = `${(f.ctr * 100).toFixed(1)} %`;
    return [...claves, f.clicks, f.impressions, ctr, f.position.toFixed(1)];
  });
  return [cabecera, cabecera.map(() => '---'), ...lineas]
    .map((c) => `| ${c.join(' | ')} |`)
    .join('\n');
}
