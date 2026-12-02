/**
 * The owner's 80 % / 100 % usage email (N-03). Never punitive: the business
 * is growing, nothing stops, nothing is lost. The upsell lives here and in
 * the portal, never in the app (ADR-069).
 *
 * While charging is closed (ADR-165) there is no plan to change to, so the
 * mail says the bigger plans open soon instead of «cuando quieras», and an
 * owner at the product cap, the one limit that does stop them, is asked to
 * reply.
 */
import type { EmailContent, UsageThresholdNotice } from '@xangarro/application/email';

import { entero, renderEmail } from '../render.js';
import { Cta, Layout, P, Small } from './layout.js';
import { ALL_PRICE_LINES } from './plans.js';

export interface UsageThresholdEmailProps {
  readonly threshold: 80 | 100;
  readonly metric: UsageThresholdNotice['metric'];
  readonly used: number;
  readonly limit: number;
  /** The portal's Suscripción page (plans and prices). */
  readonly plansUrl: string;
  readonly name: string | null;
  /** ADR-165: false while the paid plans read «Pronto» and cannot be bought. */
  readonly cobroAbierto: boolean;
}

const METRIC: Record<UsageThresholdNotice['metric'], string> = {
  transactions: 'movimientos registrados este mes',
  activeProducts: 'productos activos',
};

const SUBJECT: Record<80 | 100, string> = {
  80: 'Tu negocio está creciendo 🎉 Vas en el 80 % de tu plan',
  100: 'Tu negocio está creciendo 🎉 Llegaste al límite de tu plan',
};

/** What to do about it: change plan, or, while that is not possible, wait and be told. */
function Salida(p: UsageThresholdEmailProps) {
  const precios = ALL_PRICE_LINES.map((line) => <Small key={line}>{line}.</Small>);
  if (p.cobroAbierto) {
    return (
      <>
        <P>Si quieres más espacio, puedes cambiar de plan cuando quieras:</P>
        {precios}
        <Cta href={p.plansUrl}>Ver planes y precios</Cta>
        <Small>Los precios no incluyen IVA (16 %); el total se muestra antes de pagar.</Small>
      </>
    );
  }
  const sinLugar = p.threshold === 100 && p.metric === 'activeProducts';
  return (
    <>
      <P>Los planes con más espacio abren pronto. Te avisamos el día que puedas cambiar:</P>
      {precios}
      {sinLugar ? (
        <P>
          ¿Ya no te caben tus productos? Responde a este correo y lo vemos contigo mientras abren
          los planes.
        </P>
      ) : null}
      <Cta href={p.plansUrl}>Ver los planes</Cta>
      <Small>
        Ahí mismo puedes pedir que te avisemos cuando abran. Los precios no incluyen IVA (16 %).
      </Small>
    </>
  );
}

export function UsageThresholdEmail(p: UsageThresholdEmailProps) {
  const count = `${entero(p.used)} de ${entero(p.limit)} ${METRIC[p.metric]}`;
  return (
    <Layout preview={`Llevas ${count}.`}>
      <P>{p.name ? `Hola, ${p.name}:` : 'Hola:'}</P>
      <P>¡Buenas noticias! Tu negocio va en {count}.</P>
      <P>
        {p.threshold === 100
          ? 'Nada se detiene: todo lo que registren tus cajas se sigue guardando y sincronizando.'
          : 'Todo sigue funcionando igual. Te avisamos con tiempo para que decidas con calma.'}
      </P>
      <Salida {...p} />
    </Layout>
  );
}

export function renderUsageThresholdEmail(p: UsageThresholdEmailProps): Promise<EmailContent> {
  return renderEmail(SUBJECT[p.threshold], <UsageThresholdEmail {...p} />);
}
