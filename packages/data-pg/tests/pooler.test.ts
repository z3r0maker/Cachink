import assert from 'node:assert/strict';
import { describe, it } from 'vitest';

import { createDb } from '../src/client';
import { isTransactionPooler, TransactionPoolerError } from '../src/pooler';

const HOST = 'aws-0-us-west-2.pooler.supabase.com';
const SECRET = 's3cret-do-not-leak';
const url = (port: number) => `postgres://xangarro_app.ref:${SECRET}@${HOST}:${port}/postgres`;

/** ADR-164: no pool on Supavisor's transaction pooler. */
describe('the transaction pooler', () => {
  it('opens a pool on the session pooler, Direct and a local Postgres — without connecting', async () => {
    for (const ok of [
      url(5432),
      'postgres://u:p@db.ref.supabase.co:5432/postgres',
      'postgres://u:p@localhost:54322/x',
    ]) {
      const db = createDb(ok, { max: 1 });
      await db.$client.end({ timeout: 0 });
    }
  });

  it('refuses port 6543 with a typed error', () => {
    assert.throws(
      () => createDb(url(6543)),
      (e: unknown) => e instanceof TransactionPoolerError && e.code === 'TRANSACTION_POOLER',
    );
  });

  it('never puts the URL, and so the password, in the error', () => {
    try {
      createDb(url(6543));
      assert.fail('createDb accepted the transaction pooler');
    } catch (e) {
      assert.ok(e instanceof TransactionPoolerError);
      assert.ok(!e.message.includes(SECRET), 'the message leaks the password');
      assert.ok(!e.message.includes(HOST), 'the message leaks the host');
      assert.match(e.message, /5432/);
    }
  });

  it('reads the port, not the host or the query string, and calls an unparseable URL no pooler', () => {
    assert.equal(isTransactionPooler(url(6543)), true);
    assert.equal(isTransactionPooler('postgres://u:p@localhost:6543/x'), true);
    assert.equal(isTransactionPooler(`${url(5432)}?options=port%3D6543`), false);
    assert.equal(isTransactionPooler('postgres://u:p@6543.example.com/x'), false);
    assert.equal(isTransactionPooler('not a url'), false);
  });
});
