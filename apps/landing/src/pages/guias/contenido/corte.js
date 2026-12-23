/** /recursos/corte-de-caja/, as the canvas board «GrGuiaCorte» words it. */
export const CORTE = {
  slug: 'corte-de-caja',
  crumb: 'Corte de caja',
  resumen: 'Cuenta, compara y sabe de qué turno fue el faltante.',
  h1: ['Cómo hacer el corte de caja,', 'paso a paso.'],
  lead: 'El corte de caja es contar el efectivo al cerrar y compararlo con lo que debería haber. Si cuadra, cierras tranquilo. Si no, sabes hoy cuánto falta y de qué turno, no a fin de mes.',
  corta:
    'Anota el fondo con que abriste, súmale las ventas en efectivo y los abonos de fiado que cobraste, réstale los gastos y retiros que salieron del cajón, y cuenta billetes y monedas. La diferencia entre lo contado y lo que debe haber es tu sobrante o tu faltante.',
  visCap:
    'Beto cerró su turno con $20 de menos. Con el corte por turno se sabe de quién fue y se ve si se repite.',
  pasosH2: '¿Cómo se hace el corte de caja?',
  pasos: [
    [
      'Empieza con un fondo fijo',
      'Abre cada turno con la misma cantidad en cambio, por ejemplo $500. Así el fondo no se confunde con lo que vendiste.',
    ],
    [
      'Deja fuera lo que no es efectivo',
      'Lo que te pagaron con tarjeta o transferencia no está en el cajón. En el corte sólo cuenta el efectivo.',
    ],
    [
      'Anota todo lo que sale del cajón',
      'El garrafón que pagaste, el cambio para el repartidor, los $1,000 que sacaste para el banco. Cada salida, con su nota.',
    ],
    [
      'Cuenta por billete y por moneda',
      'Primero billetes, de mayor a menor, luego monedas. Escribe cuántas piezas de cada uno: así recontar es fácil.',
    ],
    [
      'Compara y anota la diferencia',
      'Si falta o sobra, anótalo con el nombre de quien cerró. $20 una vez es un cambio mal dado; todos los días es un patrón.',
    ],
  ],
  errores: [
    [
      'Contar el fondo como si fuera venta.',
      'Aparta el fondo antes de contar. Lo que queda es lo del turno.',
    ],
    ['Pagar un gasto con el cajón y no anotarlo.', 'Cada salida lleva su nota, aunque sean $20.'],
    [
      'Un solo corte para dos turnos.',
      'Un corte por persona al cambiar de turno: si falta, sabes de quién.',
    ],
    ['Tapar el faltante con dinero tuyo.', 'Anótalo como faltante. Si se repite, lo vas a ver.'],
  ],
  xg: {
    h2: 'El corte de cada turno, sin sumar a mano',
    p: 'Al cerrar cuentas el efectivo y Xangarro te dice al momento si cuadra, si sobra o si falta, y de quién fue el turno. Las ventas, los gastos y los abonos ya van sumados.',
    img: '/assets/punto-de-venta/corte.webp',
    fondo: 'var(--green-soft)',
  },
  preguntas: [
    [
      '¿Cada cuándo se hace el corte de caja?',
      'Al cerrar cada turno. Si sólo hay un turno, una vez al día. Si dos personas usan la misma caja, un corte por persona.',
    ],
    [
      '¿Qué es un corte parcial y un corte final?',
      'El corte parcial lo haces a media jornada para ver cómo vas, sin cerrar el turno. El corte final es el del cierre: cuentas, comparas y el turno queda cerrado.',
    ],
    [
      '¿Qué hago si me falta dinero en el corte?',
      'Recuenta una vez y compara la cantidad con las pistas de arriba. Si no aparece, anótalo como faltante del turno. No lo repongas de tu bolsa: si se repite, necesitas verlo.',
    ],
    [
      '¿Las ventas con tarjeta van en el corte de caja?',
      'En el conteo del cajón, no, porque ese dinero no está ahí. Revísalas aparte: el total con tarjeta de tu registro debe ser igual al cierre de tu terminal.',
    ],
  ],
  calc: 'equilibrio',
  toc: [
    ['La respuesta corta', 'respuesta'],
    ['Cómo se hace, paso a paso', 'pasos'],
    ['El formato para imprimir', 'formato'],
    ['Ejemplo: un día con dos turnos', 'dia'],
    ['¿Qué te dice la diferencia?', 'diferencia'],
    ['Los errores que más cuestan', 'errores'],
    ['Preguntas frecuentes', 'preguntas'],
  ],
};
