/**
 * Qué temas sonaron hace poco en este aparato, para que «Adiviná el tema» no repita
 * (`D-108`). La usan la vuelta de cuatro (`vuelta.ts`) y «Jugá sin fin» (`sin-fin.ts`).
 *
 * Es una lista de slugs en `localStorage`, del más viejo al más nuevo. No sale del teléfono.
 *
 * ## Qué cuenta como «hace poco»
 *
 * Se mira **por nivel**: de los temas de un nivel que hay en el pozo, la mitad que sonó más
 * recién queda atrás en el sorteo; la otra mitad (y todo lo que nunca sonó) entra primero,
 * barajada. La mitad y no todo lo escuchado: si quedara atrás todo, con los 8 fáciles se
 * terminaría saliendo en el mismo orden cada ocho partidas.
 *
 * Es por nivel para que no cambie la dificultad: nunca pasa que, por haber escuchado los
 * medios, una vuelta salga entera de los difíciles.
 *
 * Nada de esto saca un tema del pozo: solo cambia el orden en que se sortea. Con un disco
 * solo, o sin dónde guardar, se juega igual.
 */

import type { Escalonable } from '../escalonar.ts';
import { turnos } from '../memoria.ts';
import type { Guardado } from './sin-fin.ts';

/** La clave de `localStorage`. */
export const CLAVE_OIDOS = 'arcade.tema.oidos';

/** Cuántos slugs se guardan, como mucho. Más que el catálogo entero no hace falta. */
export const TOPE_OIDOS = 120;

export interface ConSlug extends Escalonable {
  readonly slug: string;
}

/** La lista con `slug` como lo último que sonó. */
export function conOido(oidos: readonly string[], slug: string): string[] {
  return [...oidos.filter((s) => s !== slug), slug].slice(-TOPE_OIDOS);
}

/**
 * La memoria del aparato. Se lee una vez y se guarda en cada tema; si no hay dónde guardar
 * (modo privado, almacenamiento lleno o roto), dura lo que dure la página.
 */
export function abrirMemoria(guardado: Guardado | null): {
  readonly oidos: () => readonly string[];
  readonly anotar: (slug: string) => void;
} {
  let oidos: string[] = [];
  try {
    const leido: unknown = JSON.parse(guardado?.getItem(CLAVE_OIDOS) ?? '[]');
    if (Array.isArray(leido)) oidos = leido.filter((s): s is string => typeof s === 'string');
  } catch {
    // Algo roto guardado: se arranca de cero.
  }
  return {
    oidos: () => oidos,
    anotar(slug) {
      oidos = conOido(oidos, slug);
      try {
        guardado?.setItem(CLAVE_OIDOS, JSON.stringify(oidos));
      } catch {
        // Lleno o negado: queda en la memoria de la página.
      }
    },
  };
}

/** Primero lo que nunca sonó, después lo que sonó hace mucho y al final lo que sonó hace poco. */
export const turnoDe = (pozo: readonly ConSlug[], oidos: readonly string[]): ((t: ConSlug) => number) =>
  turnos(pozo, oidos, (t) => t.slug, (t) => t.dificultad);

/** Los temas del pozo que sonaron hace poco: la mitad más nueva de cada nivel. */
export function recientes(pozo: readonly ConSlug[], oidos: readonly string[]): ReadonlySet<string> {
  const nivelDe = new Map(pozo.map((t) => [t.slug, t.dificultad]));
  const delNivel = new Map<string, number>();
  for (const t of pozo) delNivel.set(t.dificultad, (delNivel.get(t.dificultad) ?? 0) + 1);

  const salida = new Set<string>();
  const tomados = new Map<string, number>();
  for (let i = oidos.length - 1; i >= 0; i--) {
    const nivel = nivelDe.get(oidos[i]!);
    if (nivel === undefined) continue;
    const van = tomados.get(nivel) ?? 0;
    if (van >= Math.floor(delNivel.get(nivel)! / 2)) continue;
    tomados.set(nivel, van + 1);
    salida.add(oidos[i]!);
  }
  return salida;
}
