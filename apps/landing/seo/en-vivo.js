/**
 * The report against the live property (L-14): what `pnpm seo:report` prints
 * and what the MCP server's `informe` tool answers, from one code path.
 */
import { CAMBIOS } from './cambios.js';
import { cuerpoDeConsulta } from './consulta.js';
import { evaluar } from './evaluar.js';
import {
  consultar,
  consultarFilas,
  inspeccionarUrl,
  leerCredenciales,
  obtenerToken,
  propiedadDe,
} from './gsc.js';
import { informe } from './informe.js';
import { medirCambio, seccionCambios, ventanasDeCambio, vigentes } from './medir-cambios.js';
import { OBJETIVOS } from './objetivos.js';
import { fecha, ventanas } from './ventanas.js';

const SITIO = 'https://xangarro.mx';

/** A read-only token and the property, from the environment. */
export async function sesion(env) {
  return { token: await obtenerToken(leerCredenciales(env)), propiedad: propiedadDe(env) };
}

const filasDePaginas = (token, propiedad, ventana) =>
  ventana === null
    ? Promise.resolve([])
    : consultarFilas(token, propiedad, cuerpoDeConsulta({ ...ventana, dimensiones: ['page'] }));

/** Each page's last crawl by Google, by path. */
async function rastreosDe(token, propiedad, paginas) {
  const pares = await Promise.all(
    paginas.map(async (p) => {
      const r = await inspeccionarUrl(token, propiedad, `${SITIO}${p}`);
      return [p, r?.indexStatusResult?.lastCrawlTime ?? null];
    }),
  );
  return new Map(pares);
}

/** The recent changes in `cambios.js`, measured against the live property. */
export async function cambiosEnVivo(token, propiedad, hoy) {
  const lista = vigentes(CAMBIOS, hoy);
  const rastreos = await rastreosDe(token, propiedad, [
    ...new Set(lista.flatMap((c) => c.paginas)),
  ]);
  return Promise.all(
    lista.map(async (c) => {
      const v = ventanasDeCambio(c.fecha, hoy);
      const [antes, despues] = await Promise.all([
        filasDePaginas(token, propiedad, v.antes),
        filasDePaginas(token, propiedad, v.despues),
      ]);
      return medirCambio(c, v, antes, despues, rastreos);
    }),
  );
}

/** The Markdown report for the last 28 days against the 28 before, then the recent changes. */
export async function informeEnVivo(env, hoy = Date.now()) {
  const { token, propiedad } = await sesion(env);
  const { ahora, antes } = ventanas(hoy);
  const [filas, filasAntes, mediciones] = await Promise.all([
    consultar(token, propiedad, ahora),
    consultar(token, propiedad, antes),
    cambiosEnVivo(token, propiedad, hoy),
  ]);
  const texto = informe(evaluar(OBJETIVOS, filas, filasAntes, fecha(hoy)), ahora);
  return texto + seccionCambios(mediciones).join('\n');
}
