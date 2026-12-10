/**
 * /punto-de-venta/papelerias/ (L-12), as the canvas board «GrGiroPapelerias»
 * words it. Copies are a servicio (no stock); Xangarro issues no invoices,
 * and the page says so in its questions.
 */
import { SLUGS_GIRO } from './rutas.js';

export const PAPELERIAS = {
  slug: SLUGS_GIRO.papelerias,
  giro: 'papeleria',
  miga: 'Papelerías',
  title: 'Punto de venta gratis para papelerías · Xangarro',
  descripcion:
    'Punto de venta gratis para papelerías: cobra copias e impresiones como servicio, escanea los útiles y sabe qué surtir antes del regreso a clases.',
  pill: 'Punto de venta para papelerías',
  h1: ['El punto de venta para tu papelería,', 'gratis.'],
  lead: 'Cobra los útiles con la cámara de tu teléfono y las copias e impresiones con un botón, sin llevarles inventario. Sabe qué se te está acabando antes del regreso a clases.',
  tarjetasH2: 'Lo que pide una papelería',
  tarjetas: [
    [
      'copias',
      'var(--yellow-soft)',
      'Copias e impresiones',
      'Das de alta «Copia b/n» o «Impresión a color» como servicio: se cobran igual que un producto y no te piden existencias.',
    ],
    [
      'barcode',
      'var(--blue-soft)',
      'Escanea los útiles',
      'Cuadernos, plumas y pegamentos traen código de barras: lo lees con la cámara del teléfono y entra a la cuenta.',
    ],
    [
      'buscar',
      'var(--green-soft)',
      'Cientos de cosas chiquitas',
      'Buscas por nombre en lugar de memorizar precios, y cada producto lleva su ícono y su color para encontrarlo rápido.',
    ],
    [
      'libreta',
      'var(--red-soft)',
      'Lo que te deben',
      'Maestros y vecinos que pagan después: al cobrar eliges Fiado y el cliente, y cada abono baja la cuenta más vieja.',
    ],
  ],
  especial: {
    etiqueta: 'REGRESO A CLASES',
    h2: 'Surte antes de que te pidan la lista',
    texto:
      'Cada producto lleva un mínimo. Al cerrar el día ves lo que quedó por debajo, y llegas a agosto con los cuadernos en el anaquel y no en el pedido.',
    puntos: [
      'Lo que llega lo anotas en «Llegó mercancía».',
      'Las copias no cuentan: son servicio.',
      'Lo roto o maltratado sale como merma.',
    ],
    panel: 'POR DEBAJO DE TU MÍNIMO',
    filas: [
      ['Cuaderno profesional 100 h', 'Mínimo 20', 'quedan 6', true],
      ['Lápiz del 2', 'Mínimo 50', 'quedan 18'],
      ['Pegamento en barra', 'Mínimo 10', 'quedan 3'],
      ['Hojas blancas, paquete', 'Mínimo 5', 'quedan 2'],
    ],
    nota: 'La lista sale sola al cerrar el día, sin contar el anaquel.',
  },
  relacionados: ['inventario', 'corte', 'margen'],
  preguntas: [
    [
      '¿Cómo cobro 20 copias?',
      'Tocas «Copia b/n» y cambias la cantidad a 20. En la cuenta queda 20 × $1.00, y en tus números como servicio.',
    ],
    [
      '¿Necesito un lector de código de barras?',
      'No. La cámara de tu teléfono lee el código de los útiles y los pone en la cuenta.',
    ],
    [
      '¿Xangarro hace facturas?',
      'No. Lleva tu caja, tu inventario y tus números, pero no timbra facturas. Si una escuela te la pide, la haces en tu sistema de facturación de siempre.',
    ],
    [
      '¿Qué pasa si se va el internet?',
      'Sigues cobrando. Las ventas se guardan en tu teléfono o PC y se suben solas cuando vuelve la señal.',
    ],
  ],
};
