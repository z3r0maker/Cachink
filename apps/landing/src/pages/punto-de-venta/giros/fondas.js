/**
 * /punto-de-venta/fondas-y-taquerias/ (L-12), as the canvas board
 * «GrGiroFondas» words it. Xangarro has no tables or kitchen orders; the
 * page says so in its questions.
 */
import { SLUGS_GIRO } from './rutas.js';

export const FONDAS = {
  slug: SLUGS_GIRO.fondas,
  giro: 'comida',
  miga: 'Fondas y taquerías',
  title: 'Punto de venta gratis para fondas y taquerías · Xangarro',
  descripcion:
    'Punto de venta gratis para fondas y taquerías: cobra tu menú en tres toques, anota lo del mercado y sabe cuántas comidas vender para no perder.',
  pill: 'Punto de venta para fondas',
  h1: ['El punto de venta para tu fonda o taquería,', 'gratis.'],
  lead: 'Cobra la comida corrida, los tacos y las aguas en tres toques desde el teléfono o la tablet. Anota lo que gastas en el mercado, cierra la caja de cada turno y sabe cuántas comidas tienes que vender para no perder.',
  tarjetasH2: 'Lo que pide una fonda o taquería',
  tarjetas: [
    [
      'plato',
      'var(--yellow-soft)',
      'Tu menú en botones',
      'Comida corrida, tacos por pieza, gringas y aguas: cada platillo con su precio y su ícono. Tres toques y cobras, aunque haya fila.',
    ],
    [
      'bolsa',
      'var(--red-soft)',
      'Lo del mercado, anotado',
      'La carne, las tortillas y el gas van como gastos del día, con la foto del ticket si la tienes. Al final del mes ves en qué se fue el dinero.',
    ],
    [
      'grafica',
      'var(--green-soft)',
      'Cuánto te deja cada plato',
      'Con el costo de cada platillo ves cuánto te deja y qué es lo que más vendes en la semana.',
    ],
    [
      'sinred',
      'var(--blue-soft)',
      'Se va la señal y sigues',
      'En el mercado o en la esquina, las ventas se guardan en tu teléfono y se suben solas cuando vuelve la señal.',
    ],
  ],
  especial: {
    etiqueta: 'LA CUENTA DEL DÍA',
    h2: '¿Cuántas comidas tienes que vender hoy?',
    texto:
      'Tus gastos del mes se pagan con lo que te deja cada plato, no con lo que cobras. Divide los gastos entre el margen y sabrás cuánto vender para no perder.',
    puntos: [
      'En Xangarro lo ves en tus estados, en «Para no perder».',
      'Si sube la carne, la meta sube sola.',
      'Pruébalo con tus números en la calculadora.',
    ],
    panel: 'LA FONDA DE BETO',
    // $26,000 ÷ (50/95) = $49,400 a month; ÷ 26 days = $1,900 = 20 × $95.
    filas: [
      ['Gastos del mes', 'Renta, gas, luz y sueldo', '$26,000.00'],
      ['Comida corrida', 'Precio $95, costo $45', 'te deja $50'],
      ['Para no perder, al mes', '$26,000 entre 50 de cada 95', '$49,400.00'],
      ['Al día, abriendo 26 días', '20 comidas corridas', '$1,900.00', true],
    ],
    nota: 'Arriba de 20 comidas al día, cada plato ya es ganancia.',
  },
  relacionados: ['equilibrio', 'corte', 'precio'],
  preguntas: [
    [
      '¿Sirve para mesas y comandas?',
      'No lleva mesas ni comandas a la cocina. Cobras cuando el cliente paga, en el mostrador o al terminar, y cada venta queda en la caja del turno.',
    ],
    [
      '¿Puedo cobrar con tarjeta o transferencia?',
      'Sí. Al cobrar eliges efectivo, tarjeta o transferencia. La tarjeta la sigues pasando en tu terminal de siempre.',
    ],
    [
      '¿Cuántas comidas tengo que vender para no perder?',
      'Divide tus gastos del mes entre lo que te deja cada plato. La calculadora de punto de equilibrio lo hace con tus números, gratis.',
    ],
    [
      '¿Si alguien más cobra en la tarde?',
      'Cada quien abre su turno en la caja. En el corte ves cuánto cobró cada uno y si sobró o faltó efectivo.',
    ],
  ],
};
