/**
 * Las tintas de "Toxi Taxi" (`D-95`).
 *
 * **Acá no hay ni un hex.** Cada nombre de esta lista es un `--tx-<nombre>` de
 * `src/styles/tokens.css`, que es el único archivo del repo donde puede vivir un color
 * (`.claude/rules/diseno-marca.md`). La isla los lee una vez, al arrancar, con
 * `getComputedStyle`; `dibujo.test.ts` comprueba que la hoja los tenga todos y que no sobre uno.
 */

export const TINTAS = [
  'noche',
  'asfalto',
  'asfalto-luz',
  'vereda',
  'vereda-sombra',
  'techo-1',
  'techo-2',
  'techo-3',
  'techo-sombra',
  'tanque',
  'pasto',
  'pasto-luz',
  'arbol',
  'arbol-luz',
  'cal',
  'jaula',
  'lugar',
  'lugar-luz',
  'toldo',
  'amarillo',
  'amarillo-sombra',
  'tinta',
  'vidrio',
  'faro',
  'sombra',
  'ojo',
  'mosca',
  'mosca-ala',
  'destino',
  'piel',
  'fiera',
] as const;

export type Tinta = (typeof TINTAS)[number];

/** El prefijo de estas tintas en la hoja. */
export const PREFIJO = '--tx-';

export type Paleta = Readonly<Record<Tinta, string>>;

/**
 * Lee las tintas de la hoja ya calculada. Devuelve `null` si falta alguna: con una tinta de
 * menos el área saldría a medio pintar, y eso es peor que no arrancar.
 */
export function leerPaleta(valorDe: (nombre: string) => string): Paleta | null {
  const paleta: Partial<Record<Tinta, string>> = {};
  for (const t of TINTAS) {
    const valor = valorDe(PREFIJO + t).trim();
    if (!valor) return null;
    paleta[t] = valor;
  }
  return paleta as Paleta;
}
