/**
 * Las maneras de jugar "Adiviná la tapa" (`D-102`), y la que las baraja todas (`D-115`). Lo que
 * sabe la portada, la isla y el resultado, en un solo lado. Las cuatro maneras van de la más
 * fácil a la más brava; "mezcla" va primero porque es la que no se repite.
 *
 * Módulo hoja: lo lee la isla (`islas.test.ts`).
 */

import type { Dificultad } from '../quiz/banco.ts';

export const MANERAS = ['imprenta', 'detalle', 'remolino', 'colores'] as const;
/** Cómo llega una tapa. */
export type Manera = (typeof MANERAS)[number];

export const MODOS = ['mezcla', ...MANERAS] as const;
/** Lo que se elige en la portada. */
export type Modo = (typeof MODOS)[number];

export const esModo = (s: string): s is Modo => (MODOS as readonly string[]).includes(s);

/** Cuántas tintas como mucho tiene la barra de colores. Menos franjas, menos pistas. */
export const TINTAS_BARRA: Readonly<Record<Dificultad, number>> = { facil: 8, media: 6, dificil: 5 };

/** Dónde va la cinta que tapa el título de una tapa entera: `[x, y, ancho, alto]` en fracciones. */
export type Cinta = readonly [number, number, number, number];
