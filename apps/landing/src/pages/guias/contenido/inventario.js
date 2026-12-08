/** /recursos/inventario/, as the canvas board «GrGuiaInventario» words it. */
export const INVENTARIO = {
  slug: 'inventario',
  crumb: 'Inventario',
  resumen: 'Pieza, kilo y litro, sin contar la tienda entera.',
  h1: ['Cómo llevar el inventario de tu tienda', 'sin contar todo.'],
  lead: 'El inventario te dice qué tienes, qué se vende y qué se te va a acabar. No hace falta contar la tienda entera cada semana: registra lo que entra, deja que cada venta descuente y cuenta poco, pero seguido.',
  corta:
    'Da de alta cada producto con su unidad (pieza, kilo o litro), registra las entradas cuando llega la mercancía, deja que cada venta descuente, cuenta unos pocos productos cada semana y ponle a cada uno un mínimo para saber cuándo resurtir.',
  visCap:
    'Lo suelto se lleva por kilo o por litro. Y el conteo de la semana encontró un refresco que no se vendió: eso es merma.',
  pasosH2: '¿Cómo se lleva el inventario?',
  pasos: [
    [
      'Da de alta tus productos',
      'Nombre, precio, costo y unidad. Lo que vendes suelto va por kilo o por litro; lo demás, por pieza.',
    ],
    ['Cuenta todo una vez', 'Un día, antes de abrir, cuenta lo que hay. Es tu punto de partida.'],
    [
      'Registra cada entrada',
      'Cuando llega el proveedor, anota qué y cuánto. Si no registras la entrada, tu inventario cree que se acabó.',
    ],
    [
      'Cuenta poco y seguido',
      'Cada semana cuenta 10 o 15 productos: los que más vendes o los más caros. Si no cuadran, ahí está la merma.',
    ],
    [
      'Pon un mínimo a cada producto',
      'Cuando quedan menos de tu mínimo, va a la lista de compras. Así no te quedas sin lo que más se vende.',
    ],
  ],
  errores: [
    ['Contar todo una vez al año y nada más.', 'Además, cuenta 10 o 15 productos cada semana.'],
    [
      'Llevar por pieza lo que vendes por kilo.',
      'Lo suelto va por kilo o por litro, con decimales.',
    ],
    [
      'No anotar lo que llegó del proveedor.',
      'Registra la entrada el mismo día, con la nota en la mano.',
    ],
    ['No anotar la merma.', 'Lo caducado o roto sale como merma, no como venta.'],
  ],
  xg: {
    h2: 'Tu inventario se descuenta solo',
    p: 'Lo que llega lo anotas en «Llegó mercancía», cada venta descuenta lo que vendiste y lo roto o caducado va a «Se echó a perder o se dañó (merma)». Al cerrar el día ves qué quedó por debajo de tu mínimo.',
    img: '/assets/don/hola.webp',
    fondo: 'var(--yellow-soft)',
  },
  preguntas: [
    [
      '¿Cada cuándo se hace el inventario?',
      'El conteo completo, una o dos veces al año. El de unos pocos productos, cada semana.',
    ],
    [
      '¿Qué es la merma?',
      'Lo que sale sin venderse: caducó, se rompió o se perdió. Si no la anotas, tu inventario dice que tienes algo que ya no está.',
    ],
    [
      '¿Cómo sé qué resurtir?',
      'Con un mínimo por producto. Cuando quedan menos, va a la lista de compras.',
    ],
  ],
  calc: 'precio',
  toc: [
    ['La respuesta corta', 'respuesta'],
    ['Cómo se lleva, paso a paso', 'pasos'],
    ['Los errores que más cuestan', 'errores'],
    ['Preguntas frecuentes', 'preguntas'],
  ],
};
