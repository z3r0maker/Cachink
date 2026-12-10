/**
 * The report's date windows (L-14): the last 28 days and the 28 before.
 * Search Console's figures settle about three days late, so the window ends
 * three days before today.
 */
const DIA = 86_400_000;
const VENTANA = 28;
const RETRASO = 3;

/** YYYY-MM-DD for a timestamp in ms. */
export const fecha = (ms) => new Date(ms).toISOString().slice(0, 10);

/** `{ ahora, antes }`, each `{ desde, hasta }` in YYYY-MM-DD. */
export function ventanas(hoy) {
  const hasta = hoy - RETRASO * DIA;
  const desde = hasta - (VENTANA - 1) * DIA;
  const antesHasta = desde - DIA;
  return {
    ahora: { desde: fecha(desde), hasta: fecha(hasta) },
    antes: { desde: fecha(antesHasta - (VENTANA - 1) * DIA), hasta: fecha(antesHasta) },
  };
}
