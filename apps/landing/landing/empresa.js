/**
 * Who, where and since when, stated once: the «Acerca de» page, the
 * Organization schema, llms-full.txt and both footers read it.
 * `scripts/landing-empresa.test.ts` keeps it equal to the portal's
 * `PROVEEDOR`: the landing is plain JS and does not import the domain.
 * The legal entity is MEXIA, S.A.S. (constituted 2026, folio
 * SAS20261038080); the aviso de privacidad in docs/legal/aviso names the
 * same razón social and domicilio.
 */
export const EMPRESA = {
  nombre: 'Xangarro',
  razonSocial: 'MEXIA, S.A.S.',
  rfc: 'MEX261015US8',
  domicilio: 'Paseo Puesta del Sol 4150, Colonia Lomas Altas',
  codigoPostal: '45128',
  ciudad: 'Zapopan',
  estado: 'Jalisco',
  pais: 'México',
  fundacion: '2026',
  /** For questions and complaints (LFPC art. 76 Bis III), as in `PROVEEDOR`. */
  correo: 'soporte@xangarro.mx',
};

/** «Paseo Puesta del Sol 4150, Colonia Lomas Altas, C.P. 45128, Zapopan, Jalisco». */
export const DOMICILIO_COMPLETO = `${EMPRESA.domicilio}, C.P. ${EMPRESA.codigoPostal}, ${EMPRESA.ciudad}, ${EMPRESA.estado}`;

/**
 * What Xangarro is, in the one sentence every surface repeats word for word:
 * the hero, «Acerca de», the Organization and SoftwareApplication schema and
 * both llms files. Answer engines quote the phrasing they meet most often,
 * so a second wording anywhere dilutes this one.
 */
export const DEFINICION =
  'Xangarro es el punto de venta y control de caja gratis para emprendedores y negocios pequeños en México.';

/** Where the name comes from, for the FAQ and «Acerca de». */
export const NOMBRE_ORIGEN =
  'El nombre viene de changarro, como le decimos en México al negocio pequeño.';
