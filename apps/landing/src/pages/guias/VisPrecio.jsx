/**
 * The precio guide's picture (the trap of adding the margin to the cost,
 * beside the price that divides) and its «Calcúlalo con tu producto»
 * section: the two sliders of the free calculator, live, on the domain's
 * calcularPrecio.
 */
import { useState } from 'react';
import { calcularPrecio } from '@xangarro/domain/herramientas';
import { Barra } from '../herramientas/Partes.jsx';
import { centavos, mxn } from '../herramientas/formato.js';
import { CALCULADORAS } from './datos.js';
import { Flecha } from './Bloques.jsx';

function Etiqueta({ titulo, cuenta, precio, queda, ok }) {
  return (
    <div className={`gu-etiqueta${ok ? '' : ' trampa'}`}>
      {ok ? null : (
        <span className="gu-sello gu-sello-trampa" aria-hidden="true">
          LA
          <br />
          TRAMPA
        </span>
      )}
      <span className="gu-etq-t">{titulo}</span>
      <span className="mono gu-etq-cuenta">{cuenta}</span>
      <span className="mono gu-etq-precio">{precio}</span>
      <span className={`gu-etq-queda ${ok ? 'bien' : 'mal'}`}>{queda}</span>
    </div>
  );
}

export function VisPrecio() {
  return (
    <div className="gu-vp">
      <div className="gu-vp-dos">
        <Etiqueta
          titulo="COSTO + 20 %"
          cuenta="$14.00 + $2.80"
          precio="$16.80"
          queda="Te queda el 16.7 % del precio"
        />
        <Etiqueta
          titulo="COSTO ÷ 0.80"
          cuenta="$14.00 ÷ 0.80"
          precio="$17.50"
          queda="Te queda el 20 % del precio"
          ok
        />
      </div>
      <div className="gu-vp-barra">
        <span className="gu-lbl gu-gris">CADA $17.50 QUE COBRAS</span>
        <div
          className="gu-reparto"
          role="img"
          aria-label="$14.00 son costo, el 80 %; $3.50 te quedan"
        >
          <span className="gu-reparto-costo">Costo $14.00 · 80 %</span>
          <span className="gu-reparto-tuyo">$3.50</span>
        </div>
      </div>
    </div>
  );
}

export function CalcPrecio() {
  const [v, setV] = useState({ costo: 14, margen: 20 });
  const costo = centavos(v.costo);
  const p = calcularPrecio({ costo, margenPct: v.margen });
  return (
    <section id="calcula" className="gu-sec" aria-labelledby="calcula-h">
      <h2 id="calcula-h">Calcúlalo con tu producto</h2>
      <div className="gu-calc">
        <div className="gu-calc-barras">
          <Barra
            label="Te cuesta"
            ayuda="Lo que pagas por una pieza, con el flete."
            texto={mxn(costo, 2)}
            valor={v.costo}
            min={1}
            max={500}
            paso={1}
            onChange={(n) => setV((s) => ({ ...s, costo: n }))}
          />
          <Barra
            label="Quieres ganar"
            ayuda="De cada venta, en porcentaje del precio."
            texto={`${v.margen} %`}
            valor={v.margen}
            min={5}
            max={80}
            paso={5}
            onChange={(n) => setV((s) => ({ ...s, margen: n }))}
          />
        </div>
        <div className="gu-calc-res" aria-live="polite">
          <span className="gu-lbl">PRECIO DE MOSTRADOR</span>
          <span className="mono gu-calc-precio">{mxn(p.mostrador, 2)}</span>
          <span className="gu-calc-nota">
            Redondeado al medio peso te deja el {p.margenRealPct} %. En la calculadora de precio y
            margen ves también la trampa y lo mandas por WhatsApp: gratis y sin cuenta.
          </span>
          <a className="gu-btn" href={CALCULADORAS.precio.href}>
            Abrir la calculadora
            <Flecha />
          </a>
        </div>
      </div>
    </section>
  );
}
