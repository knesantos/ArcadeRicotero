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
 *    y `armarRonda()` en `despues`: primero lo que nunca salió, después lo que salió hace mucho
 *    y al final de su nivel lo que salió hace poco. El que saca de a uno usa `enEspera()`.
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

/** Cuántos ids guarda cada juego, como mucho. Entra entero el banco más grande («Más o menos»). */
export const TOPE_VISTOS = 700;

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

/**
 * El turno de cada ítem adentro de su nivel: 0 si nunca salió, 1 si salió hace mucho, 2 si salió
 * hace poco. Con dos escalones volvía lo visto mientras quedaba banco sin estrenar.
 */
export function turnos<T>(
  banco: readonly T[],
  vistos: readonly string[],
  idDe: (item: T) => string,
  nivelDe?: (item: T) => string,
): (item: T) => number {
  const hace = recientes(banco, vistos, idDe, nivelDe);
  const salieron = new Set(vistos);
  return (item) => (hace.has(idDe(item)) ? 2 : salieron.has(idDe(item)) ? 1 : 0);
}

/** Lo que espera cuando se saca de a uno: todo lo visto y, si ya salió todo, la mitad más nueva. */
export function enEspera<T>(banco: readonly T[], vistos: readonly string[], idDe: (item: T) => string): ReadonlySet<string> {
  const salieron = new Set(vistos);
  return banco.some((i) => !salieron.has(idDe(i))) ? salieron : recientes(banco, vistos, idDe);
}

/** `turnos()` para un banco de preguntas, para el `despues` de `armarRonda()`. */
export function despuesDe<T extends { readonly id: string; readonly dificultad: string }>(
  banco: readonly T[],
  vistos: readonly string[],
): (item: T) => number {
  return turnos(banco, vistos, (i) => i.id, (i) => i.dificultad);
}
