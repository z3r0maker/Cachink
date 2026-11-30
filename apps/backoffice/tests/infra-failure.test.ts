import assert from 'node:assert/strict';
import { describe, it } from 'vitest';

import {
  classifyInfraFailure,
  diagnosticsFor,
  infraFailureMessage,
} from '@/server/auth/infra-failure';
import type { InfraFailure } from '@/server/auth/infra-failure';

const DB = 'xangarro_admin.proyecto@db.example.test:6543/postgres';
const off = { on: false, db: DB };
const on = { on: true, db: DB };

const causes: readonly InfraFailure[] = [
  { cause: 'migration-missing', detail: '42883' },
  { cause: 'base-url', detail: 'ERR_INVALID_URL' },
  { cause: 'db-credentials', detail: '28P01' },
  { cause: 'db-unreachable', detail: 'ENOTFOUND' },
  { cause: 'db-missing', detail: '3D000' },
  { cause: 'unknown', detail: 'TypeError' },
];

/** A driver error as `postgres` throws it: the SQLSTATE rides on `cause`. */
const queryError = (code: string): Error =>
  Object.assign(new Error('Failed query: SELECT xangarro.throttle_wait($1)'), {
    cause: Object.assign(new Error('password authentication failed'), { code }),
  });

describe('classifyInfraFailure', () => {
  it('names an ADMIN_BASE_URL that is not a URL', () => {
    let error: unknown;
    try {
      new URL('admin.xangarro.mx');
    } catch (e) {
      error = e;
    }
    assert.deepEqual(classifyInfraFailure(error), { cause: 'base-url', detail: 'ERR_INVALID_URL' });
  });

  it('reads the SQLSTATE through the driver wrapper, not just the top error', () => {
    // 28P01 arrives nested under `cause`; classifying the outer Error alone
    // would report every database refusal as 'unknown'.
    assert.deepEqual(classifyInfraFailure(queryError('28P01')), {
      cause: 'db-credentials',
      detail: '28P01',
    });
  });

  it('separates an unreachable host from a rejected password', () => {
    for (const code of ['ECONNREFUSED', 'ENOTFOUND', 'ETIMEDOUT', 'EAI_AGAIN']) {
      assert.equal(classifyInfraFailure(queryError(code)).cause, 'db-unreachable');
    }
  });

  it('separates a database that does not exist', () => {
    assert.equal(classifyInfraFailure(queryError('3D000')).cause, 'db-missing');
  });

  it('names a missing migration, which otherwise reads as an empty screen', () => {
    // 42883 undefined_function / 42P01 undefined_table are what a deployment
    // that shipped before `db:migrate:hosted` ran actually throws. Without
    // this case the console says "algo salió mal" and a reader concludes
    // there is no data, rather than that the feature was never installed.
    assert.equal(classifyInfraFailure(queryError('42883')).cause, 'migration-missing');
    assert.equal(classifyInfraFailure(queryError('42P01')).cause, 'migration-missing');
  });

  it('falls back to unknown without quoting the error message', () => {
    // The message can carry query text and parameters (staff.ts:69-74 makes
    // the same choice), so only the error's name survives into `detail`.
    const failure = classifyInfraFailure(new TypeError('secret-ish detail'));
    assert.deepEqual(failure, { cause: 'unknown', detail: 'TypeError' });
  });

  it('survives a non-Error throw and a cause cycle', () => {
    assert.equal(classifyInfraFailure('boom').cause, 'unknown');
    assert.equal(classifyInfraFailure(undefined).cause, 'unknown');
    const cyclic: { code?: string; cause?: unknown } = {};
    cyclic.cause = cyclic;
    assert.equal(classifyInfraFailure(cyclic).cause, 'unknown');
  });
});

describe('infraFailureMessage', () => {
  it('says one identical generic sentence for every cause while diagnostics are off', () => {
    const messages = new Set(causes.map((failure) => infraFailureMessage(failure, off)));
    assert.equal(messages.size, 1);
    assert.equal([...messages][0], 'El servicio no está disponible. Intenta más tarde.');
  });

  it('never leaks an environment variable or a hostname while diagnostics are off', () => {
    for (const failure of causes) {
      const message = infraFailureMessage(failure, off);
      assert.ok(!message.includes('ADMIN_BASE_URL'));
      assert.ok(!message.includes('DATABASE_URL'));
      assert.ok(!message.includes(DB));
    }
  });

  it('names the variable to fix when diagnostics are on', () => {
    assert.match(infraFailureMessage(causes[1]!, on), /ADMIN_BASE_URL/);
    assert.match(infraFailureMessage(causes[2]!, on), /DATABASE_URL/);
  });

  it('tells you to run the migrations, by name', () => {
    assert.match(infraFailureMessage(causes[0]!, on), /migraciones/i);
  });

  it('names the database consulted, so a wrong deployment is visible', () => {
    for (const failure of causes.slice(2, 5)) {
      assert.ok(infraFailureMessage(failure, on).includes(DB));
    }
  });

  it('points an unknown failure at the server logs', () => {
    assert.match(infraFailureMessage(causes[5]!, on), /TypeError/);
  });
});

describe('diagnosticsFor', () => {
  const URL_DB = 'postgres://xangarro_admin.proyecto:secreto@db.example.test:6543/postgres';
  const env = (extra: Record<string, string>) => ({ DATABASE_URL: URL_DB, ...extra });

  it('honours the flag on a preview or a local console', () => {
    for (const VERCEL_ENV of ['preview', 'development']) {
      const diag = diagnosticsFor(env({ ADMIN_DIAGNOSTICS: '1', VERCEL_ENV }));
      assert.deepEqual(diag, { on: true, db: DB });
    }
    assert.equal(diagnosticsFor(env({ ADMIN_DIAGNOSTICS: '1' })).on, true);
  });

  it('ignores the flag in production: the public never sees the database', () => {
    const diag = diagnosticsFor(env({ ADMIN_DIAGNOSTICS: '1', VERCEL_ENV: 'production' }));
    assert.deepEqual(diag, { on: false, db: '' });
    for (const failure of causes) {
      const message = infraFailureMessage(failure, diag);
      assert.equal(message.includes('db.example.test'), false);
      assert.equal(message.includes('xangarro_admin'), false);
    }
  });

  it('stays off when the flag is anything but 1', () => {
    for (const ADMIN_DIAGNOSTICS of ['', '0', 'true', 'yes']) {
      assert.deepEqual(diagnosticsFor(env({ ADMIN_DIAGNOSTICS })), { on: false, db: '' });
    }
  });

  it('never carries the password, even when on', () => {
    assert.equal(diagnosticsFor(env({ ADMIN_DIAGNOSTICS: '1' })).db.includes('secreto'), false);
  });
});
