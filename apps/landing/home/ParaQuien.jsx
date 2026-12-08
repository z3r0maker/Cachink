const GIROS = [
  'Taquerías y fondas',
  'Panaderías y cafés',
  'Tiendas de abarrotes',
  'Talleres y servicios',
  'Consultorios',
  'Puestos y tianguis',
  'Papelerías',
  'Estéticas',
];

export function ParaQuien() {
  return (
    <section className="xh-band quien">
      <div className="xh-wrap quien-row">
        <h2>Si tienes caja, tienes Xangarro.</h2>
        <p className="xbody quien-lead">
          Punto de venta y control de caja para tiendas de abarrotes, fondas, puestos y negocios
          pequeños en México, del mostrador al estado financiero.
        </p>
        <ul className="quien-list">
          {GIROS.map((g) => (
            <li key={g} className={g === 'Tiendas de abarrotes' ? 'xtag on' : 'xtag'}>
              {g}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
