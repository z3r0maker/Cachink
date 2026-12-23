/**
 * The searches xangarro.mx aims to rank for in Mexico (L-14): each one tied to
 * the one page that should answer it, the position it should reach (`meta`,
 * 10 = page one) and the month by which it should (`para`, YYYY-MM).
 * `pnpm seo:report` measures each against Search Console.
 *
 * A Search Console query counts for a target when it contains the target's
 * `busqueda` or one of its `variantes`, ignoring accents and capitals.
 * Long-tail searches get four months; the head terms, a year.
 */
export const OBJETIVOS = [
  // The brand: a sanity check, it should already be first.
  { busqueda: 'xangarro', pagina: '/', meta: 1, para: '2027-01' },

  // The giro pages.
  {
    busqueda: 'punto de venta para tienda de abarrotes',
    variantes: ['punto de venta abarrotes', 'punto de venta para abarrotes'],
    pagina: '/punto-de-venta/abarrotes/',
    meta: 10,
    para: '2027-04',
  },
  {
    busqueda: 'punto de venta para papelería',
    variantes: ['punto de venta papelería'],
    pagina: '/punto-de-venta/papelerias/',
    meta: 10,
    para: '2027-04',
  },
  {
    busqueda: 'punto de venta para fonda',
    variantes: ['punto de venta para restaurante pequeño', 'punto de venta fonda'],
    pagina: '/punto-de-venta/fondas-y-taquerias/',
    meta: 10,
    para: '2027-04',
  },
  {
    busqueda: 'punto de venta para taquería',
    variantes: ['punto de venta taquería'],
    pagina: '/punto-de-venta/fondas-y-taquerias/',
    meta: 10,
    para: '2027-04',
  },

  // The guides.
  {
    busqueda: 'cómo hacer un corte de caja',
    variantes: ['cómo hacer corte de caja'],
    pagina: '/recursos/corte-de-caja/',
    meta: 10,
    para: '2027-04',
  },
  {
    busqueda: 'formato de corte de caja',
    variantes: ['formato corte de caja'],
    pagina: '/recursos/corte-de-caja/',
    meta: 10,
    para: '2027-04',
  },
  {
    busqueda: 'cómo llevar el fiado',
    variantes: ['cómo llevar los fiados', 'control de fiados'],
    pagina: '/recursos/fiado/',
    meta: 10,
    para: '2027-04',
  },
  {
    busqueda: 'control de inventario tienda pequeña',
    variantes: ['inventario de una tienda pequeña'],
    pagina: '/recursos/inventario/',
    meta: 10,
    para: '2027-04',
  },
  {
    busqueda: 'cómo llevar el inventario de una tienda',
    variantes: ['cómo llevar inventario de una tienda'],
    pagina: '/recursos/inventario/',
    meta: 10,
    para: '2027-04',
  },
  {
    busqueda: 'cómo calcular el precio de venta',
    variantes: ['cómo sacar el precio de venta'],
    pagina: '/recursos/precio-de-venta/',
    meta: 10,
    para: '2027-04',
  },

  // The calculators.
  {
    busqueda: 'calculadora punto de equilibrio',
    variantes: ['calculadora de punto de equilibrio'],
    pagina: '/herramientas/punto-de-equilibrio/',
    meta: 10,
    para: '2027-04',
  },
  {
    busqueda: 'cómo calcular el punto de equilibrio',
    variantes: ['cómo sacar el punto de equilibrio'],
    pagina: '/herramientas/punto-de-equilibrio/',
    meta: 10,
    para: '2027-04',
  },
  {
    busqueda: 'calculadora margen de ganancia',
    variantes: ['calculadora de margen de ganancia', 'calculadora de margen'],
    pagina: '/herramientas/precio-y-margen/',
    meta: 10,
    para: '2027-04',
  },
  {
    busqueda: 'calcular precio de venta con margen',
    variantes: ['precio de venta con margen de ganancia'],
    pagina: '/herramientas/precio-y-margen/',
    meta: 10,
    para: '2027-04',
  },

  // The articles.
  {
    busqueda: 'estados financieros nif',
    variantes: ['qué son los estados financieros nif'],
    pagina: '/recursos/nif/',
    meta: 10,
    para: '2027-04',
  },
  {
    // Not «contabilidad en excel»: Google answers that one with templates (checked 2026-12-22).
    busqueda: 'dejar de usar excel en mi negocio',
    variantes: [
      'pasar de excel a un punto de venta',
      'dejar de llevar la contabilidad en excel',
      'contabilidad en hojas de cálculo',
    ],
    pagina: '/recursos/sin-excel/',
    meta: 10,
    para: '2027-04',
  },
  {
    busqueda: 'errores al registrar ventas en efectivo',
    variantes: ['errores en caja'],
    pagina: '/recursos/errores-caja/',
    meta: 10,
    para: '2027-04',
  },

  // The head terms: large competitors hold them, so a year.
  {
    busqueda: 'punto de venta gratis',
    variantes: ['punto de venta gratuito'],
    pagina: '/punto-de-venta/',
    meta: 10,
    para: '2027-12',
  },
  {
    busqueda: 'app punto de venta gratis',
    variantes: ['aplicación punto de venta gratis'],
    pagina: '/',
    meta: 10,
    para: '2027-12',
  },
  {
    busqueda: 'control de caja para negocio',
    variantes: ['control de caja negocio pequeño'],
    pagina: '/',
    meta: 10,
    para: '2027-12',
  },
  {
    busqueda: 'sistema punto de venta para negocio pequeño',
    variantes: ['punto de venta para negocio pequeño'],
    pagina: '/punto-de-venta/',
    meta: 10,
    para: '2027-12',
  },
];
