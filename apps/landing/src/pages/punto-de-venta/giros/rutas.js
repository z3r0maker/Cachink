/**
 * Where each giro page lives, apart from its copy, so the home's tags can
 * link to them without loading the pages' text.
 */
export const SLUGS_GIRO = {
  abarrotes: 'abarrotes',
  fondas: 'fondas-y-taquerias',
  papelerias: 'papelerias',
};

export const giroPath = (slug) => `/punto-de-venta/${slug}/`;
