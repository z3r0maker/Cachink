/**
 * `pnpm seo:login <cliente.json>` (L-14): the owner signs in once and grants
 * read-only Search Console access; the refresh token is saved where
 * `pnpm seo:report` reads it (GSC_CREDENCIALES, or ~/.config/xangarro/gsc.json),
 * readable by the owner alone. No password is stored.
 *
 * `<cliente.json>` is the «app de escritorio» OAuth client downloaded from the
 * xangarro-seo Cloud project (apps/landing/seo/README.md). Google redirects
 * back to a one-off server on 127.0.0.1, so nothing leaves the machine but
 * the code exchange with Google.
 */
import { execFile } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname } from 'node:path';

import { ErrorSeo, rutaCredenciales } from '../seo/gsc.js';
import { canjearCodigo, leerCliente, pkce, urlDeAutorizacion } from '../seo/oauth.js';

const ESPERA_MS = 5 * 60_000;
const destino = rutaCredenciales(process.env);

/** Refuses to overwrite anything but an earlier sign-in. */
function noPisar(ruta) {
  if (!existsSync(ruta)) return;
  let tipo = null;
  try {
    tipo = JSON.parse(readFileSync(ruta, 'utf-8')).type;
  } catch {
    // unreadable: treated as someone else's file
  }
  if (tipo !== 'authorized_user') {
    throw new ErrorSeo(
      'SEO_DESTINO_OCUPADO',
      `${ruta} ya existe y no es un inicio de sesión: muévelo antes de correr seo:login.`,
    );
  }
}

const PAGINA_OK =
  '<!doctype html><meta charset="utf-8"><p>Listo. Ya puedes cerrar esta pestaña.</p>';
const PAGINA_ERROR =
  '<!doctype html><meta charset="utf-8"><p>No se completó el inicio de sesión. Vuelve a la terminal.</p>';

/** Serves Google's redirect on 127.0.0.1 once and resolves with its code. */
function esperarCodigo(estado, alEscuchar) {
  return new Promise((resolve, reject) => {
    const servidor = createServer((req, res) => {
      const q = new URL(req.url, 'http://127.0.0.1').searchParams;
      if (!q.has('code') && !q.has('error')) return void res.writeHead(404).end();
      const ok = q.get('state') === estado && q.has('code');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(ok ? PAGINA_OK : PAGINA_ERROR);
      clearTimeout(reloj);
      servidor.close();
      if (ok) resolve(q.get('code'));
      else
        reject(
          new ErrorSeo(
            'SEO_LOGIN',
            `Google no autorizó el acceso: ${q.get('error') ?? 'estado distinto'}`,
          ),
        );
    });
    const reloj = setTimeout(() => {
      servidor.close();
      reject(new ErrorSeo('SEO_LOGIN', 'Pasaron 5 minutos sin respuesta del navegador.'));
    }, ESPERA_MS);
    servidor.listen(0, '127.0.0.1', () =>
      alEscuchar(`http://127.0.0.1:${servidor.address().port}/`),
    );
  });
}

function guardar(cred) {
  mkdirSync(dirname(destino), { recursive: true, mode: 0o700 });
  writeFileSync(destino, `${JSON.stringify(cred, null, 2)}\n`, { mode: 0o600 });
  chmodSync(destino, 0o600);
}

try {
  if (!process.argv[2]) {
    throw new ErrorSeo(
      'SEO_CLIENTE_INVALIDO',
      'Uso: pnpm seo:login <ruta al JSON del cliente de escritorio>',
    );
  }
  const cliente = leerCliente(process.argv[2]);
  noPisar(destino);
  const { verifier, challenge } = pkce();
  const estado = randomBytes(16).toString('hex');
  let redirect = '';
  const codigo = await esperarCodigo(estado, (r) => {
    redirect = r;
    const url = urlDeAutorizacion({ clientId: cliente.client_id, redirect, challenge, estado });
    console.log(`Inicia sesión con la cuenta dueña de xangarro.mx en esta liga:\n\n${url}\n`);
    if (process.platform === 'darwin') execFile('open', [url], () => {});
  });
  guardar(await canjearCodigo({ cliente, codigo, verifier, redirect }));
  console.log(`✓  Guardado en ${destino}. Ya puedes correr pnpm seo:report.`);
} catch (e) {
  if (!(e instanceof ErrorSeo)) throw e;
  console.error(`✗  ${e.message}`);
  process.exit(1);
}
