/**
 * The free calculators' one error (CLAUDE.md §8): an input the sliders
 * should never send. The page clamps its sliders, so this guards the maths.
 */
export class EntradaHerramientaError extends Error {
  readonly code = 'ENTRADA_INVALIDA' as const;
  constructor(
    readonly campo: string,
    detalle: string,
  ) {
    super(`Entrada inválida en «${campo}»: ${detalle}.`);
    this.name = 'EntradaHerramientaError';
  }
}

/** A whole percentage in [min, max]; anything else is a caller's bug. */
export function exigirPorcentaje(campo: string, valor: number, min: number, max: number): void {
  if (!Number.isInteger(valor) || valor < min || valor > max) {
    throw new EntradaHerramientaError(
      campo,
      `se espera un entero de ${min} a ${max}, llegó ${valor}`,
    );
  }
}

/** Money at or above `min` centavos. */
export function exigirMonto(campo: string, valor: bigint, min: bigint): void {
  if (valor < min) {
    throw new EntradaHerramientaError(campo, `se espera al menos ${min} centavos, llegó ${valor}`);
  }
}

/** a ÷ b rounded up, for a ≥ 0 and b > 0. */
export const ceilDiv = (a: bigint, b: bigint): bigint => (a + b - 1n) / b;

/** a ÷ b rounded half up, for a ≥ 0 and b > 0. */
export const roundDiv = (a: bigint, b: bigint): bigint => (2n * a + b) / (2n * b);
