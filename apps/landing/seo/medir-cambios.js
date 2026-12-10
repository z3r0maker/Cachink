/**
 * Whether a change to the site moved its pages in Google (L-14): the 28 days
 * before the change against the days after it, counted only once Google has
 * crawled the pages again. The report's «Cambios recientes» section.
 */
import { fecha } from './ventanas.js';

const DIA = 86_400_000;
const VENTANA = 28;
const RETRASO = 3;
/** A change older than this many days leaves the report. */
export const VIGENCIA = 90;
const DIAS_MINIMOS = 14;
const UMBRAL_IMPRESIONES = 0.2;
const UMBRAL_POSICION = 1;

const ms = (dia) => Date.parse(`${dia}T00:00:00Z`);

/** `{ antes, despues, dias }`: `despues` is null while there is no data after the change. */
export function ventanasDeCambio(dia, hoy) {
  const d = ms(dia);
  const desde = d + DIA;
  const hasta = Math.min(d + VENTANA * DIA, ms(fecha(hoy - RETRASO * DIA)));
  const dias = Math.max(0, Math.round((hasta - desde) / DIA) + 1);
  return {
    antes: { desde: fecha(d - VENTANA * DIA), hasta: fecha(d - DIA) },
    despues: dias > 0 ? { desde: fecha(desde), hasta: fecha(hasta) } : null,
    dias,
  };
}

/** The changes of the last 90 days up to today, newest first. */
export function vigentes(cambios, hoy) {
  const hoyDia = fecha(hoy);
  const limite = fecha(hoy - VIGENCIA * DIA);
  return cambios
    .filter((c) => c.fecha >= limite && c.fecha <= hoyDia)
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
}

const ruta = (url) => {
  try {
    return new URL(url).pathname;
  } catch {
    return url;
  }
};

/** Impressions, clicks and impression-weighted position over the given pages. */
export function totalDePaginas(filas, paginas) {
  const propias = filas.filter((f) => paginas.includes(ruta(f.keys[0])));
  const impresiones = propias.reduce((s, f) => s + f.impressions, 0);
  const clics = propias.reduce((s, f) => s + f.clicks, 0);
  const ponderada = propias.reduce((s, f) => s + f.position * f.impressions, 0);
  return { impresiones, clics, posicion: impresiones > 0 ? ponderada / impresiones : null };
}

/** One change measured: its pages before and after, and how many Google crawled since. */
export function medirCambio(cambio, { dias }, filasAntes, filasDespues, rastreos) {
  const rastreadas = cambio.paginas.filter((p) => (rastreos.get(p) ?? '') >= cambio.fecha).length;
  return {
    fecha: cambio.fecha,
    que: cambio.que,
    paginas: cambio.paginas.length,
    rastreadas,
    dias,
    antes: totalDePaginas(filasAntes, cambio.paginas),
    despues: totalDePaginas(filasDespues, cambio.paginas),
  };
}

const porDia = (total, dias) => (dias > 0 ? total.impresiones / dias : null);

function comparar(m) {
  const a = porDia(m.antes, VENTANA);
  const d = porDia(m.despues, m.dias);
  if (d > a * (1 + UMBRAL_IMPRESIONES) && d > 0) return 'mejora';
  if (d < a * (1 - UMBRAL_IMPRESIONES)) return 'empeora';
  if (m.antes.posicion === null || m.despues.posicion === null) return 'sin cambio claro';
  const subio = m.antes.posicion - m.despues.posicion;
  if (subio >= UMBRAL_POSICION) return 'mejora';
  if (subio <= -UMBRAL_POSICION) return 'empeora';
  return 'sin cambio claro';
}

/** What a measured change says: impressions per day first, then position. */
export function lecturaDe(m) {
  if (m.rastreadas < m.paginas) return 'esperando rastreo';
  if (m.dias < DIAS_MINIMOS) return 'pronto';
  return comparar(m);
}

const uno = (n) => (n === null ? 'sin datos' : n.toFixed(1));

function fila(m) {
  const impresiones = `${uno(porDia(m.antes, VENTANA))} → ${uno(porDia(m.despues, m.dias))}`;
  const clics = `${m.antes.clics} → ${m.despues.clics}`;
  const posicion = `${uno(m.antes.posicion)} → ${uno(m.despues.posicion)}`;
  const rastreo = `${m.rastreadas} de ${m.paginas}`;
  return `| ${m.fecha} | ${m.que} | ${rastreo} | ${m.dias} | ${impresiones} | ${clics} | ${posicion} | ${lecturaDe(m)} |`;
}

/** The report's section, as lines; nothing when no change is recent. */
export function seccionCambios(mediciones) {
  if (mediciones.length === 0) return [];
  return [
    '',
    '## Cambios recientes',
    '',
    'Cada cambio de `seo/cambios.js` contra los 28 días previos, en sus propias páginas. Solo cuenta lo que Google ya volvió a rastrear, y con menos de 14 días medidos es pronto para concluir.',
    '',
    '| Fecha | Cambio | Rastreadas | Días medidos | Impresiones al día | Clics | Posición | Lectura |',
    '|---|---|---:|---:|---|---|---|---|',
    ...mediciones.map(fila),
    '',
  ];
}
