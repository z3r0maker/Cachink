/**
 * The channel's first video, «¿Cuánto tengo que vender para no perder?», as
 * its calculator shows it (board «GrVideoEquilibrio»). The chapters are the
 * YouTube description's; the script is the captions' text, with figures in
 * numbers. The page, its VideoObject and llms-full.txt all read this.
 */
export const VIDEO_EQUILIBRIO = {
  id: 'J1uZ0hhe9yM',
  titulo: '¿Cuánto tengo que vender para no perder? Punto de equilibrio explicado fácil',
  encabezado: 'El punto de equilibrio, con el puesto de tacos de Chuy',
  descripcion:
    'Tu punto de equilibrio es lo que tienes que vender para que el margen pague tus gastos. Con el ejemplo de Chuy y su puesto de tacos, aprende a calcularlo en menos de dos minutos: divide tus gastos del mes entre tu margen.',
  /** ISO 8601, for the VideoObject; `largo` is what the poster shows. */
  duracion: 'PT1M56S',
  largo: '1:56',
  /** YouTube's own upload time; Google wants the time and its zone, not a bare date. */
  subido: '2026-12-08T10:59:41-08:00',
  poster: '/assets/herramientas/video-equilibrio.webp',
  posterChico: '/assets/herramientas/video-equilibrio-720.webp',
  enCorto: [
    'Tu punto de equilibrio es lo que tienes que vender para que el margen pague tus gastos: ',
    'divide tus gastos del mes entre tu margen',
    '. Chuy gasta $20,900 al mes y de cada peso le quedan 55 centavos, así que necesita vender ',
    '$38,000',
    '.',
  ],
  /** [second it starts at, chapter, what is said in it] */
  partes: [
    [
      0,
      'Vendió 34 mil y no le alcanzó',
      'Este mes, Chuy vendió $34,000 de tacos. Y aun así, no le alcanzó. Hizo la cuenta que todos hacemos: vendí $34,000, gasté $20,900, me sobran $13,000. Pero esa cuenta tiene un hueco.',
    ],
    [
      18,
      'Qué es el margen',
      'Cada peso que cobra no es todo suyo. 45 centavos regresan a la tortilla, la carne y la salsa. Le quedan 55. A esos 55 centavos se les llama margen. Y los gastos se pagan con el margen, no con la venta.',
    ],
    [
      35,
      'El frasco de los gastos',
      'Imagina un frasco con lo que cuesta el mes: la renta, el sueldo del ayudante, luz y gas, otros gastos y lo que se echó a perder. $20,900. Cada venta deja caer su margen al frasco. Con $34,000 de venta, le entraron $18,700. No se llenó: le faltaron $2,200.',
    ],
    [
      57,
      'Cómo calcular el punto de equilibrio',
      '¿Cuánto tenía que vender para llenarlo? Divide los gastos entre el margen: $20,900 entre 55 centavos. $38,000. Ese es su punto de equilibrio. Abajo de esa raya, pierde. Arriba, cada peso de margen ya es ganancia.',
    ],
    [
      75,
      'Qué pasa si suben tus costos',
      'Si sube la carne, cada peso le deja 50 centavos, no 55. El frasco se llena más lento, y la raya sube a $41,800. Cuando suben tus costos, no solo ganas menos: también tienes que vender más para no perder.',
    ],
    [
      92,
      'Hazlo con Xangarro',
      'En Xangarro no tienes que hacer esta cuenta. En tus estados, en «Para no perder», ves cuánto necesitas vender, cuánto llevas y cuánto te falta.',
    ],
    [
      103,
      'Resumen',
      'Tu punto de equilibrio es lo que tienes que vender para que el margen pague tus gastos.',
    ],
  ],
};

/** «1:43» from 103. */
export function minutos(s) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export const CANAL_URL = 'https://www.youtube.com/@xangarro';
export const verUrl = (v) => `https://www.youtube.com/watch?v=${v.id}`;
/** The player loads only after a tap, from the no-cookie host, already playing. */
export const embedUrl = (v, desde = 0) =>
  `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&start=${desde}&rel=0&cc_load_policy=1&cc_lang_pref=es&hl=es-419`;
