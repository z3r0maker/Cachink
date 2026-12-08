/**
 * /punto-de-venta/ (L-12), as the canvas board «GrPagina» words it: the five
 * kinds of business the hero switches between, the four cards, the questions
 * and the share card. routes.js, the llms files and the page read this;
 * the icons are in iconos.js.
 */
export const PUNTO_DE_VENTA = {
  slug: 'punto-de-venta',
  path: '/punto-de-venta/',
  nombre: 'Punto de venta gratis',
  titulo: 'El punto de venta para lo que tú vendes, gratis.',
  h1: ['El punto de venta para lo que tú vendes,', 'gratis.'],
  descripcion:
    'Punto de venta gratis para tiendas, comida, papelerías y servicios en México: cobra en tu teléfono o PC, aunque se vaya el internet.',
  // A no-break space keeps «internet.» from sitting alone on the card's last line.
  ogSub: 'Cobra en tu teléfono o PC, aunque se vaya el internet.',
  ogFondo: '#d6fff4',
  liga: 'xangarro.mx/punto-de-venta',
};

/* The tiles' tints. */
const ROJO = 'var(--red-soft)';
const AZUL = 'var(--blue-soft)';
const AMARILLO = 'var(--yellow-soft)';
const VERDE = 'var(--green-soft)';
const NARANJA = '#ffe8d6';

export const GIROS = {
  tienda: {
    label: 'Tienda',
    negocio: 'TIENDA LUPITA',
    cajero: 'Lupita',
    ini: 'LP',
    total: '$91.00',
    antes: '$6,214',
    despues: '$6,305',
    previas: ['$56.00', '$18.00'],
    don: 'Al cerrar el día te digo qué se te está acabando.',
    productos: [
      ['Refresco 600 ml', '$22.00', 'botella', ROJO],
      ['Bolillo', '$3.00', 'pan', NARANJA],
      ['Leche 1 L', '$29.00', 'leche', AZUL],
      ['Huevo', '$48.00', 'huevo', AMARILLO],
      ['Botana', '$20.00', 'botana', NARANJA],
      ['Jabón', '$26.00', 'jabon', VERDE],
    ],
    cuenta: [
      ['2 × Refresco 600 ml', '$44.00'],
      ['6 × Bolillo', '$18.00'],
      ['1 × Leche 1 L', '$29.00'],
    ],
  },
  comida: {
    label: 'Comida',
    negocio: 'TAQUERÍA EL BETO',
    cajero: 'Beto',
    ini: 'BR',
    total: '$107.00',
    antes: '$8,420',
    despues: '$8,527',
    previas: ['$87.00', '$44.00'],
    don: 'Hoy ya pasaste lo mínimo para no perder. Lo demás es ganancia.',
    productos: [
      ['Taco al pastor', '$22.00', 'res', NARANJA],
      ['Gringa', '$65.00', 'gringa', AMARILLO],
      ['Horchata', '$20.00', 'vaso', AZUL],
      ['Quesadilla', '$35.00', 'quesadilla', ROJO],
      ['Comida corrida', '$95.00', 'plato', VERDE],
      ['Refresco', '$25.00', 'botella', ROJO],
    ],
    cuenta: [
      ['1 × Taco al pastor', '$22.00'],
      ['1 × Gringa', '$65.00'],
      ['1 × Horchata', '$20.00'],
    ],
  },
  cafe: {
    label: 'Café',
    negocio: 'CAFÉ SOFI',
    cajero: 'Sofi',
    ini: 'SM',
    total: '$134.00',
    antes: '$4,980',
    despues: '$5,114',
    previas: ['$90.00', '$52.00'],
    don: 'Esta semana el capuchino es lo que más vendes.',
    productos: [
      ['Americano', '$38.00', 'cafe', NARANJA],
      ['Capuchino', '$52.00', 'cafe', AMARILLO],
      ['Concha', '$22.00', 'croissant', ROJO],
      ['Té', '$35.00', 'hoja', VERDE],
      ['Frappé', '$65.00', 'frappe', AZUL],
      ['Galleta', '$18.00', 'galleta', NARANJA],
    ],
    cuenta: [
      ['1 × Americano', '$38.00'],
      ['1 × Capuchino', '$52.00'],
      ['2 × Concha', '$44.00'],
    ],
  },
  papeleria: {
    label: 'Papelería',
    negocio: 'PAPELERÍA MARI',
    cajero: 'Mari',
    ini: 'MG',
    total: '$128.00',
    antes: '$3,512',
    despues: '$3,640',
    previas: ['$45.00', '$12.00'],
    don: 'Las copias van como servicio: no te piden inventario.',
    productos: [
      ['Cuaderno', '$45.00', 'cuaderno', AZUL],
      ['Copia b/n', '$1.00', 'copias', 'var(--offwhite)'],
      ['Lápiz', '$6.00', 'papeleria', AMARILLO],
      ['Impresión', '$8.00', 'impresora', ROJO],
      ['Pegamento', '$18.00', 'pegamento', VERDE],
      ['Hojas', '$95.00', 'hojas', NARANJA],
    ],
    cuenta: [
      ['2 × Cuaderno', '$90.00'],
      ['20 × Copia b/n', '$20.00'],
      ['3 × Lápiz', '$18.00'],
    ],
  },
  servicios: {
    label: 'Servicios',
    negocio: 'TALLER TOÑO',
    cajero: 'Toño',
    ini: 'TR',
    total: '$450.00',
    antes: '$7,150',
    despues: '$7,600',
    previas: ['$150.00', '$250.00'],
    don: 'Tus servicios se cobran igual que un producto.',
    productos: [
      ['Corte', '$150.00', 'servicios', ROJO],
      ['Reparación', '$250.00', 'llave', AZUL],
      ['Lavado', '$50.00', 'gota', VERDE],
      ['Refacción', '$180.00', 'engrane', AMARILLO],
      ['Revisión', '$120.00', 'tabla', NARANJA],
      ['Envío', '$60.00', 'camion', AZUL],
    ],
    cuenta: [
      ['1 × Corte', '$150.00'],
      ['1 × Reparación', '$250.00'],
      ['1 × Lavado', '$50.00'],
    ],
  },
};

/** The strip under the hero. */
export const NEGOCIOS = [
  'Tiendas de la esquina',
  'Fondas',
  'Taquerías',
  'Cafeterías',
  'Papelerías',
  'Estéticas y barberías',
  'Talleres',
  'Ferreterías',
  'Panaderías',
  'Puestos del tianguis',
  'Boutiques',
  'Lavanderías',
];

/** «Lo que hace por ti en el mostrador»: [drawing, tint, title, text]. */
export const TARJETAS = [
  [
    'cobrar',
    AMARILLO,
    'Cobra en tres toques',
    'Lo que vendes en botones grandes, con su ícono. O escanea el código de barras con la cámara del teléfono.',
  ],
  [
    'fiado',
    ROJO,
    'El fiado, sin libreta',
    'Quién te debe, desde cuándo y cuánto. Cada abono baja la cuenta más vieja primero.',
  ],
  [
    'corte',
    VERDE,
    'El corte de cada turno',
    'Al cerrar cuentas el efectivo y ves al momento si sobra o falta, y de quién fue el turno.',
  ],
  [
    'sinred',
    AZUL,
    'Se va el internet y sigues',
    'Las ventas se guardan en tu teléfono o PC y se suben solas cuando vuelve la señal.',
  ],
];

/**
 * Each kind of business: who is at the caja, the sale the loop rings up and
 * the two before it, the day's total before and after it, what Don says,
 * the six product tiles [name, price, icon, tint] and the three lines sold.
 * The prices are the board's sample shop, shown as the mock of a caja.
 */
export const PREGUNTAS = [
  [
    '¿Sirve para mi negocio?',
    'Si cobras en un mostrador, sí. Das de alta tus productos o servicios con su precio y Xangarro lleva la caja, el inventario y tus números, igual para una tienda, una fonda o una estética.',
  ],
  [
    '¿Necesito comprar una terminal o una computadora?',
    'No. Funciona en el teléfono, la tablet o la computadora que ya tienes. Si cobras con tarjeta, sigue con tu terminal de siempre y anota en Xangarro que te pagaron así.',
  ],
  [
    '¿Qué pasa si se va el internet?',
    'Sigues cobrando. Las ventas se guardan en tu teléfono o PC y se suben solas cuando vuelve la señal.',
  ],
];
