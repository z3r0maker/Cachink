# Track E — «Empresa»: MEXIA's command center for the founders

> **Origin:** the owner conversation of 2026-10-07/08. MEXIA, S.A.S. (RESICO persona moral, two
> founders at 50/50, a founders' agreement with a performance pool) will operate Xangarro, and the
> owner wants "a command center of the company, visible to the partners, to make decisions".
> **ADR-125** records the architecture. This file holds the scope, the definitions, the phases and
> the tasks **E-01 … E-46**. The screens go to Claude Design through
> `21-command-center-design.md`.
>
> Read ADR-063 (the console), ADR-070 (CFDI for our own payments), ADR-125 and
> `17-consola-crecimiento.md` (N-63 MRR, N-70 decisions, N-72 cost per tenant) before a task here.

---

## 1. Owner decisions (2026-10-08)

1. **Founders only.** «Empresa» is a separate permission from staff (ADR-125 §1). Support hires
   never see it.
2. **Own tables, inside Xangarro for now.** It uses the `corp` schema, its own package
   (`@xangarro/data-corp`) and its own journal, so it can move to another system later (ADR-125 §2).
3. **Accounting-style, not the formal accounting.** It shows income, expenses (licences,
   marketing, infrastructure), taxes, IVA withholdings, issued and received invoices, capital
   contributions, and partner loans owed by the company. The contador keeps the legal books.
4. **Multi-project from day one,** with Xangarro as the only project (ADR-125 §3).
5. **LLM agents are welcome:** Claude Desktop through a local MCP server first, Microsoft Foundry
   later. Agents propose and founders approve (ADR-125 §6).
6. **Design goes to Claude Design** before code (ADR-117's rule: the canvas is the spec).
7. **Documents: in `corp` now, Azure Blob before the Tablero.** Phase 0's evidence is kept as bytea
   in `corp`; before E-20's attachments the bytes move to an immutable Azure Blob container, not
   to Supabase Storage, since Xangarro moves to Azure after about twenty clients (ADR-127, E-26).
8. **Minutas feed the Tablero.** Meeting minutes are filed in the Expediente; the secretario del
   Tablero proposes objectives and cards from them, and the founders approve (ADR-127, E-27).
9. **Invoices on credit (PPD) post when issued, as owed (2026-10-29).** A received PPD invoice
   posts in its own month as «por pagar» (Proveedores), and its IVA becomes creditable when it
   is paid. Its row offers «Registrar pago», which posts the bank outflow, and «Cancelar», which
   reverses it when the supplier cancels or it came wrong (E-11). An invoice MEXIA issues before
   being paid posts as «por cobrar», with «Marcar cobrada» and «Cancelar» (E-10). A paid (PUE)
   invoice posts paid, as today. **Amended 2026-11-09:** every invoice Xangarro issues comes from
   a Stripe payment already collected, so «por cobrar» is left out of E-10 until MEXIA invoices a
   customer outside Stripe.

### Open owner decisions (answer before the task that needs it)

| #    | Decision                                         | Recommendation                                                                                                                  | Needed by |
| ---- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- | --------- |
| OD-1 | Default basis of the P&L view                    | **Answered 2026-10-30: devengado** (invoiced in the month) with a «Flujo» toggle; taxes always use flujo (RESICO is cash basis) | E-12      |
| OD-2 | How shared costs split between projects          | By revenue share, with a manual override per cost. Irrelevant until project 2                                                   | E-41      |
| OD-3 | May MEXIA's financial data go to Claude/Foundry? | Yes for MEXIA's own books; **never** tenant PII. Revenue leaves only aggregated by project and period                           | E-30      |
| OD-4 | Tablero wording the owner still finds ambiguous  | **Answered 2026-11-19:** a deliverable is a work product; values average, over 2× a quote; silence accepts in 10 days (ADR-156) | E-20      |
| OD-5 | Which Claude Design project holds these screens  | A new **«Consola»** project (none exists; `design-reference/` holds portal, operador, comprobantes)                             | E-01      |

## 2. Map of the area

`/empresa` routes in `apps/backoffice`, behind `requireFounder()`. The «Entry › tab» column is the
navigation below.

| Route                  | Entry › tab                       | The question it answers                                     | Task       | Phase |
| ---------------------- | --------------------------------- | ----------------------------------------------------------- | ---------- | ----- |
| `/empresa`             | Resumen                           | How is the company today, and what needs us?                | E-16       | 1     |
| `/empresa/movimientos` | Dinero › Movimientos              | What came in and went out, and why?                         | E-02       | 0     |
| `/empresa/facturas`    | Dinero › Facturas                 | Which CFDIs did we issue and receive, and their state?      | E-10, E-11 | 1     |
| `/empresa/servicios`   | Dinero › Servicios                | Which services do we pay for, and what will they cost?      | E-24       | —     |
| `/empresa/caja`        | Dinero › Caja                     | How much cash do we have, and how many months does it last? | E-23       | 2     |
| `/empresa/resultados`  | Resultados › Estado de resultados | Do we make money? Gross margin, EBITDA, net                 | E-12       | 1     |
| `/empresa/balance`     | Resultados › Balance              | What do we own and owe?                                     | E-12       | 1     |
| `/empresa/impuestos`   | Resultados › Impuestos            | What ISR and IVA do we owe this month, and was it paid?     | E-13       | 1     |
| `/empresa/presupuesto` | Resultados › Presupuesto          | Are we within plan? Each partner's spending Límite          | E-22       | 2     |
| `/empresa/socios`      | Socios › Cuentas                  | What did each partner put in and lend?                      | E-03       | 0     |
| `/empresa/tablero`     | Socios › Tablero                  | What did each partner commit to and deliver this quarter?   | E-20       | 2     |
| `/empresa/trimestre`   | Socios › Trimestre                | How did the quarter go, against the previous one?           | E-17       | 2     |
| `/empresa/acciones`    | Socios › Acciones                 | Who owns what, and how would the next pool cut fall?        | E-21       | 2     |
| `/empresa/agenda`      | Cumplimiento › Agenda             | What is due, to SAT, SE and IMPI, and when?                 | E-04       | 0     |
| `/empresa/cierre`      | Cumplimiento › Cierre del mes     | Is this month closed and reconciled?                        | E-14       | 1     |
| `/empresa/expediente`  | Cumplimiento › Expediente         | Where is that document?                                     | E-05       | 0     |
| `/empresa/corporativo` | Cumplimiento › Corporativo        | Partners, beneficial owners, actas, credentials, trademark  | E-06       | 0     |
| `/empresa/propuestas`  | Propuestas                        | What did the agents suggest that we must approve?           | E-31       | 3     |

### Navigation (owner decision, 2026-10-29; canvas «Ronda 7 · Navegación»)

The owner found the rail's 17 entries too many. «Empresa» has **six entries, each one question**,
and an entry's screens are tabs under the page title. Boards: «Navegación agrupada (componente)»,
«Mapa: de 17 entradas a 6», «Dinero · Movimientos» (every tab) and «Cumplimiento · Agenda» (only
what is built today).

| Entry        | Tabs, in order                                           | The question                                           |
| ------------ | -------------------------------------------------------- | ------------------------------------------------------ |
| Resumen      | none (the landing page; holds E-15's tope de la SAS)     | How is the company today, and what needs us?           |
| Dinero       | Movimientos · Facturas · Servicios · Caja                | What came in, what went out, and how much is left?     |
| Resultados   | Estado de resultados · Balance · Impuestos · Presupuesto | Do we make money, and what do we owe the SAT?          |
| Socios       | Cuentas · Tablero · Trimestre · Acciones                 | What did each partner put in, promise and deliver?     |
| Cumplimiento | Agenda · Cierre del mes · Expediente · Corporativo       | What is due, is the month closed, where is each paper? |
| Propuestas   | none (an inbox with its pending count)                   | What did the agents suggest that we must approve?      |

**Rules**

1. **A tab appears when its screen ships** (ADR-117: nothing reads «Pronto»). An entry appears with
   its first built tab, and an entry with one built tab draws no tab bar. Today a founder sees
   Dinero (Movimientos), Socios (Cuentas) and Cumplimiento (Agenda, Expediente, Corporativo).
2. **Routes do not change.** A tab is a link to its own route; the rail entry is active on any of
   its tabs' routes and links to its first built tab. That keeps the change cheap to undo, so it
   has no ADR.
3. **`/empresa` opens on Resumen** (E-16, 2026-11-02); before it, it opened on Dinero › Movimientos.
4. **Two levels, never three.** Page tabs sit under the title; a screen's own filters or views
   (Movimientos' Todos, Ingresos, Gastos…; Agenda's Próximos, Calendario, Evidencias) stay inside
   its panel. At most five tabs per entry (CLAUDE.md §6).
5. **Trimestre lives in Socios** (owner, 2026-10-29): it is the partners' quarterly review and
   draws on the Tablero, and Resumen's own Mes, Trimestre, Año selector would clash with a tab of
   that name.
6. **The share register stays in Corporativo until E-21.** Corporativo's hero is partners and
   shares (round 2); E-21's Socios › Acciones takes over the register and the simulator, and
   Corporativo keeps a summary that links there.
7. The «Plataforma» group is out of scope here.

The live rail moves to this shape in E-07.

## 3. The ledger (ADR-125 §4)

**Capture is single-entry; storage is double-entry.** A founder records a _movement_, and a
domain function posts its balanced lines. Nobody types debits and credits.

| Movement                  | Posts (simplified)                                                                                  |
| ------------------------- | --------------------------------------------------------------------------------------------------- |
| Cobro de suscripción      | Bank or «Stripe por depositar» ↑ · Ingresos (project) ↑ · IVA trasladado ↑                          |
| Payout de Stripe          | Bank ↑ · Stripe por depositar ↓ · Comisión de pasarela (costo del servicio) ↑                       |
| Gasto / factura recibida  | Expense account by category and project ↑ · IVA acreditable ↑ · Bank ↓ (or Proveedores ↑ if unpaid) |
| Gasto con retención       | as above, plus ISR/IVA retenidos por pagar ↑ (fees or rent paid to individuals)                     |
| Pago de impuestos         | ISR, IVA or retenciones por pagar ↓ · Bank ↓                                                        |
| Aportación de capital     | Bank ↑ · Capital social ↑                                                                           |
| Aportación adicional/AFAC | Bank ↑ · Aportaciones para futuros aumentos ↑ (also a pool credit, E-21)                            |
| Préstamo de socio         | Bank ↑ · Préstamos de socios (pasivo, by partner) ↑                                                 |
| Reembolso al socio        | Préstamos de socios ↓ · Bank ↓                                                                      |
| Transferencia             | Bank A ↓ · Bank B ↑                                                                                 |
| Comisión bancaria / FX    | Resultado financiero ↑ · Bank ↓                                                                     |
| Ajuste (founder-only)     | Free lines; must balance; needs a reason                                                            |

**Rules**

- **Immutable.** A wrong entry is reversed and recaptured. A month closed in E-14 is locked.
- **Chart of accounts.** About 40 accounts, each mapped to the SAT código agrupador (Anexo 24).
  The founders type in the contador's mapping and mark it validated (E-02, E-43, ADR-155),
  and E-43 exports by it.
- **Expense categories** drive the P&L lines:
  - **Costo del servicio:** infrastructure, payment gateway, CFDI stamping, transactional email,
    direct support.
  - **Ventas y marketing.**
  - **Desarrollo.**
  - **Administración:** contador, legal, government fees, internal tools.
  - **Depreciación y amortización.**
- **Each expense carries:** a project (or «compartido»), whether it is deductible, its IVA
  treatment (acreditable, not acreditable, exempt) and its currency.
- **USD.** Booked at what the bank charged in pesos, its fee included; the dollars and the rate
  that results (pesos ÷ dollars) travel with the entry (E-42, ADR-159). No published rate is used.
- **Sources:**
  - revenue imported from billing through `RevenueSource`;
  - CFDI XML upload for received invoices;
  - recurring templates for monthly services;
  - manual capture;
  - bank CSV (E-42).

## 4. Metric definitions (pure functions in `@xangarro/domain`, test-first)

```
Ingresos netos (sin IVA)
− Costo del servicio
= Utilidad bruta                → Margen bruto % = utilidad bruta ÷ ingresos netos
− Ventas y marketing − Desarrollo − Administración
= EBITDA                        → Margen EBITDA %
− Depreciación y amortización
= Utilidad de operación (EBIT)
± Resultado financiero (comisiones bancarias, diferencia cambiaria)
= Utilidad antes de impuestos
− ISR estimado (RESICO persona moral)
= Utilidad neta
Memo: costo de sudor = valor aceptado del Tablero no pagado → EBITDA económico = EBITDA − costo de sudor
```

| Metric                      | Definition                                                                                                                                                                                   |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ISR provisional (RESICO PM) | Year to date: (income actually collected − authorised deductions actually paid) × 30 %, minus provisional payments already made. Shared with the portal's estimate for persona-moral tenants |
| IVA del mes                 | IVA trasladado collected − IVA acreditable paid − IVA retenido (when applicable); cash basis                                                                                                 |
| Caja                        | Bancos + Stripe por depositar at the cut, partner money included                                                                                                                             |
| Burn                        | Net cash out per month, as the average of the last 3 months. Partner money (an entry touching capital, AFAC or a partner loan) is left out, and so are months before the first movement      |
| Meses de caja (runway)      | Cash ÷ burn. «Sin consumo» when burn ≤ 0                                                                                                                                                     |
| Punto de equilibrio         | The monthly income that covers the average cash out, every cost taken as fixed (conservative: costo del servicio really falls with income). «Hasta X %» = (cash in − cash out) ÷ cash in     |
| CAC                         | Ventas y marketing spend ÷ new paying customers, per period and project                                                                                                                      |
| LTV                         | ARPA × gross margin % ÷ monthly churn (from N-63)                                                                                                                                            |
| Payback                     | CAC ÷ (ARPA × gross margin %), in months                                                                                                                                                     |
| Infra ÷ MRR                 | Costo del servicio, infrastructure line ÷ MRR (N-70's trigger, formerly N-72)                                                                                                                |
| Avance a tope SAS           | Company income year to date ÷ the year's SAS cap ($7,678,849.94 for 2026; published in the DOF each December)                                                                                |

**Every metric renders «sin datos» when an input is missing, never a misleading 0.**

## 5. The founders' agreement in the console

The signed agreement is in the Expediente. The console implements its mechanics, and the
**agreement wins** where they differ. All of its rules live in one pure module, test-first,
with property tests:

- **Vesting:** the base shares, the cliff and monthly consolidation.
- **Forfeits:** shares lost through incumplimiento.
- **Pool:** the cuts and their rounding.
- **Money cap:** a quarter's money counts at most as much as that quarter's deliverables.

- **Tablero (E-20).** Per quarter and per partner, each deliverable has:
  - a responsible partner;
  - a verifiable «criterio de terminado»;
  - two proposed values (the average is used automatically; a gap over 2× is flagged
    «requiere cotización»);
  - a state: comprometido → terminado → (objetado) → aceptado;
  - a 10-day objection clock.

  The board also checks each partner's minimum commitment and flags incumplimiento (under 50 %
  of the committed value) with the notice it requires.

- **Acciones (E-21), post-MVP (owner, 2026-11-20): 50/50 until the share clauses are written.** For each partner it shows:
  - base shares consolidated and pending, by the schedule;
  - pool shares assigned;
  - forfeited shares;
  - **a live simulator of the next cut** with the quarter-to-date values;
  - the history of cuts and transfers, with their SE registration and beneficial-owner update
    status.
- **Aportaciones (E-03).** A per-partner ledger of capital, equal funding calls, additional money
  (counted 1:1 up to the cap, with the excess becoming a loan) and repayments.

## 6. Agents (ADR-125 §6)

**One tool layer, two runtimes.**

- **`@xangarro/corp-tools`** holds typed read tools and _propose_ tools. Its role is
  `xangarro_corp_agent`.
- **Runtime 1 (E-30):** a local stdio MCP server for Claude Desktop.
- **Runtime 2 (E-33):** console-side jobs through the Anthropic TypeScript SDK Tool Runner on the
  Foundry client.
- **Model:** `claude-opus-5-5`.
- **Every write is a row in `corp.agent_proposals`** that a founder approves in `/empresa/propuestas`.

| Agent                  | Trigger                         | Does                                                                                                                                          | Writes   |
| ---------------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| Clasificador de gastos | XML or receipt uploaded         | Proposes the category, project, deductibility, IVA treatment and recurring template                                                           | Proposal |
| Conciliador            | Bank CSV uploaded (E-42)        | Matches statement lines to movements, and proposes the missing ones                                                                           | Proposal |
| Analista de cierre     | Month end                       | Writes the month's narrative: variances, anomalies, runway change, triggers crossed                                                           | Report   |
| Asistente fiscal       | Agenda item within 7 days       | Explains the ISR and IVA estimate line by line, and lists the documents the contador needs                                                    | Report   |
| Secretario del Tablero | Deliverable drafted             | Rewrites the «criterio de terminado» to be verifiable and suggests a market value with sources. Neutral: both partners see the same rationale | Proposal |
| Pregúntale a MEXIA     | Founder question (Desktop chat) | Answers from the tools only, citing the screens and periods it used                                                                           | None     |

**Never by an agent:** post an entry, file with SAT, SE or IMPI, move money, or touch shares.

**Platform notes (checked 2026-10-08):**

- **Foundry** serves Claude through the same Messages API, with the dedicated `AnthropicFoundry`
  client.
- **Structured outputs and strict tools** work on Foundry.
- **The MCP connector** is in beta on Foundry.
- **Managed Agents is not on Foundry,** so we host the loop.

## 7. Constraints for every task

- **The usual rules (CLAUDE.md):**
  - integer centavos (`bigint`), parsed and never asserted (§2.8);
  - TDD in domain and application, with 1 happy path and 3 unhappy paths;
  - files ≤ 200 lines;
  - design tokens only, El Mostrador (ADR-117), es-MX copy, ≤ 5 options as cards;
  - every list implements loading, empty, error and with-data.
- **Founder gate on the server** for every `/empresa` page and action (`requireFounder()`),
  re-checked in each server action. Every write goes to `staff_audit_log` with `area = 'empresa'`.
- **Tenant data, minimal.** The founders see each paying business's name, plan and payment type in
  Movimientos › Ingresos (owner decision, 2026-10-08). RFC, members and usage stay in «Plataforma».
  Agent tools (`corp-tools`) still receive revenue aggregated by project and period only.
- **Playwright spec per screen** asserting real data reached it (a seeded `corp` fixture with a
  known P&L), in the backoffice e2e suite.
- **«Sin datos», never 0,** for a missing input. **No «Pronto» labels:** an unbuilt screen is
  omitted from the nav.

## 8. Tasks

**Phase 0 — at incorporation**

### E-01 Foundation: ADR-125, `data-corp`, founder gate, Claude Design project

- [x] Status · Done: 2026-10-08 · branch `feat/empresa-fase0` (see Progress below)
- **What:**
  - accept ADR-125;
  - create `@xangarro/data-corp` (Drizzle `schemaFilter: ['corp']`, its own journal), the
    `xangarro_corp` and `xangarro_corp_agent` roles, and `db-local.sh` / CI applying it;
  - `corp.projects` (seed Xangarro) and `corp.founders` (staff member id, founder number, name,
    RFC);
  - `requireFounder()` and the «Empresa» nav section, hidden for non-founders;
  - the «Consola» Claude Design project with the shell from `21-command-center-design.md` §1.
- **Acceptance:**
  - a staff member who is not a founder gets 404 on `/empresa` and sees no nav entry;
  - a migration test creates the schema from zero;
  - `pg_dump -n corp` restores into an empty database (the lift-out drill).
- **Progress (2026-10-08, branch `feat/empresa-fase0`):**
  - `@xangarro/data-corp` with its own journal, roles, `scripts/db-local.sh` and the foundation
    and grants suites (`test:db`). CI's `db` job applies and tests the set; `backoffice-e2e` and
    `e2e-db-setup.sh` apply it; the hosted runner gains the `corp` set and both login roles.
  - The console: `requireFounder()` / `requireFounderPage()` (404 for non-founders), the «Empresa»
    rail group, `/empresa` → `/empresa/corporativo` (partners and projects from corp), and the
    `pnpm founder add` operator CLI. `e2e/empresa.spec.ts` covers the 404 and the founder's real
    rows.
  - The lift-out drill passed by hand: `pg_dump -n corp` restored projects, entries, lines and the
    three ledger triggers into an empty database.
  - **Owner actions before production:** set `XANGARRO_CORP_PASSWORD` and
    `XANGARRO_CORP_AGENT_PASSWORD` for `db:migrate:hosted` (it now provisions both roles); add
    `CORP_DATABASE_URL` (xangarro_corp, Transaction pooler) to the admin Vercel project; then name
    both founders with `pnpm --filter @xangarro/backoffice founder add`.
  - **Owner decision (2026-10-08):** «Empresa» wears El Mostrador (light), as the approved boards
    do, inside the console's dark «Torre de Control» rail. E-01's first slice of Corporativo still
    uses the Torre primitives; E-02 brings the Mostrador primitives and E-06 moves Corporativo onto
    them.

### E-02 Ledger core and Movimientos `[media]`

- [x] Status · **Blocked by:** E-01 · **Done:** 2026-11-19 (the código agrupador mapping, by E-43; ADR-155)
      **Done 2026-11-19, the códigos agrupadores:** the mapping is data the founders type in at
      `/empresa/cierre/codigos` and mark as validated with the day the contador did (E-43, ADR-155), so
      no code change waits on the contador; the chart's unused `sat` field is gone. **Nota del
      2026-10-14:** the project filter moves to E-41: with one project the list has nothing to filter,
      and Registrar already asks Xangarro or Compartido.
      **Done 2026-10-14, recurring expenses and filters (boards CD-02, CD-03):**
  - «Hacer recurrente cada mes» on Registrar makes a template from the charge being captured,
    with «Te recordamos registrarlo cada N» read off the payment date.
  - Each month the template's charge shows in Movimientos as «Sugerido». It posts nothing and
    never counts in the totals. Its row opens Registrar prefilled, so only the real amount and,
    for USD, the day's rate are left to type.
  - The «Recurrentes · N» tab lists each template's charge in the month as Registrado, Sugerido
    or Próximo, with «Dejar de repetir».
  - The morning email (`/api/cron/agenda`) names the charges due that day.
  - The category chips and the concepto/proveedor search are in place.
  - A charge carries `<template>:<YYYY-MM>:<nonce>` as its `sourceRef`. A month is registered
    once, a double submit lands on the same entry, and a reversed month can be registered again.
  - Migration 0005 adds the template's supplier, deductibility, first month and author, plus
    checks. A template of the old shape starts in the month it was made, which a migration test
    proves on the real file.
  - Playwright covers repeat, register the suggestion and stop.
    **Done before:** the domain (`@xangarro/domain/corp`: chart,
    movement → balanced lines, reversal, period lock, USD at the day rate, the capture's IVA split
    and the month's bank summary), the use cases (`@xangarro/application/corp`: registrar and
    revertir, idempotent imports), corp storage (`entries`, `entry_lines`, `closed_periods`,
    `recurring_templates`; INSERT/SELECT only, plus deferred balance, has-lines and closed-month
    triggers) with its integration suite, and the screens: `/empresa/movimientos` (month
    navigation, Entradas / Salidas / Neto, type chips, the table), `/empresa/movimientos/registrar`
    (gasto in MXN or USD with the live peso equivalent, comisión bancaria) and the detail with its
    asiento and «Revertir movimiento». Both writes are founder-gated server actions with a
    `staff_audit_log` row (`empresa.movimiento_registrado`, `empresa.movimiento_revertido`); corp
    lives in another database, so the entry commits first and a form nonce as `sourceRef` makes a
    retry land on the same entry. Playwright: `e2e/empresa.spec.ts` records a USD expense, checks
    the row, the total and the asiento, reverses it and sees the month back at zero.
    **Theme:** «Empresa» renders El Mostrador, light (`torreLight` in `styles/theme.css.ts`,
    primitives in `styles/mostrador.css.ts` and `mostrador-data.css.ts`), inside the dark rail.
    The capture is a page, as on board CD-03, not a drawer.
- **What:**
  - domain: accounts, the movement → lines posting rules of §3, the balance check, reversal and
    the period lock;
  - `corp.accounts`, `corp.entries`, `corp.entry_lines` and `corp.recurring_templates`;
  - the `/empresa/movimientos` list (filters: period, project, type, category) with a capture
    drawer per movement type and recurring templates (Vercel, Supabase, Resend, Facturapi, the
    stores, domains, the contador);
  - the contador validates the código agrupador mapping.
- **Acceptance:**
  - every movement type posts balanced lines (property test);
  - a reversal nets to zero;
  - a locked month rejects new entries with a typed error;
  - a USD expense keeps both amounts and the rate.
- **Folds in N-72:** the vendor-invoice entry becomes recurring templates, and cost per tenant
  becomes a view (E-40).

### E-03 Aportaciones y préstamos de socios

- [x] Status · **Blocked by:** E-02 · **Done:** 2026-10-08
      **Progress (2026-10-08):** the agreement's money rules are pure functions in
      `@xangarro/domain/corp` (`socios/dinero.ts`): `repartoDelDinero` (additional money counts 1:1
      up to the quarter's finished deliverables, the rest is a loan), `mitad` (an odd centavo rounds
      up), quarters (`trimestreDe`, `rangoDelTrimestre`, `nombreTrimestre`), `cuentasDeSocios`
      (capital, halves, additional, loan, repaid, per partner, reversals netting out) and
      `assertReembolsoCabe`. Two movement kinds join the ledger: `fondeo_mitades` (AFAC, no pool
      value) and `excedente_a_prestamo` (AFAC → loan, no bank line). Use cases: `PedirFondeo`,
      `PagarMitad` (one half per partner per call, by `source_ref llamada:<id>:F<n>`) and
      `CerrarDineroDelTrimestre` (only once the quarter ended; dated its last day; a second close
      reports the first). `RegistrarMovimiento` and `RevertirMovimiento` refuse anything that leaves a
      partner's loan below zero: a repayment over the balance, or reversing a loan already partly
      repaid. Storage: `corp.funding_calls` (0002, SELECT/INSERT only); a call's state is read from
      the ledger. Screens: `/empresa/socios` on board CD-04 (the open call with each half, the
      partner accounts, the last quarter's close with the live split preview, the history) and
      «Dinero de socios» on Registrar. Playwright: `e2e/empresa.spec.ts` asks for funding, pays a
      half, records additional money in the last quarter, sees a repayment refused, and closes the
      quarter into $20,000 of pool value and a $10,000 loan.
      **Since E-20 (2026-11-19),** a quarter the Tablero covers closes with each partner's accepted
      value once its reviews are over; a quarter from before the Tablero keeps the typed value. The corp integration suites now delete what they wrote (`tests/cleanup.ts`, one
      author id per file), so a shared local database stays clean for the e2e.
- **What:**
  - the capital, equal funding call, additional contribution (AFAC), partner loan and repayment
    movements;
  - a per-partner account view (capital, AFAC, loan balance);
  - the 1:1 money cap and the excess-to-loan rule as domain functions.
- **Acceptance:**
  - a contribution over the quarter's cap splits into a pool credit and a loan;
  - repayments never exceed the loan balance;
  - loans carry no interest (agreement).

### E-04 Agenda fiscal y corporativa

- [x] Status · **Blocked by:** E-01 · **Done:** 2026-10-08
      **Progress (2026-10-08):** the domain (`@xangarro/domain/corp`, `agenda/`) holds CFF art. 12's
      business days (weekends, the art. 12 holidays incl. 5 May and the executive transfer every six
      years; the SAT's own vacations do not move a declaration), the due rules (monthly «17 o
      siguiente día hábil», annual with a forward or a backward move, month end, N business days
      after an event, a fixed expiry), the catalog (ISR, IVA, declaración anual, informe SAS, 32-D,
      buzón, beneficiario controlador, CSD, e.firma, a generic trámite; DIOT and contabilidad
      electrónica exempt with their reason and January 2027 review) and the state machine:
      presentada needs its acuse, pagada its comprobante, or «No hubo pago»; «preparada» may be
      skipped, nothing goes back. Recurring periods are computed from MEXIA's SAT registration
      (`corp.company.inscripcion_rfc`, asked on the screen until set), never seeded; a row exists once
      a founder acts on one. Storage (0003): `corp.company`, `corp.obligations`, and `corp.documents`
      with the files as bytea (ADR-127, proposed). Screens: Agenda › Próximos (late, the next two
      weeks, then 60 days of monthly periods plus annual and one-off dates; the funding halves from
      Socios; «Agregar una fecha»; «Exentas»), the obligation page (why and when, the moved-date
      sentence, documents with «Ver», upload, the step buttons blocked with their reason) and Agenda ›
      Evidencias (the 32-D hero, the month matrix, the annual filings). Reminders: `/api/cron/agenda`
      at 08:00 Mexico City emails each founder what falls due in 7, 3 or 1 days, once per founder per
      day. Playwright: `e2e/empresa.spec.ts` sets the registration, opens a late ISR, sees «Marcar
      presentada» blocked, uploads the acuse, reads it back through «Ver», files it, closes it «sin
      pago», adds a CSD expiry and finds the acuse on Evidencias.
      **Left for later:** retenciones (only in months with fees paid to individuals) are not in the
      catalog yet; the Calendario tab of board CD-05 and the ISR/IVA estimate on the obligation page
      come with E-13; whether the 32-D came out positive is not captured.
- **What:**
  - obligation templates (authority, legal basis, recurrence, due rule «17 o siguiente día hábil»
    with a Mexican holiday table, applies or exempt with a reason);
  - instances moving pendiente → preparada → presentada → pagada;
  - reminders at 7, 3 and 1 days through the existing email and digest.
- **Seed with:**
  - ISR and IVA mensual;
  - declaración anual (31 mar);
  - informe anual SAS ante SE (marzo);
  - beneficiario controlador (15 días hábiles after a share event);
  - e.firma and CSD expiry;
  - opinión 32-D and buzón tributario (monthly);
  - DIOT and contabilidad electrónica as «exento, revisar RMF anual».
- **Acceptance:** a 17th that falls on a weekend or holiday moves to the next business day; an
  exempt template shows its reason and creates no instances.

### E-05 Expediente

- [x] Status · **Blocked by:** E-01 · **Done:** 2026-10-08
      **Progress (2026-10-08):** `corp.documents` (0003, amended before it shipped) keeps the file as
      bytea (ADR-127, proposed, instead of the bucket below) with its kind, folder (the board's eight:
      Constitución, SAT, Secretaría de Economía, IMPI, Estados financieros, Contratos, Acuerdo de
      socios, Comprobantes), title, period, the obligation or ledger entry it proves, SHA-256,
      `retain_until` (upload + 5 years) and the version it supersedes (unique: one successor each).
      The console may only INSERT and SELECT; the agents never read the bytes. Domain: `CARPETAS`,
      `vigentes` and `historial` over the version chain. Use cases: `subirDocumento` (a paper no
      obligation asked for, or a movement's proof) and `subirVersion` (refuses a version already
      superseded). Screens: `/empresa/expediente` (folders with current counts, the folder's documents
      at their current version with «Vinculado a», the selected one's history with «Ver» per version,
      the retention line and «Subir nueva versión»), `/empresa/expediente/subir`, «Comprobantes» on a
      movement's detail, and «Historial» from an obligation's documents. Playwright: the Agenda's acuse
      shows in SAT linked to its obligation; an acta is filed, versioned (v1 and v2 both kept, counted
      once); a factura attached to a movement shows in Comprobantes linked to it.
      **Left for later:** the folder picker is a native select (8 options; the portal's Combobox is
      not in the console yet); a document's period cannot be edited (a new version keeps it).
- **What:**
  - a private `corp-docs` bucket;
  - documents carry a kind, period, obligation or entry link, sha256 and `retain_until`
    (≥ 5 years, CFF 30);
  - nothing is deleted: a new version supersedes the old one.
- **Acceptance:** a delete attempt is impossible through the role; supersede keeps both versions,
  and the history shows them.

### E-06 Libro corporativo

- [x] Status · **Blocked by:** E-01, E-05 · **Done:** 2026-10-08
      **Progress (2026-10-08):** the Corporativo page is on El Mostrador and on board CD-05
      Corporativo. «Socios y acciones» is the hero: each partner's shares and percentage from
      `corp.share_events` (recorded by hand on `/empresa/corporativo/acciones` until E-21's cuts write
      them), capital paid in from the ledger, the administrador (`corp.company.administrador`) and the
      beneficial-owner notice. A share event puts its 15-business-day «Beneficiario controlador»
      obligation on the Agenda. «Registros y trámites»: RFC, SAS, marca (with its IMPI expediente),
      cuenta bancaria and dominios, seeded in 0004, each with status, number, next step and its proof;
      a second upload is the document's next version. «Actas y documentos» lists the Expediente's
      Constitución and Acuerdo de socios folders with «+ Subir documento». «Firmas y certificados»
      keeps serials and expiries only: the domain and a CHECK refuse anything that is not a serial, a
      MEXIA CSD or e.firma goes on the Agenda, and `alertasDeCertificados` flags what expires within 60
      days for the Resumen (E-16). Playwright: shares subscribed and the notice on the Agenda, the
      trademark updated with its proof, a CSD shown as «Vence en 41 días».
      **Left for later:** the Resumen signal itself waits for E-16 (shipped 2026-11-02); the hero's
      «Ver acciones y bolsa» waits for E-21.
- **What:**
  - partners and the beneficial-owner file;
  - share events (they come from E-21; manual before then);
  - actas, and the IMPI trademark application (expediente, status, assignment to MEXIA);
  - e.firma and CSD serial numbers and expiry dates, metadata only, never key material.
- **Acceptance:** a share event creates its 15-business-day beneficial-owner obligation in E-04;
  a CSD expiring in 60 days raises a Resumen signal.

### E-07 Navegación por grupos `[media]`

- [x] Status · **Blocked by:** — · **Surfaced by:** canvas «Ronda 7 · Navegación» (owner, 2026-10-29)
      · **Done:** 2026-10-30
      **Progress (2026-10-30):** `src/shell/empresa-nav.ts` holds the built entries (Dinero ›
      Movimientos, Socios › Cuentas, Cumplimiento › Agenda · Expediente · Corporativo); the rail
      lights an entry on any of its tabs' routes, sub-pages included. `PageTabs` draws the bar only
      for two or more tabs, so Dinero and Socios show none. Cumplimiento's three screens share
      `EncabezadoSeccion` (title «Cumplimiento», the tabs under it, the screen's actions at the
      right); the Agenda's Próximos and Evidencias views moved out of the header into the content.
      Playwright: the founder sees three entries, Cumplimiento's tabs with live rows on each, no bar
      on Dinero or Socios, and every existing `/empresa/*` URL opens.
      **Merged with E-11 (2026-10-30):** Facturas joins Dinero as its second tab, so Dinero now
      draws its bar (Movimientos · Facturas) under `EncabezadoDinero`, which both month screens
      share (title «Dinero», the month, «Mes anterior» / «Mes siguiente», the screen's actions).
      Socios alone still shows none.
- **What:** §2's navigation in the console:
  - `EMPRESA_NAV_ITEMS` becomes the six entries, each with its tabs (label, route, task), and an
    entry or tab is listed only once its task ships;
  - a shared page-tabs component (links with `aria-current`, the El Mostrador segmented style,
    tokens only) under the title of each built entry with two or more tabs;
  - the rail entry is active on any of its tabs' routes;
  - `/empresa` keeps redirecting to Movimientos until E-16.
- **Acceptance:** a Playwright spec shows the founder three entries (Dinero, Socios,
  Cumplimiento), Cumplimiento's three tabs with live data on each, and no tab bar on Dinero or
  Socios; every existing `/empresa/*` URL still opens its screen.

**Phase 1 — first month with revenue**

### E-10 Ingresos y facturas emitidas `[media]`

- [~] Status · **Blocked by:** —
  **Remaining (2026-11-09):**
  - the «payout» movements: Stripe's deposits to the bank and its fee. **Owner decision (2026-11-20):**
    they come from the bank CSV (E-42's second half): a «STRIPE» deposit is matched against «Stripe
    por depositar» and the difference is the fee, with no change to the portal. Until then cobros
    wait in «Stripe por depositar».
  - a partial refund (credit notes below the payment) posts nothing yet; a full one reverses.
    **Done 2026-11-09, board CD-06i (round 13, approved the same day):**
  - `xangarro.ingresos_del_periodo()` (data-pg 0055, `xangarro_admin` only): a month of
    `cfdi_payments` with receptor, UUIDs, the global's folio and the credit notes' total.
  - `RevenueSource` and `importarCobros`: owner decision, one «Cobro» per payment keyed by its
    Stripe id (source `billing`), subtotal and IVA split, waiting in «Stripe por depositar»;
    idempotent, a late payment gets in, a full refund reverses exactly its entry, a closed month
    is skipped and counted. Daily at 06:00 in Mexico City (`/api/cron/empresa-cobros`), last
    month and this one.
  - `/empresa/facturas/emitidas` beside Recibidas: tiles (cobrado sin IVA, IVA trasladado, por
    emitir, canceladas), the month's «Público en general» global with its folio or «Ver en la
    bandeja», and each payment with its CFDI state and its cobro. Read-only: what is left to
    issue links to its inbox item (ADR-070).
  - «por cobrar» is left out (decision 9, amended 2026-11-09).
  - Playwright: payments written as the webhook would, the cron run twice and after a refund,
    the rows' CFDI states, the inbox links, and the cobro in Movimientos.
- **What:**
  - the `RevenueSource` port over `billing.cfdi_payments` (and N-63's `billing_events` once they
    exist);
  - a daily import posting the «cobro» and «payout» movements per project;
  - `/empresa/facturas`, «Emitidas» tab: CFDI status, global CFDI, credit notes (read from ADR-070
    tables, never Stripe live).
- **Acceptance:** a month's imported income equals the month's `cfdi_payments` total without IVA;
  re-running the import posts nothing new (idempotent per payment id); a «por cobrar» invoice
  counts as income in its month and moves to the bank only when marked collected.

### E-11 Facturas recibidas `[media]`

- [x] Status · **Blocked by:** E-02, E-05 · **Done:** 2026-11-06
      **Done 2026-11-06, «Fecha de pago» bounds (no new board: the field and its message only):**
  - `registrarPagoFactura` takes `hoy` (Mexico) and accepts a real day from the invoice's own day
    to today, both included: `FechaPagoInvalidaError` («Elige una fecha de pago válida.») for an
    impossible day or none, `FechaPagoAnteriorError` before the invoice, `FechaPagoFuturaError`
    («La fecha de pago no puede ser después de hoy.») after today. The `hoy` that
    `resultados.integration.test.ts` passed is now the one it uses. The field gains `max`.
  - Tests: both ends with the bancos amount, each refusal with its message.
  - Two shared-database races in data-corp's tests, found while running the suite repeatedly:
    `descartarRevision` set aside other files' waiting uploads (the test now quits its own),
    and scratch databases granted to cluster roles at once («tuple concurrently updated»; their
    migrations now take an advisory lock).
    **Done 2026-11-06, boards CD-01f and CD-06h (round 12, approved 2026-11-04):**
  - Owner decision: a supplier who invoices every month is known by its RFC. «Hacer recurrente
    cada mes» on Registrar with an XML makes its template (`hacerRecurrenteFactura`; 0009 adds
    `recurring_templates.rfc`): the invoice's day and month, what left the bank, one template
    per RFC. A month counts as registered by the registered, standing invoice of that RFC dated
    in it (`facturadasEn`), so nothing is counted twice.
  - Recurrentes: once its day comes without that invoice, «Falta su factura» with «Pídela a …»
    and «Subir su XML» (to Facturas); once it came, «Registrado» with «Con su factura del …».
    The morning email asks for it on its day («Hoy esperamos la factura de …»).
  - Playwright: last month's invoice registered with the box ticked, that month registered by
    it, this month asking for the next one.
    **Done 2026-10-31, board CD-06g (round 9, approved the same day):**
  - «Consultar al SAT» next to a registered invoice's «Sin verificar» (`consultarSatFactura`).
    «vigente» and «cancelado» are kept (`marcarEstadoSat`, only from `sin_verificar`); no answer
    or not found yet leaves it unverified and says why in place. «vigente» comes back as «El SAT
    la confirmó hoy».
  - Owner decisions: a supplier's cancellation reverses nothing by itself. The row reads
    «Cancelada en el SAT» with a warning under it. While the invoice is still owed, the warning
    offers «Cancelar la factura» (CD-06f) and «Registrar pago» is withdrawn. Once paid, the
    warning only asks for the substitute invoice or a refund: the money did leave the bank.
  - Playwright: no answer, «vigente», cancelling one still owed, and the warning on a paid one.
    **Done 2026-10-30, boards CD-06e and CD-06f (round 8, approved the same day):**
  - «Registrar pago» opens a panel under the row: «Fecha de pago» (today, or the invoice's date
    when it is newer), what leaves the bank and what turns creditable. A date before the invoice
    is refused (`FechaPagoAnteriorError`); a closed month is answered in its name.
  - «Cancelar» asks first: what is reversed, that it is reversed today (a closed month stays
    closed) and stays in the history. Then «Factura cancelada» and a «Revertido» link.
  - `facturasDelMes` brings the payment and reversal dates: «a crédito, pagada el 5 nov»,
    «a crédito, cancelada el 30 oct».
  - Playwright: the panel's figures and date, «No, regresar», paying, and cancelling once
    confirmed.
    **Done 2026-10-30, boards CD-01 (the XML zone) and CD-06d:**
  - Registrar gasto takes one XML. It travels the same path as an upload in Facturas (RFC, «Ya
    registrada», SAT), so a refusal shows the review's reason in place. The form then opens on
    the XML: supplier and figures read-only, the concept and a paid invoice's payment date
    editable, the withholdings as owed with the next month's declaration date, and the category
    remembered per RFC. An invoice on credit keeps its own date.
  - «Quitar» sets the waiting XML aside (`quitarFactura`); a registered or cancelled one cannot be.
  - Playwright: another RFC refused in place, «Quitar», and a honorarios XML registered with the
    founder's concept and date, then listed in Facturas.
    **Done 2026-10-29, boards CD-06b and CD-06c:**
  - `leerCfdi` reads a stamped CFDI 4.0 income invoice with a small XML reader that refuses any
    DOCTYPE. It covers USD at the invoice's rate, IEPS and local taxes added to cost, and refuses
    a complemento de pago or a 3.3 with their own reasons.
  - `corp.received_invoices` (0006) keeps each UUID with the XML's figures and bytes. Its guards
    (0006_zz) grant no DELETE, freeze the figures and only move an invoice forward. Leaving the
    review marks uploads «descartada»; a new upload takes them again.
  - `/empresa/facturas` lists the month's invoices plus every expense without one («Sin CFDI»),
    under four tiles. `/empresa/facturas/revisar` shows a card per invoice, with its category
    remembered per supplier RFC, and a line per file set aside.
  - The SAT's public status service is behind `ConsultaSat`. No answer means «Sin verificar»;
    e2e runs it simulated (`CORP_SAT_CONSULTA`).
  - A PPD invoice posts owed with its IVA in `iva_por_acreditar`. «Registrar pago»
    (`pago_proveedor`) pays the net, books the withholdings and makes the IVA creditable;
    «Cancelar» reverses the expense.
  - MEXIA's RFC is the «RFC de MEXIA» registry in Corporativo; until it is filled in, uploads are
    refused with that instruction.
  - Playwright: five XML in one upload (two refused), three registered, one paid, one cancelled,
    and a re-upload refused as «Ya registrada».
- **What:**
  - XML upload (drag and drop, several at once), parsed into the expense movement (emisor,
    subtotal, IVA, retenciones, uso, método de pago);
  - the SAT status check;
  - foreign providers without a CFDI: PDF plus manual capture;
  - the «Recibidas» tab;
  - a PPD invoice posts as «por pagar», with «Registrar pago» and «Cancelar» (owner decision 9);
  - an invoice addressed to another RFC is refused («No es de MEXIA»), and the category is
    remembered per supplier RFC.
- **Design:** canvas round 6, boards CD-06b (Recibidas), CD-06c (Revisa antes de registrar) and
  CD-06d (Registrar con XML), drawn 2026-10-29 and approved by the owner the same day; round 8,
  CD-06e (Registrar pago con fecha) and CD-06f (Cancelar con confirmación), approved 2026-10-30;
  round 9, CD-06g (Consultar de nuevo al SAT), approved 2026-10-31; round 12, CD-01f
  (Recurrentes con factura) and CD-06h (Registrar con XML, recurrente), approved 2026-11-04. The
  Emitidas tab stays out of the screen until E-10.
- **Acceptance:** a duplicate UUID is rejected; a cancelled CFDI is flagged and posts nothing; a
  retención appears as a liability; a PPD invoice's IVA is creditable only once it is paid.

### E-12 Estado de resultados y Balance `[media]`

- [~] Status · **Blocked by:** — · **Remaining (2026-11-20):** the bridge's drivers («8 negocios
  nuevos…»), which need E-10's billing import.
  **Progress (2026-11-20, board CD-07):** the «Costo de sudor» memo under the statement. Owner
  decision: a deliverable's accepted value counts in the month its card was finished, once accepted,
  the Tablero's rule for quarters (ADR-156), so a quarter's memo equals its Tablero. `costoDeSudor`
  (`@xangarro/domain/corp` `tablero/sudor.ts`) leaves out work in review, objected work and tasks;
  the band reads «Costo de sudor: $X · EBITDA económico: $Y», the same under Devengado and Flujo,
  says so when nothing was accepted, and links to that quarter's Tablero. Playwright: the Tablero
  test's card, accepted by the mediator, reaches the month's memo.
  **Progress (2026-11-17, board CD-08, round 14 approved by the owner):**
  - `@xangarro/domain/corp` `balance/`: `balanceGeneral` groups the ledger's sums per account
    into Activo, Pasivo and Capital from the chart itself (`cuentasDelGrupo`). There are no
    closing entries, so the year's result is read from the P&L accounts and a past year's is
    added to Resultados acumulados. A line in an account outside the chart is named
    (`sinClasificar`) and its amount is the sheet's `diferencia`. The fixture is the board's
    31 October.
  - `sumasAl` and `lineasDeCuenta` (data-corp), tested in a throwaway database as
    `xangarro_corp`: a cobro of last year, this year's capital and expense, one after the day,
    and a line in an unknown account.
  - `/empresa/balance`, Resultados' second tab:
    - the «Activo = Pasivo + Capital» strip;
    - the two sides against the previous month's last day (today in this month), each account
      opening into its month of movements;
    - «Lo que pusieron los socios» from `cuentasDeSocios`.
      «Stripe por depositar» grows until N-63 imports the payouts (owner decision, round 14).
  - **Departs from the board:** «No cuadra» names the movement (date, concept, account) rather
    than linking to it, because a movement in an unknown account is a row the movement pages
    refuse to read.
  - Playwright: a partner's capital in May 2023, then June's cobro and the other partner's
    loan. The check, the accounts, the partners' table, an opened account, the year's result
    and an empty April all reach the page.
    **Progress (2026-10-30, board CD-07):**
  - `@xangarro/domain/corp` `resultados/`: periods (month, quarter, year and the one before),
    `estadoDeResultados` (§4's cascade; each P&L line carries its invoice date and the day its
    money moved, so devengado and flujo are one function; margins are null without income or
    without costs captured), `puenteEbitda` and `tendencia`. ISR is estimated on cash in both
    bases at 30 % through the portal's `calcularIsrPorRegimen`; E-13 refines it. The hand-worked
    fixture is the board's September (gross margin 81.0 %, EBITDA 35.0 %).
  - `importesDeResultados` (data-corp): an invoice on credit moves money on its payment's date
    and never while unpaid; its cancellation moves none. Integration test with a cash expense,
    a PPD paid next month, a PPD cancelled unpaid and a reversal.
  - `/empresa/resultados`, the new «Resultados» rail entry (one tab, no bar): the cascade, the
    EBITDA bridge against the previous period, six months of income against costs, and the
    statement, each line opening into its movements. Mes, Trimestre, Año; Devengado, Flujo.
    Charts are SVG rects coloured from the new `dataviz` tokens (ADR-133): the console's CSP
    drops inline `style` attributes.
  - Playwright: two cobros posted by the use case and a fee captured in Registrar, in a month
    of their own; the figures, the bridge, an opened line, Flujo and the quarter reach the page.
  - Not in scope: a project filter (E-41, one project today).
- **What:**
  - §4's cascade as domain functions shared with the portal;
  - `/empresa/resultados`: month, quarter and year; project or company; devengado or flujo; the
    sweat-cost memo line;
  - `/empresa/balance`: assets, liabilities and equity, plus the partner accounts.
- **Acceptance:** the balance sheet balances; gross margin and EBITDA match a fixture computed by
  hand; a period without costs captured shows «sin datos» for margin, not 100 %.

### E-13 Impuestos `[media]`

- [x] Status · **Blocked by:** E-12 (the portal's RESICO persona moral estimate it reuses landed with ADR-129: `packages/domain/src/financials/isr-regimen.ts`) · **Done:** 2026-11-19 (boards CD-09, CD-09b, round 15 approved)
- **Progress (2026-11-19, ADR-148):**
  - `@xangarro/domain/corp` `impuestos/`: `mesesFiscales` sums the ledger into cash-basis months
    (Resultados' P&L lines on the day their money moved, deductible ones only; the IVA and
    withholding lines; the ISR withheld from each movement's payload). `estimadosDeImpuestos`
    works the year: ISR at 30 % through the portal's `calcularIsrPorRegimen`, less the year's
    earlier provisional payments (the contador's figure once declared); IVA less the earlier
    saldo a favor; the withholdings. `compararConDeclaracion` flags a difference over $1.
  - The Agenda's «ISR provisional» and «IVA mensual» are one obligation, `impuestos_mensual`
    («ISR e IVA»), migrated with their documents (data-corp 0012); old links redirect. The
    Agenda sends it to Impuestos and refuses to mark it pagada itself.
  - `corp.tax_returns` (0012, with its grants) keeps the contador's figures. `guardarDeclaracion`,
    `avanzarDeclaracion` and `pagarDeclaracion` (application): figures make the month preparada,
    the acuse presentada, and «Marcar como pagado», which needs the comprobante (or a month
    en ceros), posts one `pago_impuestos` entry idempotent by month. That movement now pays the
    ISR into the new asset «Pagos provisionales de ISR» and the IVA against IVA trasladado.
  - Resultados › Impuestos: the month's total and four steps, the three cards (Estimado, Del
    contador, Diferencia), «Revisa con el contador», the papers and the year's earlier months;
    the drawer «Lo que declaró el contador» compares each figure as it is typed.
  - **Differences from the boards:**
    - the acuse and the línea de captura are uploaded in the month's «Papeles», one row each,
      through the Agenda's direct upload (E-26), not in the drawer: one upload path, up to 25 MB;
    - the IVA card has no «IVA que nos retuvieron» line: the ledger records no withholding a
      customer makes, and nothing would fill it;
    - the withholdings card lists ISR and IVA retenido, not the fees they came from.
  - Playwright: the late month of the SAT registration filed en ceros from the Agenda, its acuse
    served back; last month with a seeded cobro and fee, its estimate on the page, the contador's
    IVA $46.00 over and flagged, the acuse, the corrected figures, the comprobante, the payment in
    Movimientos, and an old Agenda link landing on the paid «ISR e IVA».
- **What:**
  - the ISR provisional (RESICO PM, cumulative cash basis) and IVA del mes from the ledger;
  - estimate vs the contador's figure (a difference over $1 is flagged);
  - the acuse, línea de captura and proof of payment attached (E-05);
  - linked to its E-04 obligation.
- **Acceptance:** the estimate uses the same domain function as the portal; marking «pagado»
  without proof is blocked.

### E-14 Cierre del mes `[media]`

- [x] Status · **Blocked by:** E-10, E-11, E-13 · **Done:** 2026-11-19 (boards CD-10, CD-10b, round 16 approved)
- **Progress (2026-11-19, ADR-151):**
  - `@xangarro/domain/corp` `cierre/`: `pasosDelCierre` reads the seven steps off their sources
    (hecho, pendiente, or «no aplica» when the month does not need one, which counts as done);
    `assertPuedeCerrar` (the month ended, months in order, no step pending),
    `assertPuedePedirReabrir` (closed, newest first, one request at a time, a reason),
    `assertPuedeResponder` (only the other founder) and `assertSaldoCoincide`.
  - `cerrarMes`, `pedirReabrir`, `responderReapertura` and `confirmarSaldo` (application).
  - data-corp 0013: `corp.period_events` (append-only history) and `corp.bank_balances`; no DELETE
    for anyone (ADR-125 §2): the lock is lifted only by `corp.reabrir_periodo`, and two triggers
    refuse a reopening without the other founder. A migration test reopens a lock from before.
  - `/empresa/cierre`, Cumplimiento's second tab: the steps with their source and the link to fix
    each, the bank panel (confirmed only when equal to Bancos, the statement optional into
    Comprobantes), the statements' upload into Estados financieros, «Cerrar», «Pedir reabrir»,
    the other founder's approval or rejection, and «Meses de <año>» with each month's history.
    Every write is founder-gated with its `staff_audit_log` row; a request emails the other
    founder.
  - Registrar refuses a date in a closed month naming it, the open month to use, and «Ir al
    cierre de <mes>».
  - Playwright: a month long before the others, its steps from real rows, the bank refused then
    confirmed, the statements uploaded, closed, Registrar refused, a request, a rejection and
    the other founder's request approved, with the history line.
  - **Deviations from the boards:** the reopening email is the morning email's generic notice
    (no board of its own; added to the canvas as CD-10c for review). The approval panel shows
    who closed the month but not its movement count. The requester sees «Pediste reabrir», a
    variant the boards did not draw.
- **What:** the checklist:
  1. global CFDI stamped;
  2. income imported;
  3. received invoices captured;
  4. bank balance confirmed;
  5. taxes estimated and declared;
  6. acuses attached;
  7. the contador's statements uploaded;
  8. lock.

  Unlocking needs both founders.

- **Acceptance:** a locked month refuses entries; unlock is audited with both approvals.

### E-15 Límites `[baja]`

- [x] Status · **Blocked by:** E-10 · **Done:** 2026-11-17 (board CD-12d, round 14 approved)
- **Progress (2026-11-17):**
  - `@xangarro/domain/corp` `limites/`:
    - `medidorDe` measures income against a cap in millionths, and reports the highest of
      60/80/95 % reached and whether the projection passes the cap.
    - `proyeccionAlCierre` adds last month's income for every month after this one. This is
      the owner's round-14 stand-in until N-63's MRR.
    - `assertTopes` validates a year's caps.
  - `corp.annual_caps` (data-corp 0010, with its grants): one row per year, 2026's seeded.
    The console may insert and update; the agents read. `guardarTopes` (application) writes
    it, audited as `empresa.topes_guardados`. `ingresosPorProyecto` sums the `ingresos`
    account per project. The integration test runs 0010 from old to new and adds a second
    project.
  - Resumen gains the «Tope de la SAS» tile. It opens «Límites del año», a modal `<dialog>`
    drawer (`components/cajon.tsx`), which shows:
    - the two gauges, SVG over the new `dataviz.proyeccion` tint;
    - «De dónde salen las cifras», project by project;
    - «Topes por año».
  - A year without its caps shows «Falta {año}» on the tile, a signal, and the capture form.
    It never measures against last year's caps.
  - Signals at 60/80/95 % reuse the drawer's alerts, in the same words.
  - Playwright:
    - a project of its own with a cobro today sits beside Xangarro in one gauge;
    - Esc closes the drawer;
    - with the year's caps removed, the drawer asks for them, and saving them brings the
      gauges back.
- **What:** company-wide income year to date against the SAS cap and the RESICO PM cap, projected
  to year end from MRR, with signals at 60/80/95 %. Cap values are kept per year (the DOF update
  each December).
- **Acceptance:** two projects sum into one gauge; a year without the new cap captured warns
  instead of using last year's silently.

### E-16 Resumen `[media]`

- [x] Status · **Blocked by:** E-12, E-04 · **Done:** 2026-11-02
- **Progress (2026-11-02, boards CD-12b and CD-12c, approved):**
  - **Autonomía, in the domain** (`@xangarro/domain/corp` `caja/`): `cajaAl`, `flujoMensual` and
    `autonomia`, test-first, with §4's Caja, Burn and Punto de equilibrio definitions. E-23 reuses them.
  - **The read** (`movimientosDeCaja` in `data-corp`) nets each entry on cash and marks partner
    money. Its integration test covers a Stripe cobro and payout, capital, a loan, a reversed
    expense, one on credit and an entry after the cut.
  - **The page** (`/empresa`, which the area now opens on, and the rail's first entry):
    - the hero is always today's cash, averaged over the three whole months before today (the
      running month stands in for a company younger than one). It has three states: CD-12 «se
      sostiene sola», CD-12b «aún depende de los socios» and CD-12c «Aún no hay movimientos»,
      which also covers a ledger with partner money and nothing else;
    - four tiles (Ingresos netos, Margen bruto, EBITDA, Utilidad neta), devengado like Resultados,
      against the previous period, each a link to Resultados for that period. The margin is
      truncated to whole points, so 69.9 % never reads as the 70 % target;
    - «De dónde sale la utilidad» as bars from zero, scaled to the largest of income, the costs'
      total and each line; below EBITDA a line shows only when it moved;
    - signals: margin under 70 %, runway under 6 months, a certificate expiring within 60 days
      (`alertasDeCertificados`, E-06), and the Agenda's late items (one signal, or one for all);
    - the Agenda's next three open items, funding halves included, as Agenda › Próximos lists them.
  - **Tests:** view tests for the hero, tiles, bars and signals in the boards' own figures, and a
    Playwright step on E-12's March that follows a tile and the CSD signal.
  - **Left for later**, each joining the Resumen with its own task: MRR and «8 negocios nuevos»
    (E-10), Impuestos del mes (E-13), Tope de la SAS and its 60/80/95 % signal (E-15), Objetivos
    del trimestre and the pool summary (E-20, E-21), «Pendientes de socios» (E-20, E-31), the
    infra ÷ MRR signal (E-10), «Ver caja y escenarios» (E-23) and the Proyecto chip (one project
    until E-41).
- **What:** `/empresa` home with:
  - the KPI strip: caja, meses de caja, MRR, margen bruto, EBITDA, impuestos del mes, avance al
    tope SAS;
  - the next 3 due items;
  - «Pendientes de socios» (objections, proposals, notices);
  - signals (runway < 6 months, gross margin < 70 %, infra ÷ MRR > 30 % for 2 months, tope
    60/80/95 %, an expiring CSD);
  - a pool summary.
- **Acceptance:** every tile has its 4 states; a signal links to the screen that explains it.

**Phase 2 — before the first pool cut (month 6)**

### E-20 Tablero `[alta]`

- [x] Status · **Blocked by:** E-01, OD-4, E-26 (card attachments) · **Done:** 2026-11-19 (OD-4 answered; boards
      CD-13b, CD-13c and CD-13d, round 20 approved; ADR-156). E-26's code was done; the evidence stays in `corp.blobs`
      until its Azure account exists, as the Expediente's does.
- **What:** §5's Tablero, quarter by quarter: both partners' value proposals, average and 2×
  flag, verifiable criterion, the 10-day objection clock, minimum-commitment check, incumplimiento
  detection with the notice to send, the «terminado» evidence attached (E-05), and the fast
  dispute path (mediator) recorded.
- **Acceptance:** a value is frozen once work starts; when both partners fall short in the same
  quarter, no consequence is raised; a quarter with no agreed board copies the previous quarter's
  total commitment.
- **OD-4's answers (2026-11-19):** a deliverable with value is a work product a third party can verify, and a
  result («60 negocios pagando») is an objective, measured and never valued; each partner proposes a value and the
  average is used, and over 2× the card waits for a third party's quote, whose amount is the value; «terminado» asks
  for evidence and gives the other partner ten calendar days, silence accepts, an objection names the unmet part of
  the criterion and the owner marks it again (ten new days) or either takes it to the mediator, whose ruling is
  recorded; a partner cumple with 50 % of the commitment accepted, and work finished in the quarter counts once
  accepted, so the close waits for those reviews; one partner sends the plan and the other approves it, which
  freezes its values, and without an approved plan by day 10 the commitment is the previous quarter's; unaccepted
  cards roll over with their value; the notice is a PDF the partner who cumplió sends, quoting the agreement's
  clause word for word, filed in the Expediente when marked sent, and none goes when both fall short; objectives
  are updated by hand and deliverables linked to them. Defaults: tasks carry no value, obligations are mirrored
  from the Agenda and marked there, and the Tablero's agent suggestions wait for E-32.
- **Progress (2026-11-19):**
  - `@xangarro/domain/corp` `tablero/`: the value (`valorDeTarjeta`: average half up, a quote over 2×), the card's
    state folded from its events (`estadoDeTarjeta`, the window and the silence), what a partner may do
    (`eventoDeMovimiento`), the plan (`estadoDelPlan`, `limiteDelPlan`, sending, answering, values that freeze,
    leaving a plan), the quarter (`resumenDelTrimestre`: commitment, accepted, in review, the close, the rollover,
    the mismatch warning, who gets a notice), objectives, and the notice (`avisoDelCierre`, `textoDelAviso`).
  - application `corp/tablero/`: the card writes, each re-decided on the card under its lock and filing a document
    only once valid; the plan and objectives; the clause and the notice; `aceptadoDelTrimestre` for the money
    close; `buildAvisoPdf` on its own entry, `@xangarro/application/corp-pdf`.
  - `@xangarro/data-corp`: corp `0016` (`board_plan_events`, `board_cards`, `board_card_events`,
    `board_objectives`, `board_objective_progress`, `board_clauses`, `board_notices`) and `0016_zz` (grants; the
    plan's order under a lock per quarter; owner and reviewer per event; values frozen once work starts or a quote
    sets them, under the card's lock). Integration tests on a throwaway database, and old → new.
  - Console: `/empresa/tablero`, Socios' second tab (CD-13b): banners, each partner's tile with the 50 % line, the
    objectives, the rollover, the plan's table while it is built, the kanban with its filters and the Agenda's
    obligations; the card's drawer (CD-13c); the plan's approval, an objective's progress and the notice (CD-13d),
    whose PDF is `/empresa/tablero/aviso`. A plan sent and a card finished email the other partner. Socios ›
    Cuentas takes the shared header and closes a covered quarter's money with the Tablero's value.
  - Playwright: `e2e/empresa.spec.ts` plans the next quarter (a card valued by both, sent and approved), takes a
    card of this quarter through start, finish, objection and the mediator, types an objective and its progress,
    and on a seeded closed quarter types the clause, reads the draft, downloads its PDF and marks it sent.

### E-21 Acciones y cortes `[media]`

- [ ] Status · **Blocked by:** the agreement's share clauses (owner, post-MVP)
  - **Owner decision (2026-11-20): post-MVP.** There are no share clauses yet: the split stays 50/50
    (6,000 shares each, as issued) and the Tablero is the only part of the agreement in use. Vesting,
    forfeits, the pool and its cuts are defined later, and nothing here is built until they are. Round
    1's CD-14 board used sample figures; it is not the spec. When the clauses exist, quote them here
    (the base shares' schedule, what an incumplimiento forfeits, whether a cut counts the value since
    the previous cut or since signing, Anexo A's figures, the 40–60 % bound and the freeze), then
    redraw CD-14. The Tablero's accepted value is ready for it (`aceptadoDelTrimestre`, ADR-156).
- **What:** the agreement module (vesting, forfeits, pool cuts with rounding and the zero-value
  rule, early freeze); `/empresa/acciones` with the live next-cut simulator; cut execution that
  creates the share transfer, its SE registration task and the beneficial-owner obligation.
- **Acceptance:** property tests keep each partner within 40–60 % outside forfeits and exits; the
  simulator matches the executed cut; a forfeited share never re-vests on a sale.

### E-22 Presupuesto `[baja]`

- [x] Status · **Blocked by:** E-12 (its remaining memo and drivers feed neither) · **Done:** 2026-11-19 (boards CD-15d and CD-15e, round 18 approved; replace round 4's CD-15; ADR-152)
- **Progress (2026-11-19):**
  - `@xangarro/domain/corp` `presupuesto/`: the quarter's budget in force and the one waiting
    (`presupuestoVigente`, `presupuestoPendiente`, `trimestreAPreparar`), who may prepare and answer
    one; the Límite (`limiteDeGasto`, `mesesDelLimite`: the larger of $1,000.00 and 10 % of the
    average income without IVA of the three whole months before); the requests outside the budget
    (approved on their own inside the Límite, otherwise answered by the other founder, for less if
    they choose); and spent and projected by category (`gastadoPorCategoria`,
    `recurrentesPendientes`, `promedioNoRecurrente`, `proyeccionPorCategoria`).
  - application: `prepararPresupuesto`, `responderPresupuesto`, `pedirGasto`, `responderSolicitud`.
  - data-corp `0014`: `budgets`, `budget_lines`, `budget_answers`, `spend_requests`,
    `spend_request_answers`, append-only; triggers refuse a second budget for a quarter and a founder
    answering their own; the automatic approval is decided under an advisory lock per founder and
    month. Migration test old → new.
  - `/empresa/presupuesto`, Resultados' fourth tab: the month or the whole quarter (`?vista=trimestre`),
    the budget in force and who approved it, the four tiles, the bars by category (each opens its
    expenses in Movimientos), each founder's Límite and what they used of it, and «Fuera del
    presupuesto» with the requests waiting on this founder. The panels (`?panel=preparar`, `aprobar`,
    `pedir`, `otro`) prepare the next quarter from the one in force, or this one from last quarter's
    spending; approve or reject; ask for a spend with whether it fits said live; and approve another
    amount. The other founder gets an email, through the notice Cierre's reopening uses.
  - Playwright: preparing, the other founder's rejection and their own budget approved here; the tiles
    and the Límite against the ledger; a request inside the Límite; the other founder's request
    approved for less; the quarter view.
  - **Deviations from the board:** the category cards use Registrar's descriptions (one place for
    them). The founder who prepared a budget sees «Enviaste el presupuesto…» with no button, a state the
    board did not draw.
- **What:** a quarterly budget by category and project; actual vs budget; each partner's Límite
  (the larger of the fixed amount and a % of the 3-month average income), computed live; spending
  over the Límite outside the budget flagged for both partners' approval.
- **Acceptance:** with no income the fixed Límite applies; with income it scales.

### E-23 Caja `[baja]`

- [x] Status · **Blocked by:** E-12 (its remaining memo and drivers feed neither) · **Done:** 2026-11-19 (board CD-15c, round 17 approved; replaces round 4's CD-15b)
- **Progress (2026-11-19):**
  - `@xangarro/domain/corp` `caja/`: `cajaAlCierre` (cash at each month's last day, today for
    the month running), `mesesDeHistoria`, `proyeccion` under the Resumen's three scenarios
    (today's net, flat at break-even, spending alone; never below zero), `reservaMinima` (3 months
    of the average spending), `devolverCabe`, and `flujoPorTipo` (a month's cash by kind, refunds
    netted, partner money apart). The averages are `autonomia`'s, so Caja and the Resumen agree.
  - data-corp: `movimientosDeCaja` carries each entry's kind (parsed); `saldosDeCaja` splits
    Bancos and Stripe por depositar; `ultimoSaldoConfirmado` reads E-14's `bank_balances`.
  - `/empresa/caja`, Dinero's fourth tab: five tiles (Caja, Bancos with the last balance
    confirmed in Cierre del mes and its link, Stripe por depositar, Gasto al mes, Meses de caja or
    «Sin consumo»), the warning below the reserve with the open funding call, cash at each
    month's close with six projected months (`?escenario=`), last month's flow, the partners'
    open call and loans, and the next 30 days (recurring charges not yet registered, the ISR e
    IVA declared or estimated). The bars are SVG attributes: the console's CSP drops inline
    styles.
  - Playwright: the tiles against the ledger as the page reads it, the projected bars, a
    scenario, and a recurring charge three days ahead in the next payments.
  - **Deviations from the board:** a dollar charge stays in dollars in the next payments, and the
    total reads «$… + USD …» (its peso amount is known only when paid). The bank balance is
    confirmed only in Cierre del mes, so Caja has no «Confirmar saldo».
- **What:** bank balances (manual in v1), 3-month burn, runway, equal funding calls (amount, due
  date, each partner's transfer) and partner loans outstanding.
- **Acceptance:** runway shows «sin consumo» with non-positive burn; a funding call shows who has
  and has not paid.

**Phase 3 — agents**

### E-30 `corp-tools` and the Claude Desktop MCP server `[baja]`

- [ ] Status · **Blocked by:** E-12, OD-3
  - **Remaining (2026-11-19, verificado contra el repo):** todo (no existe `packages/corp-tools` ni nada que lo parezca), y **OD-3 ya está respondida** desde la tabla de §1: sí para los libros de MEXIA, nunca PII de inquilinos, y los ingresos salen sólo agregados por proyecto y periodo. Así que la barrera real es E-12 y nada más.
- **What:** typed read tools (P&L by period and project, movements search, agenda, Tablero,
  partner accounts, limits) and a local stdio MCP server with the `xangarro_corp_agent` role.
  Read-only.
- **Acceptance:** no tool accepts SQL; no tool returns tenant identifiers; the role cannot write
  outside `agent_proposals` (an integration test proves it).

### E-31 Propuestas `[baja]`

- [ ] Status · **Blocked by:** E-30
  - **Remaining (2026-11-19, verificado contra el repo):** todo. Detrás de E-30, que ya sólo espera a E-12.
- **What:** `corp.agent_proposals` (kind, payload, rationale, sources, status, decided_by);
  propose tools; `/empresa/propuestas` with approve or reject. Approval runs the same use case as
  a manual capture.
- **Acceptance:** an approved proposal and a manual capture of the same movement produce identical
  entries; a rejected one leaves no trace in the ledger.

### E-32 The agents of §6 `[baja]`

- [ ] Status · **Blocked by:** E-31
  - **Remaining (2026-11-19, verificado contra el repo):** todo. Detrás de E-31.
- **What:** prompts and tool sets for the clasificador, analista de cierre, asistente fiscal,
  secretario del Tablero (who also reads E-27's minutas) and «Pregúntale a MEXIA», as Claude Desktop project instructions first,
  with a small eval set per agent built from real months.
- **Acceptance:** each agent's eval passes its rubric; every agent answer cites the period and the
  screen it used.

### E-33 Foundry runtime `[baja]`

- [ ] Status · **Blocked by:** E-32
  - **Remaining (2026-11-19, verificado contra el repo):** todo. Detrás de E-32: es el último eslabón de la rama de agentes.
- **What:** console-side jobs (month-end narrative, deadline briefings) on the Anthropic
  TypeScript SDK Tool Runner with the Foundry client, `claude-opus-5-5`, results delivered as
  proposals or reports.
- **Acceptance:** a job's tool calls are audited; a Foundry outage leaves the console fully usable
  without agents.

**Phase 4 — with volume or a second project**

### E-40 KPIs SaaS `[baja]`

- [ ] Status · **Blocked by:** N-63, E-12
  - **Remaining (2026-11-19, verificado contra el repo):** todo. Detrás de N-63 (que espera datos reales) y de E-12.
- **What:** MRR, ARR, churn, ARPA, CAC, LTV, LTV ÷ CAC, payback and infra ÷ MRR per project, on
  Resumen and as N-70 trigger rows.

### E-41 Second project and shared-cost allocation `[baja]`

- [ ] Status · **Blocked by:** OD-2, a second project
  - **Remaining (2026-11-19, verificado contra el repo):** todo, y **OD-2 ya está respondida** («by revenue share, with a manual override per cost»). La barrera real es la que la propia respuesta nombra: no hay un segundo proyecto. Aquí también aterriza el filtro por proyecto que E-02 le pasó.
- **What:** project creation, the allocation rule for «compartido» costs, and the per-project and
  consolidated toggles everywhere, Movimientos' project filter included (moved from E-02;
  `listMovimientos` already takes a `projectId`).

### E-42 Banco y tipo de cambio `[baja]`

- [~] Status · **Blocked by:** — · **Remaining (2026-11-20):** the bank CSV import with matching, which waits
  for MEXIA's bank account and an anonymized sample statement (owner).
- **What:** bank CSV import with matching (the conciliador agent proposes), and USD expenses at the
  bank's charge. **Owner decision (2026-11-20, ADR-159):** the Banxico FIX fetch is dropped: the
  accounts are in pesos, so a USD expense is booked at what the bank charged, and the rate is worked
  out from it.
- **Progress (2026-11-20, boards CD-01g and CD-01h, round 21):**
  - `@xangarro/domain/corp` `ledger/cargo.ts`: `tipoCambioDelCargo` (pesos ÷ dollars, four decimals,
    half up), `tipoCambioRaro` (outside 15–25 pesos per dollar, «¿Seguro?»), `aCargo` (a USD
    invoice's IVA and retentions in proportion to the charge, the subtotal taking the rounding).
    `gastoDesdeCaptura` takes `cargoMxn` instead of a rate; `CARGO_MXN_FALTANTE` when it is missing.
  - application: `registrarFacturas` books a paid (PUE) USD invoice at its `cargoMxn`, refusing it
    without one; an invoice on credit (PPD) still posts at its XML's rate.
  - Console: Registrar's USD fields are «Monto de la factura (USD)» and «Lo que cobró el banco
    (MXN)», with the worked-out rate and the «¿Seguro?» warning; Registrar con XML and the Facturas
    review ask the charge of a paid USD invoice, next to the rate the invoice states. Movimientos
    reads «USD 20.00 · el banco cobró a 18.6050»; a USD recurring charge says the charge is asked
    when it is registered.
  - Playwright: the USD expense of `empresa.spec.ts` is typed with its charge (a mistyped one
    flagged first), and a paid USD invoice is registered from Registrar at the bank's charge.
  - **Deviation from the board:** a recurring charge's row does not show last month's charge; it
    says the charge is asked when it is registered.

### E-43 Exportación al contador `[media]`

- [x] Status · **Blocked by:** E-14 · **Done:** 2026-11-19 (boards CD-10d and CD-10e, round 19 approved; ADR-155)
- **What:** a monthly export by código agrupador (balanza-style CSV), plus the month's XML and
  acuses in one archive.
- **Progress (2026-11-19):**
  - `@xangarro/domain/corp` `contador/`: the códigos agrupadores (`leerCodigos`, `estadoDeCodigos`,
    `assertPuedeValidar`: only the newest, complete list, on a day up to today), the month's balanza
    (`balanzaDelMes`: the 22 accounts, moved or not, each on its own side; a result account opens the
    year at zero and earlier years open in Resultados acumulados), the CSVs (`balanzaCsv`,
    `listaDeCuentasCsv`, `emitidasCsv`; UTF-8 with a BOM, a text cell that reads as a formula guarded)
    and what goes in the package (`comprobantesDelMes`, `rutasDelPaquete`, `nombreDelPaquete`).
  - application: `guardarCodigos` (writes nothing when nothing changed), `validarCodigos`,
    `armarPaquete` («final» once the month is closed, «preliminar» before; a missing Expediente file
    stops it).
  - data-corp `0015`: `account_code_lists`, `account_codes`, `account_code_validations`, append-only; a
    trigger lets only the newest list be validated, under one lock. `sumasPorTramo` reads the ledger in
    the balanza's three stretches. Migration test old → new.
  - Cierre del mes: «Paquete para el contador» on any month that has ended opens `?panel=contador` (the
    chip, the codes' warning, what goes in it, the balanza as its CSV writes it) and
    `/empresa/cierre/paquete?mes=` serves the .zip (`balanza-YYYY-MM.csv`, `emitidas.csv`,
    `recibidas/`, `acuses/`), with a `staff_audit_log` row per download.
    `/empresa/cierre/codigos` lists the accounts under the board's six headings with their code, the
    list for the contador as CSV, «Guardar los códigos» and «Marcar como validada».
  - The issued invoices go by folio fiscal in `emitidas.csv`: with `CFDI_MODE=off` the console holds
    no issued XML (ADR-155 §4). Board CD-10d's row says so.
  - Playwright: `e2e/empresa.spec.ts` opens the package of a seeded month without codes, types the
    codes in with one missing and then all, validates them, downloads the .zip and reads Bancos'
    line with its code and balance, and sees a changed code leave the list unvalidated.

### E-44 Salida a otro sistema `[baja]`

- [~] Status · **Blocked by:** — · **Remaining (2026-11-12):** the files' half, with E-26's Azure account: a
  runner of `moverDocumentos` between two accounts, rehearsed against a locked container.
- **What:** a written and rehearsed runbook: dump `corp`, restore, copy the `corp-docs`
  container and check every file against `corp.documents.sha256` (E-26, ADR-135), swap the two
  ports, cut the console routes over.
- **Progress (2026-11-12):** the runbook is `docs/ops/empresa-lift-out.md`, for both ways out
  (a new database under the same console, or another system). The database half is
  `packages/data-corp/scripts/salida.sh`:
  - `congelar` / `descongelar`;
  - `exportar`, which carries the files kept in `corp.blobs` and the ledger's `corp/…` rows;
  - `importar`, in one transaction;
  - `verificar`, which checks rows, DDL, grants, outside readers, each file's SHA-256 and the
    ledger.

  `salida-ensayo.sh` rehearses it against the Empresa e2e's data, in a throwaway container,
  and proves `verificar` catches seven kinds of damage. The ledger's DDL is held to the hosted
  runner's by `data-pg/tests/salida-ledger.test.ts`. Rehearsed green on 2026-11-12.

## 9. Canvas round 2 (owner review, 2026-10-08)

The owner's review of round 1 changed these tasks. The canvas boards are the spec; this list says
what moved.

- **E-16 Resumen.** The page opens with **Autonomía sin nuevo capital** (one hero), which answers
  "can the operation continue without new capital?":
  - self-sufficient or not;
  - the cash in 12 months if income holds;
  - how far income can fall before the partners must fund (the break-even point);
  - months of cash if income stopped today.

  KPI tiles name their comparison and target and link to their screen. «De dónde sale la
  utilidad» shows the month's bridge from income to net profit.

- **E-12 Resultados.** The high-to-detail path:
  1. a waterfall from income to net profit;
  2. «¿Por qué cambió el EBITDA?», a variance bridge against the previous period with its drivers;
  3. income against costs by category over 6 months, with EBITDA margin;
  4. the statement, which expands category → account → movements.

  The sweat-cost memo stays.

- **E-10 Ingresos.** Movimientos gets type tabs (Todos, Ingresos, Gastos, Socios, Impuestos,
  Recurrentes). The «Ingresos» tab:
  - shows Xangarro's payments arriving automatically from Stripe, with no capture;
  - splits them into nuevos, renovaciones, cambios de plan and reembolsos, each with its CFDI;
  - adds the MRR movement chart and the month's mix.
- **E-20 Tablero.** A kanban for the quarter: Por hacer, En curso, En revisión (the 10-day
  objection window) and Terminado. The quarter's objectives sit on top, and each partner's
  committed vs delivered bar shows the 50 % line. Cards are of three kinds:
  - **Entregable con valor:** counts for the pool.
  - **Tarea:** operational work.
  - **Obligación:** mirrored from the Agenda.

  Every card has an owner, a due date and its done or accepted date.

- **E-04 Agenda › Evidencias.** A matrix of obligations by month showing acuse, payment, the
  positive opinión de cumplimiento and the buzón review. Nothing is marked presentada without its
  acuse or pagada without its proof. The monthly 32-D opinion is the external proof that
  everything is filed and paid.
- **E-06 Corporativo.** Partners and shares become the hero. The trademark is one row of
  **Registros y trámites** (RFC, SAS, marca, cuenta bancaria, dominios), each with a status, a next
  step and an action. «Actas y documentos» gets «Subir documento», and each document has «Ver».

## 10. Canvas round 3 (owner review, 2026-10-08)

New owner decisions:

- **Chart colors (OD-6, approved 2026-10-08).** Yellow and black stay brand and action colors,
  and never encode data. The «Paleta de datos» board defines a separate `dataviz` token group.
  The owner swapped income from green to aqua, so Desarrollo took the green and Costo del servicio
  and Administración traded colors to keep green away from orange, which protan vision cannot
  tell apart.

  | Role                           | Color             |
  | ------------------------------ | ----------------- |
  | Money in                       | aqua `#1BAF7A`    |
  | What remains                   | blue `#2A78D6`    |
  | Losses, cancellations, refunds | red `#E34948`     |
  | Taxes and financial            | gray `#8A8984`    |
  | Costo del servicio             | orange `#EB6834`  |
  | Ventas y marketing             | violet `#4A3AA7`  |
  | Desarrollo                     | green `#008300`   |
  | Administración                 | magenta `#E87BA4` |

  **Validation.** Every adjacent pair passes the dataviz validator (worst CVD ΔE 9.2, worst
  normal-vision ΔE 16.3). Aqua and magenta sit below 3:1 contrast, so they always carry labels.
  Aqua next to red (up/down) always carries a + or − sign.

  **Done 2026-10-30:** `@xangarro/tokens` has the `dataviz` group (ADR-133), listed in
  `DESIGN_CONTRACT.md`; E-12's charts are its first use.

- **Unfinished work rolls over.** At quarter close, unfinished cards move to the next quarter and
  are recorded as «no cumplido» in the quarter they missed. Unaccepted value never counts for that
  quarter's pool cut.

Changes to existing tasks:

- **E-20 Tablero:** a year and quarter filter; the rollover above, with a «Del 3T: N tarjetas no
  se terminaron» panel; each partner's compliance % for the closed quarter.
- **E-42:** the bank-CSV half stays; the card-statement half moves to E-25.

### E-17 Resumen del trimestre `[baja]`

- [x] Status · **Blocked by:** — · **Done:** 2026-11-20 (board CD-17b, round 22, approved the same day; replaces
      round 2's CD-17)
- **Owner decisions (2026-11-20):** figures only: no written headline nor «Lo que salió bien / Lo que
  hay que corregir / Decisiones» until the analista de cierre (E-32); «Exportar PDF» prints the page
  (the browser's «Guardar como PDF»); paying businesses (N-63) and the next pool cut (E-21) stay out
  until they exist. The board's motion follows ADR-161 (round 23).
- **Progress (2026-11-20):**
  - `@xangarro/domain/corp` `trimestre/`: `crecimiento` (whole percent, null «sin base» without a
    positive base), `trimestresHasta`, `rangoDelResumen` (a quarter in progress runs to today),
    `dineroDelRango` (partners' money in and taxes paid, from the cash movements).
  - `/empresa/trimestre`, Socios' third tab: the main card (income against the previous quarter,
    EBITDA and margin, cash, the Tablero's accepted value of the committed), four quarters of
    income and EBITDA with a loss below the axis, the year's and lifetime totals, the objectives,
    each partner's Tablero and the partners' money, and compliance (obligations with every
    evidence filed by their due day, the 32-D opinion, each month's close). Devengado, as
    Resultados opens. A quarter with Tablero activity but no entries still has its summary.
  - Playwright: this quarter in progress with the Tablero test's accepted card and objective, and
    its seeded closed quarter with Fundador 2 under the minimum.
- **Motion (2026-11-21, ADR-161):** E-46 left Trimestre out, so it lands here. The main card lands
  with the screen's one sweep and «En curso» pulses three times; its tiles, the totals and the
  compliance count roll (`Odometro`); the quarters' bars grow from the axis (a loss hangs from it);
  each partner's bar fills; the panels enter in turn. The hero gains El Mostrador's hard shadow,
  as CD-17b draws it. Playwright reads the figures from the odometer's hidden copy, and
  `/empresa/trimestre` joins E-46's reduced-motion and 1.5 s checks.
- **What:** `/empresa/trimestre`, by year and quarter.
  - **Headline:** a one-line headline written by the analista de cierre and approved by both
    founders, with income, EBITDA and margin, paying businesses and closing cash against the
    previous quarter.
  - **Growth:** QoQ income and EBITDA (a loss drawn below the axis), plus year-to-date and lifetime
    totals.
  - **Quarter review:** objectives met or missed, each partner's Tablero compliance, compliance
    with evidence, what went well and what to fix, and decisions taken.
  - **Exportar PDF.**
  - **Motion:** CD-17b's, with ADR-161's values (E-45): its bars and fill take «Crece» and «Llena»,
    its sweep becomes «Barrido» and its «en curso» dot pulses three times.
- **Acceptance:** a quarter that is not closed shows «en curso» and no headline; QoQ growth with a
  zero base shows «sin base», not ∞.

### E-24 Servicios `[baja]`

- [x] Status · **Blocked by:** E-02 · **Done:** 2026-11-18 (boards CD-18, CD-18c, CD-18d, round 14 approved)
- **Progress (2026-11-18):**
  - `@xangarro/domain/corp` `servicios/`:
    - a service's five ways of charging, validated per way (`assertServicio`);
    - `promedioMensual`: the mean of the last three months with a posted charge, an annual
      one's last twelve months over 12;
    - `proyeccionDelMes`: the month so far carried to its last day, from day 3 only;
    - `usoDelPlan`, `proximoCargo`, and `plantillaDeServicio` (the template it owns).
  - E-02's templates gain `periodicidad` (`anual` charges in its own month each year) and take
    a zero amount, a usage service's «sin monto fijo». A template no service owns shows as a
    fixed service under its own id; its first save makes the service and keeps the template.
  - `corp.services` (data-corp 0011, with its grants; the agents read). `guardarServicio` and
    `darDeBajaServicio` (application) keep the template in step, audited as
    `empresa.servicio_guardado` and `empresa.servicio_dado_de_baja`. `cargosDeServicios` reads
    each template's charges by the month they pay; `comisionesPorMes` reads Stripe's fee from
    its payouts, a commission service's cost.
  - Dinero › Servicios: the tiles, the usage cards, the list with its chips and «Tarjetas y
    cuentas de pago»; a service's page; the drawer «Nuevo servicio» / «Editar»; «Dar de baja».
  - The Resumen signals a usage service projected past its alert, a free plan from 60 % and an
    annual renewal within 30 days.
  - **Owner's round-14 defaults:**
    - a founder types a usage service's month so far (Azure's cost API is a later task);
    - «Subir estado de cuenta» and the statement lines wait for E-25.
  - **Differences from the boards:**
    - «Todavía no lo contratamos» is a box in the drawer, since the boards draw no way to mark
      a service «Por contratar»;
    - «Renuevan en 30 días» counts the fixed and annual charges due in 30 days, not usage ones;
    - «Lo que va del mes» is a field of the usage drawer.
  - Playwright: a usage service added through the drawer, last month's charge against its
    template read as its average on its page and in the list, its template in Recurrentes
    without a fixed amount, an edit of its alert, and its drop.
- **What:** `/empresa/servicios`, a catalogue of third-party services. Each service records:
  - name and purpose, and an expense category;
  - billing model: fixed (with currency), usage-based, commission, free or annual;
  - the card or account it is paid with;
  - its next charge, and its status: active, near its free limit, to contract, or new.
  - its 3-month average cost.

  Each service owns its recurring template in E-02. Usage-based services (Azure AI Foundry,
  Azure, Stripe commissions) get a 6-month chart and a current-month projection, with an alert
  threshold per service. A free tier gets its usage % against the plan's limit.

- **Acceptance:** a service's average equals the mean of its last 3 months of posted expenses; a
  usage projection never shows for a month with fewer than 3 days of data.

### E-25 Lectura de estados de cuenta con IA `[baja]`

- [ ] Status · **Blocked by:** E-31, OD-3
  - **Remaining (2026-11-19, verificado contra el repo):** todo, y **OD-3 ya está respondida** (ver E-30). Las barreras vivas son E-24 y E-31.
- **What:** upload a card or bank statement (PDF or image). `claude-opus-5-5` reads it through
  `corp-tools` (vision) into lines: date, raw description, amount. The flow then:
  1. checks that the lines add up to the statement's total;
  2. matches each line to a service or an already-posted movement;
  3. proposes the rest as movements, so only a founder's approval posts them (E-31);
  4. asks about lines with no match: a new service, a one-off expense, or «no es de MEXIA».

  The file goes to the Expediente; only the last 4 digits of the card are kept.

- **Acceptance:**
  - a statement whose lines do not add up to its total cannot be approved;
  - a line already posted is never proposed twice (matched by date, amount and service);
  - an eval set of real statements scores its extraction before rollout.

**E-21 Acciones (canvas, 2026-10-08).** The board «CD-14 Acciones y simulador del corte»:

- **The 12,000 shares** as one bar, in five parts: each partner's earned base, base still to earn,
  and the unassigned pool.
- **Per-partner cards:** vesting start date, base shares earned, pool shares assigned, forfeited
  shares, and the next vesting date.
- **An interactive simulator for the next cut,** with three scenarios: accepted only, + en
  revisión, + en curso. A slider adds value for Fundador 2. It shows:
  - the value table (Anexo A, accepted deliverables, money within the cap);
  - how the 600 shares split;
  - the transfer at nominal value;
  - each partner's resulting % and the 40–60 % range check.
- **The cut calendar.** Cuts fall 6, 12, 18 and 24 months after the signing date (28 Aug 2026):
  28 Feb 2027, 28 Aug 2027, 28 Feb 2028 and 28 Aug 2028.
- **Share history,** with what each cut creates: the transfer, its SE registration and the
  beneficial-owner update.

On this screen, partners are told apart by a colorblind-safe pair: blue `#2A78D6` and orange
`#EB6834`, with light tints for shares still to earn. These are identity colors scoped to this
screen, not the P&L roles.

## 11. Canvas round 4 (2026-10-08): Presupuesto, Caja, Propuestas

- **E-22 Presupuesto (CD-15).** A month or quarter view of the approved budget.
  - **Bars by category.** Each category shows spending in its category color, the month's
    projection (spent so far plus the recurring charges still to come) and a budget marker. The
    note says by how much a category would go over.
  - **Each partner's Límite.** The larger of $1,000 and 10 % of the 3-month average income,
    shown with how much each partner has used this month.
  - **«Fuera del presupuesto».** Requests above a partner's Límite wait for the other partner's
    approve, approve-another-amount or reject, with their effect on the month. Spending within the
    Límite is listed but needs no approval.
- **E-23 Caja (CD-15b, interactive).**
  - **Balances.** Total cash, the bank balance with «Confirmar saldo», and Stripe pending
    (automatic).
  - **Cash projection.** 6 months of actual month-end cash plus 6 months projected under three
    scenarios: income holds, income falls 34 % (break-even), income stops. A minimum-reserve line
    marks 3 months of spending.
  - **The month's cash in and out.**
  - **Partner money.** The equal funding call with who has paid, and partner loans. When cash
    allows, a «Proponer el reembolso» button appears; a payment to a partner needs both founders.
  - **Payments due in the next 30 days.**
- **E-31 Propuestas (CD-16).** Tabs: Por decidir, Para leer, Historial.
  - **Each proposal card** has the agent, when and why it was made, a «Por qué» with its sources,
    and approve, change-and-approve or reject. A statement-reading batch links to E-25's review
    screen.
  - **Reports** (the cierre narrative, the tax briefing) get «Marcar como leído».
  - **The agent roster** shows this month's activity and the «never do» list. The Foundry cost is
    shown in the header.

## 12. Documents and minutas (owner decision, 2026-10-08)

The owner asked where the area keeps its files once the Tablero has attachments and the
founders keep meeting minutes, given Supabase and Vercel now and Azure after about twenty
clients. ADR-127 records the answer: the bytes stay in `corp` for Phase 0's small legal evidence
and move to Azure Blob Storage before E-20; minutas are documents the secretario del Tablero
turns into proposed objectives and cards.

### E-26 Almacenamiento de documentos en Azure Blob `[media]`

- [~] Status · **Blocked by:** — · **Needed by:** E-20 · **Remaining (2026-11-30):** the cutover,
  which waits by owner decision until E-20's attachments are closer. When it is time, in this
  order: settle the storage account's name, set `CORP_BLOB_ACCOUNT` and `CORP_BLOB_KEY` in
  Vercel, run `pnpm --filter @xangarro/backoffice corp-blobs:move --aplicar`, run
  `apps/backoffice/scripts/corp-blob-provision.sh` again with `--bloquear` (it proves a blob
  can be neither overwritten nor deleted), then `corp-blobs:move --vaciar`. The lock is still
  proven only on Azurite, not against the real container.
  **Owner decision (2026-11-30):** do not cut over yet. The owner's words: «Leave it
  provisioned the idea will be to move out backoffice to be its own mexia product, but we were
  reusing xangarro domain and DB for now». Two things follow from it.
  (1) The storage stays provisioned and empty, and Postgres (`corp.blobs`) stays the live
  store. The Vercel `CORP_BLOB_*` variables, `corp-blobs:move --aplicar`, `--bloquear` and
  `--vaciar` all wait.
  (2) The account's name has to be settled before `--bloquear`. The console is meant to
  become its own MEXIA product, and a locked account can be neither renamed nor deleted for
  five years. `xangarrocorp` is the account provisioned today, not the final name: while it
  is empty and unlocked it may be recreated under a MEXIA name.
  **Progress (2026-11-30):** an Azure account exists, and
  `corp-blob-provision.sh xangarro xangarrocorp mexicocentral https://admin.xangarro.mx` ran
  against it without `--bloquear`. Verified there: the containers, the 1826-day retention
  (unlocked), the inbox lifecycle and CORS. A 20 MB signed PUT into `corp-entrantes` returned
  201 and its SHA-256 matched on read-back, so the 20 MB upload now holds against a real
  account and not only on Azurite.
  **Progress (2026-10-30, ADR-135):** the code is done and Postgres stays the live store.
  `BlobStore` port in `@xangarro/application/corp` with `corp.blobs` (migrations 0007 + 0008,
  old → new test) and an Azure adapter (`apps/backoffice/src/server/blobs/`, tested on
  Azurite). Browsers PUT into a `corp-entrantes` inbox with a ten-minute SAS; the console
  reads, hashes and files the file into `corp-docs`. «Ver» redirects Azure files to a read
  SAS. Limits follow the store (4 MB / 25 MB). The move is the `moverDocumentos` use case.
  The console signs with the account key and relies on the locked policy for «never delete»
  (ADR-135 §5), not on a delete-less identity.
- **What:**
  - a `BlobStore` port in `@xangarro/application/corp` with the Postgres adapter of today and an
    Azure Blob adapter (`@azure/storage-blob`, latest stable);
  - a private `corp-docs` container with a time-based immutability policy of five years (CFF
    art. 30); the console's identity may create blobs and read them, never delete;
  - upload and «Ver» through short-lived SAS URLs the console signs after the founder gate, so a
    file goes straight between the browser and the container and the 4.5 MB request cap no
    longer applies;
  - `corp.documents` keeps its columns; `content` becomes a blob reference, with a migration plan
    and a test exercising old → new rows (CLAUDE.md §2.9);
  - a one-time move: copy each file, check it against its SHA-256, then drop `content`;
  - ADR-125 §2's lift-out runbook (E-44) gains the container copy.
- **Acceptance:** a deleted or overwritten blob is refused by the container; a moved file's
  SHA-256 matches the one recorded at upload; a 20 MB attachment uploads without passing through
  the console.

### E-27 Minutas `[baja]`

- [ ] Status · **Blocked by:** E-31 · **Feeds:** E-20, E-32
  - **Remaining (2026-11-19, verificado contra el repo):** todo; no hay ruta `/empresa/minutas`. Detrás de E-31.
- **What:**
  - an Expediente folder «Minutas» (a CHECK change in `corp.documents`, with its migration test);
  - a minuta is text or a transcript, with its date and attendees; audio is not kept;
  - the secretario del Tablero (E-32) reads a minuta and proposes objectives and Tablero cards
    through Propuestas (E-31), each citing the lines it came from;
  - an approved card keeps a link to its minuta, and the minuta lists the cards it produced.
- **Acceptance:** a rejected proposal leaves no card; an approved one shows «De la minuta del
  …» and opens it; a minuta never creates a card without a founder's approval.

## 13. Motion (owner decision, 2026-11-20, ADR-161)

The owner asked for «Empresa» to look techy and «super fancy», with animations. Canvas round 23 holds the
vocabulary (CD-21) and three screens with it (CD-21b Resumen, CD-21c Resultados, CD-21d Cierre); the owner
approved them on 2026-11-20 and decided:

1. **More energy** than the calm proposal: «Empresa» gets eleven patterns of its own beyond El Mostrador's five.
2. **Figures roll like an odometer** to their real value, on hero figures and KPI tiles. Chart labels and tables
   stay still.
3. **One yellow sweep** crosses the hero card when a screen opens, nowhere else.
4. Unchanged from the proposal: reduced motion turns it all off, nothing loops (the «en curso» dot pulses three
   times), everything settles within 1.5 s, no inline styles.

ADR-161 holds the list, the rules and the token values. Every Empresa task that draws a screen from here on uses it,
and its board shows the motion.

### E-45 Tokens de movimiento de la consola `[media]`

- [x] Status · **Blocked by:** — · **Feeds:** E-46, E-17 · **Done:** 2026-11-20 (`consoleMotion` in `@xangarro/tokens`, the budget test, the lint rule; ADR-161)
- **What:**
  - `consoleMotion` in `@xangarro/tokens` (`src/console-motion.ts`, exported beside `consoleTheme`), with ADR-161
    §5's durations, delays, stagger step and cap, pulse count, distances, odometer line, the `out` and `stamp`
    curves, and the sweep and pulse colours;
  - a test first, in `packages/tokens/tests/`, that holds every pattern to the 1.5 s budget (delay + duration,
    with the stagger cap) and the pulse to WCAG 2.2.2's five seconds;
  - an ESLint rule (`no-restricted-imports` in the shared config) that refuses `consoleMotion` outside
    `apps/backoffice`;
  - `pnpm design:contract` regenerated if the contract lists console tokens;
  - El Mostrador §6 already points to ADR-161.
- **Acceptance:** the values match ADR-161; importing `consoleMotion` from `apps/web` fails `pnpm lint`; the
  budget test fails when a duration is raised past 1.5 s.

### E-46 Movimiento en las pantallas de Empresa `[media]`

- [x] Status · **Blocked by:** — · **Done:** 2026-11-20 (`mostrador-movimiento.css.ts` with the odometer in `mostrador-odometro.css.ts`, `Odometro`, «Sello» by `?sello=` stripped on arrival, the seven screens and the drawer; ADR-161)
- **What:**
  - one stylesheet, `apps/backoffice/src/styles/mostrador-movimiento.css.ts`, with the eleven patterns as
    vanilla-extract keyframes and classes over `consoleMotion`: the stagger as generated `:nth-child()` rules,
    the odometer as one class per digit, strokes through `pathLength="1"`, every class wrapped in
    `prefers-reduced-motion: reduce`;
  - an `Odometro` server component: the digits `aria-hidden`, a visually hidden copy of the figure beside them;
  - the screens, as round 23 draws them:
    - **Resumen** (CD-21b): Autonomía lands with the sweep and rolls its figures; the tiles roll and enter in
      turn; Señales and vencimientos enter; «De dónde sale la utilidad» fills;
    - **Resultados** (CD-21c): the waterfall builds step by step with the sweep; the trend and «¿Por qué cambió
      el EBITDA?» grow; the statement stays still;
    - **Cierre** (CD-21d): the month card sweeps, the steps enter with their checkmarks drawing, the bar fills,
      «Abierto» pulses and «Cerrado» lands as a stamp right after closing;
    - **Caja, Tablero, Socios and Presupuesto**, as round 23's review sticky lists them; Presupuesto's
      over-limit category fills to the limit and then fills its excess in red;
  - «Sello» from a one-time flag on the action's redirect, never on a reload;
  - the rejilla background on every Empresa page.
- **Tests:** each screen's Playwright spec reads its figures from the odometer's hidden copy, so it still proves
  real data reached the page; one spec per screen under `reducedMotion: 'reduce'` asserts
  `document.getAnimations()` is empty and every figure reads in full.
- **Acceptance:** the CSP stays without `'unsafe-inline'`; nothing on a screen moves after 1.5 s; with reduced
  motion every screen looks like its static board; `pnpm lint:design` stays at zero.
