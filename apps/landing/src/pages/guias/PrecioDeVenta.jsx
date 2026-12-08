/** /recursos/precio-de-venta/ (L-12): the precio guide, with the live calculator. */
import { PRECIO } from './contenido/precio.js';
import { Guia } from './Guia.jsx';
import { CalcPrecio, VisPrecio } from './VisPrecio.jsx';

export default function PrecioDeVenta() {
  return <Guia g={PRECIO} visual={<VisPrecio />} extra={<CalcPrecio />} />;
}
