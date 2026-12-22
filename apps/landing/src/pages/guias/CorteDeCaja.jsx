/** /recursos/corte-de-caja/ (L-12): the corte guide, with its printable sheet and a worked day. */
import { CORTE } from './contenido/corte.js';
import { DiaDosTurnos, Pistas } from './EjCorte.jsx';
import { Guia } from './Guia.jsx';
import { Descarga, VisCorte } from './VisCorte.jsx';

export default function CorteDeCaja() {
  const extra = (
    <>
      <Descarga />
      <DiaDosTurnos />
      <Pistas />
    </>
  );
  return <Guia g={CORTE} visual={<VisCorte />} extra={extra} />;
}
