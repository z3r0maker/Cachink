# Hosted provisioning (B-01)

Step by step for the owner: from an empty Supabase project to the portal and
the admin console answering on their domains. Nothing here needs a Supabase
API key — auth is ours (ADR-079/080), the Data API is off (SEC-DATA-01), and
every app connects to Postgres with its **own restricted login role**.

| Fact             | Value                                                                                                                                                  |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Supabase project | ref `jijggmddzacwcldwnmzj`, region **us-west-2 (Oregon)**, compute Nano                                                                                |
| Vercel functions | **pdx1** (Portland), both projects — pinned in each app's `vercel.json`                                                                                |
| Vercel projects  | repo `z3r0maker/Cachink`: **xangarro-web** (root `apps/web`, `app.xangarro.mx`), **xangarro-backoffice** (root `apps/backoffice`, `admin.xangarro.mx`) |
| Region decision  | Owner decision 2026-09-18: keep Oregon, pin Vercel to pdx1 (README Q17)                                                                                |

**Rule for every step:** secrets go from the terminal or password manager
straight into `packages/data-pg/.env.local` (gitignored) or the Vercel
dashboard. Never into chat, tickets, commits or screenshots.

## 1. Supabase project settings

1. **Connection strings** — Dashboard → **Connect**. You need three shapes of
   the same database:

   | Name                   | Host : port                                | User                            | Use                               |
   | ---------------------- | ------------------------------------------ | ------------------------------- | --------------------------------- |
   | Direct                 | `db.jijggmddzacwcldwnmzj.supabase.co:5432` | `postgres`                      | migrations (IPv6 only, see below) |
   | **Session pooler**     | `aws-0-us-west-2.pooler.supabase.com:5432` | `postgres.jijggmddzacwcldwnmzj` | migrations, `pnpm staff` (IPv4)   |
   | **Session pooler**     | `aws-0-us-west-2.pooler.supabase.com:5432` | `<role>.jijggmddzacwcldwnmzj`   | app runtime, one URL per role     |
   | ~~Transaction pooler~~ | `aws-0-us-west-2.pooler.supabase.com:6543` | —                               | **never** (ADR-164)               |

   Copy the host from the dashboard (it may read `aws-1-…`). The pooler
   username for a custom role is always `<role>.<ref>`, e.g.
   `xangarro_app.jijggmddzacwcldwnmzj`. The Direct host is **IPv6-only**
   unless the paid IPv4 add-on is on, and many home networks cannot reach it:
   if Direct fails to connect, use the Session pooler — it supports IPv4 and
   DDL. Nothing uses the Transaction pooler (6543): parallel queries outside a
   transaction hang on it (ADR-164), so `createDb` and the migrate script both
   refuse it.

2. **Data API off** — Settings → **Data API** → disable it (or at least remove
   every schema from "Exposed schemas"). The migrations also revoke the grants
   it would use (`hosted/0000_revoke_data_api_grants.sql`), so turning it back
   on by mistake exposes nothing.
3. **Supabase Auth unused** — Authentication → Sign In / Providers: turn off
   "Allow new users to sign up" and every provider. Our login writes
   `auth.users` itself; GoTrue must not create rows there behind our back.
4. **SSL** — Settings → Database → **Enforce SSL on incoming connections**:
   on. Every URL below carries `?sslmode=require`.
5. **Backups / PITR (audit DB-OPS-01, high)** — the project currently has
   **no backups**. Daily backups need the **Pro** plan; point-in-time recovery
   is a paid **PITR add-on** on top of it. Upgrade and run a restore drill
   **before the first paying customer** (X-10); until then treat the database
   as unrecoverable and keep `Export all data` habits on the owner side.

## 2. Generate the secrets

Run each on your own machine and paste the output straight into its
destination (§3 for the role passwords, §7 for the rest).

| Secret                                                                     | Command                                          | Goes to                       |
| -------------------------------------------------------------------------- | ------------------------------------------------ | ----------------------------- |
| `XANGARRO_APP_PASSWORD`, `…_BILLING_…`, `…_METERING_…`, `…_ADMIN_PASSWORD` | `openssl rand -base64 32` (one each)             | `packages/data-pg/.env.local` |
| `DEVICE_TOKEN_SECRET`                                                      | `openssl rand -base64 32`                        | portal                        |
| `ENTITLEMENT_PRIVATE_KEY` + public key                                     | `pnpm --filter @xangarro/web entitlement:keygen` | portal / mobile EAS env       |
| `CRON_SECRET` (one per project)                                            | `openssl rand -base64 32`                        | portal, admin                 |
| `ADMIN_INGEST_SECRET` (same value in both)                                 | `openssl rand -base64 32`                        | portal, admin                 |
| `PORTAL_TOTP_KEY` (not the admin's)                                        | `openssl rand -base64 32`                        | portal                        |

`entitlement:keygen` prints two lines: `ENTITLEMENT_PRIVATE_KEY` (64 hex, the
format `apps/web/src/server/device/credentials.ts` reads) for the portal
project, and `EXPO_PUBLIC_ENTITLEMENT_PUBKEY` (64 hex, public) for the phone
app's **EAS production env** (`apps/mobile`, contract §6). The phone verifies
every entitlement with that public key, so a release built with another one
rejects them all. Record the public key under a "Keys" note in
`docs/plan/02-contracts.md` (it is not secret); never the private one.

## 3. Migrate the database

The inputs live in `packages/data-pg/.env.local` (gitignored; real
environment variables override it):

```bash
SUPERUSER_URL=postgres://postgres.jijggmddzacwcldwnmzj:<postgres password>@aws-0-us-west-2.pooler.supabase.com:5432/postgres?sslmode=require
XANGARRO_APP_PASSWORD=
XANGARRO_BILLING_PASSWORD=
XANGARRO_METERING_PASSWORD=
XANGARRO_ADMIN_PASSWORD=
```

(Direct works too: `postgres://postgres:<pw>@db.jijggmddzacwcldwnmzj.supabase.co:5432/postgres?sslmode=require`.)

```bash
pnpm --filter @xangarro/data-pg db:migrate:hosted --dry-run   # read everything it prints
pnpm --filter @xangarro/data-pg db:migrate:hosted             # for real
pnpm --filter @xangarro/data-pg db:migrate:hosted --dry-run   # must say "0 migration(s) would run"
```

What it does, in order (`packages/data-pg/scripts/migrate-hosted.ts`):

1. Takes an advisory lock, so two runs cannot interleave. Refuses a database
   that has the schema but no ledger (migrated by something else).
2. **Preflight** — prints `BLOCKER` lines, each with the SQL that fixes it,
   and writes nothing if there is one (the dry run shows them too and exits 1):
   the migrating role must have CREATEROLE; must bypass RLS, because it will
   own every `xangarro.*` SECURITY DEFINER function and those read FORCE-RLS
   tables — `businesses`, `business_members`, `devices`, `portal_sessions` —
   (DB-RLS-03); must SELECT and UPDATE `auth.users` (login lookup, link
   issue, password reset); `auth.users` must be GoTrue-shaped (`id uuid`,
   `email`, `encrypted_password`, …); and, while `admin/0004` is pending, it
   must hold `auth` grants WITH GRANT OPTION. The fixes for the first three
   need a superuser: on Supabase that is a support ticket.
3. **Roles** — creates or updates `xangarro_app`, `xangarro_billing`,
   `xangarro_metering`, `xangarro_admin` as LOGIN roles with your passwords
   (sent as SCRAM verifiers, so no password lands in Supabase's DDL log), and
   sets DB-CONN-01's bounds: `statement_timeout` 5 s / 10 s / 60 s / 15 s,
   `idle_in_transaction_session_timeout` 10 s, and `jit = off` on every role but metering (RLS inflates cost estimates past the JIT threshold; audit DB2-PAGE-01). Re-running rotates nothing
   unless you changed a password.
4. **Migrations** — ledger table `xangarro_ops.migrations` (name, checksum,
   applied_at); applies, in order, only the files it lacks:
   `packages/data-pg/hosted/*.sql`, then `packages/data-pg/drizzle/*.sql`,
   then `apps/backoffice/src/server/db/migrations/*.sql`. Each file and its ledger row
   commit in one transaction (`lock_timeout` 10 s); the first error rolls
   that file back and stops. An applied file whose bytes changed, or that
   disappeared, is a hard error: never edit an applied migration, add one.
   So is a pending file that sorts below one already applied in its set:
   renumber it above (ADR-119).
   A file whose first line is `-- xangarro:no-transaction` (ADR-119) runs
   statement by statement instead, so it can `CREATE INDEX CONCURRENTLY`
   without blocking writes; its ledger row is written after the last
   statement. If one fails, the ones before it stay applied and the next run
   repeats the file — which is why such files may only hold repeatable
   statements (`hosted/lint.ts` refuses the rest before anything runs), and
   why the runner first drops the INVALID index an interrupted concurrent
   build leaves. A run that stops on `lock_timeout` during the evening peak
   (17:00–20:00) is simply run again in the trough.
5. **Posture** — `WARNING` lines: SECURITY DEFINER owners without BYPASSRLS or
   without a pinned `search_path`, definer functions executable by
   `anon`/`authenticated`, login roles that can't log in, have dangerous
   attributes, inherit another role or lack timeouts, `public` tables without
   RLS, anything `anon`/`authenticated` can touch.

**Expected warning today:** `xangarro_app cannot INSERT into / SELECT email
from auth.users` — portal **sign-up will fail** on hosted until the portal
owner moves it behind a SECURITY DEFINER function or approves the grants
(§4). Everything else should be clean.

Proven locally with `pnpm --filter @xangarro/data-pg db:migrate:hosted:selftest`
(throwaway `postgres:17` container shaped like Supabase: dry run, fresh run,
SCRAM logins and timeouts, idempotent re-run, new file, a no-transaction
file's concurrent index, an out-of-order file, rollback of a failing file,
preflight blocker, checksum drift). `XG_SELFTEST_NAME` / `XG_SELFTEST_PORT`
move its container off the default. Every later migration: run
`db:migrate:hosted` **before** deploying the code that needs it.

## 4. What the hosted run applies from `local/` — and what it does not

`packages/data-pg/local/0000_supabase_compat.sql` makes a plain Postgres look
like Supabase for local work and CI. It is **never applied on hosted**; each
statement's fate:

| Statement in `local/0000`                                                                 | Hosted  | Why                                                                                                                                                                                                                                                                                           |
| ----------------------------------------------------------------------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CREATE SCHEMA IF NOT EXISTS auth`                                                        | skip    | The platform's; preflight checks `auth.users` exists.                                                                                                                                                                                                                                         |
| `CREATE ROLE anon / authenticated / service_role`                                         | skip    | The platform's. Never created or altered (owner rule).                                                                                                                                                                                                                                        |
| `CREATE ROLE xangarro_app / _billing / _metering LOGIN PASSWORD '…'`                      | replace | Passwords published in the repo. The script creates them (and `xangarro_admin`) from your env **before** any migration, so drizzle/admin's `CREATE ROLE … NOLOGIN` fallbacks never fire.                                                                                                      |
| `GRANT authenticated TO xangarro_app`                                                     | skip    | Allowed by the owner, but not needed: no policy is `TO authenticated`, so membership would only add inherited privileges. The posture check flags any membership.                                                                                                                             |
| `CREATE OR REPLACE FUNCTION auth.jwt / uid / role / email`                                | skip    | Would overwrite the platform's own functions (owner rule). No migration calls them.                                                                                                                                                                                                           |
| `CREATE TABLE IF NOT EXISTS auth.users`                                                   | skip    | GoTrue's table exists with the same columns and more; preflight checks the shape the portal uses.                                                                                                                                                                                             |
| `GRANT USAGE ON SCHEMA auth …`, `GRANT EXECUTE ON auth.* …`                               | skip    | Platform roles already have them; `xangarro_app` calls no `auth.*` function.                                                                                                                                                                                                                  |
| `GRANT … ON auth.users TO service_role`                                                   | skip    | The platform's.                                                                                                                                                                                                                                                                               |
| `REVOKE SELECT` + column `GRANT SELECT (…), INSERT, UPDATE ON auth.users TO xangarro_app` | skip    | Owner rule: no `auth.users` grants from the compat file on hosted. **Consequence:** portal sign-up (`server/onboarding/signup-store.ts`) has no access — the posture WARNING above. Sign-in, links and reset are unaffected: they run through SECURITY DEFINER functions owned by `postgres`. |

Added on hosted only: `hosted/0000_revoke_data_api_grants.sql` — revokes
Supabase's default ALL grants to `anon`/`authenticated`/`service_role` on
`public` (SEC-DATA-01), before drizzle creates anything.

`supabase/migrations/*` (the legacy mobile MVP set, DB-MIG-02) was removed
on 2026-09-23 (B-03); nothing in `supabase/` defines schema any more. Do not
run `supabase db push` against this project.

## Demo tenant for App Review (B-04, X-05)

Before each store submission, re-run the App Review seed against the hosted
project so the activation code is live for the next reviewer:

```sh
DATABASE_URL='postgresql://xangarro_app.<ref>:<pwd>@aws-0-us-west-2.pooler.supabase.com:5432/postgres' \
BILLING_DATABASE_URL='postgresql://xangarro_billing.<ref>:<pwd>@aws-0-us-west-2.pooler.supabase.com:5432/postgres' \
DEMO_OWNER_PASSWORD='<the password in the review notes>' \
pnpm --filter @xangarro/data-pg exec tsx scripts/seed-demo.ts
```

It creates **Tacos La Esquina** (`demo@xangarro.mx`, operator PINs 1234 and
5678, activation codes `DEMXK7M3` and `DEMXPAD2`, one per device slot, a month
of ventas and gastos, the Xangarro plan) and is idempotent by upsert: a re-run
adds nothing, re-mints any code a reviewer redeemed, revokes the demo's linked
devices so both slots are free, and keeps the password from the first run (the
app role cannot rewrite `auth.users`; rotate it with the portal's reset link).
Run it before every store submission; `app-registration/apple/REVIEW-NOTES.md`
has the rest of that checklist.
Locally, `pnpm --filter @xangarro/data-pg db:seed:demo` does the same against
the dev container with a default password.

`admin/0004` grants `SELECT (id, email) ON auth.users TO xangarro_admin` —
that is an admin migration, not the compat file, so it runs; it needs the
grant option preflight checks.

## 5. Connection strings for the apps

Build each from its role and the password you generated:

```
postgres://<role>.jijggmddzacwcldwnmzj:<password>@aws-0-us-west-2.pooler.supabase.com:5432/postgres?sslmode=require
```

| Variable                | Project | Role                |
| ----------------------- | ------- | ------------------- |
| `DATABASE_URL`          | portal  | `xangarro_app`      |
| `BILLING_DATABASE_URL`  | portal  | `xangarro_billing`  |
| `METERING_DATABASE_URL` | portal  | `xangarro_metering` |
| `DATABASE_URL`          | admin   | `xangarro_admin`    |

**Session pooler, never the Transaction pooler** (ADR-164). On 6543,
postgres.js's parameterised queries outside a transaction hung in production
(2026-11-30) and poisoned the pool for minutes. `createDb` throws
`TransactionPoolerError` on a 6543 URL, so change the URLs on Vercel
**before** deploying a build that carries the refusal, then redeploy. Each warm
function holds its connections on the session pooler, so the Nano pool (about
15 per role) fills sooner: watch for that before traffic grows.

`createDb` sets `prepare: false`, a pool of `DATABASE_POOL_MAX` connections (default **2**
per process; the metering pool uses 1), `idle_timeout: 20` and
`connect_timeout: 10` (audit DB2-CONN-01). Leave `DATABASE_POOL_MAX` unset on
Vercel; raise it only for a long-lived server.

## 6. First staff member, Stripe, entitlement key

- **Staff** (the console cannot create staff; ADR-080). With the **postgres**
  Session-pooler URL (it must bypass RLS on the staff tables):

  ```bash
  DATABASE_URL='<SUPERUSER_URL from §3>' pnpm --filter @xangarro/backoffice staff create \
    --email you@gmail.com --nombre "Tu nombre"
  ```

  It prints a one-time link (15 minutes) that registers the member's first
  passkey (ADR-160): open it on their phone or computer, never forward it by
  email. Each member then adds a second passkey from «Mi acceso». A member who
  loses every device gets a new link with
  `staff passkey-link --email … --reset`, which retires their passkeys first.

- **Stripe — test mode only (B-10).** `STRIPE_SECRET_KEY=sk_test_… pnpm
--filter @xangarro/web stripe:seed` creates the products, the four prices
  and the IVA rate (idempotent). Then Dashboard (test mode) → Developers →
  Webhooks → add `https://app.xangarro.mx/api/stripe/webhook` with
  `checkout.session.completed`, `customer.subscription.created`,
  `customer.subscription.updated`, `customer.subscription.deleted`,
  `invoice.paid`, `invoice.payment_failed`; its signing secret is
  `STRIPE_WEBHOOK_SECRET`.
- **Entitlement key** — §2.

## 7. Vercel

### The commit author has to be allowed to deploy

Vercel attaches HEAD's git author to a CLI deploy and refuses when that
identity may not deploy the project:

> The deployment was blocked because the commit author doesn't have permission
> to create deployments for this project.

The deployment then sits **Blocked** — not Error. Nothing is built, nothing
ships, and the previous build keeps serving, so the site looks healthy and is
simply stale. That is how it went unnoticed for an afternoon on 2026-09-26:
the morning's release worked because HEAD was a GitHub merge commit by
`z3r0maker`, and the evening's was refused because HEAD had become a commit
authored `eduardo.torres@unosquare.com`.

So this repository sets **its own** identity, which beats the global one and
cannot collide with another project worked on at the same time:

```bash
git config --local user.name  "z3r0maker"
git config --local user.email "61766229+z3r0maker@users.noreply.github.com"
```

`.git/config` is not committed, so a fresh clone falls back to the global
identity. `.husky/pre-push` checks HEAD's author for that reason and refuses
the push with the two commands above; re-author what you already committed
with `git commit --amend --reset-author --no-edit`.

The durable alternative is on Vercel's side — add the other address to the
account's emails, or turn off Git Fork/Author Protection on the three
projects — at which point this repo-local identity stops mattering.

### Project settings

Both projects: Settings → General → Root Directory as in the facts table;
Settings → Functions shows **pdx1** (from `vercel.json`). Set variables for
**Production** only, marked Sensitive where secret: Preview deployments would
otherwise reach the production database (staging comes with X-01). Every key
and its meaning is in `apps/web/.env.example` and `apps/backoffice/.env.example`
(CI fails if those drift from the code).

| Variable                                                               | Portal | Admin | Notes                                                                                                                                                   |
| ---------------------------------------------------------------------- | :----: | :---: | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                                                         |   ✓    |   ✓   | §5 — different roles                                                                                                                                    |
| `BILLING_DATABASE_URL`, `METERING_DATABASE_URL`                        |   ✓    |       | §5                                                                                                                                                      |
| `DEVICE_TOKEN_SECRET`, `ENTITLEMENT_PRIVATE_KEY`                       |   ✓    |       | §2                                                                                                                                                      |
| `PORTAL_URL`                                                           |   ✓    |       | `https://app.xangarro.mx`                                                                                                                               |
| `CRON_SECRET`                                                          |   ✓    |   ✓   | one value per project                                                                                                                                   |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PUBLISHABLE_KEY` |   ✓    |       | test mode                                                                                                                                               |
| `CFDI_MODE`                                                            |   ✓    |       | `off` until Facturapi is set up (then `FACTURAPI_API_KEY`, `CFDI_LUGAR_EXPEDICION`; `FACTURAPI_BASE_URL`, `CFDI_PRODUCT_KEY`, `CFDI_UNIT_KEY` optional) |
| `RESEND_API_KEY`                                                       |   ✓    |   ✓   | one sending-only key per project (email.md)                                                                                                             |
| `EMAIL_FROM`, `EMAIL_REPLY_TO`                                         |  opt.  | opt.  |                                                                                                                                                         |
| `ADMIN_INGEST_URL`                                                     |   ✓    |       | `https://admin.xangarro.mx/api/internal/support-items`                                                                                                  |
| `ADMIN_INGEST_SECRET`                                                  |   ✓    |   ✓   | same value in both                                                                                                                                      |
| `SENTRY_DSN`                                                           |  opt.  |       |                                                                                                                                                         |
| `PORTAL_TOTP_KEY`                                                      |   ✓    |       | §2; seals owners' second-factor seeds (N-83). Unset: nobody can turn it on. Rotated: see below                                                          |
| `ADMIN_BASE_URL`                                                       |        | opt.  | default `https://admin.xangarro.mx`; the passkeys' host (ADR-160)                                                                                       |
| `DIGEST_TO`, `ALERT_WEBHOOK_URL`                                       |        | opt.  |                                                                                                                                                         |

Redeploy both projects after setting variables (they are read at runtime,
but a deploy guarantees every function sees them).

## 8. DNS

At the DNS host of `xangarro.mx`:

| Record                        | Type   | Value                                                                                                     |
| ----------------------------- | ------ | --------------------------------------------------------------------------------------------------------- |
| `app.xangarro.mx`             | CNAME  | `cname.vercel-dns.com` (add the domain to the **xangarro-web** project first; use the value Vercel shows) |
| `admin.xangarro.mx`           | CNAME  | `cname.vercel-dns.com` (**xangarro-backoffice** project)                                                  |
| Resend (`send.`, DKIM, DMARC) | MX/TXT | exactly as `docs/ops/email.md` §1                                                                         |

## 9. Smoke checks

1. `pnpm --filter @xangarro/data-pg db:migrate:hosted --dry-run` →
   `0 migration(s) would run`, preflight ok, only the sign-up warning.
2. `curl -s https://jijggmddzacwcldwnmzj.supabase.co/rest/v1/businesses` →
   not a list of rows (Data API disabled).
3. `curl -I https://app.xangarro.mx` and `https://admin.xangarro.mx` → 200 or
   a redirect to sign-in, over HTTPS; response header `x-vercel-id` contains
   `pdx1`.
4. `curl -i https://app.xangarro.mx/api/cron/usage` without the bearer → 401 (503 if `CRON_SECRET` is unset),
   never 200. With `Authorization: Bearer $CRON_SECRET` → 200.
5. Stripe Dashboard → the webhook → **Send test event** → 200.
6. Admin: sign in as the staff member from §6, enrol TOTP, open Tenants.
7. Portal: sign in with an existing account (after sign-up is fixed, create
   one), generate an activation code, activate a phone built with the new
   `EXPO_PUBLIC_ENTITLEMENT_PUBKEY`.
8. The next morning: the admin digest email arrived, Vercel → Crons shows the
   runs green.

## 10. Rotation

- A role password: change it in `.env.local`, re-run `db:migrate:hosted`
  (updates the role), update the matching URL in Vercel, redeploy.
- `CRON_SECRET`, `ADMIN_INGEST_SECRET`, `RESEND_API_KEY`: Vercel only.
- `DEVICE_TOKEN_SECRET` (ADR-140 §6): move the current value to
  `DEVICE_TOKEN_SECRET_PREVIOUS`, set a new `DEVICE_TOKEN_SECRET`, redeploy.
  Phones linked under the old secret keep working and every new token is
  signed with the new one. Tokens live a year, so remove the previous value a
  year later, or sooner to cut the old tokens off: those phones then link
  again. Changing it without the previous value still unlinks every phone.
- `ENTITLEMENT_PRIVATE_KEY`: needs a phone release with the new public key
  first.
- `ADMIN_BASE_URL` (ADR-160): passkeys are bound to its host. Changing the
  console's domain means a new link (`staff passkey-link`) for every member.
- `PORTAL_TOTP_KEY` (ADR-142): do not rotate it casually. Every owner and admin
  with the second factor on is sealed under it, and a new key cannot open their
  seeds: the app code stops working at step two of their sign-in. Recovery codes
  do not depend on the key, so each of them can still get in with one, turn the
  second factor off and on again. Someone with no codes left needs support
  (ADR-142 §10).

**Production refuses weak signing secrets** (ADR-140 §6). When
`VERCEL_ENV=production`, `DEVICE_TOKEN_SECRET`, `DEVICE_TOKEN_SECRET_PREVIOUS`
and `CRON_SECRET` must be at least 32 characters and not one of the
repository's dev placeholders, and `ENTITLEMENT_PRIVATE_KEY` must be 64 hex
and not the published test key. The commands in §2 produce values that pass.
A value that does not closes the device routes (500) or the crons (503), and
the error names the variable and the rule, never the value. Check the lengths
in Vercel before the first deploy that carries this rule.

## 11. OTA updates are signed (N-82, ADR-145)

Every build embeds `apps/mobile/certs/certificate.pem` (public, committed)
and refuses an update that its private key did not sign. An EAS account or
token alone can no longer ship JavaScript to the registers.

**Where the key is kept.** The master copy of `private-key.pem` is in the
owner's password manager, plus one offline backup (an encrypted USB drive)
that does not live with the laptop. The working copy is at
`~/.xangarro/ota-signing/keys/private-key.pem` on the machine that publishes,
mode `600`. It is never in the repo (`apps/mobile/.gitignore` ignores
`keys/`), in EAS, in GitHub Actions or in Vercel. Anyone else given a copy
is named here, with the date.

**Publishing needs a paid EAS plan.** EAS accepts a signed update only from an
account on the Production or Enterprise plan (Production was $199 a month plus
usage on 2026-11-18). On the free plan the publish fails with «EAS Update code
signing requires a subscription», and because every build refuses unsigned
updates, **no OTA update can reach a phone**. The app and store releases are not
affected: fixes go out as a new store version. The builds need no change when
the plan starts, because they already carry the certificate.

With the plan, publish only through the script, which checks the key against
the certificate before EAS is called:

```bash
pnpm --filter @xangarro/mobile ota:publish --channel production --message "…"
```

On another machine, restore the key from the password manager to the path
above, or point `XANGARRO_OTA_KEY` at it. `--dry-run` prints the command
without publishing. A channel not named after an EAS environment also needs
`--environment <name>`.

**What has been proved.** On 2026-11-18, on an Android internal build carrying
the certificate, an unsigned update was refused across three launches: the app
asks EAS for a signed update, EAS answers 400 («no code signing info found») and
the app keeps the bundle it has. The same update is served to a client that does
not ask for a signature, which is what a build without the certificate does.
**Not proved yet:** that a correctly signed update is accepted, and that one
signed by another key is refused. EAS will not publish either without the plan.

**Repeating the check, once the plan is active.** Use a throwaway channel so
nothing real changes, and change something visible in each bundle:

1. Add an uncommitted `eas.json` profile with `"channel": "ota-check"`, build an
   Android `apk` from it, and install it.
2. In a temporary copy of the project, remove `codeSigningCertificate` and
   `codeSigningMetadata` from `app.json` (with them present, `eas update` refuses
   to run without a key), then run
   `npx eas-cli@latest update --channel ota-check --environment preview --message "sin firma"`.
   The app must keep its bundle.
3. Repeat with a certificate and key generated just for the test. The app must
   keep its bundle.
4. From the project itself, run
   `pnpm --filter @xangarro/mobile ota:publish --channel ota-check --environment preview --message "firmado"`.
   The app must show the new bundle by its second launch.
5. Delete the channel and its branch with `npx eas-cli@latest channel:delete ota-check`
   and `npx eas-cli@latest branch:delete ota-check`.

**EAS builds read each `.gitignore` alone**, so an exception in a child file does
not undo a parent's rule. The root and `apps/mobile` files must both let
`apps/mobile/certs/certificate.pem` through, or every build fails at prebuild.

**Who may publish.** Owner, Admin, Release Manager and Developer can all
publish updates: each role includes the ones below it. Only the owner holds one
of them, with 2FA on. The signature stops an update from running without the
key, but these roles can still start builds and manage credentials.

- **Testers are not members.** A `preview` build installs from its
  internal-distribution link. An iPhone is registered first with
  `eas device:create`, and only builds made after that install on it.
- **Access tokens** carry their creator's full role unless limited when created.
  Prefer the CLI's login on the publishing machine. A token that automation
  really needs is limited to this organisation with the Developer role, and its
  value is never written to a file.
- **The GitHub App robot** has the Developer role by default and Expo restores it
  if deleted. It stays as it is.
- **`production` is a protected channel** (since 2026-11-18, EAS CLI 24 or later).
  Developers cannot publish to it; Release Manager and above can. A new channel is
  protected with `npx eas-cli@latest channel:protect <name>`.
- **Run `eas` from `apps/mobile`.** From the repo root it finds no project and
  offers to link one, which writes a project id into the root `app.json`.

Builds already in the field before this change carry no certificate and accept
unsigned updates until they are replaced.

**If the key is lost or the certificate expires** (it is good for ten
years, to 2036-11), no update reaches those builds again: only a new store
binary does. To rotate, generate a new pair (the commands are in N-82),
configure it, ship a store build, and keep publishing with the old key
until the old builds are gone; `ota:publish` warns a year before expiry.
