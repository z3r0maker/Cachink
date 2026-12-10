/**
 * Reads Search Console's Search Analytics API with a service account (L-14),
 * on node:crypto and fetch alone: a signed JWT is traded for an access token,
 * then the query × page rows are read page by page.
 *
 * The key file lives outside the repository; `GSC_CREDENCIALES` names its
 * path. The service account must be a user (restricted is enough) on the
 * Search Console property: apps/landing/seo/README.md has the steps.
 */
import { createSign } from 'node:crypto';
import { readFileSync } from 'node:fs';

const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const SCOPE = 'https://www.googleapis.com/auth/webmasters.readonly';
const API = 'https://searchconsole.googleapis.com/webmasters/v3/sites';
const POR_PAGINA = 25_000;

/** A failure the report explains to whoever runs it. */
export class ErrorSeo extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'ErrorSeo';
    this.code = code;
  }
}

/** The service account key that `env.GSC_CREDENCIALES` points at. */
export function leerCredenciales(env) {
  const ruta = env.GSC_CREDENCIALES;
  if (!ruta) {
    throw new ErrorSeo(
      'SEO_SIN_CREDENCIALES',
      'Falta GSC_CREDENCIALES: la ruta al JSON de la cuenta de servicio (apps/landing/seo/README.md).',
    );
  }
  let cred;
  try {
    cred = JSON.parse(readFileSync(ruta, 'utf-8'));
  } catch (e) {
    throw new ErrorSeo('SEO_CREDENCIALES_INVALIDAS', `No se pudo leer ${ruta}: ${e.message}`);
  }
  if (typeof cred.client_email !== 'string' || typeof cred.private_key !== 'string') {
    throw new ErrorSeo(
      'SEO_CREDENCIALES_INVALIDAS',
      `${ruta} no es la clave de una cuenta de servicio (faltan client_email o private_key).`,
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

/** A read-only access token for the account. */
export async function obtenerToken(cred) {
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: firmarJwt(cred),
    }),
  });
  const datos = await res.json().catch(() => ({}));
  if (!res.ok || !datos.access_token) {
    throw new ErrorSeo(
      'SEO_TOKEN',
      `Google rechazó la clave (${res.status}): ${datos.error_description ?? datos.error ?? ''}`,
    );
  }
  return datos.access_token;
}

async function pagina(token, propiedad, cuerpo) {
  const res = await fetch(`${API}/${encodeURIComponent(propiedad)}/searchAnalytics/query`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cuerpo),
  });
  if (res.status === 403) {
    throw new ErrorSeo(
      'SEO_SIN_ACCESO',
      `La cuenta de servicio no es usuaria de ${propiedad} en Search Console (apps/landing/seo/README.md, paso 4).`,
    );
  }
  if (!res.ok)
    throw new ErrorSeo(
      'SEO_CONSULTA',
      `Search Console respondió ${res.status}: ${await res.text()}`,
    );
  return (await res.json()).rows ?? [];
}

/** Every query × page row for searches from Mexico, `desde`–`hasta` (YYYY-MM-DD). */
export async function consultar(token, propiedad, { desde, hasta }) {
  const filas = [];
  for (let inicio = 0; ; inicio += POR_PAGINA) {
    const lote = await pagina(token, propiedad, {
      startDate: desde,
      endDate: hasta,
      dimensions: ['query', 'page'],
      type: 'web',
      dimensionFilterGroups: [
        { filters: [{ dimension: 'country', operator: 'equals', expression: 'mex' }] },
      ],
      rowLimit: POR_PAGINA,
      startRow: inicio,
    });
    filas.push(...lote);
    if (lote.length < POR_PAGINA) return filas;
  }
}
