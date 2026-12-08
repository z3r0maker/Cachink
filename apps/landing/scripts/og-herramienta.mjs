/**
 * A calculator's social card, 1200×630, as the canvas board «GrCompartir»
 * draws it: the coin and wordmark, the title with its yellow sticker, a line
 * under it and the link, and on the right Codex's drawing of Don Cuentas
 * (no lettering in it) over a tinted circle. Fonts and mark as og-card.mjs.
 */
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { FONT_CSS, MARK, esc } from './og-card.mjs';

const here = dirname(fileURLToPath(import.meta.url));

const CSS = `
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 1200px; height: 630px; overflow: hidden; }
body { background: #f7f7f5; font-family: 'Plus Jakarta Sans', sans-serif; color: #1a1a18; -webkit-font-smoothing: antialiased; }
.card { position: relative; width: 1200px; height: 630px; overflow: hidden; border: 3px solid #0d0d0d; }
.circulo { position: absolute; right: -60px; top: 40px; width: 560px; height: 560px; border-radius: 9999px; border: 3px solid #0d0d0d; }
.dibujo { position: absolute; right: 20px; top: 25px; width: 580px; height: 580px; object-fit: contain; }
.copy { position: absolute; left: 64px; top: 60px; width: 560px; height: 510px; display: flex; flex-direction: column; gap: 22px; }
.brand { display: flex; align-items: center; gap: 14px; }
.coin { width: 54px; height: 54px; flex: none; border-radius: 9999px; background: #ffd60a; border: 4px solid #0d0d0d; box-shadow: 4px 4px 0 #0d0d0d; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.coin svg { flex: none; width: 70px; height: 70px; }
.wm { font-family: 'Anton', sans-serif; font-size: 40px; letter-spacing: .01em; color: #0d0d0d; text-transform: uppercase; }
.h1 { font-size: 60px; line-height: 1.02; font-weight: 800; letter-spacing: -.045em; color: #0d0d0d; }
.sticker { display: inline-block; margin-top: 8px; padding: 0 14px 6px; background: #ffd60a; border: 3px solid #0d0d0d; border-radius: 14px; box-shadow: 5px 5px 0 #0d0d0d; transform: rotate(-1.5deg); }
.sub { font-size: 24px; line-height: 1.35; font-weight: 700; }
.flex { flex: 1; }
.liga { align-self: flex-start; height: 46px; padding: 0 20px; display: inline-flex; align-items: center; border-radius: 9999px; background: #0d0d0d; color: #ffffff; font-size: 20px; font-weight: 800; }
`;

/** `h` is a calculator from src/pages/herramientas/datos.js, or /punto-de-venta/ (its datos.js). */
export function ogHerramientaHtml(h) {
  const art = readFileSync(resolve(here, 'og-art', `${h.slug}.webp`)).toString('base64');
  return `<!doctype html><html lang="es-MX"><head><meta charset="utf-8">
<style>${FONT_CSS}\n${CSS}</style></head>
<body><div class="card">
  <div class="circulo" style="background:${h.ogFondo}"></div>
  <img class="dibujo" src="data:image/webp;base64,${art}" alt="">
  <div class="copy">
    <div class="brand"><span class="coin">${MARK}</span><span class="wm">Xangarro!</span></div>
    <h1 class="h1">${esc(h.h1[0])} <span class="sticker">${esc(h.h1[1])}</span></h1>
    <p class="sub">${esc(h.ogSub)}</p>
    <span class="flex"></span>
    <span class="liga">${esc(h.liga ?? `xangarro.mx/herramientas/${h.slug}`)}</span>
  </div>
</div></body></html>`;
}
