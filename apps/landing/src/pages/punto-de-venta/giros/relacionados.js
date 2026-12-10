/**
 * «Guías y calculadoras para tu negocio»: the guides and calculators a giro
 * page points to, worded as the boards «GrGiro…» word them.
 */
import { herramientaPath } from '../../herramientas/datos.js';

const GUIA = 'GUÍA';
const CALCULADORA = 'CALCULADORA';
const LEER = 'Leer la guía';
const ABRIR = 'Abrir la calculadora';

export const RELACIONADOS = {
  fiado: {
    etiqueta: GUIA,
    titulo: 'Cómo llevar el fiado sin perder dinero',
    texto: 'Quién te debe, desde cuándo y cómo cobrar sin perder al cliente.',
    accion: LEER,
    href: '/recursos/fiado/',
  },
  inventario: {
    etiqueta: GUIA,
    titulo: 'Cómo llevar el inventario de tu tienda',
    texto: 'Pieza, kilo y litro, sin contar la tienda entera.',
    accion: LEER,
    href: '/recursos/inventario/',
  },
  corte: {
    etiqueta: GUIA,
    titulo: 'Cómo hacer el corte de caja, paso a paso',
    texto: 'Cuenta, compara y sabe de qué turno fue el faltante.',
    accion: LEER,
    href: '/recursos/corte-de-caja/',
  },
  precio: {
    etiqueta: GUIA,
    titulo: 'Cómo calcular el precio de venta',
    texto: 'Divide, no sumes: el precio que sí te deja ganar.',
    accion: LEER,
    href: '/recursos/precio-de-venta/',
  },
  margen: {
    etiqueta: CALCULADORA,
    titulo: 'Precio y margen',
    texto: 'Cuánto te deja cada producto y a cuánto venderlo.',
    accion: ABRIR,
    href: herramientaPath('precio-y-margen'),
  },
  equilibrio: {
    etiqueta: CALCULADORA,
    titulo: 'Punto de equilibrio',
    texto: 'Con el video de la taquería de Chuy, en dos minutos.',
    accion: ABRIR,
    href: herramientaPath('punto-de-equilibrio'),
  },
};
