/**
 * Measures the target searches (objetivos.js) against Search Console rows
 * (L-14). A row is `{ keys: [query, pageUrl], clicks, impressions, position }`,
 * as the Search Analytics API returns it for the dimensions query and page.
 *
 * Each query goes to the one target whose phrase it contains, the longest
 * phrase winning; its position is the impression-weighted average over every
 * page of ours Google showed for it.
 */

/** Lower case, no accents, no punctuation, single spaces. */
export function normalizar(texto) {
  return texto
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

const frasesDe = (o) => [o.busqueda, ...(o.variantes ?? [])].map(normalizar);

/** The target a search belongs to, or null. Whole words only. */
export function objetivoDe(busqueda, objetivos) {
  const q = ` ${normalizar(busqueda)} `;
  let mejor = null;
  let largo = 0;
  for (const o of objetivos) {
    for (const f of frasesDe(o)) {
      if (f.length > largo && q.includes(` ${f} `)) {
        mejor = o;
        largo = f.length;
      }
    }
  }
  return mejor;
}

/** Sums a set of rows: impressions, clicks, weighted position, the page seen most. */
function sumar(filas) {
  const porPagina = new Map();
  let impresiones = 0;
  let clics = 0;
  let ponderada = 0;
  for (const f of filas) {
    const pagina = new URL(f.keys[1]).pathname;
    porPagina.set(pagina, (porPagina.get(pagina) ?? 0) + f.impressions);
    impresiones += f.impressions;
    clics += f.clicks;
    ponderada += f.position * f.impressions;
  }
  if (impresiones === 0) return { impresiones, clics, posicion: null, pagina: null };
  const [pagina] = [...porPagina].sort((a, b) => b[1] - a[1])[0];
  return { impresiones, clics, posicion: Math.round((ponderada / impresiones) * 10) / 10, pagina };
}

/** Page one, page two, further, or never shown. */
export function grupoDe(posicion) {
  if (posicion === null) return 'sin-ver';
  if (posicion <= 10) return 'primera';
  return posicion <= 20 ? 'segunda' : 'lejos';
}

function estadoDe(o, posicion, hoy) {
  if (posicion !== null && posicion <= o.meta) return 'cumple';
  return hoy.slice(0, 7) > o.para ? 'vencida' : 'en-curso';
}

function agrupar(filas, objetivos) {
  const grupos = new Map(objetivos.map((o) => [o, []]));
  const sueltas = [];
  for (const f of filas) {
    const o = objetivoDe(f.keys[0], objetivos);
    if (o) grupos.get(o).push(f);
    else sueltas.push(f);
  }
  return { grupos, sueltas };
}

/** The searches no target covers, summed per search, most seen first. */
function resumirSueltas(filas) {
  const porBusqueda = new Map();
  for (const f of filas) {
    const lista = porBusqueda.get(f.keys[0]) ?? [];
    porBusqueda.set(f.keys[0], [...lista, f]);
  }
  return [...porBusqueda]
    .map(([busqueda, lista]) => ({ busqueda, ...sumar(lista) }))
    .sort((a, b) => b.impresiones - a.impresiones);
}

/**
 * Each target's standing in the window `ahora`, its change since the window
 * `antes` (positions gained; null when either has none) and the searches
 * left over. `hoy` is YYYY-MM-DD.
 */
export function evaluar(objetivos, ahora, antes, hoy) {
  const actual = agrupar(ahora, objetivos);
  const previo = agrupar(antes, objetivos);
  const resultados = objetivos.map((o) => {
    const s = sumar(actual.grupos.get(o));
    const p = sumar(previo.grupos.get(o));
    const cambio =
      s.posicion === null || p.posicion === null
        ? null
        : Math.round((p.posicion - s.posicion) * 10) / 10;
    return {
      ...o,
      impresiones: s.impresiones,
      clics: s.clics,
      posicion: s.posicion,
      cambio,
      grupo: grupoDe(s.posicion),
      estado: estadoDe(o, s.posicion, hoy),
      paginaQueSale: s.pagina,
      paginaCorrecta: s.pagina === null || s.pagina === o.pagina,
    };
  });
  return { resultados, sueltas: resumirSueltas(actual.sueltas) };
}
