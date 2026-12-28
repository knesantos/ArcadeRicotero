/**
 * El capo que hace más fácil un tema: se corre la cejuela y las posiciones pasan a ser las que se
 * hacen al aire. Suena en el mismo tono (`D-129`).
 */

import { transportar, transportarTono } from './acordes.ts';
import { posicionesDe } from './posiciones.ts';

/** Más arriba suena a mandolina y nadie lo pone ahí para ahorrarse un dedo. */
const TRASTE_MAXIMO = 5;

/** Cuántos acordes piden acostar el dedo, o no tienen dibujo. */
function conCejilla(acordes: readonly string[]): number {
  return new Set(acordes).size - new Set(acordes.filter((a) => posicionesDe(a)[0]?.cejilla === null)).size;
}

/** Las posiciones de un tema que suena `semitonos` corrido, tocado con el capo en `traste`. */
export function conCapo(acordes: readonly string[], semitonos: number, tono: string | null, traste: number): string[] {
  const destino = transportarTono(tono, semitonos - traste);
  return acordes.map((a) => transportar(a, semitonos - traste, destino));
}

/**
 * En qué traste conviene, o `null` si no vale la pena buscar el capo: tiene que sacar por lo menos
 * dos cejillas, o la única que hay. A igual resultado, el más cerca del clavijero.
 */
export function mejorCapo(acordes: readonly string[], semitonos = 0, tono: string | null = null): number | null {
  const cuesta = (traste: number): number => conCejilla(conCapo(acordes, semitonos, tono, traste));
  const sin = cuesta(0);
  let mejor = 0;
  let menos = sin;
  for (let t = 1; t <= TRASTE_MAXIMO && menos > 0; t++) {
    const c = cuesta(t);
    if (c < menos) [mejor, menos] = [t, c];
  }
  return mejor > 0 && (menos === 0 || sin - menos >= 2) ? mejor : null;
}
