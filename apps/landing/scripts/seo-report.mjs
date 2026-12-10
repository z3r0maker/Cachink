/**
 * `pnpm seo:report` (L-14): where xangarro.mx shows in Google for each target
 * search in objetivos.js, over the last 28 days of searches from Mexico,
 * against the 28 days before. Prints Markdown; redirect it to keep a copy.
 *
 * Search Console's figures settle about three days late, so the window ends
 * three days ago. Needs GSC_CREDENCIALES (apps/landing/seo/README.md);
 * GSC_PROPIEDAD overrides the property, sc-domain:xangarro.mx by default.
 */
import { evaluar } from '../seo/evaluar.js';
import { ErrorSeo, consultar, leerCredenciales, obtenerToken } from '../seo/gsc.js';
import { informe } from '../seo/informe.js';
import { OBJETIVOS } from '../seo/objetivos.js';

const DIA = 86_400_000;
const VENTANA = 28;
const RETRASO = 3;

const fecha = (ms) => new Date(ms).toISOString().slice(0, 10);

function ventanas(hoy) {
  const hasta = hoy - RETRASO * DIA;
  const desde = hasta - (VENTANA - 1) * DIA;
  const antesHasta = desde - DIA;
  return {
    ahora: { desde: fecha(desde), hasta: fecha(hasta) },
    antes: { desde: fecha(antesHasta - (VENTANA - 1) * DIA), hasta: fecha(antesHasta) },
  };
}

try {
  const propiedad = process.env.GSC_PROPIEDAD || 'sc-domain:xangarro.mx';
  const token = await obtenerToken(leerCredenciales(process.env));
  const hoy = Date.now();
  const { ahora, antes } = ventanas(hoy);
  const [filas, filasAntes] = await Promise.all([
    consultar(token, propiedad, ahora),
    consultar(token, propiedad, antes),
  ]);
  process.stdout.write(informe(evaluar(OBJETIVOS, filas, filasAntes, fecha(hoy)), ahora));
} catch (e) {
  if (!(e instanceof ErrorSeo)) throw e;
  console.error(`✗  ${e.message}`);
  process.exit(1);
}
