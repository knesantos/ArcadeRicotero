/**
 * Las tintas de "Último bondi a Finisterre" (`D-94`).
 *
 * **Acá no hay ni un hex.** Cada nombre de esta lista es un `--bn-<nombre>` de
 * `src/styles/tokens.css`, que es el único archivo del repo donde puede vivir un color
 * (`.claude/rules/diseno-marca.md`). La isla los lee una vez, al arrancar, con
 * `getComputedStyle`; `tintas.test.ts` comprueba que la hoja los tenga todos.
 */

export const TINTAS = [
  'noche-1',
  'noche-2',
  'noche-3',
  'noche-4',
  'nube',
  'nube-luz',
  'estrella',
  'luna',
  'luna-sombra',
  'lejos-1',
  'lejos-2',
  'ventana',
  'ventana-fria',
  'muro-1',
  'muro-2',
  'muro-3',
  'muro-luz',
  'ladrillo',
  'ladrillo-luz',
  'ladrillo-sombra',
  'revoque',
  'revoque-luz',
  'revoque-sombra',
  'persiana',
  'persiana-luz',
  'persiana-sombra',
  'madera',
  'madera-luz',
  'baldosa',
  'baldosa-luz',
  'baldosa-sombra',
  'junta',
  'cordon',
  'amarillo',
  'amarillo-sombra',
  'asfalto',
  'asfalto-luz',
  'sodio',
  'sodio-luz',
  'hoja',
  'hoja-luz',
  'hoja-sombra',
  'tronco',
  'cal',
  'piel',
  'piel-sombra',
  'pelo',
  'pelo-luz',
  'jean',
  'jean-luz',
  'jean-sombra',
  'rojo',
  'rojo-sombra',
  'rojo-luz',
  'blanco',
  'gris',
  'gris-sombra',
  'tinta',
  'ambar',
  'ambar-luz',
  'espuma',
  'botella',
  'botella-luz',
  'chapa',
  'chapa-luz',
  'chapa-sombra',
  'interior',
  'celeste',
  'rosa',
  'rosa-luz',
  'lluvia',
  'rayo',
  'perro',
  'perro-sombra',
  'rata',
  'rata-luz',
  'paloma',
  'paloma-sombra',
  'frazada',
  'fuego',
  'fuego-luz',
  'violeta',
  'violeta-luz',
  'yerba',
  'humo',
  'alba-1',
  'alba-2',
  'alba-3',
  'alba-4',
  'sol',
  'sol-luz',
  'mar',
  'mar-sombra',
  'mar-luz',
  'niebla',
] as const;

export type Tinta = (typeof TINTAS)[number];

/** El prefijo de estas tintas en la hoja. */
export const PREFIJO = '--bn-';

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
