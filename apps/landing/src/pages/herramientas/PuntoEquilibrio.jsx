/**
 * /herramientas/punto-de-equilibrio/ (L-12), as the canvas board
 * «GrCalculadora» draws it: four sliders, the daily minimum, the month as a
 * calendar and the daily goal printed as a ticket. The maths is
 * @xangarro/domain's; the page renders its default figures for crawlers.
 */
import { useState } from 'react';
import { calcularEquilibrio } from '@xangarro/domain/herramientas';
import { HERRAMIENTAS } from './datos.js';
import { Barra, Marco, Resultado, useParidad } from './Partes.jsx';
import { Calendario } from './Calendario.jsx';
import { MetaDelDia } from './MetaDelDia.jsx';
import { centavos, mxn } from './formato.js';

const H = HERRAMIENTAS.equilibrio;
const INICIAL = { fijos: 18_000, costoPct: 60, dias: 26, venta: 2_400, prod: 'torta' };

function barras(v, poner) {
  return [
    [
      'fijos',
      2_000,
      120_000,
      1_000,
      'Gastos fijos al mes',
      'Renta, luz, sueldos, internet: lo que pagas vendas o no.',
      mxn(centavos(v.fijos)),
    ],
    [
      'costoPct',
      10,
      90,
      5,
      'De cada $100 que vendes, se va en mercancía',
      'Lo que pagas por lo que vendes o por sus insumos.',
      mxn(centavos(v.costoPct)),
    ],
    ['dias', 10, 31, 1, 'Días que abres al mes', 'Para repartir la meta por día.', String(v.dias)],
    [
      'venta',
      0,
      20_000,
      100,
      'Lo que vendes en un día normal',
      'Para ver desde qué día del mes empiezas a ganar.',
      mxn(centavos(v.venta)),
    ],
  ].map(([k, min, max, paso, label, ayuda, texto]) => (
    <Barra
      key={k}
      {...{ min, max, paso, label, ayuda, texto }}
      valor={v[k]}
      onChange={(n) => poner(k, n)}
    />
  ));
}

export default function PuntoEquilibrio() {
  const [v, setV] = useState(INICIAL);
  const [par, flip] = useParidad();
  const poner = (k, n) => {
    setV((prev) => ({ ...prev, [k]: n }));
    flip();
  };
  const ventaDia = centavos(v.venta);
  const r = calcularEquilibrio({
    gastosFijos: centavos(v.fijos),
    costoPct: v.costoPct,
    dias: v.dias,
    ventaDia,
  });
  const url = `xangarro.mx/herramientas/${H.slug}/`;
  return (
    <Marco herramienta={H}>
      <div className="hz-grid">
        <section className="hz-izq">
          <div className="hz-barras">{barras(v, poner)}</div>
        </section>
        <section className="hz-der" aria-live="polite">
          <Resultado
            titulo="Para no perder, vende al menos"
            grande={mxn(r.ventaDiaMinima)}
            sufijo=" al día"
            chico={`Son ${mxn(r.ventaMes)} al mes, abriendo ${v.dias} días.`}
            mensaje={`Para no perder tengo que vender ${mxn(r.ventaDiaMinima)} al día. ¿Y tú? Calcúlalo gratis: ${url}`}
            pop={par ? 'hz-pop-a' : 'hz-pop-b'}
          />
          <Calendario r={r} dias={v.dias} gastosFijos={centavos(v.fijos)} par={par} />
        </section>
      </div>
      <MetaDelDia
        r={r}
        dias={v.dias}
        ventaDia={ventaDia}
        prod={v.prod}
        onPick={(id) => poner('prod', id)}
        par={par}
      />
    </Marco>
  );
}
