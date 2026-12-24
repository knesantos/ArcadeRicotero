/**
 * La tirada: qué preguntas del banco entran en una partida (`D-112`).
 *
 * Hasta el 2026-12-23 la partida era el banco entero, así que dos partidas seguidas hacían
 * las mismas 44 preguntas en otro orden. Ahora el banco es más de tres veces la partida: se
 * sortea una tirada de tamaño fijo, y lo que salió hace poco en este aparato queda para el
 * final (`lib/memoria.ts`, `D-111`).
 *
 * El tamaño es por escalón y múltiplo de cuatro, porque las categorías son cuatro y cada
 * escalón trae las mismas de cada una. Son 40 en total, el largo que fijó `BR-19`.
 *
 * Esto elige; ordenar y barajar las opciones lo sigue haciendo `armarRonda()`, que comparten
 * otros juegos y no cambia.
 */

import type { Dificultad } from './banco.ts';
import type { Jugable } from './ronda.ts';

/** Cuántas preguntas trae cada escalón. */
export const TIRADA: Readonly<Record<Dificultad, number>> = { facil: 12, media: 16, dificil: 12 };

/** Un ítem que puede decir de qué categoría es. Sin categoría, todas cuentan como una. */
export type Sorteable = Jugable & { readonly categoria?: string };

/** Fisher-Yates con azar inyectable. */
function barajar<T>(xs: readonly T[], azar: () => number): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/**
 * Sortea la tirada. Reparte de a una por categoría hasta llenar el escalón: si una se queda
 * sin preguntas, siguen las otras, y si el escalón entero no llega, sale más corto.
 *
 * @param despues  lo que salió hace poco vale más y entra último, adentro de su categoría
 */
export function sortearTirada<T extends Sorteable>(
  banco: readonly T[],
  azar: () => number = Math.random,
  despues: (item: T) => number = () => 0,
): readonly T[] {
  const tirada: T[] = [];
  for (const nivel of ['facil', 'media', 'dificil'] as const) {
    const pozos = new Map<string, T[]>();
    for (const item of barajar(banco.filter((i) => i.dificultad === nivel), azar)) {
      const c = item.categoria ?? '';
      pozos.set(c, [...(pozos.get(c) ?? []), item]);
    }
    // `sort` es estable: entre las que valen lo mismo queda el orden del barajado.
    const filas = barajar([...pozos.values()], azar).map((p) => p.sort((a, b) => despues(a) - despues(b)));
    let faltan = TIRADA[nivel];
    for (let vuelta = 0; faltan > 0 && filas.some((f) => vuelta < f.length); vuelta++) {
      for (const fila of filas) {
        const item = fila[vuelta];
        if (!item || faltan === 0) continue;
        tirada.push(item);
        faltan--;
      }
    }
  }
  return tirada;
}
