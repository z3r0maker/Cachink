/**
 * The fiado guide's picture: the same debt twice. A notebook with loose
 * amounts and doubts, and the clear account with dates, the payment and the
 * oldest debt.
 */
const LIBRETA = [
  'Doña Mary ....... 85',
  'Mary 120 (el lunes?)',
  'Toño 60, ya pagó??',
  'Mary dio 40',
  'Lupe 35 + 20 refresco',
  'Mary ...... 160',
];

const MOVIMIENTOS = [
  ['2 dic', 'Venta', '$85.00', 'Quedan $45.00 tras el abono'],
  ['5 dic', 'Venta', '$120.00', ''],
  ['8 dic', 'Venta', '$160.00', ''],
  ['9 dic', 'Abono', '−$40.00', 'Bajó la cuenta del 2 dic'],
];

export function VisFiado() {
  return (
    <div className="gu-vf">
      <div className="gu-vf-col">
        <span className="gu-lbl gu-gris">LA LIBRETA</span>
        <div
          className="gu-libreta"
          role="img"
          aria-label="Una libreta de fiado con montos sueltos, sin fechas y con dudas"
        >
          {LIBRETA.map((r) => (
            <span key={r}>{r}</span>
          ))}
        </div>
        <p className="gu-vf-duda">¿Cuánto debe Mary? ¿Desde cuándo? ¿Los 40 eran de qué?</p>
      </div>
      <div className="gu-vf-col">
        <span className="gu-lbl gu-gris">LA CUENTA CLARA</span>
        <div className="gu-cuenta">
          <div className="gu-cuenta-cab">
            <span className="gu-cliente">
              <span className="gu-avatar" aria-hidden="true">
                DM
              </span>
              <strong>Doña Mary</strong>
            </span>
            <span className="gu-debe">
              <span>DEBE</span>
              <strong className="mono">$325.00</strong>
            </span>
          </div>
          {MOVIMIENTOS.map(([f, t, m, n]) => (
            <div key={f} className="gu-mov">
              <span className="mono gu-gris">{f}</span>
              <span className="gu-mov-txt">
                <strong>{t}</strong>
                {n ? <span className="gu-gris">{n}</span> : null}
              </span>
              <strong className="mono">{m}</strong>
            </div>
          ))}
          <span className="gu-pill gu-pill-rosa">La más vieja: 2 dic, hace 7 días</span>
        </div>
      </div>
    </div>
  );
}
