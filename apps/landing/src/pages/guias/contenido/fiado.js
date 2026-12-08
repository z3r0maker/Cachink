/** /recursos/fiado/, as the canvas board «GrGuiaFiado» words it. */
export const FIADO = {
  slug: 'fiado',
  crumb: 'Fiado',
  resumen: 'Quién te debe, cuánto y desde cuándo.',
  h1: ['Cómo llevar el fiado', 'sin perder dinero.'],
  lead: 'Fiar es parte del negocio: así el cliente de siempre se vuelve cliente fijo. Lo que hace perder dinero no es fiar, es no saber quién te debe, cuánto y desde cuándo.',
  corta:
    'Anota cada venta fiada con el nombre del cliente, la fecha y el monto. Cobra en abonos que bajen primero la deuda más vieja, revisa la lista cada semana y deja de fiar a quien pasa de tu tope o de tu plazo.',
  visCap:
    'Lo mismo, de dos formas. En la libreta, Mary debe «como 300». En la cuenta, debe $325.00 y lo más viejo es del 2 de diciembre.',
  pasosH2: '¿Cómo se lleva el fiado?',
  pasos: [
    [
      'Decide a quién y hasta cuánto',
      'Fía a clientes que conoces y que vuelven. Pon un tope por persona, por ejemplo $500, y un plazo, por ejemplo 15 días.',
    ],
    [
      'Anota en el momento',
      'Nombre, fecha y cuánto. La venta fiada es venta: cuenta en lo que vendiste hoy aunque el dinero llegue después.',
    ],
    [
      'Cobra en abonos',
      'Cada abono baja primero la cuenta más vieja. Así sabes qué tan atrasado va cada quien, no sólo cuánto debe.',
    ],
    [
      'Revisa la lista cada semana',
      'Ordénala por la deuda más vieja. A quien pasa del plazo, primero se le cobra y luego se le vuelve a fiar.',
    ],
    [
      'Separa el fiado del cajón',
      'En el corte, lo fiado no está en efectivo: no lo cuentes. Los abonos sí, el día que llegan.',
    ],
  ],
  errores: [
    [
      'Anotar el total y no las fechas.',
      'Cada venta fiada con su fecha: así sabes qué tan vieja es la deuda.',
    ],
    ['Tachar cuando abonan.', 'Anota el abono como un renglón más y deja la venta a la vista.'],
    ['Fiar sin tope ni plazo.', 'Un tope por cliente y un plazo, dichos desde el principio.'],
    [
      'Contar lo fiado como efectivo en el corte.',
      'Lo fiado no entra al cajón. El abono sí, el día que llega.',
    ],
  ],
  xg: {
    h2: 'El fiado, sin libreta',
    p: 'Al cobrar eliges Fiado y el cliente. Xangarro lleva quién te debe, desde cuándo y cuánto, y cada abono baja la cuenta más vieja primero.',
    img: '/assets/punto-de-venta/fiado.webp',
    fondo: 'var(--red-soft)',
  },
  preguntas: [
    [
      '¿El fiado cuenta como venta?',
      'Sí. Vendiste el día que se llevó la mercancía; el dinero llega después. Va como venta y como cuenta por cobrar.',
    ],
    [
      '¿Cuánto debo fiar?',
      'Lo que puedas perder sin que te duela, con un tope por cliente y un plazo para pagar.',
    ],
    [
      '¿Cómo cobro sin perder al cliente?',
      'Con la cuenta clara: fechas, montos y lo que lleva abonado. Es más fácil cobrar con un dato que con un «creo que me debes».',
    ],
  ],
  calc: 'equilibrio',
  toc: [
    ['La respuesta corta', 'respuesta'],
    ['Cómo se lleva, paso a paso', 'pasos'],
    ['Los errores que más cuestan', 'errores'],
    ['Preguntas frecuentes', 'preguntas'],
  ],
};
