/**
 * The printable corte de caja sheet as an HTML page (L-12, canvas board
 * «GrFormatoCorte»), letter size, 816 × 1056 px at 96 dpi. It reads in
 * column order: count first (a blind count), then the sums on the right.
 * Fonts, the brand coin, Don Cuentas and the QR are inlined, so the page
 * prints the same on any machine.
 */
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import QRCode from 'qrcode';

import { FONT_CSS, MARK } from '../og-card.mjs';
import { FORMATO_CORTE } from '../../src/pages/guias/datos.js';

const here = dirname(fileURLToPath(import.meta.url));
const CSS = ['hoja.css', 'hoja-pie.css'].map((f) => readFileSync(resolve(here, f), 'utf8'));
const DON = `data:image/webp;base64,${readFileSync(resolve(here, '../../public/assets/don/senalando.webp')).toString('base64')}`;

const coin = (chica = false) => `<span class="coin${chica ? ' chica' : ''}">${MARK}</span>`;

const fila = (signo, texto, total = false) =>
  `<div class="fm-row${total ? ' tot' : ''}"><span class="s">${signo}</span>` +
  `<span class="t">${texto}</span><span class="fm-box">$</span></div>`;

const den = (valor) =>
  `<div class="fm-den"><b class="mono">${valor}</b><span class="c"></span>` +
  `<span class="igual">=</span><span class="c i"></span></div>`;

const sub = (nombre) =>
  `<div class="fm-sub"><span>${nombre}</span><span>PIEZAS</span><span></span><span>IMPORTE</span></div>`;

const CABEZA = `<div class="fm-top">
  <span class="fm-marca">${coin()}<span class="fm-wm"><b>XANGARRO!</b><span>Finanzas para emprendedores</span></span></span>
  <span class="fm-h">CORTE DE CAJA</span>
</div>
<div class="fm-campos">
  ${['FECHA', 'CAJA', 'TURNO DE', 'HORA DE CIERRE'].map((c) => `<span class="fm-campo">${c}<span></span></span>`).join('')}
</div>`;

const CUENTA = `<div class="fm-sec">
  <span class="fm-t"><span class="fm-n">1</span>Cuenta el efectivo</span>
  <p class="fm-pista">Cuenta antes de sumar: así no buscas que te dé.</p>
  ${sub('BILLETES')}${['$1,000', '$500', '$200', '$100', '$50', '$20'].map(den).join('')}
  ${sub('MONEDAS')}${['$20 moneda', '$10', '$5', '$2', '$1', '$0.50'].map(den).join('')}
  <div class="fm-row tot solo"><span class="t">Total contado</span><span class="fm-box">$</span></div>
</div>`;

const DEBE = `<div class="fm-sec">
  <span class="fm-t"><span class="fm-n">2</span>Lo que debe haber</span>
  ${fila('', 'Fondo inicial')}${fila('+', 'Ventas en efectivo')}${fila('+', 'Abonos de fiado en efectivo')}
  ${fila('+', 'Otras entradas de efectivo')}${fila('−', 'Gastos pagados con el cajón')}${fila('−', 'Retiros (banco, dueño)')}
  ${fila('=', 'Debe haber', true)}
  <p class="fm-pista">Sólo efectivo: lo cobrado con tarjeta, transferencia o fiado no está en el cajón.</p>
</div>`;

const DIFERENCIA = `<div class="fm-sec">
  <span class="fm-t"><span class="fm-n">3</span>La diferencia</span>
  <div class="fm-dif">
    <div class="fm-dif-fila"><span>Contado − Debe haber</span><span class="fm-box">$</span></div>
    <div class="fm-chks">${['Cuadra', 'Sobra', 'Falta'].map((c) => `<span class="fm-chk"><span></span>${c}</span>`).join('')}</div>
    <span class="fm-porque">Si no cuadra, ¿por qué?</span><div class="fm-lin"></div><div class="fm-lin"></div>
  </div>
</div>
<div class="fm-sec">
  <span class="fm-t"><span class="fm-n">4</span>Al cerrar</span>
  ${fila('', 'Se queda de fondo')}${fila('', 'Se retira o deposita')}
</div>`;

const FIRMAS = `<div class="fm-firmas">${['ENTREGA', 'RECIBE']
  .map(
    (q) =>
      `<span class="fm-firma"><b>${q}</b><span class="ls"><span></span><span></span></span>` +
      `<span class="cs"><span>Nombre</span><span>Firma</span></span></span>`,
  )
  .join('')}</div>`;

async function pie() {
  const qr = await QRCode.toString(FORMATO_CORTE.qr, {
    type: 'svg',
    errorCorrectionLevel: 'M',
    margin: 2,
    color: { dark: '#0d0d0dff', light: '#ffffffff' },
  });
  return `<div class="fm-pie">
  <img src="${DON}" alt="">
  <span class="fm-msg"><b>Con Xangarro el corte de cada turno se suma solo.</b><span>El punto de venta es gratis. Esta hoja también: imprime las que necesites.</span></span>
  <span class="fm-qr"><span class="fm-qr-txt">ESCANEA Y PRUÉBALO GRATIS<span class="fm-url">${coin(true)}xangarro.mx</span></span>${qr}</span>
</div>`;
}

/** The whole sheet as one HTML document. */
export async function hojaHtml() {
  return `<!doctype html>
<html lang="es-MX">
<head>
<meta charset="utf-8">
<title>Formato de corte de caja · Xangarro</title>
<style>${FONT_CSS}
${CSS.join('\n')}</style>
</head>
<body>
<div class="fm">
${CABEZA}
<div class="fm-cols">${CUENTA}<div class="fm-der">${DEBE}${DIFERENCIA}</div></div>
${FIRMAS}
${await pie()}
</div>
</body>
</html>`;
}
