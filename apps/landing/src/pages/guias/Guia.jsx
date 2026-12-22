/**
 * The one template the four how-to guides share (L-12), as the canvas boards
 * «GrGuiaCorte», «GrGuiaFiado», «GrGuiaInventario», «GrGuiaPrecio» and the
 * phone board «GrGuiaCorteMovil» lay it out. One hero per page: the guide's
 * own picture; every read-only panel around it is quiet.
 *
 * Wide screens: the article on the left, «En esta guía» and two cards on a
 * sticky side column. A phone reads it in one column with the cards before
 * «Otras guías», which is why that section sits outside <main>.
 */
import lastmod from 'virtual:lastmod';
import { ARTICLE_BY_SLUG, fechaLarga } from '../../articles.js';
import { buildFaqSchema, buildHowToSchema } from '../../schema-pages.js';
import { articleSchema } from '../articles/shared.jsx';
import { Cabecera } from '../herramientas/Partes.jsx';
import { Errores, Otras, Pasos, Preguntas, Tarjetas, Xangarro } from './Bloques.jsx';
import { Indice, IndiceMovil } from './Indice.jsx';

function schemaDe(g) {
  return articleSchema(g.slug, [
    buildHowToSchema({
      slug: g.slug,
      name: g.pasosH2,
      steps: g.pasos.map(([name, text]) => ({ name, text })),
    }),
    buildFaqSchema({ slug: g.slug, preguntas: g.preguntas }),
  ]);
}

function Cabeza({ g }) {
  const a = ARTICLE_BY_SLUG[g.slug];
  const fecha = lastmod[`/recursos/${g.slug}/`] ?? a.datePublished;
  return (
    <div className="gu-cab">
      <nav className="gu-miga" aria-label="Migas">
        <a href="/recursos/">Guías</a>
        <span aria-hidden="true">›</span>
        <span aria-current="page">{g.crumb}</span>
      </nav>
      <h1>
        {g.h1[0]} <span className="hz-sticker">{g.h1[1]}</span>
      </h1>
      <p className="gu-lead">{g.lead}</p>
      <p className="gu-meta">
        <span>Guía de Xangarro</span>
        <span className="gu-pt" aria-hidden="true" />
        <span>{a.readTime} de lectura</span>
        <span className="gu-pt" aria-hidden="true" />
        <span>
          Actualizada el <time dateTime={fecha}>{fechaLarga(fecha)}</time>
        </span>
      </p>
    </div>
  );
}

/**
 * `visual` is the guide's picture; `extra` the sections between the steps and
 * the mistakes (the corte's printable sheet, the price calculator, the examples).
 */
export function Guia({ g, visual, extra = null }) {
  return (
    <div className="gu">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaDe(g)) }}
      />
      <Cabecera />
      <div className="gu-wrap">
        <main id="main-content" className="gu-art">
          <Cabeza g={g} />
          <section id="respuesta" className="gu-corta" aria-labelledby="respuesta-h">
            <h2 id="respuesta-h" className="gu-lbl">
              LA RESPUESTA CORTA
            </h2>
            <p>{g.corta}</p>
          </section>
          <IndiceMovil toc={g.toc} />
          <figure className="gu-vis">
            {visual}
            <figcaption>{g.visCap}</figcaption>
          </figure>
          <Pasos g={g} />
          {extra}
          <Errores errores={g.errores} />
          <Xangarro xg={g.xg} />
          <Preguntas preguntas={g.preguntas} />
        </main>
        <aside className="gu-lado" aria-label="Herramientas gratis">
          <Indice toc={g.toc} />
          <Tarjetas calc={g.calc} />
        </aside>
        <Otras slug={g.slug} />
      </div>
    </div>
  );
}
