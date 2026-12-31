/**
 * Lo que el cancionero recuerda en este aparato: los temas elegidos y cómo le gusta leer a cada uno.
 * No sale del teléfono, y sin `localStorage` todo anda igual pero dura lo que dure la página.
 */

import type { Guardado } from '../memoria.ts';

const ELEGIDOS = 'arcade.cancionero.elegidos';
const LECTURA = 'arcade.cancionero.lectura';

/** Los tamaños de la letra, en rem. El del medio es el de siempre. */
export const TAMANOS = [0.8, 0.95, 1.1, 1.3, 1.55] as const;

export interface Lectura {
  readonly tamano: number;
  readonly tablatura: boolean;
  readonly velocidad: number;
}

export const LECTURA_DE_SIEMPRE: Lectura = { tamano: 1, tablatura: true, velocidad: 2 };

function leer(guardado: Guardado | null, clave: string): unknown {
  try {
    return JSON.parse(guardado?.getItem(clave) ?? 'null');
  } catch {
    return null;
  }
}

function escribir(guardado: Guardado | null, clave: string, valor: unknown): void {
  try {
    guardado?.setItem(clave, JSON.stringify(valor));
  } catch {
    // Lleno o negado: queda en la página.
  }
}

export function leerElegidos(guardado: Guardado | null): string[] {
  const leido = leer(guardado, ELEGIDOS);
  return Array.isArray(leido) ? [...new Set(leido.filter((s): s is string => typeof s === 'string'))] : [];
}

export const guardarElegidos = (guardado: Guardado | null, slugs: readonly string[]): void =>
  escribir(guardado, ELEGIDOS, slugs);

const entero = (v: unknown, min: number, max: number, si: number): number =>
  typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max ? v : si;

export function leerLectura(guardado: Guardado | null): Lectura {
  const l = (leer(guardado, LECTURA) ?? {}) as Partial<Record<keyof Lectura, unknown>>;
  return {
    tamano: entero(l.tamano, 0, TAMANOS.length - 1, LECTURA_DE_SIEMPRE.tamano),
    tablatura: typeof l.tablatura === 'boolean' ? l.tablatura : LECTURA_DE_SIEMPRE.tablatura,
    velocidad: entero(l.velocidad, 1, 6, LECTURA_DE_SIEMPRE.velocidad),
  };
}

export const guardarLectura = (guardado: Guardado | null, l: Lectura): void => escribir(guardado, LECTURA, l);
