/**
 * The log of changes made to win searches (L-14), oldest first. The report
 * measures each one for 90 days: its pages' impressions and position in the
 * 28 days before against the days after, once Google has crawled them again.
 *
 * Add a line the day a change goes live: the date, what changed, and the
 * pages it touched. A change off the site (a directory listing, a profile)
 * goes against the page it points at, usually '/'.
 */
export const CAMBIOS = [
  {
    fecha: '2026-12-08',
    que: 'Ronda SEO 2: título del inicio, DEFINICION y la guía sin-excel reescrita (#288)',
    paginas: ['/', '/acerca/', '/recursos/sin-excel/', '/recursos/nif/'],
  },
  {
    fecha: '2026-12-08',
    que: 'Calculadoras de punto de equilibrio y precio y margen (#291)',
    paginas: ['/herramientas/punto-de-equilibrio/', '/herramientas/precio-y-margen/'],
  },
  {
    fecha: '2026-12-08',
    que: 'Página /punto-de-venta/ (#292)',
    paginas: ['/punto-de-venta/'],
  },
  {
    fecha: '2026-12-08',
    que: 'Guías de corte de caja, fiado, inventario y precio de venta (#293)',
    paginas: [
      '/recursos/corte-de-caja/',
      '/recursos/fiado/',
      '/recursos/inventario/',
      '/recursos/precio-de-venta/',
    ],
  },
  {
    fecha: '2026-12-10',
    que: 'Páginas por giro: abarrotes, fondas y papelerías (#300)',
    paginas: [
      '/punto-de-venta/abarrotes/',
      '/punto-de-venta/fondas-y-taquerias/',
      '/punto-de-venta/papelerias/',
    ],
  },
  {
    fecha: '2026-12-22',
    que: 'Ejemplos nuevos en corte de caja, precio de venta y sin-excel, con más enlaces (#303)',
    paginas: ['/recursos/sin-excel/', '/recursos/corte-de-caja/', '/recursos/precio-de-venta/'],
  },
];
