/**
 * The inventario guide's picture: three products in their own unit, the
 * week's count that found one piece of merma, and the milk under its minimum.
 */
const UNIDADES = [
  ['Refresco 600 ml', 'POR PIEZA', '18 pzas', 'var(--red-soft)'],
  ['Queso Oaxaca', 'POR KILO', '2.350 kg', 'var(--yellow-soft)'],
  ['Aceite', 'POR LITRO', '6 L', 'var(--blue-soft)'],
];

const CUENTA = [
  ['Tenías', '24'],
  ['+ Entraron', '24'],
  ['− Vendiste', '30'],
  ['= Debe haber', '18'],
];

export function VisInventario() {
  return (
    <div className="gu-vi">
      <div className="gu-unidades">
        {UNIDADES.map(([nombre, unidad, queda, fondo]) => (
          <div key={nombre} className="gu-unidad">
            <span className="gu-chip" style={{ background: fondo }}>
              {unidad}
            </span>
            <strong>{nombre}</strong>
            <span className="gu-quedan">
              <span>QUEDAN</span>
              <span className="mono">{queda}</span>
            </span>
          </div>
        ))}
      </div>
      <div className="gu-vi-semana">
        <span className="gu-lbl gu-gris">EL REFRESCO ESTA SEMANA</span>
        <div className="gu-vi-pasos">
          {CUENTA.map(([t, n], i) => (
            <span key={t} className={`gu-vi-paso${i === CUENTA.length - 1 ? ' fin' : ''}`}>
              <span>{t}</span>
              <span className="mono">{n}</span>
            </span>
          ))}
          <strong className="gu-vi-conto">Contaste 17:</strong>
          <span className="gu-pill gu-pill-rosa">1 de merma</span>
        </div>
      </div>
      <div className="gu-resurtir">
        <span className="gu-resurtir-txt">
          <strong>Leche 1 L</strong>
          <span>Quedan 2 · tu mínimo es 3</span>
        </span>
        <span className="gu-pill gu-pill-alerta">
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path d="M12 3l10 18H2z" className="gu-alerta-fondo" />
            <path d="M12 10v5M12 18v.5" className="gu-alerta-signo" />
          </svg>
          Por resurtir
        </span>
      </div>
    </div>
  );
}
