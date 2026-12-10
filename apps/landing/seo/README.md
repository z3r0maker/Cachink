# Posicionamiento en Google (L-14)

`pnpm seo:report` compares where xangarro.mx appears in Google with the goals
in [`objetivos.js`](objetivos.js). It covers searches from Mexico over the last
28 days and compares them with the 28 days before.

| File           | What it does                                                                                      |
| -------------- | ------------------------------------------------------------------------------------------------- |
| `objetivos.js` | The target searches: the page each one belongs to, the goal position and the month to reach it by |
| `evaluar.js`   | Assigns each search to its target and computes position, change and group                         |
| `informe.js`   | Writes the Markdown report                                                                        |
| `gsc.js`       | Reads the Search Console API with a service account (node:crypto + fetch, no dependency)          |

## One-time setup

The report reads Search Console through a Google Cloud **service account**:
a robot account with read-only access to the property and nothing else. Only
the property owner can grant that access.

1. In [console.cloud.google.com](https://console.cloud.google.com), with the
   account that owns Search Console, create a project, for example
   `xangarro-seo`.
2. Under **APIs y servicios → Biblioteca**, find **Google Search Console API**
   and click **Habilitar**.
3. Under **IAM y administración → Cuentas de servicio → Crear cuenta de
   servicio**, name it `seo-report` and give it no roles. Open it, go to
   **Claves → Agregar clave → Crear clave nueva → JSON**, and save the file
   **outside the repository**, for example `~/.config/xangarro/gsc.json`.
   That file is a password: never commit it or share it.
4. In [Search Console](https://search.google.com/search-console), with the
   `xangarro.mx` property open, go to **Configuración → Usuarios y permisos →
   Añadir usuario**. Paste the account's email (`seo-report@<proyecto>.iam.gserviceaccount.com`)
   and choose the **Restringido** permission. Restricted can read but not
   change anything.
5. In your shell profile:

   ```bash
   export GSC_CREDENCIALES="$HOME/.config/xangarro/gsc.json"
   ```

## Weekly use

```bash
pnpm seo:report > informe-seo.md
```

The report sorts each target into four groups (page one, page two, page 3 or
lower, not seen), each with what to do. It also lists the searches Google
already connects to the site that no target covers yet.

A single week is noise: look at the trend. Search Console also hides rare
searches for privacy, so a new site will show fewer searches than it actually
gets.

## Changing the targets

Edit `objetivos.js`. `pnpm test:scripts` checks that every target points to an
indexable page, has a valid goal and month, and shares no phrase with another
target.
