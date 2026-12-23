import { buildFaqSchema, buildHowToSchema } from '../../schema-pages.js';
import {
  A,
  ArticleCta,
  ArticleHeader,
  H2,
  P,
  PreguntasRapidas,
  RelatedGuides,
  articleSchema,
} from './shared.jsx';
import { PASOS, PREGUNTAS } from './sin-excel/datos.js';
import { NoDanLoMismo, QuePasas, Semana } from './sin-excel/Partes.jsx';

const schema = articleSchema('sin-excel', [
  buildHowToSchema({
    slug: 'sin-excel',
    name: 'Cómo dejar las hojas de cálculo en una semana',
    steps: PASOS.map((s) => ({ name: s.t, text: s.d })),
  }),
  buildFaqSchema({ slug: 'sin-excel', preguntas: PREGUNTAS }),
]);

const lista = {
  paddingLeft: 20,
  margin: '0 0 24px',
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
};
const item = { fontSize: 16, lineHeight: 1.6, color: 'var(--ink)', fontWeight: 500 };

/** A bulleted list in the guide's body type. */
function Lista({ items }) {
  return (
    <ul style={lista}>
      {items.map((t, i) => (
        <li key={i} style={item}>
          {t}
        </li>
      ))}
    </ul>
  );
}

function PorQue() {
  return (
    <>
      <H2>¿Por qué dejar de llevar la contabilidad en hojas de cálculo?</H2>
      <P>
        Excel fue diseñado para analistas financieros, no para el dueño de una panadería que tiene
        40 ventas en un día. Cuando lo usas para llevar la caja de tu negocio, te topas con estos
        problemas:
      </P>
      <Lista
        items={[
          'Tienes que abrir la laptop para cada venta, y con clientes esperando eso no pasa. Terminas anotando al final del día, de memoria.',
          'Un solo archivo para varias personas: si dos capturan a la vez, o cada quien tiene su copia, los datos se pisan o se pierden.',
          'Un error de fórmula, una fila fuera de la suma o un número pegado como texto distorsiona tus totales sin que te des cuenta.',
          'El archivo vive en una computadora. Si se descompone y no había respaldo, se va con ella todo el historial.',
          'No sabe qué es un corte de caja, un fiado o un turno: todo eso lo inventas tú con columnas y colores.',
        ]}
      />
      <P>
        El resultado: la mayoría de los dueños terminan usando la hoja de cálculo solo al final del
        día (o ni eso) y el control de caja se convierte en una tarea que se pospone hasta que hay
        un problema. No es un caso raro: la{' '}
        <A href="https://www.inegi.org.mx/programas/enaproce/2018/">ENAPROCE del INEGI</A> documenta
        que buena parte de las microempresas mexicanas no lleva registros contables formales.
      </P>
    </>
  );
}

function QueUsar() {
  return (
    <>
      <H2>¿Qué usar en lugar de una hoja de cálculo?</H2>
      <P>
        Una <A href="/#como">app de caja</A>, o punto de venta, está diseñada para el momento de la
        venta, no para el análisis posterior. Antes de elegir una, revisa que cumpla con esto:
      </P>
      <Lista
        items={[
          'Registrar una venta en segundos: monto, concepto y método de pago, no 12 columnas.',
          <>
            <A href="/#por-que">Funcionar sin internet</A>: si se cae la señal, sigues cobrando y
            todo se sube cuando vuelve.
          </>,
          'Varias personas y dispositivos al mismo tiempo, cada quien con su acceso, sin pisarse.',
          'Corte de caja por turno: fondo, conteo y diferencia, para saber si cuadra.',
          'Totales que se calculan solos: ventas del día, del mes y por método de pago.',
          'Que tus datos sean tuyos: exportación a Excel cuando quieras, en todos los planes.',
        ]}
      />
      <P>
        Xangarro cumple con toda la lista y empieza gratis con <A href="/#precios">Xangarrito</A>.
        ¿Dudas si te conviene dejar Excel, pasarte a Google Sheets o qué va a decir tu contador? Eso
        lo respondemos en{' '}
        <A href="/recursos/vs-excel/">la comparativa entre Xangarro y las hojas de cálculo</A>.
      </P>
    </>
  );
}

export default function SinExcel() {
  return (
    <main id="main-content">
      <article
        style={{
          maxWidth: 720,
          margin: '0 auto',
          padding: 'clamp(40px, 8vw, 72px) clamp(20px, 5vw, 28px)',
          fontFamily: 'var(--font-sans)',
          color: 'var(--black)',
        }}
      >
        <ArticleHeader slug="sin-excel" schema={schema} />

        <p
          style={{
            fontSize: 18,
            fontWeight: 500,
            color: 'var(--ink)',
            lineHeight: 1.6,
            margin: '0 0 40px',
            borderBottom: '2px solid var(--black)',
            paddingBottom: 32,
          }}
        >
          Para dejar de llevar la contabilidad de tu negocio en hojas de cálculo no necesitas pasar
          años de datos ni aprender contabilidad. Empieza a registrar las ventas de hoy en una app
          de caja, llévala junto con tu Excel una semana y, cuando el corte cuadre, deja el archivo
          solo para consultar lo viejo. Esta guía explica por qué la hoja de cálculo falla en un
          negocio pequeño, qué usar en su lugar y cómo hacer el cambio paso a paso.
        </p>

        <PorQue />
        <QueUsar />

        <QuePasas />
        <Semana />
        <NoDanLoMismo />
        <PreguntasRapidas preguntas={PREGUNTAS} />

        <RelatedGuides slug="sin-excel" />
        <ArticleCta
          title="Deja el Excel esta semana"
          text="Empieza gratis con Xangarrito y crece cuando tu negocio crezca."
        />
      </article>
    </main>
  );
}
