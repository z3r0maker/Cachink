import { DonCuentas } from './icons.jsx';
import {
  AVISO_CERRADO,
  COBRO_ABIERTO,
  DISPONIBLE,
  SELLO,
  esPronto,
  mensualEquivalente,
  pesos,
  signupUrl,
} from '../landing/planes.js';

function Precio({ p, anual }) {
  if (p.mensual === 0) {
    return (
      <div className="pc-price">
        <span className="num pc-amount">$0</span>
        <span className="pc-cad">para siempre</span>
      </div>
    );
  }
  return (
    <>
      <div className="pc-price">
        <span className="num pc-amount">{pesos(anual ? p.anual : p.mensual)}</span>
        <span className="pc-cad">{anual ? 'MXN al año' : 'MXN al mes'} + IVA</span>
      </div>
      {anual ? (
        <div className="pc-equiv">
          Equivale a <span className="num">{pesos(mensualEquivalente(p.id))}</span> al mes + IVA · 2
          meses gratis
        </div>
      ) : null}
    </>
  );
}

function DonCuentasItem({ dc }) {
  return (
    <li className="pc-dc">
      <DonCuentas size={28} />
      <span>
        <strong>{dc.title}</strong>
        <span>{dc.sub}</span>
      </span>
    </li>
  );
}

/**
 * The tag beside the name. While charging is closed (ADR-165) the free plan
 * says it is the one to be had; once the plans are for sale, the featured one
 * is «Recomendado».
 */
function Etiqueta({ p }) {
  if (!COBRO_ABIERTO) {
    return p.mensual === 0 ? <span className="xtag pc-hoy">{DISPONIBLE}</span> : null;
  }
  return p.featured ? <span className="xtag pc-rec">Recomendado</span> : null;
}

/** Yellow card, dark button; black card, yellow; the only button on the page, yellow too. */
function botonDe(p) {
  if (p.tone === 'yellow') return 'xbtn xbtn-dark';
  return p.tone === 'black' || !COBRO_ABIERTO ? 'xbtn' : 'xbtn xbtn-white';
}

/**
 * The way in: a button to signup. A plan that cannot be bought yet has none:
 * a line says so, and it is text, so nothing on the card can be clicked.
 */
function Entrada({ p }) {
  if (esPronto(p)) return <p className="pc-cerrado">{AVISO_CERRADO}</p>;
  return (
    <a className={botonDe(p)} href={signupUrl(p.id)}>
      {p.cta}
    </a>
  );
}

/**
 * One plan, straight from planes.js. `tone` paints it white, yellow or black.
 * A plan that cannot be bought yet is greyed out instead, and a stamp crosses it.
 */
export function PlanCard({ p, anual }) {
  const pronto = esPronto(p);
  return (
    <div className={`xcard pc ${pronto ? 'pc-apagada' : `pc-${p.tone}`}`}>
      <div className="pc-top">
        <h3>{p.nombre}</h3>
        <Etiqueta p={p} />
      </div>
      <p className="pc-tag">{p.tagline}</p>
      <Precio p={p} anual={anual} />
      <Entrada p={p} />
      <ul className="pc-list">
        {p.incluye ? <li className="pc-plus">Todo lo de {p.incluye}, más:</li> : null}
        {p.features.map((f) => (
          <li key={f}>{f}</li>
        ))}
        {p.donCuentas ? <DonCuentasItem dc={p.donCuentas} /> : null}
      </ul>
      {pronto ? <span className="pc-sello">{SELLO}</span> : null}
    </div>
  );
}
