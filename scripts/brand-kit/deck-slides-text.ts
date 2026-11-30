/**
 * The sample slides for the layouts that hold words and pictures: the cover,
 * title and text, the divider, two columns, image and text, the key message
 * and the closing. Their copy teaches the template.
 */

import { PICTURE } from './deck-content.js';
import { CONTENT, LAYOUT } from './deck-frame.js';
import { addCard, addLabel, display, type Rect, type Runs } from './deck-parts.js';
import { bullets, heading, iconTile, start, type Deck, type Sample } from './deck-slide-kit.js';

export const portada: Sample = (deck, section) => {
  const slide = start(
    deck,
    { layout: LAYOUT.portada, section },
    'Portada. Cambia el título, el subtítulo, la fecha y tu nombre.',
  );
  slide.addText('[Título de la presentación]', { placeholder: 'title' });
  slide.addText('[Subtítulo o descripción breve]', { placeholder: 'subtitle' });
  slide.addText('[DD de mes de AAAA]', { placeholder: 'fecha' });
  slide.addText('[Nombre de quien presenta]', { placeholder: 'autor' });
};

/** The card to the right of the text: the look's one hero, with an icon and a tip. */
function consejo(deck: Deck, slide: ReturnType<typeof start>): void {
  const { look } = deck;
  const box: Rect = { x: 9, y: CONTENT.y, w: CONTENT.x + CONTENT.w - 9, h: CONTENT.h };
  const x = box.x + 0.4;
  const w = box.w - 0.8;
  addCard(slide, 'Tarjeta del consejo', look.hero, box);
  iconTile(deck, slide, 'Idea', { x, y: box.y + 0.4, side: 0.9, tile: look.heroTile });
  addLabel(slide, 'Consejo, título', 'Consejo', {
    at: { x, y: box.y + 1.55, w, h: 0.45 },
    style: display(look.hero.text, 22),
  });
  addLabel(
    slide,
    'Consejo, texto',
    'Para agregar una diapositiva, elige un diseño en Inicio, Nueva diapositiva.',
    {
      at: { x, y: box.y + 2.05, w, h: 1.9 },
      style: { fontSize: 15, color: look.hero.text, valign: 'top' },
    },
  );
}

export const texto: Sample = (deck, section) => {
  const slide = start(
    deck,
    { layout: LAYOUT.texto, section },
    'Título y texto. La tarjeta de la derecha es opcional: bórrala si no la necesitas.',
  );
  heading(slide, 'CÓMO USAR ESTA PLANTILLA', 'Una idea por diapositiva');
  slide.addText(
    bullets([
      'Escribe el mensaje principal en el título.',
      'Apóyalo con tres a cinco puntos cortos.',
      'Lo que no cabe va en otra diapositiva.',
      'Los colores y la letra ya son los de Xangarro.',
    ]),
    { placeholder: 'body' },
  );
  consejo(deck, slide);
};

export const seccion: Sample = (deck, section) => {
  const slide = start(
    deck,
    { layout: LAYOUT.seccion, section },
    'Sección. Úsala para abrir cada parte de la presentación.',
  );
  slide.addText('01', { placeholder: 'numero' });
  slide.addText('Nombre de la sección', { placeholder: 'title' });
  slide.addText('Una línea que diga de qué trata esta parte.', { placeholder: 'descripcion' });
};

/** A column: its name in bold, then its points. */
const column = (name: string, lines: readonly string[]): Runs => [
  { text: name, options: { bold: true, fontSize: 20, breakLine: true } },
  ...bullets(lines),
];

export const columnas: Sample = (deck, section) => {
  const slide = start(
    deck,
    { layout: LAYOUT.columnas, section },
    'Dos columnas. Sirve para comparar, o para dos temas del mismo peso.',
  );
  heading(slide, 'COMPARAR', 'Dos ideas, lado a lado');
  slide.addText(
    column('Antes', [
      'Las ventas se anotaban en una libreta.',
      'El corte de caja se hacía a mano.',
      'Los números llegaban a fin de mes.',
    ]),
    { placeholder: 'left' },
  );
  slide.addText(
    column('Después', [
      'Cada venta se registra al cobrar.',
      'El corte sale de lo que se registró.',
      'Los números están al día.',
    ]),
    { placeholder: 'right' },
  );
};

export const imagen: Sample = (deck, section) => {
  const slide = start(
    deck,
    { layout: LAYOUT.imagen, section },
    'Imagen y texto. Cambia la ilustración por tu imagen: clic derecho, Cambiar imagen.',
  );
  heading(slide, 'IMAGEN Y TEXTO', 'Una imagen que cuente la historia');
  slide.addImage({
    placeholder: 'picture',
    data: deck.p.escena.data,
    ...PICTURE,
    altText: 'Don Cuentas señala hacia el texto',
  });
  slide.addText(
    bullets([
      'Pon aquí una foto de tu negocio, una captura de la app o un diagrama.',
      'Deja que la imagen ocupe su espacio.',
      'El texto solo dice lo que la imagen no puede.',
    ]),
    { placeholder: 'body' },
  );
};

export const mensaje: Sample = (deck, section) => {
  const slide = start(
    deck,
    { layout: LAYOUT.mensaje, section },
    'Mensaje clave. Una sola frase. Don Cuentas viene con el diseño.',
  );
  slide.addText('«Escribe aquí la frase que quieres que recuerden.»', { placeholder: 'title' });
  slide.addText('Nombre y cargo de quien lo dijo', { placeholder: 'autor' });
};

export const cierre: Sample = (deck, section) => {
  const slide = start(
    deck,
    { layout: LAYOUT.cierre, section },
    'Cierre. Deja tu nombre y cómo encontrarte.',
  );
  slide.addText('Gracias', { placeholder: 'title' });
  slide.addText(
    [
      { text: '[Tu nombre]', options: { bold: true, breakLine: true } },
      { text: '[tu correo] · xangarro.mx', options: {} },
    ],
    { placeholder: 'body' },
  );
};
