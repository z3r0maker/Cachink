/**
 * Lucide-style 24×24 paths for /punto-de-venta/'s chips and the phone's
 * product tiles, as the board «GrPagina» draws them, and the giro pages'
 * card tiles.
 */
export const ICONOS = {
  tienda: 'M3 9l1-5h16l1 5M4 9v11h16V9M3 9h18M9 20v-6h6v6',
  comida: 'M4 11h16a8 8 0 0 1-16 0zM8 7c0-2 2-2 2-4M12 7c0-2 2-2 2-4M16 7c0-2 2-2 2-4',
  cafe: 'M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 11h2a2 2 0 0 1 0 4h-2M8 3v3M12 3v3',
  papeleria: 'M4 20l4-1 11-11-3-3L5 16zM14 7l3 3',
  servicios:
    'M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.5 7.5 20 19M8.5 16.5 20 5',
  botella: 'M9 2h6M10 2v4l-2 3v11a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V9l-2-3V2',
  pan: 'M4 11a4 4 0 0 1 2-7h12a4 4 0 0 1 2 7v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z',
  leche: 'M8 3h8l2 4v14H6V7zM6 11h12',
  huevo: 'M12 3c4 0 7 6 7 11a7 7 0 0 1-14 0c0-5 3-11 7-11z',
  botana: 'M6 3h12l-1 3 1 3-1 3 1 3-1 3 1 3H6l1-3-1-3 1-3-1-3 1-3z',
  jabon: 'M5 10h14v9a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM9 10V7h6v3M12 4v3',
  // Lucide `beef`, an icon the app's product picker has; the app has no taco icon.
  res: 'M16.4 13.7A6.5 6.5 0 1 0 6.28 6.6c-1.1 3.13-.78 3.9-3.18 6.08A3 3 0 0 0 5 18c4 0 8.4-1.8 11.4-4.3M18.5 6l2.19 4.5a6.48 6.48 0 0 1-2.29 7.2C15.4 20.2 11 22 7 22a3 3 0 0 1-2.68-1.66L2.4 16.5M10 8.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0',
  gringa: 'M3 15a9 9 0 0 1 18 0zM8 11c1-1 2-1 3 0M13 10c1-1 2-1 3 0',
  vaso: 'M7 4h10l-1.5 16h-7zM7.5 9h9',
  quesadilla: 'M3 16 12 5l9 11zM8 13h8',
  plato: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0z',
  cuaderno: 'M4 4h11a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3zM4 17a3 3 0 0 1 3-3h11',
  copias: 'M8 8h11v13H8zM5 16V3h11',
  impresora: 'M7 9V3h10v6M4 9h16v8h-3M7 17H4M7 14h10v7H7z',
  pegamento: 'M9 3h6v4H9zM7 7h10v14H7z',
  hojas: 'M6 3h9l3 3v15H6zM14 3v4h4',
  llave: 'M14 6a4 4 0 0 0 5 5l-9 9a2 2 0 0 1-3-3l9-9a4 4 0 0 0-2-2z',
  gota: 'M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z',
  engrane:
    'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2',
  tabla: 'M8 4h8v3H8zM6 5H5v16h14V5h-1M9 12h6M9 16h4',
  camion:
    'M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  croissant: 'M4 15c0-5 4-9 8-9s8 4 8 9zM8 15v-4M12 15V9M16 15v-4',
  hoja: 'M5 19C5 9 11 4 20 4c0 9-5 15-15 15zM5 19l8-8',
  frappe: 'M7 8h10l-1.5 13h-7zM6 8h12M12 8V3l3-1',
  galleta:
    'M12 3a9 9 0 1 0 9 9 3 3 0 0 1-3-3 3 3 0 0 1-3-3 3 3 0 0 1-3-3zM9 10h.01M14 15h.01M9 15h.01',
  // The giro pages' card tiles (boards «GrGiro…»).
  barcode: 'M3 5v14M7 5v14M10 5v14M14 5v14M17 5v14M21 5v14',
  libreta: 'M4 4h11a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3zM4 17a3 3 0 0 1 3-3h11M8 8h6',
  caja: 'M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10',
  reloj: 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
  bolsa: 'M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2',
  grafica: 'M4 20V10M10 20V4M16 20v-7M2 20h20',
  sinred:
    'M2 2l20 20M8.5 16.5a5 5 0 0 1 7 0M5 12.6a10 10 0 0 1 5.2-2.8M19 12.6a10 10 0 0 0-2.3-1.6M12 20h.01',
  buscar: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5',
  todos: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
};
