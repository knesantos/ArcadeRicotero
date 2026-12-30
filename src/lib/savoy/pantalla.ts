/** Lo que la isla del Savoy (`D-119`) calcula y se puede probar sin navegador. */

import { ALTO, ANCHO } from './plano.ts';
import type { Dir } from './mundo.ts';

/**
 * Por cuánto se agranda el área, en píxeles de CSS. Cada pixel del dibujo cae en una cantidad
 * entera de píxeles del aparato, que es lo que lo mantiene filoso.
 */
export function escalaDe(ancho: number, alto: number, densidad: number): number {
  const d = Math.max(1, densidad);
  const cabe = Math.min(ancho / ANCHO, alto / ALTO);
  return Math.max(1, Math.floor(cabe * d)) / d;
}

/** Para dónde va un corrimiento, o `null` si es más corto que `minimo`. Manda el eje más largo. */
export function rumbo(dx: number, dy: number, minimo: number): Dir | null {
  if (Math.max(Math.abs(dx), Math.abs(dy)) < minimo) return null;
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 3 : 1;
  return dy > 0 ? 2 : 0;
}
