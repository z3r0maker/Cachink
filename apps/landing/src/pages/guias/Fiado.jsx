/** /recursos/fiado/ (L-12): the fiado guide. */
import { FIADO } from './contenido/fiado.js';
import { Guia } from './Guia.jsx';
import { VisFiado } from './VisFiado.jsx';

export default function Fiado() {
  return <Guia g={FIADO} visual={<VisFiado />} />;
}
