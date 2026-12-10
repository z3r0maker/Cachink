/**
 * Writes the result of evaluar() as Markdown (L-14): a summary line, one table
 * per group with what to do about it, and the searches no target covers yet.
 */

const GRUPOS = [
  ['primera', 'Primera página', 'Cuida el clic: título y descripción que respondan la búsqueda.'],
  [
    'segunda',
    'Segunda página',
    'Ya es relevante: amplía el contenido sobre la búsqueda exacta, suma ligas internas y externas.',
  ],
  [
    'lejos',
    'Página 3 o más',
    'Google no la ve como respuesta: pon la búsqueda en el título y el H1 y liga la página desde el inicio.',
  ],
  [
    'sin-ver',
    'Sin ver',
    'Google no la mostró ni una vez: revisa que esté indexada y que la página use esas palabras.',
  ],
];

const CABECERA = '| Búsqueda | Posición | Cambio | Impresiones | Clics | Página | Meta |';
const SEPARADOR = '|---|---:|---:|---:|---:|---|---|';
const MAX_SUELTAS = 15;

const posicion = (p) => (p === null ? 'sin datos' : p.toFixed(1));

function cambio(r) {
  if (r.cambio === null) return r.posicion === null ? '' : 'nueva';
  if (r.cambio === 0) return '0';
  return r.cambio > 0 ? `+${r.cambio.toFixed(1)}` : r.cambio.toFixed(1);
}

function pagina(r) {
  if (r.paginaCorrecta) return r.pagina;
  return `sale ${r.paginaQueSale} (debe ser ${r.pagina})`;
}

function meta(r) {
  const base = `${r.meta} para ${r.para}`;
  if (r.estado === 'cumple') return `${base}, cumple`;
  return r.estado === 'vencida' ? `${base}, vencida` : base;
}

function fila(r) {
  return `| ${r.busqueda} | ${posicion(r.posicion)} | ${cambio(r)} | ${r.impresiones} | ${r.clics} | ${pagina(r)} | ${meta(r)} |`;
}

function resumen(resultados) {
  const n = (g) => resultados.filter((r) => r.grupo === g).length;
  return (
    `**${n('primera')} de ${resultados.length} búsquedas en la primera página.** ` +
    `${n('segunda')} en la segunda, ${n('lejos')} más lejos, ${n('sin-ver')} sin ver.`
  );
}

function secciones(resultados) {
  return GRUPOS.flatMap(([grupo, titulo, consejo]) => {
    const filas = resultados.filter((r) => r.grupo === grupo);
    if (filas.length === 0) return [];
    return [
      '',
      `## ${titulo} (${filas.length})`,
      '',
      consejo,
      '',
      CABECERA,
      SEPARADOR,
      ...filas.map(fila),
    ];
  });
}

function sueltas(lista) {
  if (lista.length === 0) return [];
  return [
    '',
    '## Búsquedas sin objetivo',
    '',
    'Lo que Google ya relaciona con el sitio y ninguna meta cubre: candidatas a meta o a página nueva.',
    '',
    '| Búsqueda | Impresiones | Posición | Página |',
    '|---|---:|---:|---|',
    ...lista
      .slice(0, MAX_SUELTAS)
      .map((s) => `| ${s.busqueda} | ${s.impresiones} | ${posicion(s.posicion)} | ${s.pagina} |`),
  ];
}

/** The report for one window, `{ desde, hasta }` in YYYY-MM-DD. */
export function informe({ resultados, sueltas: lista }, { desde, hasta }) {
  return [
    `# Xangarro en Google, del ${desde} al ${hasta} (México)`,
    '',
    resumen(resultados),
    'El cambio compara con los 28 días anteriores; positivo es subir.',
    ...secciones(resultados),
    ...sueltas(lista),
    '',
  ].join('\n');
}
