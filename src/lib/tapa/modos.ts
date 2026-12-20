/**
 * Los cuatro modos de "Adiviná la tapa" (pedido del usuario, 2026-12-20).
 *
 * El juego nació de zoom (`UX-13`) y ese modo, el detalle, queda como uno más. Los otros
 * tres miran la misma tapa de otra manera, ordenados del más fácil al más bravo:
 *
 * - **imprenta**: la tapa entera, con el título tapado con cinta, que se imprime de a una
 *   tinta —las mismas pasadas de serigrafía del reveal (`ADR-05.4`)—. Cada tinta la pide
 *   quien juega, y puede contestar cuando quiera.
 * - **detalle**: el recorte de `UX-13`, que achica con la dificultad del ítem.
 * - **remolino**: la tapa entera retorcida alrededor del centro, tanto que el dibujo apenas
 *   se sostiene. La torsión sube con la dificultad del ítem.
 * - **colores**: ni un trazo. Una barra con las tintas de la tapa, cada una del ancho de lo
 *   que ocupa. Menos tintas cuanto más difícil el ítem.
 *
 * Módulo hoja: no importa nada, porque lo lee la isla (`islas.test.ts`).
 */

export const MODOS = ['imprenta', 'detalle', 'remolino', 'colores'] as const;
export type Modo = (typeof MODOS)[number];

type Dificultad = 'facil' | 'media' | 'dificil';

export const esModo = (s: string): s is Modo => (MODOS as readonly string[]).includes(s);

/**
 * Cuántos radianes gira el centro del remolino. El borde gira cero, así que lo que deforma
 * es la diferencia: con 9 radianes una letra del borde ya queda estirada en espiral.
 */
export const FUERZA_REMOLINO: Readonly<Record<Dificultad, number>> = {
  facil: 9,
  media: 12,
  dificil: 15,
};

/** Cuántas tintas trae la barra: más tintas, más pista. */
export const TINTAS_BARRA: Readonly<Record<Dificultad, number>> = {
  facil: 8,
  media: 6,
  dificil: 5,
};

/** Un rectángulo de cinta, en fracciones de la tapa: `[x, y, ancho, alto]`. */
export type Cinta = readonly [x: number, y: number, ancho: number, alto: number];
