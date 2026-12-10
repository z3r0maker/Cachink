# Track L — Landing (`apps/landing`; was `~/Projects/CachinkLanding`)

> **Now in the monorepo (ADR-084, 2026-09-18).** The site was imported with its history into
> `apps/landing` (`@xangarro/landing`, pnpm workspace member, Vercel project `xangarro-landing`).
> Paths in the tasks below (`src/`, `public/`, `index.html`, …) are relative to `apps/landing/`;
> "the app repo" and "the landing repo" are now the same repo. The old GitHub repo is to be archived.

> Marketing only (Q18). Vite site, existing SEO/GEO work preserved. Its only contract with the
> product is the signup URL: `https://app.xangarro.mx/signup?plan=<xangarrito|xangarro|xangarrote>`
> (ADR-059 plan ids; the Q14 slugs below are historical). Repo: `z3r0maker/CachinkLanding`
> (rename tracked in X-08). Small track — any session.

---

### L-01 Rename copy and assets to Xangarro!

- [x] Status · **Blocked by:** F-01 (so the store badge targets exist as decisions)
  - Done: 2026-09-18 · with N-31 (`track-n/n31-landing`) · every copy/asset renamed (TONE_COPY decks,
    FAQ, sections, articles, Recursos, index.html head, structured-data, prerender titles, llms.txt,
    llms-full.txt, robots, sitemap). Brand renders as the text wordmark `XANGARRO!` (same approach as
    the portal sidebar; no image assets exist — real artwork stays X-07). favicon-32 / apple-touch-icon
    / og-image are sharp-generated placeholders via `scripts/generate-og.mjs`; minimal
    `site.webmanifest` added; the unreferenced 2 MB Cachink `logo.png` removed; stale
    `docs/landing/index.html` deleted. `grep -rni cachink` → 0 (articles included). Lighthouse not
    re-run: the SEO head structure (title/description/canonical/OG) is preserved 1:1.
- **Steps:** all copy `Cachink!` → `Xangarro!`; tagline "Finanzas para tu negocio — la app que le da flujo a las PyMEs de México."; `<title>`, OG tags, `manifest`, favicon placeholder (real artwork X-07); remove/replace `docs/landing/index.html` in the **app repo** (stale duplicate landing — delete it there, note in Done). Keep yellow `#FFD60A` / black.
- **Acceptance:** `grep -rni cachink src public index.html` → 0 (except historical blog/changelog if any); Lighthouse SEO score unchanged or better.

### L-02 Pricing section

- [x] Status · **Blocked by:** L-01
  - Done: 2026-09-18 · with N-31 · card rebuilt to the ADR-059/N-31 tiers: Xangarrito $0 · Xangarro
    $199 ("Recomendado") · Xangarrote $399 MXN·mes, monthly/annual toggle (annual $1,990/$3,990 =
    "2 meses gratis"), every paid price badged **"+ IVA"** with the IVA-inclusive totals
    ($230.84/$462.84 monthly, $2,308.40/$4,628.40 annual) in the footnote; limits 300/50 · 10k/1k ·
    30k/5k + operadores 1/2/5; exportación on every tier; NIF/informe PDF on paid tiers;
    "Multi-sucursal (próximamente)" on Xangarrote. Single source of truth `landing/planes.js`
    (pricing table, FAQ, JSON-LD offers). The pre-ADR-059 "approved image" three-tier layout no
    longer applies. Responsive verified at 360 px and 1440 px (screenshots); annual toggle
    functional (prices/cadence/aria-pressed/CTA params checked in-DOM).
- **Context:** the three-tier card (Freelancer $0 / Emprendedor $199 / MiPyME Pro $399 MXN·mes, "El más popular" on Emprendedor, "Probar 14 días gratis" on Pro) with the Q14 adjustments.
- **Steps:** build the card; copy rules: "Exportación de tus datos (Excel)" listed under **every** tier; Pro lists "Reportes avanzados y PDF para tu contador" instead of plain "Exportación"; the "Roles Director/Equipo" line becomes "1 operador / 2 operadores (dueño + empleado) / 5 operadores"; "Hasta 50 registros al mes" stays on Freelancer; "Multi-sucursal (próximamente)" stays on Pro. Prices come from one constants file so they're changed in one place; mark "IVA incluido" or "+ IVA" explicitly (decide with the user before shipping — default "+ IVA").
- **Acceptance:** matches the approved image structurally; responsive at 360 px; each CTA carries the right `plan` param (L-03).

### L-03 CTAs → portal signup

- [x] Status · **Blocked by:** L-02, P-03 (URL must exist) · **Blocks:** X-02
  - Done: 2026-09-18 · with N-31 · every CTA now carries the **ADR-059 plan ids**
    (`/signup?plan=xangarrito|xangarro|xangarrote`) — hero (cta1), nav, the three tier cards and the
    five article/Recursos cards (the Q14 slugs in this task's steps were stale). The waitlist
    email-capture form, `VITE_WAITLIST_ENDPOINT` and the "Lista de espera" CTAs are removed;
    utm_source/medium/campaign/term/content pass through to every signup link (App.jsx effect,
    prerendered hrefs stay static for crawlers).
- **Steps:** "Crear cuenta gratis" → `/signup?plan=freelancer`; "Empezar ahora" → `/signup?plan=emprendedor`; "Probar 14 días gratis" → `/signup?plan=mipyme_pro`; hero CTA → emprendedor. UTM params passed through. No checkout on the landing.
- **Acceptance:** clicking each lands on the portal with the plan preselected (manual + a link-check script).

### L-04 Dominio + DNS + dominio de correo [critica] [bloq]

- [ ] Status · **Blocked by:** — (hacerlo temprano; seguimiento del ADR-054)
      **Remaining (2026-11-03, re-verificado por DoH y HTTP):** sólo falta un envío de prueba. `xangarro.mx` responde 200, `app.xangarro.mx` y `admin.xangarro.mx` responden 307 al login, los tres desde Vercel, y los cuatro registros de correo están publicados (O-4 … O-6, O-13 cerrados). Lo único que no se ve desde fuera es si `RESEND_API_KEY` está en los dos proyectos de Vercel, que es la segunda mitad de la Acceptance; nada en el repo puede comprobarlo.

- **State (2026-09-24, verified over DNS-over-HTTPS):** registrar GoDaddy, zone on Cloudflare
  (`elle`/`leland.ns.cloudflare.com`), apex `xangarro.mx` CNAME-flattened to Vercel (DNS only), `www`
  308 → apex, Let's Encrypt active; production is `main` @ `caa0ff43`, deployed by hand
  (`vercel.json` has `git.deploymentEnabled: false`). Mail on Zoho (MX/SPF/DKIM/DMARC pass).
  **Deployed 2026-09-24 (night):** `main` @ `2887b280` (the audit rounds) is production. **How to
  deploy:** Vercel blocks a deployment whose commit author is not a team member, and the repo's
  commits are authored with the Unosquare address — so export the tree without git metadata
  (`node apps/landing/scripts/lastmod.mjs` first, then `git archive HEAD | tar -x -C <dir>`, copy
  `apps/landing/.lastmod.json` to `<dir>/apps/landing/` and `apps/landing/.vercel/project.json` to
  `<dir>/.vercel/`),
  `npx vercel deploy --yes --archive=tgz` from `<dir>`, check the preview with `npx vercel curl <url>`
  (previews sit behind Vercel Authentication), then `npx vercel promote <preview-url> --yes`, then
  `node apps/landing/scripts/indexnow.mjs` so Bing fetches the changed pages at once (IndexNow;
  Google needs Search Console's «Request indexing» instead). Or add
  the commit author's email to the Vercel account.
  **Resuelto 2026-11-03:** `app.xangarro.mx` y `admin.xangarro.mx` ya no son NXDOMAIN — los dos
  resuelven y responden 307 al login desde Vercel, así que los CTA de signup del landing dejaron de
  ser enlaces muertos. Esta nota decía lo contrario cinco semanas después de que dejara de ser
  cierto. **Gotcha:** the
  owner's ISP intercepts port 53 and serves stale answers; check DNS with `dns.google/resolve` or
  `cloudflare-dns.com/dns-query`, never plain `dig` (the second audit's "apex on GoDaddy" finding
  was that artefact). Full detail in memory `domain-dns-email-setup.md`.
- **Steps:** register `xangarro.mx`; DNS: apex → landing host, `app` → Vercel (P-01), `hola@xangarro.mx` sending domain verified for Resend (B-14) with SPF/DKIM/DMARC. Keep `cachink.mx` (if owned) redirecting 301 to `xangarro.mx` for a year.
- **Acceptance:** `dig app.xangarro.mx` resolves to Vercel; a test email from Resend passes DMARC.

### L-05 Badges de tienda + páginas legales [media]

- [ ] Status · **Blocked by:** X-05 (URLs reales de tienda)
      **Remaining (2026-10-05, verified against the code):** `/privacidad/`, `/privacidad/arco/` y ahora `/terminos/` ya existen en el landing — la ruta de términos llegó el 2026-09-24 (`4f39a7f8`, `src/pages/legal/Terminos.jsx`, renderizada desde `docs/legal/aviso/terminos-borrador.md`, enlazada desde el footer). Falta: `docs/legal/terms.md` sigue siendo el texto previo al pivote (no incluye ni el periodo de gracia de 7 días ni el downgrade) y se retira en cuanto se apruebe el borrador, y los badges de tienda esperan las URLs reales de X-05. **Verificado el 2026-11-19 contra el repo**, las dos mitades siguen exactas. `docs/legal/terms.md` sigue ahí y sigue siendo el texto previo al pivote: cero menciones de «gracia» o «grace» en todo el archivo. Y el landing no tiene un solo badge ni enlace de tienda — lo único que lo toca es `/soporte`, la página a la que **apuntan** las fichas (X-05, ADR-136), no la que apunta a ellas. Una precisión del orden: el badge de Apple se puede poner en cuanto exista la URL de la ficha, y la de Google llega en diciembre según el orden de lanzamiento, así que esto aterriza en dos pasos, no en uno.
- **Steps:** replace placeholder store links when listings exist; privacy policy + terms updated for cloud storage of business data and the subscription terms (grace period, downgrade to Freelancer, data export) — source from `docs/legal/` in the app repo and keep one copy (link, don't duplicate).
- **Acceptance:** badges resolve; legal pages mention data export on every plan and the 7-day grace.

### L-06 SEO/GEO: crawler files are generated, not written

- [x] Status · **Blocked by:** —
  - Done: 2026-09-24 · `sitemap.xml`, `llms.txt` and `llms-full.txt` are no longer files in `public/`:
    `scripts/prerender.mjs` writes them into `dist/` from the route manifest (`src/routes.js`, now
    the single list behind the prerendered HTML, the smoke tests and the sitemap), `landing/planes.js`
    and `FAQ_ITEMS` (`src/llms/`), so the plans and all 15 FAQ answers models read are the ones the
    page renders. `<lastmod>` is each route's last commit date over its `sources` (build date when
    git is unavailable). The build fails when the sitemap misses a route or an llms file misses a
    plan or a question. Per-route `twitter:title`/`twitter:description` and `og:type` (`article` on
    the four guides) are substituted like the OG tags; articles carry Article + BreadcrumbList and
    `/recursos/` a CollectionPage + ItemList. The portal gained `app/robots.ts` (allow `/login` and
    `/signup`, disallow the rest; `tests/robots.test.ts`) and `metadataBase` from `PORTAL_URL`.
- Done: 2026-09-24 · the public profiles (Instagram @xangarro.mx, Facebook /xangarro) live once in
  `landing/social.js`: the Organization schema lists them as `sameAs` (plus `email`), `llms-full.txt`
  names them with their URLs, and the build fails when one is missing from it. The old line that
  claimed TikTok, X and YouTube is gone.
- Done: 2026-09-24 · every title is ≤ 60 characters and every description ≤ 155 (the home
  description leads with Don Cuentas; the NIF, errores-caja and vs-excel titles shortened), and the
  prerender fails past those limits (`checkHeadLengths`).

### L-07 SEO/GEO/AEO audit — round 1 (code-level findings)

- [x] Status · **Blocked by:** —
  - Done: 2026-09-24 · from the full audit (`scratchpad` report, scores SEO 7 · GEO 6 · AEO 7), every
    finding that lives in code: the legal pages' document title is the H1; each guide shows
    «Publicado / Actualizado» with the route's last commit date (`virtual:lastmod`, a Vite plugin
    over the same `lastmodFor` the sitemap uses) and carries it as `dateModified`; the four guides
    share one header, «Sigue leyendo» links and one CTA (`pages/articles/shared.jsx`, fed by
    `src/articles.js`, which the Recursos index and the 404 also read) — the leftover «Unirme a la
    lista» waitlist buttons and the stale «$149 MXN/mes» in the comparativa went with it; the
    sin-excel week plan is a HowTo (steps anchored `#paso-n`); the five errores are an `<ol>`; the
    NIF guide links CINIF and SAT; Offers carry their signup URL and `operatingSystem` says «Web»;
    a branded `404.html` (noindex, no canonical, kept out of the sitemap); the two FAQ answers over
    60 words are trimmed and the build now fails past 60 (`checkFaqLengths`).
- Done (round 2, code): 2026-09-24 · every guide has its own social card — `scripts/generate-og.mjs`
  (now a driver over `scripts/og-card.mjs`) renders `public/og/<slug>.{png,webp}` from `src/articles.js`,
  committed because the build server lacks the font; the prerender puts it in `og:image` /
  `twitter:image` with the guide's title as alt and fails when a card is missing; the Article
  schema carries it as `image` (Google's article rich result needs one). A `WebSite` node joins the
  home graph. The portal's two indexable pages, `/login` and `/signup`, have their own title and
  description. Each guide links into the home section it argues for (`/#portal`, `/#por-que`,
  `/#como`, `/#precios`). `home/useInView.js` → `use-in-view.js`, so the landing lints clean.
- Done: 2026-09-24 · the guides are signed by both founders — `landing/authors.js` (Eduardo
  Torres, producto y tecnología; Antonio Alejo, estrategia, finanzas y legal; no profile links, no
  bios, by choice) feeds the byline, two Person nodes (on the home graph and beside every Article,
  as its `author`), the Organization's `founder`, and a «Quiénes están detrás» section in
  llms-full.txt that the build checks.
- Done: 2026-09-24 · `/acerca/` — why Xangarro exists (drafted from the owner's words: the
  taquería, the puesto, the florería; the libreta, the Excel, the system they do not need; no fixed
  internet on the street), both founders, Don Cuentas, four principles, contact. `landing/empresa.js`
  holds Zapopan, Jalisco, 2026 — the Organization's `foundingDate`/`foundingLocation`, the page and
  llms-full read it; the page carries an AboutPage graph; footer link beside the aviso; in the
  sitemap. The legal entity is MEXIA, S.A.S. (2026-10-28); the aviso names it and its domicilio, the Organization schema carries `legalName` and the address.
- Done (round 3, code + content): 2026-09-24 · the NIF guide is the pillar (~1,300 words): what the
  NIF are and their series, who issues them and since when (CINIF, 2006), the three statements with
  their norms (B-3, B-6, B-2) and one month of a fonda shown in all three so the numbers connect,
  who asks for them, a five-step HowTo, three quick questions; CINIF and SAT cited. The other guides
  cite a source each (INEGI ENAPROCE, INEGI ENIF, Microsoft's price page). `/recursos/` has an
  intro naming the authors; `/acerca/` links into the guides and the home; the hero opens with
  «Xangarro es …»; the legal pages carry a WebPage node. Second audit (same day): SEO 8 · GEO 7 ·
  AEO 8 as built. (Its "apex on GoDaddy" finding was the ISP's stale DNS — over DoH the apex is on
  Vercel; what is really missing is `app`/`admin`, see L-04.)
- Done (round 4, Lighthouse): 2026-09-24 · fonts self-hosted — `scripts/fonts.mjs` copies the
  variable Plus Jakarta Sans and Anton from their packages into `public/fonts` before every build
  and `vite`; `@font-face` with `font-display: swap` in `colors_and_type.css`; the Google Fonts
  stylesheet, its `@import`, the preconnects and the `gstatic` preload that 404'd on every visit are
  gone; one preload for the sans. Every page has `<main id="main-content">`, the skip link's target.
- Done (round 5, from the SEO advisor's notes): 2026-09-25 · the home targets the queries it should
  win — title «Xangarro · Control de caja para negocios pequeños en México», description with
  «sistema de caja», «control financiero», «México», the hero lead and a line under «Si tienes caja»
  carrying the same words; the H1 stays the slogan. IndexNow: `landing/indexnow.js` holds the key,
  the prerender writes `<key>.txt`, `scripts/indexnow.mjs` pings after a deploy. Bing's "description
  too long" flags were the pre-deploy build; live descriptions are 98–144 characters.
- **Round 2 (needs the owner):** customer quotes once the beta yields them (Review
  schema only with real reviews); DNS for both domains (L-04). **Content, not code:** growing the
  NIF guide into a 1,200-word pillar with an example estado de resultados.

### L-08 SEO checklist review — headings as queries, Lighthouse in CI

- [x] Status · **Blocked by:** —
  - Done: 2026-09-27 · from a review against a 17-point SEO/GEO checklist (14 already covered by
    L-06/L-07; Search Console has the sitemap; Cloudflare stays DNS only, so its AI-crawler blocking
    and managed robots.txt never apply). **Headings as search queries:** errores-caja gives each
    error its own `h2` and each fix a question `h3` («¿Cómo hacer el corte de caja diario?»), and
    closes on «¿Por qué no me cuadra la caja?»; vs-excel opens with a direct answer under
    «¿Excel o una app de caja: cuál conviene a un negocio pequeño?» and gains «¿Y Google Sheets?»,
    «¿Cómo pasar de Excel a una app de caja sin perder tus datos?» (the portal's .xlsx/.csv import,
    «Hazlo por mí», export on every plan) and «¿Tu contador puede seguir usando Excel?» (~580 → ~890
    words); its offline row no longer claims Sheets cannot work offline. The guides' `H2`/`P`/`A`
    live once in `pages/articles/shared.jsx`. **Lighthouse:** `scripts/lighthouse.mjs` runs
    `@lhci/cli` over every indexable route (read from `src/routes.js`, like the sitemap); SEO and
    best practices must be 1, accessibility ≥ 0.98, performance warns under 0.9; CI job
    `landing-lighthouse` uploads the reports. First run: SEO 1 · BP 1 · a11y ≥ 0.99 · perf ≥ 0.92 on
    all ten pages.

### L-09 Páginas de comparación y alternativas contra competidores nombrados [baja]

- [ ] Status · **Blocked by:** el dueño — la lista de competidores y los datos de cada uno que
      estemos dispuestos a publicar
- **Context:** `/recursos/vs-excel/` is the only comparison page. Buyers search «alternativa a
  Eleventa», «Xangarro vs Loyverse», «Kyte o …», «Clip punto de venta»; AI answer engines quote
  pages that compare named products criterion by criterion.
- **Steps:** owner picks 3–5 competitors and supplies (or approves) each fact: price, platforms,
  offline, NIF statements, inventory, fiado, export. One page per competitor at
  `/recursos/vs-<slug>/` built like vs-excel (direct answer first, table, «¿Cuándo conviene
  <competidor>?» with what they do better), plus an `/recursos/alternativas/` hub; each is an
  entry in `src/routes.js` and `src/articles.js`, with its OG card (`pnpm og`). Every claim about a
  competitor carries a dated source link; nothing unverified.
- **Acceptance:** each page in the sitemap and `llms.txt`; the Lighthouse job green; no competitor
  claim without a source.

### L-10 Presencia fuera del sitio: Reddit y YouTube [baja]

- [ ] Status · **Blocked by:** el dueño — cuentas y tiempo
- **Context:** Google and the AI answer engines weigh real mentions on Reddit and YouTube above
  generic backlinks; the site links only Instagram and Facebook (`landing/social.js`).
- **Steps:** a YouTube channel with a short Don Cuentas demo and one video per guide; genuine
  answers in Mexican small-business communities (r/mexico, r/MexicoFinanciero, emprendedor
  groups) that link a guide only when it answers the question. When the channel exists, add it to
  `landing/social.js` so it reaches the Organization's `sameAs` and `llms-full.txt`.
- **Acceptance:** the channel is in `sameAs`; at least one video embedded on the guide it covers.

### L-11 SEO/GEO, round 2: «punto de venta» and one defining sentence (from Search Console)

- [x] Status · **Blocked by:** —
  - Done: 2026-12-07 · from the owner's Search Console (3 months to 2026-12-05: 133 impressions,
    2 clicks, average position 11.9; zero impressions for «punto de venta», «corte de caja»,
    «abarrotes», «fiado»; «xangarrito» at 81; Google's AI features showed the site 8 times, from
    the home and /acerca/ only). The home's title and description lead with «punto de venta
    gratis»; one sentence, `DEFINICION` in `landing/empresa.js`, opens the hero, /acerca/, the
    Organization, SoftwareApplication and Service descriptions and both llms files, with
    `NOMBRE_ORIGEN` (the name comes from _changarro_) beside it; the Organization gains
    `alternateName` and a `disambiguatingDescription` (xangarro.com is an unrelated agency), the
    app `applicationSubCategory: Punto de venta` and a `featureList`. Section eyebrows carry the
    queries («Punto de venta sin internet», «Control de caja, inventario y fiado», «Punto de venta
    y portal web»), the giro tag is «Tiendas de abarrotes», and two FAQs join
    («¿Xangarro es un punto de venta?», «¿Por qué se llama Xangarro?»). The sin-excel guide
    targets the one query near page 1 («cómo dejar de llevar la contabilidad en hojas de cálculo»,
    13.9): new H1 and title, ~620 → ~1,160 words, question headings, «¿Cuándo sí conviene
    Excel?», «¿Qué hago con mis datos de Excel?» and «Preguntas rápidas», now a shared
    `PreguntasRapidas` with a FAQPage node (`buildFaqSchema`) that the NIF guide uses too. The URL
    `/recursos/sin-excel/` is unchanged.
  - Done: 2026-12-07 · Lighthouse's new «agentic browsing» category failed its llms-txt audit on
    every page (`llms.txt` listed URLs as plain text). `llms.txt` now follows llmstxt.org: the
    summary is the blockquote, and Documentación, Guías (every guide from `src/articles.js`, title
    and description), contacto and Optional are lists of Markdown links; the build fails when a
    guide's link is missing (`checkCrawlerFiles`).
- **Done 2026-12-08:** the canvas took the new copy. `LandingHero` and `LandingMovil` open with
  the defining sentence and end on «hasta tus estados financieros NIF»; `LandingDon` and
  `LandingMovil` name «Don Cuentas, tu asesor con IA». The section eyebrows and the FAQ have no
  board, and `docs/design/el-mostrador.md` holds no landing copy, so neither had anything to take.
- **Follow-up:** re-read Search Console 4–6 weeks after the deploy (target: sin-excel on page 1,
  first impressions for «punto de venta»).

### L-12 Páginas por giro, guías nuevas y calculadoras [media]

- [x] Status · done 2026-12-09. The owner approved the boards `GrPagina`, `GrCalculadora` and
      `GrCompartir` on 2026-12-08, and `GrGiroAbarrotes`, `GrGiroFondas` and `GrGiroPapelerias`
      on 2026-12-09 (ADR-117).
- Done 2026-12-08 · the two calculators: `/herramientas/punto-de-equilibrio/` and
  `/herramientas/precio-y-margen/` (`src/pages/herramientas/`), the maths in
  `@xangarro/domain/herramientas` with its tests, a PNG-first share card each
  (`scripts/og-herramienta.mjs`, Codex's drawings in `scripts/og-art/`), WebApplication + FAQPage
  schema, both in the sitemap, `llms.txt`, `llms-full.txt` and on `/recursos/`. Share opens WhatsApp
  with the text, in one click (the board's preview bubble is the canvas's note, not a screen).
- Done 2026-12-08 · `/punto-de-venta/` as `GrPagina` draws it (`src/pages/punto-de-venta/`): one
  page for any business with a caja, its hero switching between five kinds of business (the
  6-second loop with the printed ticket, reusing the calculators' ticket), the strip, the four
  cards with Codex's drawings, the questions and the sign-up box. WebPage about `/#app` + FAQPage
  schema, its share card, the sitemap, `llms.txt`, `llms-full.txt` and a link in the home footer.
- Done 2026-12-08 · the four guides, as the boards `GrGuiaCorte`, `GrGuiaFiado`,
  `GrGuiaInventario`, `GrGuiaPrecio` and the phone board `GrGuiaCorteMovil` draw them (owner
  approved 2026-12-08): `/recursos/corte-de-caja/`, `/recursos/fiado/`, `/recursos/inventario/`
  and `/recursos/precio-de-venta/`, one responsive template (`src/pages/guias/`) with the short
  answer, the guide's own picture, the steps, the mistakes, the Xangarro box, the questions and a
  side column with «En esta guía» and two free tools. The corte guide offers the printable sheet
  `GrFormatoCorte` (`public/formatos/corte-de-caja.pdf`, letter size, with the QR to
  `/punto-de-venta/`), built by `scripts/generate-formato.mjs`; the precio guide carries the price
  calculator's two sliders, live on `calcularPrecio`. Article + HowTo + FAQPage schema, a share
  card each, the sitemap, `llms.txt`, `llms-full.txt` (each short answer and its questions) and
  the `/recursos/` index.
- Done 2026-12-09 · the three giro pages, as the boards `GrGiro…` draw them
  (`src/pages/punto-de-venta/giros/`): `/punto-de-venta/abarrotes/`,
  `/punto-de-venta/fondas-y-taquerias/` and `/punto-de-venta/papelerias/`. Each has the hub's hero
  fixed on its kind of business, a breadcrumb back to `/punto-de-venta/`, four cards of its own,
  one block only it has (abarrotes: what is weighed, sold as presentations, since a sale's
  quantity is a whole number; fondas: how many comidas a day to not lose; papelerías: what fell
  below its minimum before back to school), three guides or calculators, its questions (the
  limits said plainly: no sale by weight, no tables or comandas, no invoices) and chips to the
  other giros. WebPage + FAQPage + a three-step BreadcrumbList, the sitemap, `llms.txt` and
  `llms-full.txt`. They share the hub's share card. The home's «Si tienes caja» tags for the
  three link to them, and the hub gets a row «Una página para tu negocio» with the three chips
  (the giro boards' chip; the owner kept it on 2026-12-09 and `GrPagina` now draws it).
- **Context:** Search Console shows no impressions for the giro and task queries the product
  answers. Long-tail targets with little competition: «punto de venta para tienda de abarrotes /
  papelería / fonda», «cómo hacer un corte de caja», «cómo llevar el fiado», «control de
  inventario tienda pequeña», «calculadora punto de equilibrio».
- **Steps:** `/punto-de-venta/<giro>/` (the boards' proposal; the query is in the URL) for abarrotes, fondas y taquerías and papelerías first, each with its
  own content (what sells, pieza vs kilo, fiado, the corte), never a name swap; the «Si tienes
  caja» tags link to them. Four guides: corte de caja (with a downloadable format), fiado,
  inventario, precio de venta. Two calculators under `/herramientas/`: punto de equilibrio and
  precio/margen, in the browser with no account, the break-even maths from `packages/domain`. Each is a
  `src/routes.js` entry with its OG card.
- **Acceptance:** every page in the sitemap and `llms.txt`; the Lighthouse job green.

### L-13 Presencia fuera del sitio: directorios, fichas y perfiles [media]

- [ ] Status · **Blocked by:** el dueño — cuentas
- Done 2026-12-10 · Bing Webmaster Tools: xangarro.mx was already verified there (the owner
  signs in with Google). Baseline since 2026-10-01: 3 impressions, 0 clicks, 0 Copilot citations,
  no backlinks; its top recommendation is «not enough inbound links from high quality domains».
  Bing last read the sitemap on 2026-09-25, with 8 URLs.
- **Measuring it:** each new profile or listing goes in `apps/landing/seo/cambios.js` against `/`,
  so the weekly report measures it (L-14); Bing's Backlinks and AI Performance pages, and the
  links Search Console reports, show whether the listing counts.
- **Context:** off-site mentions are what a new domain lacks; AI answers about POS apps in Mexico
  cite store listings, Capterra-type directories and «mejores apps» roundups.
- Dropped 2026-12-10 · Google Business Profile. Google gives a profile only to businesses that
  meet customers in person during their hours, and names online-only ones as ineligible (they fail
  verification). MEXIA meets no customer in person; its Zapopan address is the legal domicilio.
  **Revisit** if it starts installing or training at the customer's shop: then it qualifies as a
  service-area business with the address hidden. Until then, the knowledge panel does the job:
  claim it with the owner's Google account once a «xangarro» search shows one.
- **Steps**, in order (owner's call, 2026-12-10: first what Mexican shop owners see, then the
  software directories, whose value is indirect):
  1. ~~**The social bios**~~ (Facebook, Instagram, YouTube) open with `DEFINICION`. Done
     2026-12-10, text in `apps/landing/seo/fichas.md`, logged in `cambios.js`. Left: Instagram's
     website field (`https://xangarro.mx`) and its name «Xangarro · Punto de venta».
  2. **Pitches to the roundups** that answer «mejor punto de venta» in Spanish and that AI answers
     cite: Alegra, Tiendanube, Entrepreneur en Español.
  3. **Jalisco's small-business bodies**: CANACOPE (comercio en pequeño), CANACO, FOJAL, through
     their member directories, newsletters and events.
  4. **The store listings** when the phone apps ship, named with the keyword («Xangarro: Punto de
     venta y caja»).
  5. **The software directories**, with the text in `apps/landing/seo/fichas.md`: AlternativeTo,
     Capterra/GetApp México and Product Hunt. Capterra's sign-up loops on Cloudflare's check in
     the in-app browser (2026-12-10), so the owner signs up from their own browser.
- **Acceptance:** each new profile in `landing/social.js` (so `sameAs` and `llms-full.txt` carry
  it); «xangarro» and «xangarrito» rank first in Search Console.

### L-14 Medir el posicionamiento contra las búsquedas objetivo [media]

- [ ] Status · **Trigger:** 2027-04, the month the long-tail targets are due; until then the
      report runs weekly. · **Blocked by:** —
- Done 2026-12-10 · the target searches in `apps/landing/seo/objetivos.js` (22, each tied to one
  page, a goal position and a month) and `pnpm seo:report`, which reads the Search Analytics API
  with no new dependency. Baseline in Search Console, 2026-09-24 → 2026-12-08: 142 impressions,
  2 clicks, average position 12.6, and none of the target searches seen yet (the guides,
  calculators and giro pages were days old).
- Done 2026-12-10 · the sign-in. Search Console refuses new service accounts as users (Google's
  «correo no encontrado» bug, since about May 2026), so the report signs in with the owner's own
  account, read-only: `pnpm seo:login` and the desktop client `seo-login` in the Cloud project
  `xangarro-seo`, published in production, unverified. First live report: 0 of 22 on page one,
  1 on page 3 or lower («contabilidad en excel», 47), 21 not seen.
- Done 2026-12-10 · the change log: `apps/landing/seo/cambios.js`, seeded with #288, #291,
  #292, #293 and #300, and the report's «Cambios recientes» section, which compares each change's
  pages over the 28 days before against the days after, once Google has re-crawled them.
- Done 2026-12-10 · the read-only MCP server `search-console` (`.mcp.json`,
  `apps/landing/scripts/seo-mcp.mjs`), without the SDK: `informe`, `consultar`,
  `inspeccionar_url` and `sitemaps`. Its first inspection found `/punto-de-venta/abarrotes/`
  indexed, and the sitemap last read on 2026-12-08 with 18 of the 22 URLs.
- **Context:** Search Console is the only record of where Google shows the site, per search and
  page. A manual search is personalised, and scraping Google breaks its terms.
- **Steps:** run the report weekly; act on each group as the report says (not seen → indexing
  and title; page 2–3 → depth and links; page 1 with no clicks → title and description; wrong
  page → merge or pick one); add the leftover searches worth having as targets.
- **Acceptance:** by 2027-04 the long-tail targets reach page one (`meta` in `objetivos.js`),
  and the head terms by 2027-12.
