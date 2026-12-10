/**
 * The report against the live property (L-14): what `pnpm seo:report` prints
 * and what the MCP server's `informe` tool answers, from one code path.
 */
import { evaluar } from './evaluar.js';
import { consultar, leerCredenciales, obtenerToken, propiedadDe } from './gsc.js';
import { informe } from './informe.js';
import { OBJETIVOS } from './objetivos.js';
import { fecha, ventanas } from './ventanas.js';

/** A read-only token and the property, from the environment. */
export async function sesion(env) {
  return { token: await obtenerToken(leerCredenciales(env)), propiedad: propiedadDe(env) };
}

/** The Markdown report for the last 28 days against the 28 before. */
export async function informeEnVivo(env, hoy = Date.now()) {
  const { token, propiedad } = await sesion(env);
  const { ahora, antes } = ventanas(hoy);
  const [filas, filasAntes] = await Promise.all([
    consultar(token, propiedad, ahora),
    consultar(token, propiedad, antes),
  ]);
  return informe(evaluar(OBJETIVOS, filas, filasAntes, fecha(hoy)), ahora);
}
