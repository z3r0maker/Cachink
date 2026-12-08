/** /recursos/inventario/ (L-12): the inventario guide. */
import { INVENTARIO } from './contenido/inventario.js';
import { Guia } from './Guia.jsx';
import { VisInventario } from './VisInventario.jsx';

export default function Inventario() {
  return <Guia g={INVENTARIO} visual={<VisInventario />} />;
}
