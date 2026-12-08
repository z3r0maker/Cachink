/**
 * JSON-LD for /punto-de-venta/: a WebPage about the product node the home
 * declares (/#app), its questions as a FAQPage, and its breadcrumbs.
 */
import { SITE_URL } from '../../structured-data.js';
import { PREGUNTAS, PUNTO_DE_VENTA } from './datos.js';

export function puntoDeVentaSchema() {
  const url = `${SITE_URL}${PUNTO_DE_VENTA.path}`;
  const page = {
    '@type': 'WebPage',
    '@id': `${url}#pagina`,
    url,
    name: PUNTO_DE_VENTA.titulo,
    description: PUNTO_DE_VENTA.descripcion,
    inLanguage: 'es-MX',
    about: { '@id': `${SITE_URL}/#app` },
    isPartOf: { '@id': `${SITE_URL}/#website` },
    breadcrumb: { '@id': `${url}#breadcrumb` },
  };
  const faq = {
    '@type': 'FAQPage',
    '@id': `${url}#preguntas`,
    inLanguage: 'es-MX',
    mainEntity: PREGUNTAS.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
  const breadcrumb = {
    '@type': 'BreadcrumbList',
    '@id': `${url}#breadcrumb`,
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: PUNTO_DE_VENTA.nombre, item: url },
    ],
  };
  return { '@context': 'https://schema.org', '@graph': [page, faq, breadcrumb] };
}
