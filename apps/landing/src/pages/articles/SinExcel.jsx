import { buildFaqSchema, buildHowToSchema } from '../../schema-pages.js';
import { COBRO_ABIERTO } from '../../../landing/planes.js';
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

/** ADR-165: while charging is closed, a paid feature is named as opening soon. */
const PRONTO = COBRO_ABIERTO ? '' : ', que abren pronto';

/** The week plan: the visible steps and the HowTo schema read the same list. */
const PASOS = [
  {
    n: '01',
    t: 'Lunes: crea tu cuenta y registra solo las ventas del día',
    d: 'No pases datos históricos. Empieza hoy y, esta semana, sigue anotando también en tu Excel. El objetivo es que el equipo se acostumbre al flujo: monto, concepto y método de pago.',
  },
  {
    n: '02',
    t: 'Martes y miércoles: agrega los egresos',
    d: 'Proveedores, servicios, nómina. Cada gasto tiene su registro. No te preocupes por categorías perfectas al inicio.',
  },
  {
    n: '03',
    t: 'Jueves: haz el corte del día',
    d: 'Compara el efectivo real en tu caja con lo que dice la app y con lo que dice tu Excel. Si la app cuadra, vas bien. Si no, falta un registro, y con cada venta anotada a su hora es fácil encontrarlo.',
  },
  {
    n: '04',
    t: 'Viernes: revisa tu primera semana',
    d: 'Total de ventas, desglose por método de pago, total de egresos y lo que ganaste. Si coincide con tu Excel, ya puedes dejar el archivo solo para consultar lo viejo.',
  },
];

const PREGUNTAS = [
  [
    '¿Tengo que saber contabilidad para dejar el Excel?',
    'No. Una app de caja te pide lo mismo que tu libreta: cuánto, de qué y cómo te pagaron. Las sumas, los cortes y los reportes salen solos. La contabilidad formal, la de las declaraciones, sigue siendo trabajo de tu contador.',
  ],
  [
    '¿Google Sheets resuelve el problema?',
    'Solo una parte. Sheets evita las copias, porque varias personas editan el mismo archivo, pero sigues capturando en columnas, las fórmulas se rompen igual y no existe el corte de caja. Es una mejora pequeña, no un cambio de método.',
  ],
  [
    '¿Cuánto cuesta dejar el Excel?',
    'Puede costar cero. Xangarrito, el plan gratuito de Xangarro, es gratis para siempre y no pide tarjeta. Si tu negocio crece y necesita más movimientos, productos o empleados, cambias de plan cuando lo necesites.',
  ],
];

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

/** The week plan, one card per day, each anchored `#paso-n` for the HowTo. */
function Semana() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, margin: '0 0 32px' }}>
      {PASOS.map((s, i) => (
        <div
          key={s.n}
          id={`paso-${i + 1}`}
          style={{
            background: i % 2 === 0 ? 'var(--yellow)' : 'var(--offwhite)',
            border: '2px solid var(--black)',
            borderRadius: 14,
            padding: '20px 24px',
            boxShadow: '4px 4px 0 var(--black)',
          }}
        >
          <div
            style={{
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: '0.12em',
              color: 'var(--gray-600)',
              textTransform: 'uppercase',
              marginBottom: 6,
            }}
          >
            {s.n}
          </div>
          <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--black)', marginBottom: 8 }}>
            {s.t}
          </div>
          <div style={{ fontSize: 15, fontWeight: 500, color: 'var(--ink)', lineHeight: 1.55 }}>
            {s.d}
          </div>
        </div>
      ))}
    </div>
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

      <H2>¿Cuándo sí conviene Excel?</H2>
      <P>
        Seamos honestos: la hoja de cálculo es muy buena para lo que fue hecha. Para armar un
        presupuesto, proyectar las ventas o analizar con calma los números de un año, sigue siendo
        la herramienta indicada, y tu contador seguramente la usa todos los días. El problema no es
        Excel: es usarlo como caja registradora, capturando en el momento de la venta, entre varias
        personas, todos los días.
      </P>
      <P>
        Por eso la salida no es tirar el Excel, sino cambiar de dónde salen los datos: registras en
        una app de caja y exportas a Excel cuando quieras analizar.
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
        Si estás comparando opciones, la{' '}
        <A href="/recursos/vs-excel/">comparativa entre Xangarro y las hojas de cálculo</A> revisa
        nueve criterios uno por uno.
      </P>
    </>
  );
}

function TusDatos() {
  return (
    <>
      <H2>¿Qué hago con mis datos de Excel?</H2>
      <P>
        No los tires, y no te preocupes por pasarlos todos. Tu lista de productos sí conviene
        llevártela: en Xangarro la subes como archivo .xlsx o .csv desde el portal, revisas lo que
        se va a importar y listo.
      </P>
      <P>
        El historial de ventas de meses pasados se queda en tu archivo, guardado y con respaldo. Tus
        números nuevos empiezan el día del cambio: al cierre del primer mes ya tienes un mes
        completo, ordenado y sin errores de captura.
      </P>
      <P>
        Y si un día quieres analizar algo en Excel, exportas tus ventas y gastos desde la app. Tus
        datos entran y salen cuando tú decides.
      </P>

      <H2>¿Y mi contador?</H2>
      <P>
        Su trabajo se vuelve más fácil, no más complicado. En lugar de una hoja con errores o una
        libreta con tachones, le entregas tus ventas y gastos ordenados, exportados a Excel, el
        formato con el que ya trabaja. Con los planes de pago{PRONTO}, además, le envías{' '}
        <A href="/recursos/nif/">estados financieros en formato NIF</A>, el estándar que usan los
        contadores en México.
      </P>
      <P>
        Menos tiempo de captura para él, una cita más corta para ti y más tiempo para crecer el
        negocio.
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

        <H2>Cómo dejar las hojas de cálculo en una semana</H2>
        <Semana />

        <TusDatos />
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
