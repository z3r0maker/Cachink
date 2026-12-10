/**
 * The owner's one-time read-only sign-in for the report (L-14): Google's
 * flow for installed apps, with PKCE and a loopback redirect. `pnpm seo:login`
 * drives it; this module holds the parts that need no browser.
 *
 * The client is the «desktop app» OAuth client of the xangarro-seo Cloud
 * project, as the console downloads it (`{ installed: { client_id, … } }`).
 */
import { createHash, randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';

import { ErrorSeo, SCOPE, TOKEN_URL } from './gsc.js';

const AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';

/** The desktop client's id and secret, from the JSON the console downloads. */
export function leerCliente(ruta) {
  let datos;
  try {
    datos = JSON.parse(readFileSync(ruta, 'utf-8'));
  } catch (e) {
    throw new ErrorSeo('SEO_CLIENTE_INVALIDO', `No se pudo leer ${ruta}: ${e.message}`);
  }
  const c = datos.installed;
  if (!c || typeof c.client_id !== 'string' || typeof c.client_secret !== 'string') {
    throw new ErrorSeo(
      'SEO_CLIENTE_INVALIDO',
      `${ruta} no es un cliente OAuth de «app de escritorio» (falta installed.client_id o client_secret).`,
    );
  }
  return { client_id: c.client_id, client_secret: c.client_secret };
}

/** A PKCE verifier and its S256 challenge. */
export function pkce(semilla = randomBytes(32)) {
  const verifier = Buffer.from(semilla).toString('base64url');
  const challenge = createHash('sha256').update(verifier).digest('base64url');
  return { verifier, challenge };
}

/** The consent page: read-only Search Console, offline so a refresh token comes back. */
export function urlDeAutorizacion({ clientId, redirect, challenge, estado }) {
  const url = new URL(AUTH_URL);
  url.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirect,
    response_type: 'code',
    scope: SCOPE,
    access_type: 'offline',
    prompt: 'consent',
    code_challenge: challenge,
    code_challenge_method: 'S256',
    state: estado,
  }).toString();
  return url.toString();
}

/** Trades the code for the credential the report reads (`authorized_user`). */
export async function canjearCodigo({ cliente, codigo, verifier, redirect }) {
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code: codigo,
      code_verifier: verifier,
      redirect_uri: redirect,
      client_id: cliente.client_id,
      client_secret: cliente.client_secret,
    }),
  });
  const datos = await res.json().catch(() => ({}));
  if (!res.ok || !datos.refresh_token) {
    throw new ErrorSeo(
      'SEO_LOGIN',
      `Google no devolvió la credencial (${res.status}): ${datos.error_description ?? datos.error ?? 'sin refresh_token'}`,
    );
  }
  return { type: 'authorized_user', ...cliente, refresh_token: datos.refresh_token };
}
