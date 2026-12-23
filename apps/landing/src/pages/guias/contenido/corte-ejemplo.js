/**
 * The corte guide's worked day and its clues, as the canvas board
 * «GrGuiaCorte» draws them. Beto's shift is also the guide's main picture.
 */
const filas = (ventas, abonos, gastos, retiros) => [
  ['FONDO INICIAL', '$500.00'],
  ['+ VENTAS EN EFECTIVO', ventas],
  ['+ ABONOS DE FIADO', abonos],
  ['− GASTOS DE LA CAJA', gastos],
  ['− RETIROS', retiros],
];

export const BETO = {
  quien: 'Beto',
  filas: filas('$3,420.00', '$150.00', '$280.00', '$1,000.00'),
  debe: '$2,790.00',
  contado: '$2,770.00',
  falta: '$20.00',
  guarda: '$2,270',
};

const LUPE = {
  quien: 'Lupe',
  filas: filas('$4,360.00', '$200.00', '$90.00', '$2,000.00'),
  debe: '$2,970.00',
  contado: '$2,970.00',
  falta: null,
  guarda: '$2,470',
};

export const DIA = [BETO, LUPE];

/** `[what happens, an example amount, what it matches, where to look]`. */
export const PISTAS = [
  [
    'FALTAN',
    '$85',
    'Justo lo de una venta',
    'Busca un cobro con tarjeta o transferencia que quedó como efectivo.',
  ],
  [
    'SOBRAN',
    '$85',
    'Justo lo de una venta',
    'Busca una venta sin registrar, o una en efectivo que quedó como tarjeta.',
  ],
  ['FALTAN', '$200', 'Una cantidad cerrada', 'Busca un retiro o un pago a proveedor sin nota.'],
  [
    'SOBRAN',
    '$500',
    'Justo lo del fondo',
    'Contaste el fondo, pero no lo sumaste a lo que debe haber.',
  ],
  ['FALTAN', '$280', 'El doble de un gasto de $140', 'Ese gasto se sumó en lugar de restarse.'],
  [
    'FALTAN',
    '$90',
    'Se divide exacto entre 9',
    'Dos números volteados: anotaste $540 y eran $450.',
  ],
  ['FALTAN', '$3', 'Unos pesos', 'Un cambio mal dado. Una vez no es nada; diario, sí.'],
];
