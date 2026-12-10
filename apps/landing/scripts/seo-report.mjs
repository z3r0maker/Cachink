/**
 * `pnpm seo:report` (L-14): where xangarro.mx shows in Google for each target
 * search in objetivos.js, over the last 28 days of searches from Mexico,
 * against the 28 days before. Prints Markdown; redirect it to keep a copy.
 *
 * Reads the credential `pnpm seo:login` saved (apps/landing/seo/README.md);
 * GSC_PROPIEDAD overrides the property, sc-domain:xangarro.mx by default.
 */
import { informeEnVivo } from '../seo/en-vivo.js';
import { ErrorSeo } from '../seo/gsc.js';

try {
  process.stdout.write(await informeEnVivo(process.env));
} catch (e) {
  if (!(e instanceof ErrorSeo)) throw e;
  console.error(`✗  ${e.message}`);
  process.exit(1);
}
