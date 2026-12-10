/**
 * Reads the Search Console API (L-14) on node:crypto and fetch alone: a
 * credential is traded for a read-only access token, then the API is called
 * with it. The report, `pnpm seo:login` and the MCP server all go through here.
 *
 * The credential is a JSON file outside the repository: GSC_CREDENCIALES, or
 * ~/.config/xangarro/gsc.json. It is the owner's own read-only sign-in
 * (`authorized_user`, written by `pnpm seo:login`) or a service account key
 * (`service_account`), which Search Console refuses to add as a user while
 * Google's «correo no encontrado» bug lasts. apps/landing/seo/README.md.
 */
import { createSign } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

export const TOKEN_URL = 'https://oauth2.googleapis.com/token';
export const SCOPE = 'https://www.googleapis.com/auth/webmasters.readonly';
export const API = 'https://searchconsole.googleapis.com';
export const RUTA_POR_DEFECTO = join(homedir(), '.config', 'xangarro', 'gsc.json');
const POR_PAGINA = 25_000;

/** A failure the report explains to whoever runs it. */
export class ErrorSeo extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'ErrorSeo';
    this.code = code;
  }
}

/** Where the credential lives. */
export const rutaCredenciales = (env, porDefecto = RUTA_POR_DEFECTO) =>
  env.GSC_CREDENCIALES || porDefecto;

/** The Search Console property, sc-domain:xangarro.mx unless GSC_PROPIEDAD says otherwise. */
export const propiedadDe = (env) => env.GSC_PROPIEDAD || 'sc-domain:xangarro.mx';

const CAMPOS = {
  authorized_user: ['client_id', 'client_secret', 'refresh_token'],
  service_account: ['client_email', 'private_key'],
};

/** The credential the environment points at. */
export function leerCredenciales(env, porDefecto = RUTA_POR_DEFECTO) {
  const ruta = rutaCredenciales(env, porDefecto);
  if (!existsSync(ruta)) {
    throw new ErrorSeo(
      'SEO_SIN_CREDENCIALES',
      `No hay credencial en ${ruta}: corre pnpm seo:login (apps/landing/seo/README.md).`,
    );
  }
  let cred;
  try {
    cred = JSON.parse(readFileSync(ruta, 'utf-8'));
  } catch (e) {
    throw new ErrorSeo('SEO_CREDENCIALES_INVALIDAS', `No se pudo leer ${ruta}: ${e.message}`);
  }
  const campos = CAMPOS[cred.type === 'authorized_user' ? 'authorized_user' : 'service_account'];
  const faltan = campos.filter((c) => typeof cred[c] !== 'string' || cred[c] === '');
  if (faltan.length > 0) {
    throw new ErrorSeo(
      'SEO_CREDENCIALES_INVALIDAS',
      `${ruta} no es una credencial válida (faltan ${faltan.join(', ')}).`,
    );
  }
  return cred;
}

const b64 = (objeto) => Buffer.from(JSON.stringify(objeto)).toString('base64url');

/** The RS256 assertion Google's token endpoint trades for an access token. */
export function firmarJwt(cred, ahora = Math.floor(Date.now() / 1000)) {
  const cabecera = b64({ alg: 'RS256', typ: 'JWT' });
  const cuerpo = b64({
    iss: cred.client_email,
    scope: SCOPE,
    aud: TOKEN_URL,
    iat: ahora,
    exp: ahora + 3600,
  });
  const firma = createSign('RSA-SHA256').update(`${cabecera}.${cuerpo}`).sign(cred.private_key);
  return `${cabecera}.${cuerpo}.${firma.toString('base64url')}`;
}

/** The token request for either kind of credential. */
export function cuerpoDeToken(cred) {
  if (cred.type === 'authorized_user') {
    return new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: cred.client_id,
      client_secret: cred.client_secret,
      refresh_token: cred.refresh_token,
    });
  }
  return new URLSearchParams({
    grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
    assertion: firmarJwt(cred),
  });
}

/** A read-only access token for the credential. */
export async function obtenerToken(cred) {
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: cuerpoDeToken(cred),
  });
  const datos = await res.json().catch(() => ({}));
  if (!res.ok || !datos.access_token) {
    const vencida = datos.error === 'invalid_grant' ? ' Vuelve a correr pnpm seo:login.' : '';
    throw new ErrorSeo(
      'SEO_TOKEN',
      `Google rechazó la credencial (${res.status}): ${datos.error_description ?? datos.error ?? ''}.${vencida}`,
    );
  }
  return datos.access_token;
}

/** One API call: GET without a body, POST with one. */
export async function pedir(token, url, cuerpo) {
  const res = await fetch(url, {
    method: cuerpo ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });
  if (res.status === 403) {
    throw new ErrorSeo(
      'SEO_SIN_ACCESO',
      'La credencial no tiene acceso a esa propiedad de Search Console (apps/landing/seo/README.md).',
    );
  }
  if (!res.ok) {
    throw new ErrorSeo(
      'SEO_CONSULTA',
      `Search Console respondió ${res.status}: ${await res.text()}`,
    );
  }
  return res.json();
}

const sitio = (propiedad) => `${API}/webmasters/v3/sites/${encodeURIComponent(propiedad)}`;

/** Search Analytics rows for a request body, page by page, up to `limite`. */
export async function consultarFilas(token, propiedad, cuerpo, limite = Infinity) {
  const filas = [];
  for (let inicio = 0; filas.length < limite; inicio += POR_PAGINA) {
    const pagina = Math.min(POR_PAGINA, limite - filas.length);
    const datos = await pedir(token, `${sitio(propiedad)}/searchAnalytics/query`, {
      ...cuerpo,
      rowLimit: pagina,
      startRow: inicio,
    });
    const lote = datos.rows ?? [];
    filas.push(...lote);
    if (lote.length < pagina) break;
  }
  return filas;
}

/** Every query × page row for searches from Mexico, `desde`–`hasta` (YYYY-MM-DD). */
export function consultar(token, propiedad, { desde, hasta }) {
  return consultarFilas(token, propiedad, {
    startDate: desde,
    endDate: hasta,
    dimensions: ['query', 'page'],
    type: 'web',
    dimensionFilterGroups: [
      { filters: [{ dimension: 'country', operator: 'equals', expression: 'mex' }] },
    ],
  });
}

/** The property's submitted sitemaps. */
export async function listarSitemaps(token, propiedad) {
  return (await pedir(token, `${sitio(propiedad)}/sitemaps`)).sitemap ?? [];
}

/** Google's index status for one URL of the property. */
export async function inspeccionarUrl(token, propiedad, url) {
  const datos = await pedir(token, `${API}/v1/urlInspection/index:inspect`, {
    inspectionUrl: url,
    siteUrl: propiedad,
    languageCode: 'es-MX',
  });
  return datos.inspectionResult ?? {};
}
