/**
 * «Jugá sin fin»: el modo infinito de «Adiviná el tema» (`D-98`, `T-546`).
 *
 * Los temas siguen saliendo hasta que se gastan las cinco fichas. Lo que importa no es el
 * puntaje sino **hasta dónde llegaste**: la cifra grande del resultado es cuántos temas
 * sacaste, y el puntaje queda abajo, en su renglón.
 *
 * Vive acá, fuera de la isla, para que un test lo pueda correr: la isla no se importa
 * desde Node. La isla (`partida-tema.ts`) solo pregunta.
 *
 * ## Qué gasta una ficha
 *
 * - **Arriesgar mal** gasta una. Además abre el escalón siguiente, como en la vuelta de
 *   cuatro: errar sigue comprando audio, ahora con precio.
 * - **Quedarse sin escalones** gasta una: pasar en el último paso cierra el tema en 0, y eso
 *   es no sacarlo. Si el último intento fue un error, es esa misma ficha, no dos.
 * - **Pedir más audio no gasta nada.** Solo baja lo que vale el tema (la escalera de
 *   `escalera.ts`, intacta). Así el que llega sin idea puede ir hasta el resto de cada tema y
 *   perder, como mucho, una ficha por tema: nadie se queda afuera en el primer tema.
 *
 * ## El orden
 *
 * La cola es el pozo entero, **sin repetir**, de lo fácil a lo difícil (`escalonar`,
 * `BR-01`): se pone oscuro a medida que avanzás. Si se acaba el pozo con fichas en la mano,
 * la corrida termina igual.
 *
 * Desde `D-108` abre con **dos** fáciles y no con todos: con ocho adelante y cinco fichas,
 * casi toda corrida eran las mismas canciones. Los demás fáciles se mezclan en el tramo del
 * medio. Y en cada tramo, lo que sonó hace poco en este aparato va al final (`memoria.ts`).
 */

import { escalonar } from '../escalonar.ts';
import { recientes, type ConSlug } from './memoria.ts';
import { INTENTOS } from './escalera.ts';

/** Las fichas de una corrida. Cada error se come una; con cero, se termina. */
export const FICHAS = 5;

/** Cuántas filas entran en la tarjeta (`tarjeta/plan.ts`, `MAX_FILAS`). */
export const FILAS_TARJETA = 6;

/** Cuántos fáciles abren la corrida. El resto de los fáciles sale mezclado con los medios. */
export const FACILES_AL_ABRIR = 2;

/** La cola de la corrida: todo el pozo, sin repetir, de lo fácil a lo difícil. */
export function armarCola<T extends ConSlug>(
  pozo: readonly T[],
  azar: () => number = Math.random,
  oidos: readonly string[] = [],
): T[] {
  const hace = recientes(pozo, oidos);
  const despues = (slug: string) => (hace.has(slug) ? 1 : 0);
  const faciles = escalonar(pozo.filter((t) => t.dificultad === 'facil'), pozo.length, azar, {
    despues: (t) => despues((t as T).slug),
  });
  const abren = new Set(faciles.slice(0, FACILES_AL_ABRIR).map((t) => t.slug));
  // Para ordenar, un fácil que no abre cuenta como medio. El tema que se devuelve es el de siempre.
  const fichas = pozo.map((tema) => ({
    tema,
    slug: tema.slug,
    dificultad: tema.dificultad === 'facil' && !abren.has(tema.slug) ? 'media' : tema.dificultad,
  }));
  return escalonar(fichas, fichas.length, azar, {
    despues: (f) => despues((f as (typeof fichas)[number]).slug),
  }).map((f) => f.tema);
}

/**
 * Si el intento que se acaba de gastar cuesta una ficha.
 *
 * @param erro      `true` si fue un error al arriesgar, `false` si fue un pase
 * @param gastados  cuántos intentos lleva el tema, contando este
 */
export function cuestaFicha(erro: boolean, gastados: number): boolean {
  return erro || gastados >= INTENTOS;
}

/** Si la corrida terminó después de cerrar el tema número `jugados`. */
export function termino(fichas: number, jugados: number, largoCola: number): boolean {
  return fichas <= 0 || jugados >= largoCola;
}

/** Las claves de `SIN_FIN.tramos` en `copy.ts`. */
export type TramoSinFin = 'bajo' | 'medio' | 'alto' | 'todos';

/**
 * Cómo le fue a la corrida. Los cortes son temas sacados, topeados por el tamaño del pozo:
 * con un disco solo (nueve temas) no se le puede pedir quince a nadie.
 *
 * @param sacados  temas que salieron
 * @param pozo     cuántos temas tenía la cola
 * @param fichas   las fichas que quedaron al final
 */
export function tramoSinFin(sacados: number, pozo: number, fichas: number): TramoSinFin {
  if (fichas > 0 && pozo > 0) return 'todos';
  const corteMedio = Math.min(3, Math.ceil(pozo * 0.3));
  const corteAlto = Math.min(15, Math.ceil(pozo * 0.6));
  if (sacados >= corteAlto) return 'alto';
  if (sacados >= corteMedio) return 'medio';
  return 'bajo';
}

/** La clave de `localStorage` de la mejor corrida, una por pozo (`D-48` hizo lo mismo en Más o menos). */
export function claveMejor(disco: string | null): string {
  return disco ? `arcade.tema.sin-fin.mejor.${disco}` : 'arcade.tema.sin-fin.mejor';
}

/** Lo que hace falta de `localStorage`. Se pasa de afuera para poder probarlo sin navegador. */
export interface Guardado {
  getItem(clave: string): string | null;
  setItem(clave: string, valor: string): void;
}

/**
 * Anota la corrida y devuelve la mejor que había antes y si esta la superó.
 * Si no hay dónde guardar (modo privado, almacenamiento lleno), no pasa nada: la corrida
 * se juega igual y el resultado no muestra la marca.
 */
export function anotarMejor(
  guardado: Guardado | null,
  disco: string | null,
  sacados: number,
): { readonly antes: number | null; readonly nueva: boolean } {
  if (!guardado) return { antes: null, nueva: false };
  try {
    const clave = claveMejor(disco);
    const leido = Number.parseInt(guardado.getItem(clave) ?? '', 10);
    const antes = Number.isFinite(leido) && leido >= 0 ? leido : null;
    const nueva = sacados > 0 && (antes === null || sacados > antes);
    if (nueva) guardado.setItem(clave, String(sacados));
    return { antes, nueva };
  } catch {
    return { antes: null, nueva: false };
  }
}

/**
 * Qué temas van a la tarjeta, que tiene seis filas: los mejor sacados (con menos audio),
 * en el orden en que sonaron. Si no salió ninguno, los primeros.
 *
 * @param marcador el paso en que salió cada tema, o 0 si no salió
 */
export function filasDeLaTarjeta(marcador: readonly number[]): number[] {
  const sacados = marcador
    .map((p, i) => ({ p, i }))
    .filter((x) => x.p > 0)
    .sort((a, b) => a.p - b.p || a.i - b.i)
    .slice(0, FILAS_TARJETA)
    .map((x) => x.i);
  if (sacados.length > 0) return sacados.sort((a, b) => a - b);
  return marcador.slice(0, FILAS_TARJETA).map((_, i) => i);
}
