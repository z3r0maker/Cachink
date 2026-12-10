/** The owner's read-only sign-in for the Search Console report (L-14). */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'vitest';

import { SCOPE, cuerpoDeToken, leerCredenciales } from '../apps/landing/seo/gsc.js';
import { leerCliente, pkce, urlDeAutorizacion } from '../apps/landing/seo/oauth.js';

const USUARIO = {
  type: 'authorized_user',
  client_id: 'id.apps.googleusercontent.com',
  client_secret: 'secreto',
  refresh_token: '1//refresco',
};

function archivo(contenido: unknown): string {
  const ruta = join(mkdtempSync(join(tmpdir(), 'seo-')), 'archivo.json');
  writeFileSync(ruta, JSON.stringify(contenido));
  return ruta;
}

describe('leerCredenciales with a sign-in', () => {
  it('accepts the credential seo:login writes', () => {
    assert.deepEqual(leerCredenciales({ GSC_CREDENCIALES: archivo(USUARIO) }), USUARIO);
  });

  it('refuses a sign-in without its refresh token', () => {
    const ruta = archivo({ ...USUARIO, refresh_token: '' });
    assert.throws(() => leerCredenciales({ GSC_CREDENCIALES: ruta }), {
      code: 'SEO_CREDENCIALES_INVALIDAS',
      message: /refresh_token/,
    });
  });
});

describe('cuerpoDeToken', () => {
  it('asks a sign-in for a refresh', () => {
    const cuerpo = cuerpoDeToken(USUARIO);
    assert.equal(cuerpo.get('grant_type'), 'refresh_token');
    assert.equal(cuerpo.get('refresh_token'), USUARIO.refresh_token);
    assert.equal(cuerpo.get('client_id'), USUARIO.client_id);
  });
});

describe('pkce', () => {
  it('derives the S256 challenge from the verifier', () => {
    const { verifier, challenge } = pkce(Buffer.alloc(32, 7));
    assert.equal(challenge, createHash('sha256').update(verifier).digest('base64url'));
    assert.ok(verifier.length >= 43, 'RFC 7636 asks for 43 to 128 characters');
  });

  it('draws a different verifier each time', () => {
    assert.notEqual(pkce().verifier, pkce().verifier);
  });
});

describe('urlDeAutorizacion', () => {
  it('asks for read-only Search Console, offline, with PKCE', () => {
    const url = new URL(
      urlDeAutorizacion({
        clientId: USUARIO.client_id,
        redirect: 'http://127.0.0.1:5000/',
        challenge: 'reto',
        estado: 'abc',
      }),
    );
    const q = url.searchParams;
    assert.equal(url.host, 'accounts.google.com');
    assert.equal(q.get('scope'), SCOPE);
    assert.equal(q.get('access_type'), 'offline');
    assert.equal(q.get('code_challenge_method'), 'S256');
    assert.equal(q.get('code_challenge'), 'reto');
    assert.equal(q.get('state'), 'abc');
    assert.equal(q.get('redirect_uri'), 'http://127.0.0.1:5000/');
  });
});

describe('leerCliente', () => {
  it('reads a desktop client as the console downloads it', () => {
    const ruta = archivo({ installed: { client_id: 'id', client_secret: 's', project_id: 'p' } });
    assert.deepEqual(leerCliente(ruta), { client_id: 'id', client_secret: 's' });
  });

  it('refuses a web client', () => {
    const ruta = archivo({ web: { client_id: 'id', client_secret: 's' } });
    assert.throws(() => leerCliente(ruta), { code: 'SEO_CLIENTE_INVALIDO' });
  });

  it('refuses a client without its secret', () => {
    const ruta = archivo({ installed: { client_id: 'id' } });
    assert.throws(() => leerCliente(ruta), { code: 'SEO_CLIENTE_INVALIDO' });
  });

  it('refuses a path that does not exist', () => {
    assert.throws(() => leerCliente('/no/existe.json'), { code: 'SEO_CLIENTE_INVALIDO' });
  });
});
