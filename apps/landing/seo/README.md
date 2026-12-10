# Posicionamiento en Google (L-14)

`pnpm seo:report` compares where xangarro.mx appears in Google with the goals
in [`objetivos.js`](objetivos.js). It covers searches from Mexico over the last
28 days and compares them with the 28 days before. The `search-console` MCP
server gives Claude Code the same report plus free queries, URL inspection and
sitemaps. Everything is read-only.

| File                  | What it does                                                                                       |
| --------------------- | -------------------------------------------------------------------------------------------------- |
| `cambios.js`          | The log of changes made to win searches: date, what changed, pages touched                         |
| `medir-cambios.js`    | Measures each change: its pages 28 days before against the days after, once Google re-crawled them |
| `fichas.md`           | What to paste into the social bios and directory listings (L-13), from the site's own sources      |
| `objetivos.js`        | The target searches: the page each one belongs to, the goal position and the month to reach it by  |
| `evaluar.js`          | Assigns each search to its target and computes position, change and group                          |
| `informe.js`          | Writes the Markdown report                                                                         |
| `en-vivo.js`          | Runs the report against the live property (the command and the MCP tool share it)                  |
| `gsc.js`              | Signs in and calls the Search Console API (node:crypto + fetch, no dependency)                     |
| `oauth.js`            | The one-time sign-in's PKCE flow (`pnpm seo:login`)                                                |
| `consulta.js`         | Free queries: arguments to a Search Analytics request, rows to a table                             |
| `inspeccion.js`       | URL inspection and sitemaps as text                                                                |
| `mcp-protocolo.js`    | A tools-only MCP server over JSON-RPC, without the SDK                                             |
| `herramientas-mcp.js` | The four MCP tools: `informe`, `consultar`, `inspeccionar_url`, `sitemaps`                         |

## How it signs in

With the owner's own Google account, read-only: the
`webmasters.readonly` scope, which can read Search Console and nothing else.
The credential is `~/.config/xangarro/gsc.json` (or `GSC_CREDENCIALES`),
readable by the owner alone. It holds a refresh token, never a password, and
can be revoked at myaccount.google.com → Seguridad → Apps de terceros.

A service account would be the usual choice, but since about May 2026 Search
Console refuses to add new ones as users («correo no encontrado»). `gsc.js`
still accepts a service account key, for when Google fixes it.

## One-time setup (done 2026-12-10)

In the Google Cloud project `xangarro-seo`:

1. **Google Search Console API** enabled.
2. **Google Auth Platform**: app `xangarro-seo`, external users, home page,
   privacy and terms links on xangarro.mx, authorized domain `xangarro.mx`,
   published **in production** so the sign-in does not expire after 7 days.
   It stays unverified: the consent page warns «Google no verificó esta app»,
   which is expected for a private tool.
3. **Clients**: `seo-login`, of type «App de escritorio». Its JSON is downloaded
   once and passed to the sign-in:

   ```bash
   pnpm seo:login ~/Downloads/client_secret_….json
   ```

   It opens Google's consent page, waits on 127.0.0.1 for the answer and saves
   the credential. Run it again if Google ever answers `invalid_grant`.

## Weekly use

```bash
pnpm seo:report > informe-seo.md
```

Or ask Claude Code; it reads the report through the MCP server. The first time
the project loads `.mcp.json`, Claude Code asks you to approve the
`search-console` server.

The report sorts each target into four groups (page one, page two, page 3 or
lower, not seen), each with what to do. It also lists the searches Google
already connects to the site that no target covers yet.

A single week is noise: look at the trend. Search Console also hides rare
searches for privacy, so a new site will show fewer searches than it actually
gets. The API cannot request indexing: that stays the «Solicitar indexación»
button.

## Knowing whether a change worked

Add a line to `cambios.js` the day a change goes live: the date, what
changed, and the pages it touched. A change off the site, such as a directory
listing, goes against the page it links to, usually `/`.

The report's «Cambios recientes» section then follows each change for 90
days. It compares its pages' impressions per day, clicks and position in the
28 days before the change with the days after, up to 28. It reads each one as
«mejora», «empeora» or «sin cambio claro», but only once:

- Google has re-crawled every page since the change («esperando rastreo»
  until then; `inspeccionar_url` gives the date);
- at least 14 days after the change have data («pronto» until then).
  Search Console's figures settle about three days late.

## Changing the targets

Edit `objetivos.js`. `pnpm test:scripts` checks that every target points to an
indexable page, has a valid goal and month, and shares no phrase with another
target.
