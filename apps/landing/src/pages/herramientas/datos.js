/**
 * The two free calculators (L-12), as the canvas board «GrCalculadora» words
 * them: each one's path, its page copy, its share card and its questions.
 * routes.js, the llms files and the pages all read this one list.
 */
import { VIDEO_EQUILIBRIO } from './video-equilibrio.js';

export const HERRAMIENTAS = {
  equilibrio: {
    slug: 'punto-de-equilibrio',
    nombre: 'Calculadora de punto de equilibrio',
    titulo: '¿Cuánto tengo que vender para no perder?',
    h1: ['¿Cuánto tengo que vender', 'para no perder?'],
    lead: 'Calculadora de punto de equilibrio. Mueve las barras con los números de tu negocio y mira cuánto tienes que vender, y desde qué día del mes empiezas a ganar.',
    ogSub: 'Calculadora de punto de equilibrio. Gratis y sin cuenta.',
    descripcion:
      'Calcula gratis cuánto tienes que vender al mes y al día para pagar tus gastos, y desde qué día del mes empiezas a ganar. Sin cuenta.',
    ogFondo: '#fffbcc',
    video: VIDEO_EQUILIBRIO,
    preguntas: [
      [
        '¿Qué es el punto de equilibrio?',
        'Es lo que tienes que vender para pagar todos tus gastos sin ganar ni perder. Arriba de esa cifra empiezas a ganar.',
      ],
      [
        '¿Qué cuenta como gasto fijo?',
        'Lo que pagas aunque no vendas nada: renta, luz, internet, sueldos fijos. La mercancía no, porque sube y baja con lo que vendes.',
      ],
      [
        '¿Y si cada producto me deja distinto?',
        'Usa un promedio de lo que te cuesta lo que vendes. Xangarro lo saca solo con tus ventas reales.',
      ],
    ],
  },
  precio: {
    slug: 'precio-y-margen',
    nombre: 'Calculadora de precio y margen',
    titulo: '¿A cuánto lo vendo para ganarle?',
    h1: ['¿A cuánto lo vendo', 'para ganarle?'],
    lead: 'Calculadora de precio y margen. Pon lo que te cuesta y lo que quieres que te quede, y te damos el precio de mostrador.',
    ogSub: 'Calculadora de precio y margen. Gratis y sin cuenta.',
    descripcion:
      'Calcula gratis el precio de venta que te deja el margen que quieres, redondeado al medio peso, y por qué sumarle el porcentaje al costo te deja menos.',
    ogFondo: '#ffe8d6',
    preguntas: [
      [
        '¿Margen y ganancia son lo mismo?',
        'El margen es la parte del precio que te queda. Si vendes en $100 y te costó $70, tu margen es 30 %.',
      ],
      [
        '¿Por qué no sumarle el 30 % al costo?',
        'Porque te queda menos: a $12 más 30 % lo vendes en $15.60 y te quedan $3.60, que es 23 % del precio.',
      ],
      [
        '¿Por qué redondear al medio peso?',
        'Porque se cobra y se da cambio más fácil. Redondear hacia arriba nunca te baja el margen.',
      ],
    ],
  },
};

export const LISTA_HERRAMIENTAS = Object.values(HERRAMIENTAS);

export const herramientaPath = (slug) => `/herramientas/${slug}/`;
