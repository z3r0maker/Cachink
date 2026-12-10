/**
 * The MCP server's URL inspection and sitemap answers (L-14), as text.
 * Read-only: the API reports a page's index status; asking Google to index
 * it stays the «Solicitar indexación» button in Search Console.
 */

const linea = (etiqueta, valor) => (valor ? `- ${etiqueta}: ${valor}` : null);

/** One URL Inspection result, the index status first. */
export function resumenDeInspeccion(url, resultado) {
  const i = resultado.indexStatusResult ?? {};
  const lineas = [
    `**${url}**`,
    '',
    linea('Veredicto', i.verdict),
    linea('Estado', i.coverageState),
    linea('Indexación permitida', i.indexingState),
    linea('Último rastreo', i.lastCrawlTime),
    linea('Rastreada como', i.crawledAs),
    linea('Obtención de la página', i.pageFetchState),
    linea('robots.txt', i.robotsTxtState),
    linea('Canónica declarada', i.userCanonical),
    linea('Canónica de Google', i.googleCanonical),
    linea('Sitemaps', (i.sitemap ?? []).join(', ')),
    linea('Páginas que la enlazan', (i.referringUrls ?? []).join(', ')),
    linea('Resultados enriquecidos', resultado.richResultsResult?.verdict),
    linea('Informe completo', resultado.inspectionResultLink),
  ];
  return lineas.filter((l) => l !== null).join('\n');
}

/** The submitted sitemaps as a Markdown table. */
export function tablaDeSitemaps(lista) {
  if (lista.length === 0) return 'La propiedad no tiene sitemaps enviados.';
  const filas = lista.map((s) => {
    const enviadas = (s.contents ?? []).reduce((n, c) => n + Number(c.submitted ?? 0), 0);
    const estado = s.isPending ? 'pendiente' : 'procesado';
    return [
      s.path,
      s.lastSubmitted ?? '',
      s.lastDownloaded ?? '',
      estado,
      enviadas,
      s.errors ?? 0,
      s.warnings ?? 0,
    ];
  });
  const cabecera = ['Sitemap', 'Enviado', 'Leído', 'Estado', 'URLs', 'Errores', 'Avisos'];
  return [cabecera, cabecera.map(() => '---'), ...filas]
    .map((c) => `| ${c.join(' | ')} |`)
    .join('\n');
}
