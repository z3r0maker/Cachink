/** /recursos/precio-de-venta/, as the canvas board «GrGuiaPrecio» words it. */
export const PRECIO = {
  slug: 'precio-de-venta',
  crumb: 'Precio de venta',
  resumen: 'Divide, no sumes: el precio que sí te deja ganar.',
  h1: ['Cómo calcular el precio de venta', 'sin perder.'],
  lead: 'Para poner precio no basta con sumarle algo al costo. Tienes que saber cuánto te queda de cada venta y si eso alcanza para pagar los gastos del mes.',
  corta:
    'Divide el costo entre 1 menos el margen que quieres. Si algo te cuesta $14 y quieres que te quede el 20 % del precio, el precio es 14 ÷ 0.80 = $17.50. Sumarle el 20 % al costo da $16.80, y ahí sólo te queda el 16.7 %.',
  visCap:
    'Sumarle el 20 % al costo parece lo mismo que ganar el 20 %, y no lo es. En cada pieza se van 70 centavos.',
  pasosH2: '¿Cómo se calcula el precio de venta?',
  pasos: [
    [
      'Saca el costo real',
      'Lo que pagaste, más lo que te costó traerlo. Si compras una caja de 24 en $312, cada pieza te cuesta $13.',
    ],
    [
      'Elige cuánto quieres que te quede',
      'Es el margen: la parte del precio que es tuya. No todos los productos llevan el mismo.',
    ],
    ['Divide, no sumes', 'Precio = costo ÷ (1 − margen). Con 20 %, divides entre 0.80.'],
    [
      'Redondea hacia arriba',
      'A un precio fácil de cobrar: $17.50, no $17.43. Redondear hacia arriba nunca te quita margen.',
    ],
    [
      'Revisa contra tus gastos',
      'Un buen margen no sirve si no vendes lo suficiente. La calculadora de punto de equilibrio te dice cuánto tienes que vender al día.',
    ],
  ],
  errores: [
    ['Sumarle el porcentaje al costo.', 'Divide el costo entre 1 menos el margen.'],
    ['Olvidar el flete y la merma en el costo.', 'Súmalos al costo antes de calcular el precio.'],
    ['Copiar el precio de la competencia.', 'Primero calcula con tu costo; luego compara.'],
    [
      'No subir el precio cuando sube el costo.',
      'Cada vez que cambie el costo, vuelve a calcular.',
    ],
  ],
  xg: {
    h2: 'Ve lo que ganaste, no sólo lo que vendiste',
    p: 'Das de alta el costo y el precio de cada producto, y el portal te muestra la utilidad del mes.',
    img: '/assets/guias/precio.webp',
    fondo: 'var(--peach)',
  },
  preguntas: [
    [
      '¿Cuál es la diferencia entre margen y markup?',
      'El margen es lo que te queda sobre el precio; el markup es lo que le sumas al costo. Un markup de 25 % da un margen de 20 %.',
    ],
    [
      '¿Qué margen le pongo?',
      'El que pague tus gastos con lo que vendes. Con tu margen, la calculadora de punto de equilibrio te dice cuánto vender al mes.',
    ],
    [
      '¿Cómo pongo precio si vendo por kilo?',
      'Igual, con el costo por kilo. Si el kilo de queso te cuesta $160 y quieres el 25 %, el kilo va en $213.50 redondeado.',
    ],
    [
      '¿Cuánto pierdo si hago un descuento?',
      'Más de lo que parece, porque sale completo de tu ganancia. En un producto de $17.50 que te cuesta $14, un 10 % de descuento lo deja en $15.75: ganabas $3.50 y ahora ganas $1.75. Diste el 10 % del precio y perdiste la mitad de la ganancia.',
    ],
  ],
  calc: 'equilibrio',
  toc: [
    ['La respuesta corta', 'respuesta'],
    ['Cómo se calcula, paso a paso', 'pasos'],
    ['El costo de lo que revendes', 'revendes'],
    ['El costo de lo que preparas', 'preparas'],
    ['Cuando te suben el costo', 'sube'],
    ['Calcúlalo con tu producto', 'calcula'],
    ['Los errores que más cuestan', 'errores'],
    ['Preguntas frecuentes', 'preguntas'],
  ],
};
