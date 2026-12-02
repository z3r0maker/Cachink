# Track X — Launch / integration (one session, after A, B, P, L)

> Puts the pieces together against real infrastructure, migrates partners, sets Xangarro up as its
> own first customer, and hands the human the CLAUDE.md edit. Nothing here is parallel with A/B/P.

---

### X-01 Entorno de staging (Q17 "A later") [infra] [critica] [bloq]

- [ ] Status · **Blocked by:** — · **Blocks:** X-02
      **Remaining (2026-09-23, verified against the code):** El repo está listo (`eas.json` separa el entorno de preview/producción y las llaves de entitlement; ambos `vercel.json` fijan `pdx1`) pero `docs/ops/provisioning.md` no tiene sección de staging y `scripts/hosted/*` apunta a una sola base de datos; el proyecto `xangarro-staging` de Supabase, el entorno de Vercel Preview, la conexión de pruebas de Stripe y el par de llaves aparte siguen todos fuera del repo.
- **Context:** Must exist **before the first paying customer**. Second Supabase project `xangarro-staging` (same region), Vercel preview env pointing at it, Stripe **test mode** bound to staging and **live mode** bound to prod, EAS `preview` channel → staging, `production` → prod.
- **Steps:** create project; run migrations; seed (B-04); Vercel env vars per environment; `apps/mobile/eas.json` `preview.env.EXPO_PUBLIC_API_BASE` → staging URL, `production` → prod; rotate the entitlement keypair so staging and prod use **different** keys (prod public key baked only in production builds).
- **Acceptance:** a preview build activates against staging with a staging-issued code; a production build refuses a staging entitlement (signature mismatch → freelancer limits, banner) — proves keys are separate.

### X-02 Corrida de integración de extremo a extremo (app real ↔ backend real) [alta] [bloq]

- [ ] Status · **Blocked by:** X-01 · **Blocks:** X-03, X-05
      **Remaining (2026-11-20, verificado contra el repo):** todo, y su lista de barreras ya no describe la realidad: de las que nombra sólo X-01 sigue viva — P-03, P-04, P-05, P-06, P-11 y L-03 están cerradas y A-04…A-10 se archivaron. `docs/plan/x02-runbook.md` no existe. El catálogo de E2E (reescrito el 2026-11-03) ya nombra este hueco como el primero de su lista — «el teléfono nunca ha corrido contra el backend real; todo flujo de Maestro habla con el mock», escenarios J6-19 y J10-02 — y manda al mismo archivo. Dos cosas que esta tarea debería decir y no dice. Una: sus pasos cubren gracia, vencido y pagado, pero no el reloj de 30 días de obsolescencia ni el modo de solo lectura **con exportación**, que el §2.2 de CLAUDE.md hace no negociable; el catálogo (hueco 3) dice que ninguna otra capa puede probarlo, porque el simulador no mueve su reloj, así que esta corrida es el único lugar donde cabe. Dos: el entorno. Esta tarea espera a X-01 (staging), que sigue sin existir, mientras **producción sí existe** desde el 2026-11-18 (cinco migraciones aplicadas, los tres secretos del portal en Vercel), y la nota de X-05 ya pide «confirmar con una vinculación real que `ENTITLEMENT_PRIVATE_KEY` empata con la llave pública de EAS», que es literalmente el primer paso de esta corrida: X-02 ya empezó en producción sin registrarse. Contra qué corre se decide antes de escribir el runbook.
- **Steps (script it in `docs/plan/x02-runbook.md` as you go):** landing → "Empezar ahora" → signup Emprendedor with Stripe test card → onboarding → create 2 operators → import 3 products → add device → code arrives by email → **fresh install** preview build → activate → operator PIN → open caja → quick-sell 3 products → cancel one → gasto → corte de día → close caja → pull on portal: ventas/gastos/caja visible; Sync health clean → deactivate a product in portal → app pull hides it → ring a sale offline with a product then archive it in portal → go online → rejection visible on **both** sides → resolve. Then: Stripe `invoice.payment_failed` → grace banner on phone within one pull → `lapsed` → freelancer limits enforced (51st record blocked) → `invoice.paid` → back to Emprendedor. Then revoke device → phone returns to activation, data intact.
- **Acceptance:** every step observed; any defect becomes a task in the owning track (append, don't fix ad hoc); runbook committed.

### X-03 Migración de partners [alta] [bloq]

- [ ] Status · **Blocked by:** X-02
      **Remaining (2026-11-20, verificado contra el repo):** todo, y su única barrera viva es X-02. `docs/ops/partners.md` no existe. Lo que el repo no tiene es la lista: «socios prebeta» aparece en esta tarea y en N-30 («10–20 negocios»), y el único rastro de que hubo gente probando es «Beta feedback round 1 (2026-08-18)» en ROADMAP.md, diez comentarios sin un solo nombre. Quiénes son y por dónde se les escribe es un dato del dueño, no del código, y sin esa lista esta tarea no arranca aunque X-02 cierre. Del lado de las herramientas ya está todo: P-07, importar sus productos desde el export, está cerrada.
- **Steps:** message to prebeta partners (Spanish) explaining: new app, old app stays, export first (`Settings → Exportar datos`), Director account on `app.xangarro.mx`, code by email; schedule a call per partner; import their products from the export via P-07; confirm the old app is uninstalled only after they say so. Record each partner's business_id + date in `docs/ops/partners.md` (no personal data).
- **Acceptance:** every partner activated; zero "I lost my data" reports.

### X-04 Xangarro como inquilino #1 (dogfooding) [alta] [bloq]

- [ ] Status · **Blocked by:** X-02
- **Steps:** create business "Xangarro" on prod with a **paid** Emprendedor subscription (pay it — it exercises Stripe live + CFDI request); operators = the founders; record OpEx/CapEx as gastos with categories; monthly procedure in `docs/ops/finance.md`: Stripe payout report → one venta per payout (or per invoice if few) under categoría "Suscripciones" until Z-05 automates it; request your own factura via P-10 to rehearse the manual CFDI path (B-15/Q15).
- **Acceptance:** first month closed in Xangarro; Estados Financieros (P-14) show real numbers.

### X-05 Fichas de tienda + preparación para la revisión [tiendas] [alta] [bloq]

> **Amended 2026-09-17 by Track N:** submit under the business-employee framing of ADR-069 (3.1.3(c)); blocked by N-32 (store-compliance sweep); send an external TestFlight build early for a review signal (OQ-6).

- [ ] Status · **Blocked by:** — · **Blocks:** L-05
      **Remaining (2026-10-30, verified against the code):** Hecho 2026-10-29: fichas apuntando a `xangarro.mx`, `xangarro.mx/soporte/` en producción, permiso de cámara en español. Hecho 2026-10-30: `docs/store/listing-app-store.md` reescrita para la app de mostrador (cada campo contado contra el límite de Apple, sin precio, plan ni enlace de compra); notas de revisión listas para pegar, con los pasos antes de cada envío, en `app-registration/apple/REVIEW-NOTES.md`; respuestas de App Privacy derivadas del código en `app-registration/apple/PRIVACY-LABEL.md`; y el seed demo ahora crea dos códigos (`DEMXK7M3`, `DEMXPAD2`, uno por lugar de dispositivo del plan Xangarro) y revoca los dispositivos de la revisión anterior: con un solo código de un uso y dos lugares, una revisión en iPhone + iPad o un segundo envío no podían vincular. Falta entonces: crear el registro en App Store Connect y poner su `ascAppId` en `submit.production` de `eas.json` (cerrado el 2026-11-18, verificado el 2026-11-19: `eas.json` lleva `ascAppId` «6836591900»); llenar App Privacy desde ese archivo; correr el seed demo contra el hospedado antes de enviar; un build de producción probado (compilado y subido el 2026-11-18; falta probarlo en TestFlight); el splash nuevo ya está (X-07). Hecho 2026-10-30 (Play): `docs/store/listing-play-store.md` reescrita como la de Apple (contada contra los límites de Google); respuestas de Data safety en `app-registration/google-play/DATA-SAFETY.md`; contenido de la app, acceso del revisor y la regla «una tienda a la vez» (los dos códigos y lugares no alcanzan para dos revisiones simultáneas) en `app-registration/google-play/README.md`. Falta en Play: la cuenta de desarrollador como organización (MEXIA, con D-U-N-S; una cuenta personal nueva exige una prueba cerrada de 12 personas por 14 días); capturas de Android, porque las de Apple pasan de la proporción 2:1 de Play y muestran la barra de iOS (cerrado el 2026-11-12 y rehecho el 2026-11-17, verificado el 2026-11-19: las dieciséis capturas están en `app-registration/google-play/screenshots/{phone,tablet}/`); llenar Data safety. Hecho 2026-10-31 (ambas tiendas, 5.1.1(i)): Ajustes tiene «Privacidad y términos», que abren `xangarro.mx/privacidad/` y `/terminos/` en el navegador, y el aviso de vinculación abre el aviso completo desde un botón en vez de mostrar la dirección como texto (aviso `0.3-borrador`). Hecho 2026-11-06 (ambas tiendas, eliminación de la cuenta): `xangarro.mx/soporte/` rediseñada (tablero `ElSoporte`) con la sección pública «Eliminar tu cuenta» (`#eliminar-tu-cuenta`: los pasos del portal de ADR-136, lo que se borra a los 30 días y lo que se guarda 10 años); Data safety de Play y las notas de revisión de Apple apuntan ahí. Hecho 2026-11-11 (capturas): las de Apple, otra vez de la app real (iPhone 6.9" y iPad 13", ocho cada una) con un solo flujo repetible, `apps/mobile/maestro/flows/internal/store-screenshots.yaml` (turno con $2,000, diez productos surtidos, tres ventas: efectivo con cambio, transferencia, tarjeta); sin el engrane del menú de desarrollo ni la batería cargando; manifiesto en `app-registration/apple/SCREENSHOTS.md`. Android compila por primera vez (el `DEPENDENCIES` de ML Kit chocaba con el del dev client, ahora en el manifiesto de la app) y ya no truena al abrir (el `letterSpacing` en `em` de los tokens). Falta en Play: las capturas de Android, que esperan a que la app corra de punta a punta en Android: en el emulador, Play services ejecuta la segmentación de ML Kit al abrir y truena (SIGILL), y abrir el turno falla con `NativeDatabase.prepareSync` (NPE); los dos necesitan un teléfono real (M-14). Hecho 2026-11-12 (Android de punta a punta y capturas de Play): las dos fallas eran nuestras o del emulador, no de un teléfono. Abrir el turno: expo-sqlite 55 en Android comparte la conexión de un archivo abierto dos veces y la cierra al recolectar cualquiera de los dos objetos JS; el `StrictMode` abría el archivo dos veces, así que ahora se abre una sola vez por proceso, y la vinculación ya no falla en silencio («Algo salió mal»). El SIGILL de ML Kit es la instrucción SME `rdsvl` en un emulador sobre un M5 que anuncia SME sin poder ejecutarla; lo nuestro era cargar el modelo al abrir la app, y ya sólo se carga al recortar una foto. La barra de estado de Android ahora dibuja iconos oscuros (PR #118, ADR-143). Capturas de Play, ocho por forma, del mismo `store-screenshots.yaml` sobre `main` con M-15: teléfono 1080 × 1920 y tableta 1440 × 2560 (9:16, la Pixel Tablet en vertical con `wm size`), en `app-registration/google-play/screenshots/{phone,tablet}/` con su manifiesto `SCREENSHOTS.md`; el flujo ahora toca las ventas fuera de las tres primeras filas con desplazamiento (`store-tile.yaml`), vuelve con «‹» desde Gastos antes de Mi turno, surte los veinte productos en la tableta (ninguno dice «Quedan 0») y acepta `-e MOCK` para el puerto del mock. Hecho 2026-11-17 (capturas con la letra de la marca): las cuatro series (iPhone 6.9", iPad 13", teléfono y tableta de Play) otra vez del mismo flujo sobre `main` con PR #117, ya en Plus Jakarta Sans; Inicio y Mi turno coinciden en $2,265.00 y la tableta y el iPad surten los veinte productos. Pendiente: el recorte de fondo en un teléfono Android real (M-14). Hecho 2026-11-17 (reglas de pago para la tienda de México, revisadas ese día): nada propio de México cambia lo que pide una app sin compras. Apple: las App Review Guidelines (revisión del 16 oct 2026, developer.apple.com/app-store/review/guidelines/) prohíben en 3.1.1(a) y 3.1.3 botones, enlaces o llamados a comprar fuera de la app en la app y su ficha; la excepción es sólo para la tienda de EE. UU.; la clave de compra externa (`SKExternalPurchase`) cubre la UE y Corea, no México; 3.1.3(c) (servicios empresariales: la app la usan los empleados de un negocio que compró en otro lado) es nuestra base y las notas de revisión ya la explican. Google: Payments policy sección 4 (answer 9858738) y su FAQ (answer 10281818: una app puede ser sólo de consumo aunque el servicio sea de pago); México no está en user choice billing (answer 13821247); no hay declaración de ofertas externas que llenar; la de funciones financieras es obligatoria y va «ninguna» (`app-registration/google-play/README.md`). México: la reforma a la LFCE (DOF 16 jul 2025) cambió la COFECE por la Comisión Nacional Antimonopolio; la investigación IO-005-2022 sobre tiendas de apps sigue abierta y no ha dado ninguna regla sobre enlaces de pago. Lo que cambió: el «Sitio web» de la ficha de Play ahora es `xangarro.mx/soporte/` y no la portada, que muestra planes y precios. Riesgo aceptado: las páginas que abre la app (privacidad, términos, soporte) llevan a la portada con un clic («← Xangarro», la marca); si la revisión lo marca, esas ligas apuntan a `/soporte/`. Riesgo de criterio: Apple vende desde el 22 oct 2026 suscripciones multiusuario por IAP a organizaciones, y un revisor podría leer la compra de un emprendedor solo como «single user»; la respuesta es la de las notas de revisión. Decisión del dueño 2026-11-18: **Apple primero**; la cuenta de Google Play y su envío se dejan para diciembre, cuando la app de Apple ya se pueda probar. Hecho ese día: el perfil `production` de `eas.json` ya no pisa las variables de EAS con las que llevan el prefijo PRODUCTION (toda compilación de producción habría fallado en la compuerta de ADR-140), y con los valores reales de EAS la compuerta pasa. Hecho 2026-11-18 (portal y consola en producción,`447a6ef9`): cinco migraciones aplicadas, respaldo previo, y los tres secretos del portal (`CRON_SECRET`, `PORTAL_TOTP_KEY`, `ADMIN_INGEST_SECRET`) en Vercel; las rutas que faltaban ya responden y los crons piden su secreto (401). Falta confirmar con una vinculación real que`ENTITLEMENT_PRIVATE_KEY` cumple la regla de producción y empata con la llave pública de EAS. Revisado 2026-11-18 contra el License Agreement de Apple (versión del 29 oct 2026), las App Review Guidelines (16 oct 2026) y los descriptores de edad (2 nov 2026): nada de lo nuevo pide cambios de código; se corrigieron las respuestas de la tienda porque las fotos de producto sí salen del teléfono (App Privacy, Data safety y notas de revisión), se añadió 3.1.3(f) a las notas y las respuestas de edad a`METADATA.md`. El titular de la cuenta aceptó el acuerdo y el aviso integral ya menciona las fotos de producto (falta publicarlo con el landing y que lo revise el abogado). Hecho 2026-11-18: el App ID `mx.xangarro.mobile` y el registro en App Store Connect existen (`ascAppId`6836591900), y la app pasa a la versión 1.0.0. Decisión del dueño 2026-11-18: el primer envío sale desde su cuenta Individual de Apple, como dueño de MEXIA, S.A.S., y las notas de revisión lo dicen; si Apple lo objeta (5.1.1(ix) o 5.2.1), se inscribe MEXIA como organización. Hecho 2026-11-18: compilación de producción 1.0.0 (2) revisada y subida a App Store Connect. Falta para Apple (verificado el 2026-11-19 contra el repo): probarla en TestFlight, App Privacy, redesplegar el landing y correr el seed demo contra el hospedado. Del landing falta publicar, no escribir: los dos huecos del aviso (`[CORREO PRIVACIDAD]`, `[FECHA]`) ya no están en el repo, sólo en el despliegue en vivo. El secreto de los crons sale de esta lista, porque esta misma nota ya lo daba por puesto dos oraciones antes y el código lo confirma: sin él, `cronAuth` responde 503 (`cron_disabled`), así que el 401 que se observó el 2026-11-18 sólo se alcanza con el secreto puesto y aceptado por la política (`apps/web/src/server/cron.ts`). Del lado de los secretos lo que sigue abierto es confirmar `ENTITLEMENT_PRIVATE_KEY` con una vinculación real.
- **Steps:** App Store Connect + Play Console apps under `mx.xangarro.mobile`, name "Xangarro!"; update `docs/store/listing-*.md`; screenshots via `pnpm store:screenshots` after X-07; **review notes** with the demo account (B-04: `demo@xangarro.mx` + the password given to `seed-demo.ts`, operator PINs 1234/5678, activation code **`DEMXK7M3`** — re-run the seed against hosted before each submission so the code is live) and a sentence: "Xangarro is a business tool; subscriptions are purchased by business owners on our website; the app contains no purchase flow." `eas submit` profiles get `ascAppId`. Privacy nutrition labels updated (data now leaves the device). Confirm the current external-purchase/steering rules for the **Mexican** storefront before submission and record the source + date in the Done line (ADR-053 consequence).
- **Acceptance:** both listings in review with the demo account working from a fresh install.

### X-11 `release.sh` cannot report success without shipping

- [x] Status · **Blocked by:** — · **Blocks:** —
      **Done 2026-09-26** (`b6e0eb8a`). Three closures, one per way it could happen: every
      `Ready` deployment appends to `SHIPPED` and «released» is refused unless that has a line
      per app asked for; an EXIT trap prints what did ship whenever the run ends non-zero
      part-way; and the URL capture is no longer a pipeline, whose status was `tail`'s — a
      `vercel` that died left an empty URL and the script blamed the output rather than the
      command. **Reproduced rather than reasoned about:** a stub `npx` that ships the first app
      and is killed on the second now exits **1**, names the failing app and prints
      «release stopped after 1 of 2 app(s)» with what shipped; the same stub succeeding twice
      exits 0 and lists both. Before the change that first case exited 0 in silence.
      **Found 2026-09-26, during the first release after `cec30e12`.** A backgrounded
      `./scripts/release.sh --skip-migrations` ended with **exit 0** after printing only
      «deploying xangarro-web» — no status line, and neither `xangarro-backoffice` nor `landing`
      deployed. Production was correct (the web deploy had been refused as `Blocked`, and the
      manual redeploys that followed are what is live), so nothing was lost, but a release script
      that can exit 0 having shipped one app of three is a trap: the next person reads 0 as done.
      The evidence points at the process being killed rather than a logic bug — the output is
      truncated mid-step and the `Blocked` path would have exited 1 — but that was not proved.
- **Context:** `scripts/release.sh`, added the same day; `scripts/release.test.ts` guards its
  refusals but not its completeness.
- **Steps:** count the apps actually deployed and refuse to print «released» unless it equals the
  number requested; make the summary list every app with its URL and status, so a truncated run is
  visibly truncated. Consider `set -o pipefail` for the URL-capture pipelines. Then reproduce the
  original symptom — kill the script mid-deploy — and confirm it can no longer exit 0.
- **Acceptance:** a run interrupted after the first app exits non-zero and names the apps that did
  not ship; a complete run lists all three with `Ready`.

### X-06 CLAUDE.md amendments (human applies)

- [x] Status · **Done 2026-09-26.** Not as a prepared diff: **ADR-100** rewrote CLAUDE.md against
      the code it governs and applied all but two of the amendments below directly — the contract's
      own «change a rule by adding an ADR first» path, used once and recorded. Verified bullet by
      bullet against the file: §1's capture-client shape, the module list, §2.2 per ADR-053, `apps/web`
      / `contracts` / `data-pg` / `sync` in the map, `archive/` marked out of the workspace, every
      Tauri, `apps/desktop` and PowerSync mention gone, §6's Playwright rule, §7's desktop line, and
      §11 moved to `docs/new-entity-checklist.md` with the data-pg mirror and drift test. The two it
      had missed are now in: `pnpm mock:api` in §5, and the `serverSeq` rule in §6 — a device sends
      `clientSeq` and the server answers with the seq each row was accepted at, checked against
      `sync-push.ts` and `sync_receipts` rather than written from the plan's shorthand.
- **Context:** CLAUDE.md is humans-only; ADR-053/054 authorise. The diff was applied under ADR-100
  instead of staged in `docs/plan/x06-claude-md.diff`, which was never created.
- **Diff to prepare:**
  - §1 Project Overview: app = capture client; portal owns Estados/Indicadores/Director Home/config; roles paragraph → Director (portal) / Operator (app).
  - §1 Modules list: remove Estados Financieros, Indicadores, Director Home; add "Activation" and "Sync status"; note portal modules live in `apps/web`.
  - §2.2 Local-first: amend per ADR-053 consequences (one activation round-trip; two-clock entitlement; fully offline in between).
  - §3/§4: add `apps/web`, `packages/contracts`, `packages/data-pg`, `packages/sync`; mark `archive/` as not-built; remove `apps/desktop` and Tauri mentions; remove PowerSync from `sync-cloud` line (archived).
  - §5 commands: add `pnpm mock:api`, `pnpm --filter @xangarro/web dev`, `supabase start`.
  - §6: Maestro rule unchanged; add "Portal screens ship with a Playwright smoke step"; add "No hand-written SQL — Postgres schema lives in `packages/data-pg`".
  - §7: remove "Playwright E2E for desktop (Tauri)".
  - §9 (entity fields): `Venta.producto_id` note stays; add `server_seq` audit column note.
  - §11 checklist: Data Layer gains "Mirror in `packages/data-pg` + drift test green"; App Shell Layer loses the desktop route line, gains "Contracts: add to §8 scope table if synced"; add "Portal: screen or N/A".
  - Rename: `Cachink!` → `Xangarro!` in the title and prose (identifiers in examples → `@xangarro/…`).
- **Acceptance:** diff applies cleanly on `main`; human commits it.

### X-07 Masters de marca + derivados (ADR-054 §6) [alta] [bloq]

- [x] Status · **Blocked by:** — · **Blocks:** X-05
      **Remaining (2026-09-24):** El kit de íconos ya está en `assets/brand/icons/` y conectado en las cuatro apps (ícono de la app móvil + adaptive + themed layers, favicons y touch icons del portal/consola, favicons + manifest + la imagen OG del landing). Hecho 2026-11-03: `splash-mobile.png` (la moneda X, «XANGARRO!» y «La caja de tu negocio» sobre amarillo, tablero `MarcaSplash`) ya está en `apps/mobile/assets/splash.png`; el gráfico de funciones de Play (1024 × 500, tablero `MarcaPlayGrafico`) en `app-registration/google-play/feature-graphic.png`; los cuatro `role-*.png` se borraron. Hecho 2026-11-04: el splash animado (tablero `MarcaSplashAnimado`, PR #79): la moneda gira mientras abre la app. Hecho 2026-11-17: el logo final es la moneda amarilla con la X (lo confirmó el dueño); ya la dibujan el ícono, el splash, los favicons y el arte de las tiendas desde `assets/brand/icons/`. El `logo.png` y el `<BrandLogo />` que planeaba el README nunca se hicieron y nada los usa: se quitaron del README (`assets/brand/README.md`, `packages/ui/src/assets/README.md`). El logo alojado de los correos sigue en L-04.
- **Steps:** land `assets/brand/{icon.png,icon-padded.png,logo.png,splash-mobile.png}` at the sizes `assets/brand/README.md` specifies (drop `splash-desktop.png` from the README — desktop archived); regenerate `apps/mobile/assets/*` and `packages/ui/src/assets/logo.png`; rewrite the README to match reality; delete the four `role-*.png`.
- **Acceptance:** README lists only files that exist; app shows the new icon/splash on a fresh install.

### X-08 Renombrado de repo + directorio (opcional, coordinar) [baja]

- [ ] Status · **Blocked by:** —
- **Steps:** GitHub rename `z3r0maker/Cachink` → `Xangarro` (GitHub redirects the old URL); local `mv ~/Downloads/Cachink! ~/Downloads/Cachink` **without `!`** (the directory is already `Cachink`; a stray `~/Downloads/Cachink!` sits beside it); update `~/.claude/projects/*` memory pointers if any; same for `CachinkLanding` → `XangarroLanding`. Do it when no track branch is mid-flight.
- **Acceptance:** `git remote -v` shows the new name; CI still runs.

### X-09 Reset de ROADMAP.md [alta] [bloq]

- [x] Status · **Blocked by:** — · **Blocks:** X-10
      Done: 2026-11-20 · decisión del dueño: nivel `[alta]`, y la barrera X-02 fuera, porque
      colapsar un roadmap no espera una corrida de integración. `ROADMAP.md` pasó de **1,536 líneas
      a 140**: la fase actual (el lanzamiento, con el ADR-053 como forma del producto y el estado
      real al 2026-11-20), una tabla de dónde está cada cosa, la sección del teléfono que el §0 de
      CLAUDE.md manda a leer, la tabla de fases cerradas, el patrón de colapso escrito ahí mismo y
      el registro de lo que se archivó. Trece secciones se movieron a `ROADMAP-archive.md` (434 →
      1,850 líneas), sin copiar los resúmenes de las fases 0 a 1F porque su detalle ya estaba ahí.
      Ninguna de las 38 casillas abiertas era trabajo vivo: el ADR-053 y el ADR-117 dejaron sin
      objeto la alineación con los mocks (UXD, 17), las conversiones de modal a ruta (5) y las
      pantallas de Director; las cinco de «Resilience Foundation» ya decían cerradas en el propio
      Current Status; las tres de «Beta feedback» eran elogios sin acción; y de las cinco de «Step
      0», tres estaban hechas — el `<Pressable>` del `Btn` (su docstring cita la tarea), el
      `useSafeAreaInsets()` de `modal.native.tsx`, y el `ConsentModal` que ya no se auto-monta — y
      una no tenía caso, porque los tres «self-imports» sospechosos de `.native.tsx` son
      `import type`, que se borra al compilar. Tres sí seguían vivas y se escribieron como tareas:
      **P-47** (editar plantillas de gastos recurrentes, era `S9-E2-T01`), **N-86** (virtualizar
      `<List>` en web, era `M-1-PR4.5-T10`) y **N-87** (`ConsentModal` sin consumidor, lo que quedó
      de `M-1-STEP0-T02`). El patrón que esta tarea citaba, «CLAUDE.md §12», no existe desde el
      ADR-100: ahora está escrito en `ROADMAP.md` y `ROADMAP-archive.md` ya no lo cita. De las once
      citas a CLAUDE.md que `ROADMAP.md` llevaba, nueve apuntaban a secciones renumeradas y se
      fueron con sus fases; las dos que sobrevivían (§3 y §2.3) no están en el archivo nuevo.
- **Steps:** collapse everything before this pivot into `ROADMAP-archive.md`; ROADMAP.md becomes: current phase = Xangarro launch, pointer to `docs/plan/`, "last updated" truthful.
- **Acceptance:** ROADMAP.md < 200 lines and accurate.

### X-10 Compuerta del checklist de lanzamiento [critica] [bloq]

> **Amended 2026-12-01 by ADR-165:** the first launch is the free plan alone. «Stripe live keys» leaves this gate and becomes a step of X-13; every other line stands.

- [ ] Status · **Blocked by:** X-01, X-02, X-03, X-04, X-05
      **Remaining (2026-11-20, verificado contra el repo):** de sus siete renglones, seis son acciones del dueño en consolas ajenas (IMPI, DMARC, Sentry, PITR, llaves vivas de Stripe, la guardia de la primera semana) y el único entregable del repo es `docs/launch-checklist.md`, que está peor que viejo. Es el único documento vivo fuera de `archive/` y `docs/archive/` que todavía dice `cachink.mx` (en minúsculas, por eso un `grep Cachink` no lo ve): su paso 2 manda a **comprar `cachink.mx`** y a desplegar `docs/landing/index.html`, un prototipo de 141 líneas que sigue en el disco, cuando el dominio ya está vivo y el landing es `apps/landing/` desde el ADR-084. Su paso 8 apunta a `docs/beta/invitees.csv`, que no existe, y describe «5–10 emprendedoras» por TestFlight donde N-30 pide 10–20 negocios con criterios de salida. Su paso 11 etiqueta `v0.1.0` «MVP iOS public beta» cuando la app va en 1.0.0 (2), compilada y subida el 2026-11-18. Su paso 5 llama a Sentry «optional» mientras los pasos de **esta misma tarea** lo exigen en app y portal. Y toda la mitad «Deferred» apunta a pilas retiradas: el escritorio en Tauri (archivado, F-02) y PowerSync, cuyo `PRODUCTION_POWERSYNC_URL` no aparece en ningún otro archivo del repo. `docs/beta/testflight-setup.md` arrastra el mismo dominio viejo. El comentario de `scripts/plan-board.ts` que llama a este archivo «pre-rebrand and stale» tiene razón, y lo que escribí el 2026-11-19 dudándolo estaba mal.
- **Steps:** IMPI trademark result recorded; domain live; DMARC passing; Sentry receiving from app + portal; backups: Supabase PITR enabled on prod; Stripe live keys; `docs/launch-checklist.md` rewritten for Xangarro; on-call: who watches Sync health + Stripe failures the first week.
- **Acceptance:** every line checked by a human.

### X-12 Lanzamiento con el plan gratis: planes de pago y tiendas como «Pronto» (ADR-165) [alta] [bloq]

- [x] Status · **Blocked by:** — · **Blocks:** X-13
      **Done 2026-12-01** (`be8a14f1`, PR 285): el dueño aprobó los cinco tableros de la página «pronto» y los siete pasos salieron a producción ese día, portal y landing, sin migraciones. La misma noche, al ver la página en vivo, pidió una segunda ronda para el landing (tablero `PnPreciosSello`): los planes de pago van apagados en gris, con un sello «Próximamente» que cruza la tarjeta y sin botón; Xangarrito lleva «Disponible hoy». Queda del lado del dueño: llenar la liga de App Store en `landing/tiendas.js` el día que la ficha resuelva (L-05).
- **Context:** cobrar depende de O-36 (internet de la empresa → e.firma → banco → Stripe) y el dueño no quiere que el marketing espere. Xangarrito es el único plan que se puede tener; Xangarro y Xangarrote siguen a la vista con la etiqueta «Pronto». Google Play no ha verificado la cuenta (pide un teléfono Android) y la ficha de App Store, aprobada, todavía no resuelve.
- **Steps:**
  1. **Tableros** (canvas El Mostrador, página `pronto`): precios del landing, tiendas del landing, «Plan y pagos» del portal, «Tu plan ideal» del onboarding y el correo de uso. El dueño los aprueba antes de programar (ADR-117).
  2. **El interruptor.** `cobroAbierto()` lee `BILLING_OPEN=1` y sustituye a `betaNoCharge()`; cerrado es el valor por omisión. `iniciarPrueba` y `pagarAnualPorSpei` se niegan mientras esté cerrado. `BILLING_BETA_NO_CHARGE` sale de `.env.example` y de `tools/synth/ENV.md`.
  3. **Portal, «Plan y pagos».** Un plan de pago que no es el actual lleva la etiqueta «Pronto» y un botón, «Avísame cuando abra», que guarda el interés (`recordTrialIntent`) y lo confirma en una frase. Sin Checkout ni SPEI. El periodo mensual/anual y los precios siguen visibles.
  4. **Onboarding, «Tu plan ideal».** El plan de pago recomendado lleva «Pronto»; «Avísame cuando abra» sustituye a «Contratar este plan» y «Empezar gratis» es el botón principal. Las frases de la beta desaparecen.
  5. **Landing.** Una constante en `landing/planes.js` decide; las tarjetas de pago van apagadas, con el sello «Próximamente» y sin botón (segunda ronda; la primera llevaba «Pronto» y «Empieza gratis»). Las preguntas frecuentes, los datos estructurados (una oferta de pago no dice `InStock`) y los textos de `llms` dicen lo mismo. `landing/tiendas.js` guarda la liga de cada tienda: sin liga, «Próximamente en …»; con liga, botón.
  6. **Correo de uso (N-03).** Mientras esté cerrado no dice «puedes cambiar de plan cuando quieras».
  7. **Pruebas.** Unitarias del interruptor y de las acciones; una spec de Playwright con su propio inquilino (`mintTenant`) contra un servidor cerrado: las dos etiquetas, ningún botón de pago, y «Avísame cuando abra» deja su renglón. El prerender del landing comprueba que ninguna liga de tienda vacía llega al HTML.
- **Acceptance:** sin ninguna variable puesta, ninguna pantalla ofrece una forma de pagar; los dos planes de pago dicen «Pronto» en los tres lugares; «Avísame cuando abra» deja un renglón que la consola puede contar; y el landing no enlaza a ninguna ficha de tienda que no resuelva.

### X-13 Abrir los planes de pago y quitar «Pronto» (ADR-165) [alta]

- [ ] Status · **Trigger:** O-36 cerrado (Stripe ligado a la cuenta de banco) y O-12 verificado. · **Blocked by:** O-36, O-12
- **Context:** el día que se puede cobrar es un lanzamiento por sí mismo. Hoy `stripeClient()` rechaza una llave viva a propósito: pasar a vivo lleva su propia revisión.
- **Steps:** llaves vivas de Stripe con su revisión; la URL de Términos en el Dashboard de Stripe, en prueba y en vivo (`production-readiness.md` §4); `BILLING_OPEN=1` en `xangarro-web`; la constante de `landing/planes.js`; correo a quienes pidieron aviso; las etiquetas «Pronto» y «Avísame cuando abra» se borran en el mismo cambio, con sus pruebas; el ADR-165 anota la fecha.
- **Acceptance:** un negocio en Xangarrito contrata Xangarro de punta a punta en producción, y `grep -ri pronto` sobre las pantallas de planes no encuentra nada.
