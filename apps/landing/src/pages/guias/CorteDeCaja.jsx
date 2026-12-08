/** /recursos/corte-de-caja/ (L-12): the corte guide, with its printable sheet. */
import { CORTE } from './contenido/corte.js';
import { Guia } from './Guia.jsx';
import { Descarga, VisCorte } from './VisCorte.jsx';

export default function CorteDeCaja() {
  return <Guia g={CORTE} visual={<VisCorte />} extra={<Descarga />} />;
}
