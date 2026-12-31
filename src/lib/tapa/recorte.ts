/**
 * Dónde cae cada recorte de "Adiviná la tapa" adentro de la tapa entera (`UX-13`).
 *
 * El reveal no corta: **el pedazo que se miraba se achica hasta su lugar real** y el resto de
 * la tapa se imprime alrededor. El `centro` y el `lado` de cada recorte viven en
 * `src/data/tapa.json` (`D-115`), la misma tabla con la que `scripts/generar-tapas.mjs` los
 * imprime; acá solo se hace la cuenta.
 *
 * Módulo hoja: lo lee la isla (`islas.test.ts`).
 */

/** El cuadrado del recorte dentro de la tapa, en fracciones de su lado. */
export interface Recorte {
  readonly x: number;
  readonly y: number;
  readonly lado: number;
}

/** La misma cuenta del generador: si el centro queda cerca del borde, el cuadrado se empuja. */
export function recorteDe(centro: readonly [number, number], lado: number): Recorte {
  const [cx, cy] = centro;
  return {
    x: Math.min(Math.max(0, cx - lado / 2), 1 - lado),
    y: Math.min(Math.max(0, cy - lado / 2), 1 - lado),
    lado,
  };
}
