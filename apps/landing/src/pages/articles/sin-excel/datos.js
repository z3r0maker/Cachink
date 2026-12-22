/** /recursos/sin-excel/, as the canvas board «GrSinExcel» words it (L-13). */

/**
 * The week plan: the visible steps and the HowTo schema read the same list.
 * `enlace` is `[words inside d, where they go]`.
 */
export const PASOS = [
  {
    t: 'Domingo: prepara lo que vas a pasar',
    d: 'Crea tu cuenta, sube tu lista de productos y, si fías, tus clientes con lo que te deben hoy. Si llevas existencias, cuéntalas ese mismo día, antes de la primera venta.',
  },
  {
    t: 'Lunes: registra las ventas, sólo las ventas',
    d: 'Cada venta a su hora: monto, concepto y cómo te pagaron. Esta semana sigue anotando también en tu Excel. Es doble trabajo, pero sólo por cinco días, y es lo que te va a dar confianza en el cambio.',
  },
  {
    t: 'Martes y miércoles: agrega los gastos',
    d: 'Proveedores, luz, gas, sueldos y lo que pagas del cajón. No te detengas en la categoría perfecta: lo importante es que ningún gasto se quede fuera.',
  },
  {
    t: 'Jueves: haz tu primer corte',
    d: 'Cuenta el efectivo y compáralo con lo que dice la app. Si no cuadra, la guía del corte de caja te dice dónde buscar según lo que falte o sobre.',
    enlace: ['guía del corte de caja', '/recursos/corte-de-caja/'],
  },
  {
    t: 'Viernes: compara la semana',
    d: 'Pon lado a lado el total de la app y el de tu Excel. Si no son iguales, usa la tabla de abajo antes de decidir cuál está mal.',
  },
  {
    t: 'Sábado: cierra el archivo',
    d: 'Ponle la fecha en el nombre, guarda una copia fuera de esa computadora y deja de capturar en él. Desde el lunes, tus ventas viven en un solo lugar.',
  },
];

/** What moves to the app: `[sheet, when or how much, how]`. */
export const PASA = [
  [
    'Lista de productos',
    null,
    'Descarga la plantilla del portal, pega nombre, categoría, unidad, costo y precio, y súbela en .xlsx o .csv.',
  ],
  ['Clientes', 'Si fías', 'Con otra plantilla: nombre y, si los tienes, teléfono y RFC.'],
  [
    'Lo que te deben',
    'Sólo el saldo de hoy',
    'Lo que cada cliente te debe hoy, en Saldos iniciales. No hace falta cada fiado viejo.',
  ],
  [
    'Existencias',
    'Recién contadas',
    'Cuenta y captura en Inventario inicial. No copies el número de la hoja: casi nunca es el real.',
  ],
];

/** What stays in the file, in the same shape. */
export const SE_QUEDA = [
  ['Ventas de otros meses', null, 'Se quedan en el archivo, para consultarlas.'],
  ['Gastos de otros meses', null, 'Igual. Los nuevos se registran desde el primer día.'],
];

/** Why the app and the sheet differ: `[what you see, the likeliest reason]`. */
export const DIFERENCIAS = [
  ['La app tiene más ventas', 'En el Excel anotaste al final del día y se te fueron algunas.'],
  ['El Excel tiene más ventas', 'Alguien cobró sin registrar en la app. Pregunta el mismo día.'],
  ['Mismas ventas, distinto total', 'Un precio viejo en la hoja o una fila fuera de la suma.'],
  ['Mismo total, distinto efectivo y tarjeta', 'Una venta quedó con el método de pago equivocado.'],
];

export const PREGUNTAS = [
  [
    '¿Cuándo puedo dejar de usar el Excel?',
    'Cuando el corte te cuadre y el total de la semana sea el mismo en los dos lados, o sepas explicar la diferencia. Si no pasa en la primera semana, repite la segunda. No borres el archivo: ahí está tu historial.',
  ],
  [
    '¿Tengo que saber contabilidad para dejar el Excel?',
    'No. Una app de caja te pide lo mismo que tu libreta: cuánto, de qué y cómo te pagaron. Las sumas, los cortes y los reportes salen solos. La contabilidad formal, la de las declaraciones, sigue siendo trabajo de tu contador.',
  ],
  [
    '¿Cuánto cuesta dejar el Excel?',
    'Puede costar cero. Xangarrito, el plan gratuito de Xangarro, es gratis para siempre y no pide tarjeta. Si tu negocio crece y necesita más movimientos, productos o empleados, cambias de plan cuando lo necesites.',
  ],
];
