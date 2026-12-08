/**
 * FAQ_ITEMS — the single source of truth for the home page FAQ and the
 * FAQPage structured data (structured-data.js), so what search engines read
 * is exactly what visitors can open. Keep answers factual and specific: LLMs
 * cite verbatim phrasing.
 *
 * Three answers depend on what can be had today (ADR-165): the price, the
 * NIF statements and the CFDI line follow `COBRO_ABIERTO`, and the devices
 * answer follows the store links in `tiendas.js`.
 */
import { COBRO_ABIERTO } from './planes.js';
import { fraseApps } from './tiendas.js';

const CUESTA = COBRO_ABIERTO
  ? 'Xangarrito es gratis para siempre: 300 movimientos al mes, 50 productos y el dueño más 1 empleado. Xangarro cuesta $199 MXN al mes y Xangarrote $399 MXN al mes, más IVA, con más movimientos, productos y empleados, estados financieros NIF y Don Cuentas. El plan anual trae 2 meses gratis. Empiezas gratis y cambias de plan cuando quieras.'
  : 'Xangarrito es gratis para siempre: 300 movimientos al mes, 50 productos y el dueño más 1 empleado. Xangarro ($199 MXN al mes) y Xangarrote ($399 MXN al mes), más IVA, abren pronto, con más movimientos, productos y empleados, estados financieros NIF y Don Cuentas. Hoy empiezas gratis y te avisamos cuando puedas cambiar.';

const CONTADOR = COBRO_ABIERTO
  ? 'Sí. Con los planes de pago puedes exportar estados financieros en formato NIF (Normas de Información Financiera), el estándar que usan los contadores en México, y el informe mensual en PDF se genera con un toque. Puedes enviarlo por correo o WhatsApp directamente.'
  : 'Sí. Hoy, con Xangarrito, exportas tus ventas y gastos a Excel para compartirlos. Los planes de pago, que abren pronto, suman estados financieros en formato NIF (Normas de Información Financiera), el estándar que usan los contadores en México, y el informe mensual en PDF.';

const CFDI_BASE =
  'Xangarro se enfoca en el control de tu caja y tus estados financieros internos, no en emitir CFDI de tus ventas: si facturas, usa tu herramienta habitual y registra el movimiento en Xangarro para mantener tu caja cuadrada.';

export const FAQ_ITEMS = [
  {
    q: '¿Para quién es Xangarro?',
    a: 'Xangarro es para emprendedores y dueños de pequeños negocios en México: tiendas de abarrotes, fondas, panaderías, cafeterías, papelerías, talleres, consultorios y cualquier negocio que maneje caja diaria. Si llevas el control de ventas en una libreta o en tu cabeza, Xangarro está hecho para ti.',
  },
  {
    q: '¿Xangarro es un punto de venta?',
    a: 'Sí. Xangarro es un punto de venta gratis para negocios pequeños: tu equipo registra cada venta en efectivo, tarjeta (con tu terminal de siempre), transferencia o fiado, desde la computadora, la tablet o el teléfono, aunque se vaya el internet. Además lleva tu inventario, el corte de caja por turno y tus estados financieros.',
  },
  {
    q: '¿Cómo funciona Xangarro?',
    a: 'Registras cada venta o egreso en menos de 3 segundos: monto, concepto y método de pago, desde el navegador o desde la app de tu equipo. Xangarro calcula automáticamente tus ventas del día, del mes y el efectivo disponible en caja. Al final del mes puedes exportar un estado financiero completo para tu contador, sin necesidad de capturar nada extra.',
  },
  {
    q: '¿Funciona sin internet?',
    a: 'Sí. Tu negocio sigue aunque se vaya el internet: los dispositivos de tu equipo registran ventas y gastos sin conexión y todo se sincroniza automáticamente cuando la red vuelve. Ningún registro se pierde en el camino.',
  },
  {
    q: '¿Cuánto cuesta Xangarro?',
    a: CUESTA,
  },
  {
    q: '¿En qué dispositivos está disponible?',
    a: `El portal y la caja funcionan hoy en cualquier navegador: la computadora o la tableta de tu negocio, sin instalar nada. ${fraseApps()} Puedes crear tu cuenta desde ya en app.xangarro.mx.`,
  },
  {
    q: '¿Es una alternativa a Excel para llevar las cuentas del negocio?',
    a: 'Sí, y mucho más simple. Con Excel necesitas crear fórmulas, mantener hojas actualizadas y calcular totales a mano. Xangarro registra cada venta en segundos, calcula los totales automáticamente y genera reportes listos para tu contador, sin que tengas que saber de hojas de cálculo. Y si ya tienes tu catálogo en Excel, lo importas en unos clics.',
  },
  {
    q: '¿Puedo compartir los estados financieros con mi contador?',
    a: CONTADOR,
  },
  {
    q: '¿Quién es Don Cuentas?',
    a: 'Don Cuentas es el asesor de Xangarro. Cada día revisa tus ventas, gastos e inventario y te avisa qué subió, qué no se mueve y qué se ve raro, calculado a partir de tus registros. Y cada fin de mes te entrega tu revisión con IA: qué funcionó, qué no y qué precios ajustar.',
  },
  {
    q: '¿Xangarro maneja CFDI o facturación electrónica?',
    a: COBRO_ABIERTO
      ? `${CFDI_BASE} Tu propia suscripción a Xangarro, en cambio, sí se factura automáticamente con CFDI.`
      : CFDI_BASE,
  },
  {
    q: '¿Qué métodos de pago puedo registrar?',
    a: 'Puedes registrar ventas en efectivo, tarjeta de débito o crédito, transferencia bancaria (SPEI) y crédito (fiado) para tus clientes frecuentes. El formulario se adapta al giro de tu negocio: si solo cobras efectivo, los demás métodos no estorban.',
  },
  {
    q: '¿Mis datos están seguros? ¿Quién puede verlos?',
    a: 'Tus datos son tuyos y solo tuyos. Cada negocio ve únicamente su propia información, la sincronización viaja cifrada y los datos se guardan cifrados. Nunca se venden ni se comparten con terceros, y puedes exportarlos o eliminar tu cuenta cuando quieras.',
  },
  {
    q: '¿Cuánto tiempo toma aprender a usar Xangarro?',
    a: 'Menos de 5 minutos. Si sabes anotar en una libreta, sabes usar Xangarro. No necesitas conocimientos de contabilidad ni de tecnología. La mayoría de los usuarios registran su primera venta en los primeros 2 minutos.',
  },
  {
    q: '¿Puedo usarlo para varios negocios?',
    a: 'Cada negocio tiene su propia cuenta de Xangarro, con su caja, su inventario y su equipo separados, para que los números nunca se mezclen. Si administras varios negocios, creas una cuenta para cada uno.',
  },
  {
    q: '¿Por qué se llama Xangarro?',
    a: 'Viene de changarro, como le decimos en México al negocio pequeño: la tiendita, la fonda, el puesto de la esquina. Para esos negocios está hecho Xangarro. Sus tres planes siguen el mismo juego: Xangarrito, Xangarro y Xangarrote, del más chico al más grande.',
  },
  {
    q: '¿Xangarro reemplaza a un contador?',
    a: 'No, y tampoco pretende hacerlo. Xangarro te da visibilidad sobre tu caja diaria y te genera los estados financieros que tu contador necesita, pero no sustituye el asesoramiento fiscal profesional. Piénsalo como la herramienta que hace que las visitas a tu contador sean más rápidas y productivas.',
  },
  {
    q: '¿Cuándo estará disponible Xangarro?',
    a: 'Ya puedes crear tu cuenta gratis en app.xangarro.mx. Estamos abriendo la beta con los primeros negocios: entra, captura y exporta desde hoy; las apps móviles llegan próximamente.',
  },
];
