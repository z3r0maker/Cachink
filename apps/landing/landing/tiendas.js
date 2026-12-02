/**
 * Where the team app is downloaded (ADR-165, L-05). Each store's link lives
 * here and nowhere else. `url: null` means the listing is not public yet: the
 * page says «Próximamente en …» and links nowhere. The day a listing resolves,
 * fill in its link and redeploy: the badge becomes a button, and the tag, the
 * FAQ and the llms files follow from the functions below.
 *
 * App Store: Apple approved version 1.0 and on 2026-12-01 it was waiting for
 * the owner's release. Once it resolves its listing is
 * https://apps.apple.com/mx/app/id6836591900.
 */
export const TIENDAS = [
  {
    id: 'app-store',
    host: 'apps.apple.com',
    boton: 'Descárgala en el App Store',
    aviso: 'Próximamente en el App Store',
    url: null,
  },
  {
    id: 'google-play',
    host: 'play.google.com',
    boton: 'Disponible en Google Play',
    aviso: 'Próximamente en Google Play',
    url: null,
  },
];

/** A store's link is that store's own https address, or nothing. */
export function ligaValida(tienda) {
  if (tienda.url === null) return true;
  try {
    const liga = new URL(tienda.url);
    return liga.protocol === 'https:' && liga.hostname === tienda.host;
  } catch {
    return false;
  }
}

const publicada = (tiendas, id) => tiendas.some((t) => t.id === id && t.url !== null);

function estado(tiendas) {
  return { apple: publicada(tiendas, 'app-store'), google: publicada(tiendas, 'google-play') };
}

/** The tag on «La app del equipo». */
export function etiquetaApp(tiendas = TIENDAS) {
  const { apple, google } = estado(tiendas);
  if (apple && google) return 'Hoy';
  if (apple) return 'iPhone y iPad · hoy';
  if (google) return 'Android · hoy';
  return 'Próximamente';
}

/** One sentence for the FAQ's «¿En qué dispositivos está disponible?». */
export function fraseApps(tiendas = TIENDAS) {
  const { apple, google } = estado(tiendas);
  if (apple && google) {
    return 'Las apps para iOS y Android, para que tu equipo cobre desde el teléfono, ya están en App Store y Google Play.';
  }
  if (apple) {
    return 'La app para iPhone y iPad ya está en el App Store; la de Android llega muy pronto a Google Play.';
  }
  if (google) {
    return 'La app para Android ya está en Google Play; la de iPhone y iPad llega muy pronto al App Store.';
  }
  return 'Las apps para iOS y Android, para que tu equipo cobre desde el teléfono, llegan muy pronto a App Store y Google Play.';
}

/** A clause for the llms files: what a model may say about the apps today. */
export function resumenApps(tiendas = TIENDAS) {
  const { apple, google } = estado(tiendas);
  if (apple && google) return 'apps para iOS y Android en App Store y Google Play';
  if (apple) return 'app para iPhone y iPad en el App Store; Android próximamente';
  if (google) return 'app para Android en Google Play; iPhone y iPad próximamente';
  return 'apps para iOS y Android próximamente';
}
