/**
 * JSON-LD for a calculator page: a free WebApplication published by the
 * Organization, the page's questions as a FAQPage, and its breadcrumbs.
 */
import { SITE_URL } from '../../structured-data.js';
import { herramientaPath } from './datos.js';

export function herramientaSchema(h) {
  const url = `${SITE_URL}${herramientaPath(h.slug)}`;
  const app = {
    '@type': 'WebApplication',
    '@id': `${url}#app`,
    name: h.nombre,
    url,
    description: h.descripcion,
    inLanguage: 'es-MX',
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Web',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'MXN' },
    publisher: { '@id': `${SITE_URL}/#organization` },
  };
  const faq = {
    '@type': 'FAQPage',
    '@id': `${url}#preguntas`,
    inLanguage: 'es-MX',
    mainEntity: h.preguntas.map(([q, a]) => ({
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
      { '@type': 'ListItem', position: 2, name: h.nombre, item: url },
    ],
  };
  return { '@context': 'https://schema.org', '@graph': [app, faq, breadcrumb] };
}
