/** /recursos/precio-de-venta/ (L-12): the precio guide, with worked costs and the live calculator. */
import { PRECIO } from './contenido/precio.js';
import { CostoReventa, CostoTanda, CuandoSube } from './EjPrecio.jsx';
import { Guia } from './Guia.jsx';
import { CalcPrecio, VisPrecio } from './VisPrecio.jsx';

export default function PrecioDeVenta() {
  const extra = (
    <>
      <CostoReventa />
      <CostoTanda />
      <CuandoSube />
      <CalcPrecio />
    </>
  );
  return <Guia g={PRECIO} visual={<VisPrecio />} extra={extra} />;
}
