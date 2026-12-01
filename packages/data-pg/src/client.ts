import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

import { assertNotTransactionPooler } from './pooler.js';
import * as schema from './schema/index.js';

/**
 * The cloud database client.
 *
 * **Always connect as a non-superuser.** Superusers bypass RLS entirely and
 * `FORCE ROW LEVEL SECURITY` does not apply to them, so a superuser connection
 * silently reads every tenant — see `tests/rls.integration.test.ts`, which
 * asserts `rolsuper = false` before trusting anything else. At run time the
 * portal refuses such a pool before its first tenant transaction
 * (`ensureRlsBoundRole`, `security/rls-role.ts`).
 */
export type Db = ReturnType<typeof createDb>;

export interface DbOptions {
  /** Connections this pool may open. Default: `DATABASE_POOL_MAX`, else 2. */
  readonly max?: number;
}

/**
 * The pool size per process (audit DB2-CONN-01). A serverless instance serves
 * a request or two at a time and there may be dozens warm, each with its own
 * pools, against the ~15 server connections Supavisor gives a role on Nano —
 * and on the session pooler every open client connection holds one of them
 * (ADR-164) — so the default is 2, and a long-lived server (E2E, a benchmark) raises it
 * with `DATABASE_POOL_MAX`. An unusable value falls back to the default.
 */
export function poolMax(value: string | undefined = process.env.DATABASE_POOL_MAX): number {
  const n = Number(value);
  return value !== undefined && value.trim() !== '' && Number.isInteger(n) && n >= 1 ? n : 2;
}

export function createDb(url: string, options: DbOptions = {}) {
  // The session pooler (5432), never the transaction pooler (6543): on 6543,
  // parallel queries outside a transaction hung in production (ADR-164). The
  // refusal is here so that no app, script or environment can drift back.
  assertNotTransactionPooler(url);
  // `prepare: false` (audit DB-CONN-01) dates from the transaction pooler and
  // stays: per-request state — the tenant claim, the JWT claims — is set with
  // `set_config(..., true)`, i.e. transaction-local, never on the session, so
  // a pooled server connection carries nothing from one client to the next.
  //
  // `idle_timeout` (DB2-CONN-01): a warm instance that goes quiet gives its
  // connections back after 20 s instead of holding a pooler slot until it is
  // frozen. `connect_timeout`: a saturated pooler fails the request in 10 s
  // rather than hanging it to the function's limit.
  const sql = postgres(url, {
    max: options.max ?? poolMax(),
    idle_timeout: 20,
    connect_timeout: 10,
    prepare: false,
    onnotice: () => undefined,
  });
  return drizzle(sql, { schema });
}

/**
 * Run a callback with the tenant claim set for the duration of a transaction.
 *
 * Every policy reads `xangarro.current_business_id()`, so a query outside this
 * wrapper sees **nothing** — which is the intended failure mode: an empty list
 * is recoverable, another tenant's data is not.
 */
export async function withBusiness<T>(
  db: Db,
  businessId: string,
  fn: (tx: Parameters<Parameters<Db['transaction']>[0]>[0]) => Promise<T>,
  deadline?: Deadline,
): Promise<T> {
  const run = async (tx: Parameters<Parameters<Db['transaction']>[0]>[0]) => {
    // `true` scopes the setting to this transaction, so a pooled connection
    // never leaks one tenant's claim into the next request.
    await tx.execute(sqlSetConfig(businessId));
    return fn(tx);
  };
  // A deadline turns «wait for the pool» into «busy, retry» (DB3-SYNC-05).
  return deadline === undefined ? db.transaction(run) : transactionWithDeadline(db, deadline, run);
}

import { sql } from 'drizzle-orm';

import { transactionWithDeadline, type Deadline } from './deadline.js';

function sqlSetConfig(businessId: string) {
  return sql`SELECT set_config('xangarro.business_id', ${businessId}, true)`;
}
