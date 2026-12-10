/**
 * /punto-de-venta/abarrotes/ (L-12), as the canvas board «GrGiroAbarrotes»
 * words it. A sale's quantity is a whole number, so what is weighed is sold
 * in presentations; the page says so instead of promising sale by weight.
 */
import { SLUGS_GIRO } from './rutas.js';

export const ABARROTES = {
  slug: SLUGS_GIRO.abarrotes,
  giro: 'tienda',
  miga: 'Tiendas de abarrotes',
  title: 'Punto de venta gratis para tienda de abarrotes · Xangarro',
  descripcion:
    'Punto de venta gratis para tiendas de abarrotes: escanea con la cámara, lleva el fiado, el inventario y el corte de cada turno, aunque se vaya el internet.',
  pill: 'Punto de venta para abarrotes',
  h1: ['El punto de venta para tu tienda de abarrotes,', 'gratis.'],
  lead: 'Cobra con el teléfono o la computadora que ya tienes: escanea el código de barras o toca el botón del producto. Lleva el fiado de la colonia, el corte de cada turno y lo que se te está acabando, aunque se vaya el internet.',
  tarjetasH2: 'Lo que pide una tienda de abarrotes',
  tarjetas: [
    [
      'barcode',
      'var(--yellow-soft)',
      'Escanea o toca',
      'El refresco, las galletas y el jabón traen código de barras: lo lees con la cámara del teléfono. El bolillo y el huevo van en botones grandes con su ícono.',
    ],
    [
      'libreta',
      'var(--red-soft)',
      'El fiado de la colonia',
      'Al cobrar eliges Fiado y el cliente. Ves quién te debe, cuánto y desde cuándo, y cada abono baja primero la cuenta más vieja.',
    ],
    [
      'caja',
      'var(--green-soft)',
      'Lo que se te está acabando',
      'Lo que llega lo anotas en «Llegó mercancía» y cada venta lo descuenta. Al cerrar el día ves qué quedó por debajo de tu mínimo, antes de ir a surtir.',
    ],
    [
      'reloj',
      'var(--blue-soft)',
      'El corte de cada turno',
      'Si alguien te ayuda en la tarde, cada quien abre su turno. Al cerrar cuentas el efectivo y ves si sobra o falta, y de qué turno fue.',
    ],
  ],
  especial: {
    etiqueta: 'LO SUELTO',
    h2: '¿Y lo que vendes por kilo?',
    texto:
      'Hoy Xangarro cobra por pieza o por paquete. Lo que pesas en la báscula lo das de alta en las presentaciones que más vendes, cada una con su precio y su botón.',
    puntos: [
      'Sigue con tu báscula de siempre.',
      'Cada presentación descuenta su propio inventario.',
      'Ves cuál se vende más: el cuarto o el medio.',
    ],
    panel: 'ASÍ QUEDAN EN TU CAJA',
    // [name, how it is rung up, price, highlighted]
    filas: [
      ['Queso Oaxaca ¼ kg', 'Botón', '$45.00'],
      ['Queso Oaxaca ½ kg', 'Botón', '$88.00'],
      ['Jamón 200 g', 'Botón', '$38.00'],
      ['Frijol 1 kg', 'Código de barras', '$34.00'],
      ['Huevo 1 kg', 'Botón', '$48.00'],
    ],
    nota: 'Cinco botones en lugar de calcular el precio de cada pesada.',
  },
  relacionados: ['fiado', 'inventario', 'margen'],
  preguntas: [
    [
      '¿Necesito comprar un lector de código de barras?',
      'No. La cámara de tu teléfono lee el código de barras del producto y lo pone en la cuenta.',
    ],
    [
      '¿Puedo vender a granel?',
      'Por pieza o por paquete: da de alta las presentaciones que más vendes, como «Queso ¼ kg» o «Frijol 1 kg», cada una con su precio.',
    ],
    [
      '¿Cómo llevo el fiado?',
      'Al cobrar eliges Fiado y el cliente. Xangarro lleva cuánto debe y desde cuándo, y cada abono baja la cuenta más vieja primero.',
    ],
    [
      '¿Qué pasa si se va el internet?',
      'Sigues cobrando. Las ventas se guardan en tu teléfono o PC y se suben solas cuando vuelve la señal.',
    ],
  ],
};
