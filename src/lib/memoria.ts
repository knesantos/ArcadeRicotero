/**
 * Lo que ya salió en este aparato, para que ningún juego repita de una partida a la otra
 * (`D-111`). Es la regla de `D-108`, que nació en «Adiviná el tema» (`tema/memoria.ts`),
 * escrita para cualquier juego de banco: una lista de ids por juego en `localStorage`, del
 * más viejo al más nuevo. No sale del teléfono.
 *
 * ## Cómo se usa
 *
 * 1. `const memoria = abrirMemoria('quiz', guardadoDelAparato())`, una vez, en la isla.
 * 2. Al sortear, `despuesDe(banco, memoria.vistos())` da la función que piden `escalonar()`
 *    y `armarRonda()` en `despues`: lo que salió hace poco queda al final de su nivel.
 * 3. `memoria.anotar(id)` cuando el ítem **se muestra**, no cuando se sortea: lo que no se
 *    llegó a ver tiene que poder salir en la partida siguiente.
 *
 * ## Qué cuenta como «hace poco»
 *
 * Por nivel, la mitad que salió más recién. La mitad y no todo, para que un nivel chico no
 * termine saliendo siempre en el mismo orden; por nivel, para que no cambie la dificultad.
 * Nada sale del banco: solo cambia el orden del sorteo.
 *
 * Módulo hoja: lo leen las islas (`islas.test.ts`).
 */

/** Lo que hace falta de `localStorage`. Se pasa de afuera para probarlo sin navegador. */
export interface Guardado {
  getItem(clave: string): string | null;
  setItem(clave: string, valor: string): void;
}

/** Cuántos ids guarda cada juego, como mucho. */
export const TOPE_VISTOS = 400;

/** La clave de `localStorage` de un juego. */
export const claveVistos = (juego: string): string => `arcade.${juego}.vistos`;

/** El `localStorage` del aparato, o nada (modo privado, o un navegador que lo niega). */
export function guardadoDelAparato(): Guardado | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export interface Memoria {
  /** Los ids, del más viejo al más nuevo. */
  readonly vistos: () => readonly string[];
  readonly anotar: (id: string) => void;
}

/** Se lee una vez y se guarda en cada ítem. Sin dónde guardar, dura lo que dure la página. */
export function abrirMemoria(juego: string, guardado: Guardado | null): Memoria {
  const clave = claveVistos(juego);
  let vistos: string[] = [];
  try {
    const leido: unknown = JSON.parse(guardado?.getItem(clave) ?? '[]');
    if (Array.isArray(leido)) vistos = leido.filter((s): s is string => typeof s === 'string');
  } catch {
    // Algo roto guardado: se arranca de cero.
  }
  return {
    vistos: () => vistos,
    anotar(id) {
      vistos = [...vistos.filter((s) => s !== id), id].slice(-TOPE_VISTOS);
      try {
        guardado?.setItem(clave, JSON.stringify(vistos));
      } catch {
        // Lleno o negado: queda en la memoria de la página.
      }
    },
  };
}

/** Lo que salió hace poco: la mitad más nueva de cada nivel (o del banco, si no hay niveles). */
export function recientes<T>(
  banco: readonly T[],
  vistos: readonly string[],
  idDe: (item: T) => string,
  nivelDe: (item: T) => string = () => '',
): ReadonlySet<string> {
  const nivel = new Map<string, string>();
  const lugares = new Map<string, number>();
  for (const item of banco) {
    const id = idDe(item);
    if (nivel.has(id)) continue;
    const n = nivelDe(item);
    nivel.set(id, n);
    lugares.set(n, (lugares.get(n) ?? 0) + 1);
  }
  for (const [n, cuantos] of lugares) lugares.set(n, Math.floor(cuantos / 2));

  const salida = new Set<string>();
  for (let i = vistos.length - 1; i >= 0; i--) {
    const id = vistos[i]!;
    const n = nivel.get(id);
    if (n === undefined || salida.has(id) || lugares.get(n)! <= 0) continue;
    lugares.set(n, lugares.get(n)! - 1);
    salida.add(id);
  }
  return salida;
}

/** Para `despues` de `armarRonda()`: 1 si el ítem salió hace poco, 0 si puede salir. */
export function despuesDe<T extends { readonly id: string; readonly dificultad: string }>(
  banco: readonly T[],
  vistos: readonly string[],
): (item: T) => number {
  const hace = recientes(banco, vistos, (i) => i.id, (i) => i.dificultad);
  return (item) => (hace.has(item.id) ? 1 : 0);
}
