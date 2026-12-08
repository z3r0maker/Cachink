/** /llms.txt — the short product summary, in the llms.txt convention. */
import { resumenApps } from '../../landing/tiendas.js';
import { DEFINICION, NOMBRE_ORIGEN } from '../../landing/empresa.js';
import { PLANES_NOTAS, planesResumen } from './planes-text.js';

export function buildLlmsTxt(siteUrl) {
  return `# Xangarro

> Especificación completa del producto: ${siteUrl}/llms-full.txt

> ${DEFINICION}

${NOMBRE_ORIGEN} Sirve a tiendas de abarrotes, fondas, panaderías, cafeterías, papelerías, talleres y cualquier negocio que maneje caja diaria. Permite registrar ventas y egresos en segundos (desde el navegador o desde la app del equipo), ver el estado del negocio en tiempo real y compartir estados financieros con un contador. Don Cuentas, el asesor, revisa las ventas, gastos e inventario todos los días a partir de los registros del negocio, y cada fin de mes entrega una revisión con IA.

## Para quién es

- Dueños de tiendas de abarrotes, fondas, panaderías, cafeterías y pequeños negocios
- Emprendedores que manejan caja en efectivo, transferencias o pagos digitales
- Negocios que quieren llevar el control financiero sin hojas de Excel ni software complejo

## Cómo funciona

1. **Captura**: registra cada venta o egreso del día en menos de 3 segundos
2. **Ve**: ventas de hoy, del mes, efectivo en caja. Actualizado al instante
3. **Decide**: KPIs para dueños, estados financieros para tu contador, Don Cuentas como asesor

## Características principales

- Punto de venta: cobra en efectivo, tarjeta, transferencia (SPEI) o fiado
- Registro de ingresos y egresos con categorías y métodos de pago
- Corte de caja por turno, inventario y fiado
- Vista de caja diaria y mensual
- Captura sin internet: tu negocio sigue aunque se vaya el internet
- Estados financieros exportables para contadores
- Portal web y caja en el navegador hoy; ${resumenApps()}

## Planes

${planesResumen()}
${PLANES_NOTAS.slice(1, 3)
  .map((n) => `- ${n}`)
  .join('\n')}

## Recursos

- Guías: ${siteUrl}/recursos/
- Acerca de (quiénes somos, Zapopan, Jalisco): ${siteUrl}/acerca/
- Aviso de privacidad: ${siteUrl}/privacidad/
- Términos y condiciones: ${siteUrl}/terminos/

## Información de contacto

- Sitio web: ${siteUrl}
- Crear cuenta: https://app.xangarro.mx/signup
- Correo: hola@xangarro.mx
- País: México
- Idioma: Español (México)
`;
}
