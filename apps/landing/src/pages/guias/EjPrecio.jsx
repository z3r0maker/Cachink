/**
 * The precio guide's three worked sections, between the steps and the live
 * calculator: the real cost of what you resell, the cost of a batch you
 * prepare, and what to do when a cost goes up.
 */
import { Barra2 } from './Bloques.jsx';
import { Fila } from '../herramientas/Ticket.jsx';
import { Papel } from './Papel.jsx';

/** `total` squares, the last `fuera` of them marked `clase` (broken, unsold). */
function Piezas({ total, fuera = 0, clase, mitad = false }) {
  return (
    <div className={`gu-piezas${mitad ? ' diez' : ''}`} aria-hidden="true">
      {Array.from({ length: total }, (_, i) => (
        <i key={i} className={i >= total - fuera ? clase : undefined} />
      ))}
    </div>
  );
}

const CUENTAS = [
  { t: 'Sólo la caja', cuenta: '$312 ÷ 24', costo: '$13.00', precio: '$16.50' },
  { t: 'Más $24 de flete', cuenta: '$336 ÷ 24', costo: '$14.00', precio: '$17.50' },
  {
    t: 'Más una pieza que se rompió',
    cuenta: '$336 ÷ 23',
    costo: '$14.61',
    precio: '$18.50',
    rotas: 1,
  },
];

export function CostoReventa() {
  return (
    <section id="revendes" className="gu-sec" aria-labelledby="revendes-h">
      <h2 id="revendes-h">Ejemplo: el costo real de lo que revendes</h2>
      <p className="gu-tx">
        Compras una caja de 24 piezas en $312 y quieres que te quede el 20 % del precio. Mira cómo
        cambia según lo que cuentes:
      </p>
      <div className="gu-panel gu-tres">
        {CUENTAS.map((c) => (
          <div key={c.t} className="gu-cuenta">
            <h3>{c.t}</h3>
            <Piezas total={24} fuera={c.rotas} clase="rota" />
            <p className="gu-cuenta-costo mono">
              {c.cuenta} <strong>{c.costo}</strong>
            </p>
            <p className="gu-cuenta-precio">
              <span className="gu-lbl gu-gris">LA VENDES EN</span>{' '}
              <strong className="mono">{c.precio}</strong>
            </p>
          </div>
        ))}
      </div>
      <div className="gu-panel">
        <span className="gu-lbl gu-gris">
          SI LA VENDES EN $16.50 PORQUE «CADA UNA ME SALIÓ EN $13»
        </span>
        <Barra2
          partes={[
            { texto: 'Costo real $14.61', peso: 1461 },
            { texto: 'Te quedan $1.89', peso: 189, tuyo: true },
          ]}
        />
        <p className="gu-tx">
          Querías el 20 % y te queda el 11 %. La pieza que se rompió la pagan las otras 23.
        </p>
      </div>
    </section>
  );
}

const TANDA = [
  ['20 BOLILLOS', '$60'],
  ['1 KG DE JAMÓN', '$120'],
  ['800 G DE QUESO', '$128'],
  ['1 KG DE AGUACATE', '$60'],
  ['JITOMATE, CEBOLLA, CHILE', '$30'],
  ['MAYONESA Y CREMA', '$22'],
  ['BOLSA Y SERVILLETAS', '$20'],
  ['GAS', '$20'],
];

export function CostoTanda() {
  return (
    <section id="preparas" className="gu-sec" aria-labelledby="preparas-h">
      <h2 id="preparas-h">Ejemplo: el costo de lo que preparas</h2>
      <p className="gu-tx">
        Para comida, saca el costo de toda la tanda y divídelo entre las piezas que salen.
      </p>
      <div className="gu-panel gu-dos">
        <Papel
          titulo="COSTO DE LA TANDA"
          sub="20 tortas"
          aria="Costo de una tanda de 20 tortas: bolillos $60, jamón $120, queso $128, aguacate $60, jitomate, cebolla y chile $30, mayonesa y crema $22, bolsa y servilletas $20, gas $20. Total $460, $23 cada una"
          filas={TANDA}
          total={['TOTAL', '$460']}
          quieto
        >
          <Fila izq="ENTRE 20 TORTAS" der="$23 C/U" fuerte />
        </Papel>
        <div className="gu-col">
          <div className="gu-cifra">
            <h3 className="gu-lbl gu-gris">SI QUIERES QUE TE QUEDE LA MITAD</h3>
            <strong className="mono">$46</strong>
            <p className="mono">$23 ÷ 0.50</p>
          </div>
          <div className="gu-cifra ojo">
            <h3 className="gu-lbl">¿Y SI SE TE QUEDAN 2 SIN VENDER?</h3>
            <Piezas total={20} fuera={2} clase="sobra" mitad />
            <p>
              Cada una de las 18 que sí vendiste te costó <b className="mono">$25.56</b>. A $46 ya
              no te queda la mitad: te queda el 44 %. Si te pasa seguido, haz menos o súbelo al
              costo.
            </p>
          </div>
        </div>
      </div>
      <p className="gu-nota">Los precios son de ejemplo. Pon los de tu última compra.</p>
    </section>
  );
}

const SUBIDA = [
  ['LE SUBES $1', '$17.50 + $1.00', '$18.50', 'Te queda el 18.9 %', 'mal'],
  ['VUELVES A DIVIDIR', '$15.00 ÷ 0.80 = $18.75', '$19.00', 'Te queda el 21 %', 'bien'],
];

export function CuandoSube() {
  return (
    <section id="sube" className="gu-sec" aria-labelledby="sube-h">
      <h2 id="sube-h">Cuando te suben el costo, no subas lo mismo</h2>
      <p className="gu-tx">
        La pieza que te costaba $14 ahora te cuesta $15. ¿Le subes ese mismo peso al precio?
      </p>
      <div className="gu-dos junto">
        {SUBIDA.map(([titulo, cuenta, precio, queda, tono]) => (
          <div key={titulo} className="gu-etiqueta">
            <h3 className="gu-lbl gu-gris">{titulo}</h3>
            <span className="mono gu-etq-cuenta">{cuenta}</span>
            <span className="mono gu-etq-precio">{precio}</span>
            <span className={`gu-etq-queda ${tono}`}>{queda}</span>
          </div>
        ))}
      </div>
      <p className="gu-tx">
        Antes ganabas el 20 %. Con el mismo peso de aumento parece que quedaste igual, pero ganas
        menos de cada venta.
      </p>
    </section>
  );
}
