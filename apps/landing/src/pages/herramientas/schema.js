/**
 * JSON-LD for a calculator page: a free WebApplication published by the
 * Organization, the page's questions as a FAQPage, its breadcrumbs and,
 * where it has one, its video.
 */
import { SITE_URL } from '../../structured-data.js';
import { herramientaPath } from './datos.js';
import { verUrl } from './video-equilibrio.js';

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
  const graph = [app, faq, breadcrumb];
  if (h.video) graph.push(videoSchema(h.video, url));
  return { '@context': 'https://schema.org', '@graph': graph };
}

/** The page's video, with its chapters as Clips (Google's key moments) and its script. */
function videoSchema(v, url) {
  const ver = verUrl(v);
  return {
    '@type': 'VideoObject',
    '@id': `${url}#video`,
    name: v.titulo,
    description: v.descripcion,
    inLanguage: 'es-MX',
    thumbnailUrl: [`${SITE_URL}${v.poster}`],
    uploadDate: v.subido,
    duration: v.duracion,
    embedUrl: `https://www.youtube.com/embed/${v.id}`,
    url: ver,
    publisher: { '@id': `${SITE_URL}/#organization` },
    isAccessibleForFree: true,
    transcript: v.partes.map(([, , texto]) => texto).join(' '),
    hasPart: v.partes.map(([s, nombre], i) => ({
      '@type': 'Clip',
      name: nombre,
      startOffset: s,
      endOffset: v.partes[i + 1]?.[0] ?? segundos(v.duracion),
      url: `${ver}&t=${s}s`,
    })),
  };
}

/** 116 from «PT1M56S». */
function segundos(iso) {
  const [, m = '0', s = '0'] = iso.match(/PT(?:(\d+)M)?(?:(\d+)S)?/) ?? [];
  return Number(m) * 60 + Number(s);
}
