/**
 * /herramientas/precio-y-margen/ (L-12), as the canvas board «GrCalculadora»
 * draws it: two sliders, the counter price, ten coins split between stock
 * and profit, and the trap of adding the margin to the cost.
 */
import { useState } from 'react';
import { calcularPrecio } from '@xangarro/domain/herramientas';
import { HERRAMIENTAS } from './datos.js';
import { Barra, DonDice, Marco, Resultado, useParidad } from './Partes.jsx';
import { Monedas, TrampaYCorrecto } from './Monedas.jsx';
import { centavos, mxn } from './formato.js';

const H = HERRAMIENTAS.precio;

export default function PrecioMargen() {
  const [v, setV] = useState({ costo: 12, margen: 30 });
  const [par, flip] = useParidad();
  const poner = (k, n) => {
    setV((prev) => ({ ...prev, [k]: n }));
    flip();
  };
  const costo = centavos(v.costo);
  const p = calcularPrecio({ costo, margenPct: v.margen });
  const url = `xangarro.mx/herramientas/${H.slug}/`;
  return (
    <Marco herramienta={H}>
      <div className="hz-grid">
        <section className="hz-izq">
          <div className="hz-barras">
            <Barra
              label="Lo que te cuesta"
              ayuda="Lo que pagas por una pieza o por hacer un platillo."
              texto={mxn(costo, 2)}
              valor={v.costo}
              min={1}
              max={500}
              paso={1}
              onChange={(n) => poner('costo', n)}
            />
            <Barra
              label="Lo que quieres que te quede"
              ayuda="De cada venta, en porcentaje del precio."
              texto={`${v.margen} %`}
              valor={v.margen}
              min={5}
              max={80}
              paso={5}
              onChange={(n) => poner('margen', n)}
            />
          </div>
          <DonDice>
            En Xangarro le pones a cada producto su costo y su precio, y ves cuánto te deja cada
            venta.
          </DonDice>
          <p className="hz-guia">
            ¿No sabes cuánto te cuesta de verdad?{' '}
            <a href="/recursos/precio-de-venta/">La guía del precio de venta</a> te enseña a sumar
            flete, merma e ingredientes.
          </p>
        </section>
        <section className="hz-der" aria-live="polite">
          <Resultado
            titulo="Precio de mostrador"
            grande={mxn(p.mostrador, 2)}
            chico={`El exacto es ${mxn(p.exacto, 2)}; redondeado al medio peso te deja el ${p.margenRealPct} %.`}
            mensaje={`Si me cuesta ${mxn(costo, 2)}, lo vendo en ${mxn(p.mostrador, 2)} y me queda el ${p.margenRealPct} %. Calcula tus precios gratis: ${url}`}
            pop={par ? 'hz-pop-a' : 'hz-pop-b'}
          />
          <Monedas p={p} costo={costo} par={par} />
          <TrampaYCorrecto p={p} margen={v.margen} />
        </section>
      </div>
    </Marco>
  );
}
