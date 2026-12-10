/**
 * JSON-LD for a giro page: a WebPage about the product node the home
 * declares (/#app), its questions as a FAQPage, and its breadcrumbs
 * Inicio › Punto de venta gratis › the giro.
 */
import { SITE_URL } from '../../../structured-data.js';
import { PUNTO_DE_VENTA } from '../datos.js';

export function giroSchema(pagina) {
  const url = `${SITE_URL}${pagina.path}`;
  const page = {
    '@type': 'WebPage',
    '@id': `${url}#pagina`,
    url,
    name: pagina.titulo,
    description: pagina.descripcion,
    inLanguage: 'es-MX',
    about: { '@id': `${SITE_URL}/#app` },
    isPartOf: { '@id': `${SITE_URL}/#website` },
    breadcrumb: { '@id': `${url}#breadcrumb` },
  };
  const faq = {
    '@type': 'FAQPage',
    '@id': `${url}#preguntas`,
    inLanguage: 'es-MX',
    mainEntity: pagina.preguntas.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
  const crumbs = [
    ['Inicio', `${SITE_URL}/`],
    [PUNTO_DE_VENTA.nombre, `${SITE_URL}${PUNTO_DE_VENTA.path}`],
    [pagina.miga, url],
  ];
  const breadcrumb = {
    '@type': 'BreadcrumbList',
    '@id': `${url}#breadcrumb`,
    itemListElement: crumbs.map(([name, item], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item,
    })),
  };
  return { '@context': 'https://schema.org', '@graph': [page, faq, breadcrumb] };
}
