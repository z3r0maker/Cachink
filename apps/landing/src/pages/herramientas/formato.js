/**
 * The presentation edge of the calculators: centavos (bigint) in, es-MX text
 * out. The maths lives in @xangarro/domain/herramientas; nothing here
 * computes money, it only formats and converts slider values.
 */
const formatos = new Map();

function formato(decimales) {
  if (!formatos.has(decimales)) {
    formatos.set(
      decimales,
      new Intl.NumberFormat('es-MX', {
        style: 'currency',
        currency: 'MXN',
        minimumFractionDigits: decimales,
        maximumFractionDigits: decimales,
      }),
    );
  }
  return formatos.get(decimales);
}

/** «$1,731» or, with decimales = 2, «$17.50». A display-only conversion. */
export const mxn = (centavos, decimales = 0) => formato(decimales).format(Number(centavos) / 100);

/** A whole-peso slider value as centavos. */
export const centavos = (pesos) => BigInt(Math.round(pesos)) * 100n;

/** Tenths as «6.9». */
export const decimos = (n) => (n / 10).toLocaleString('es-MX', { maximumFractionDigits: 1 });

/** The share link: WhatsApp opens with the text, and the owner picks who gets it. */
export const whatsappUrl = (texto) => `https://wa.me/?text=${encodeURIComponent(texto)}`;
