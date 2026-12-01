/**
 * Which Supabase pooler a connection string points at (ADR-164).
 *
 * Supavisor listens on two ports of the same host: **5432** is the session
 * pooler (one server connection per client connection, for as long as the
 * client holds it) and **6543** is the transaction pooler (a server connection
 * per transaction). Nothing in Xangarro may connect to 6543:
 *
 * - postgres.js with `prepare: false` sends every parameterised query in two
 *   round trips, `Parse/Describe/Flush` and then `Bind/Execute/Sync`. Outside a
 *   transaction, Supavisor's transaction mode loses the backend between the
 *   two: in production (2026-11-30) parallel queries on warm connections hung
 *   with the backend `active` in `ClientRead`, and the stuck backends then
 *   handed other clients' errors to later queries.
 * - Migrations need a session for DDL (`db:migrate:hosted`).
 *
 * Local Postgres and Direct connections use 5432 too, so the port alone says
 * enough; no host check is needed.
 */
export const TRANSACTION_POOLER_PORT = '6543';

/** Whether `url` names the transaction pooler's port. An unparseable URL is not. */
export function isTransactionPooler(url: string): boolean {
  try {
    return new URL(url).port === TRANSACTION_POOLER_PORT;
  } catch {
    return false;
  }
}

/**
 * A pool was asked for on the transaction pooler. The message names the port
 * and the fix, never the URL: it carries the role's password.
 */
export class TransactionPoolerError extends Error {
  readonly code = 'TRANSACTION_POOLER' as const;
  constructor() {
    super(
      `The database URL uses Supabase's transaction pooler (port ${TRANSACTION_POOLER_PORT}). ` +
        'Use the session pooler: same host and user, port 5432 (ADR-164).',
    );
    this.name = 'TransactionPoolerError';
  }
}

/** Throws {@link TransactionPoolerError} when `url` is the transaction pooler. */
export function assertNotTransactionPooler(url: string): void {
  if (isTransactionPooler(url)) throw new TransactionPoolerError();
}
