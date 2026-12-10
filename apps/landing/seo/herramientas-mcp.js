/**
 * The Search Console MCP server's tools (L-14), all read-only: the weekly
 * report, free Search Analytics queries, URL inspection and sitemaps. Each
 * call signs in from the saved credential; the token never leaves this
 * process, and only the answer's text reaches the model.
 */
import { DIMENSIONES, cuerpoDeConsulta, limiteDe, tablaDeFilas } from './consulta.js';
import { informeEnVivo, sesion } from './en-vivo.js';
import { ErrorSeo, consultarFilas, inspeccionarUrl, listarSitemaps } from './gsc.js';
import { resumenDeInspeccion, tablaDeSitemaps } from './inspeccion.js';

const FECHA = { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' };

const CONSULTA = {
  type: 'object',
  properties: {
    desde: { ...FECHA, description: 'Primer día (YYYY-MM-DD). Por defecto, hace 30 días.' },
    hasta: { ...FECHA, description: 'Último día (YYYY-MM-DD). Por defecto, hace 3 días.' },
    dimensiones: {
      type: 'array',
      items: { type: 'string', enum: DIMENSIONES },
      description: 'Columnas para agrupar. Por defecto query y page.',
    },
    busqueda: { type: 'string', description: 'Solo búsquedas que contengan este texto.' },
    pagina: { type: 'string', description: 'Solo páginas cuya URL contenga este texto.' },
    pais: {
      type: 'string',
      description: 'Código ISO de tres letras (mex) o «todos». Por defecto mex.',
    },
    limite: { type: 'integer', minimum: 1, maximum: 1000, description: 'Filas. Por defecto 100.' },
  },
  additionalProperties: false,
};

function urlDelSitio(url) {
  try {
    return new URL(url).toString();
  } catch {
    throw new ErrorSeo('SEO_ARGUMENTO', `No es una URL: ${url}`);
  }
}

const SIN_ARGUMENTOS = { type: 'object', properties: {}, additionalProperties: false };

const informe = (env, ahora) => ({
  name: 'informe',
  description:
    'El informe semanal de xangarro.mx contra las búsquedas objetivo: posición, cambio contra los 28 días anteriores y qué hacer por grupo. México, últimos 28 días.',
  inputSchema: SIN_ARGUMENTOS,
  ejecutar: () => informeEnVivo(env, ahora()),
});

const consultar = (env, ahora) => ({
  name: 'consultar',
  description:
    'Consulta libre a Search Console (Search Analytics): clics, impresiones, CTR y posición agrupados por búsqueda, página, país, dispositivo o fecha, con filtros.',
  inputSchema: CONSULTA,
  ejecutar: async (args) => {
    const cuerpo = cuerpoDeConsulta(args, ahora());
    const { token, propiedad } = await sesion(env);
    const filas = await consultarFilas(token, propiedad, cuerpo, limiteDe(args));
    return `${cuerpo.startDate} a ${cuerpo.endDate}\n\n${tablaDeFilas(filas, cuerpo.dimensions)}`;
  },
});

const inspeccionar = (env) => ({
  name: 'inspeccionar_url',
  description:
    'Estado de una URL en el índice de Google: si está indexada, último rastreo, canónica y sitemaps. Solo lectura: no solicita indexación.',
  inputSchema: {
    type: 'object',
    properties: {
      url: {
        type: 'string',
        description: 'URL completa, p. ej. https://xangarro.mx/recursos/fiado/',
      },
    },
    required: ['url'],
    additionalProperties: false,
  },
  ejecutar: async ({ url }) => {
    const completa = urlDelSitio(url);
    const { token, propiedad } = await sesion(env);
    return resumenDeInspeccion(completa, await inspeccionarUrl(token, propiedad, completa));
  },
});

const sitemaps = (env) => ({
  name: 'sitemaps',
  description:
    'Los sitemaps enviados a Search Console: cuándo se enviaron y leyeron, URLs, errores y avisos.',
  inputSchema: SIN_ARGUMENTOS,
  ejecutar: async () => {
    const { token, propiedad } = await sesion(env);
    return tablaDeSitemaps(await listarSitemaps(token, propiedad));
  },
});

/** The tools, bound to an environment (process.env in the server). */
export function herramientas(env, ahora = () => Date.now()) {
  return [informe(env, ahora), consultar(env, ahora), inspeccionar(env), sitemaps(env)];
}
