/**
 * La dificultad combinada de `D-99`: el conteo en vivo de setlist.fm y las reproducciones de
 * Spotify citadas de kworb.net, **por puesto y nunca por número**.
 *
 * ## Por qué por puesto
 *
 * Un tema figura 101 veces en setlist.fm y tiene 97 millones de reproducciones: sumar eso no
 * quiere decir nada, y `CTR-07.7` y `CTR-19` ya prohíben sumar cuentas de fuentes distintas.
 * Lo que sí se puede poner al lado es **dónde queda cada tema en cada ranking**. Cada fuente
 * da un alcance por tema —cuántos temas del pozo tienen al menos tanto como él, la misma
 * medida que usa `repartirEnTercios()`— y el tema vale la suma de sus dos alcances. Las dos
 * pesan igual: ninguna manda.
 *
 * ## Lo que falta
 *
 * Un tema que una fuente no lista toma en esa fuente el **peor alcance posible** (el tamaño
 * del pozo): es *"sin escucha por ahora es difícil"* (`D-27`) aplicado a cada mitad. Un tema
 * que no figura en ninguna de las dos no recibe línea y queda `dificil` por la regla de
 * siempre. Si una fuente entera no llega (`null`), se combina lo que hay.
 *
 * ## Qué devuelve
 *
 * Un `ConteoCitado` armado para el pozo: `veces` es el puntaje combinado (más es más
 * conocido) y `completo` es `true`, porque cubre el pozo entero. Así `repartirEnVivo()` y
 * `repartirEnTercios()` reparten sin cambiar una línea, empates incluidos: un empate en el
 * borde sigue bajando entero. Este módulo, como `en-vivo.ts`, no lee archivos.
 */

import type { ConteoCitado, LineaCitada } from './en-vivo.ts';

/** El bloque `escuchas` de `src/data/spotify.json` (`CTR-21`). */
export interface EscuchasCitadas {
  readonly pagina: string;
  readonly consultado: string;
  readonly temas: readonly { readonly slug: string; readonly reproducciones: number }[];
}

/** Para cada slug del pozo con valor, cuántos del pozo tienen al menos ese valor. */
function alcances(pozo: ReadonlySet<string>, valores: ReadonlyMap<string, number>): Map<string, number> {
  const delPozo = [...valores].filter(([slug]) => pozo.has(slug));
  const res = new Map<string, number>();
  for (const [slug, v] of delPozo) res.set(slug, delPozo.filter(([, w]) => w >= v).length);
  return res;
}

/** Los valores del conteo de setlist.fm, solo las líneas con `slug` (las grafías y lo de afuera no cuentan). */
function valoresDelConteo(conteo: ConteoCitado): Map<string, number> {
  const m = new Map<string, number>();
  for (const l of conteo.temas) if (l.slug !== undefined && !m.has(l.slug)) m.set(l.slug, l.veces);
  return m;
}

/**
 * El conteo combinado para un pozo (`D-99`). Con una sola fuente presente, la usa sola; con
 * ninguna, devuelve `null` y los repartos dejan todo en `dificil`, como hasta ahora.
 */
export function combinarConteos(
  pozo: ReadonlySet<string>,
  conteo: ConteoCitado | null,
  escuchas: EscuchasCitadas | null,
): ConteoCitado | null {
  const fuentes: Map<string, number>[] = [];
  if (conteo !== null) fuentes.push(alcances(pozo, valoresDelConteo(conteo)));
  if (escuchas !== null) {
    fuentes.push(alcances(pozo, new Map(escuchas.temas.map((t) => [t.slug, t.reproducciones]))));
  }
  if (fuentes.length === 0) return null;

  const n = pozo.size;
  const temas: LineaCitada[] = [];
  for (const slug of pozo) {
    if (!fuentes.some((f) => f.has(slug))) continue;
    const suma = fuentes.reduce((acc, f) => acc + (f.get(slug) ?? n), 0);
    temas.push({ titulo: slug, slug, veces: fuentes.length * n - suma });
  }
  temas.sort((a, b) => b.veces - a.veces);

  const fechas = [conteo?.consultado, escuchas?.consultado].filter((f): f is string => f !== undefined).sort();
  return {
    pagina: [conteo?.pagina, escuchas?.pagina].filter(Boolean).join(' + '),
    consultado: fechas[0]!,
    completo: true,
    temas,
  };
}
