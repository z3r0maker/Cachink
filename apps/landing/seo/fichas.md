# Directory listings (L-13)

What to paste into Capterra/GetApp, AlternativeTo and Product Hunt, so every
listing says the same thing the site says. Each line below comes from the
site's own source; when that source changes, update this file.

**Say only what is live today.** Paid plans are not open (`COBRO_ABIERTO` in
`landing/planes.js`) and the phone apps are not in the stores (`url: null` in
`landing/tiendas.js`). So every listing says free and web, and nothing about
prices, the App Store or Google Play. Update each listing when either opens.

## The facts

| Field             | Value                                                     | Source                    |
| ----------------- | --------------------------------------------------------- | ------------------------- |
| Name              | Xangarro                                                  | `EMPRESA.nombre`          |
| Website           | https://xangarro.mx/                                      |                           |
| Sign-up           | https://app.xangarro.mx/signup?plan=xangarrito            | `signupUrl('xangarrito')` |
| Company           | MEXIA, S.A.S., Zapopan, Jalisco, México, founded 2026     | `EMPRESA`                 |
| Contact           | soporte@xangarro.mx                                       | `EMPRESA.correo`          |
| Category          | Punto de venta (POS); also caja, inventario, contabilidad | `applicationSubCategory`  |
| Platform          | Web: computer, tablet or phone browser                    | `operatingSystem: 'Web'`  |
| Language / market | Spanish (Mexico), MXN                                     |                           |
| Price             | Free (Xangarrito plan, free forever)                      | `PLANES`                  |
| Logo              | `apps/landing/public/assets/app-icon-512.png` (512×512)   |                           |
| Cover image       | `apps/landing/public/og-image.png` (1200×630)             |                           |

Free plan limits, if a form asks: 300 movimientos al mes, 50 productos, the
owner plus 1 employee (`copy.jsx`, `CUESTA`).

## Short description (one line)

Spanish, word for word `DEFINICION` in `landing/empresa.js`:

> Xangarro es el punto de venta y control de caja gratis para emprendedores y negocios pequeños en México.

English, for Product Hunt and AlternativeTo:

> Free point of sale and cash control for small businesses in Mexico.

## Long description

Spanish, from the SoftwareApplication `description` in `src/structured-data.js`,
up to «en tiempo real». Its last clause, the NIF statements, is a paid-plan
feature, and a listing priced as free must not promise it:

> Xangarro es el punto de venta y control de caja gratis para emprendedores y negocios pequeños en México. Para tiendas de abarrotes, fondas, panaderías, cafeterías, papelerías y talleres: cobra desde la web, la tablet o el teléfono y ve tu caja en tiempo real.

## Features

From `FEATURE_LIST` in `src/structured-data.js`. Leave out Don Cuentas and the
NIF statements where a form asks what the free plan includes: they belong to
the paid plans.

- Punto de venta en la computadora, la tablet o el teléfono
- Cobro sin internet que se sincroniza al volver la señal
- Efectivo, tarjeta, transferencia (SPEI) y fiado
- Corte de caja por turno
- Productos e inventario con importación desde Excel
- Fiado y cobranza
- Exportación de tus datos a Excel

## Where, in order

The software directories come last in L-13 (`docs/plan/06-landing.md`), after
what Mexican shop owners see. Among them:

1. **AlternativeTo.** Add Xangarro as an alternative to the POS apps people
   compare it with. Free and community-run, with no sales follow-up.
2. **Capterra / GetApp México.** Gartner's free vendor listing covers
   Capterra, GetApp and Software Advice in one form. Use a @xangarro.mx
   address, and sign up from your own browser: Cloudflare's check loops in
   the in-app one.
3. **Product Hunt.** A launch is a one-day event: plan it for a date the
   owner can answer comments, not as a form to fill in.

## After each listing goes live

1. Add the profile to `SOCIAL_PROFILES` in `landing/social.js`, so `sameAs`
   and `llms-full.txt` name it.
2. Add a line to `seo/cambios.js` with the date, against `/`, so the weekly
   report measures it.
