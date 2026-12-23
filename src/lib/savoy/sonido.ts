/**
 * El sonido de "Un pacman en el Savoy" (`D-112`). El motor es el del plataformas
 * (`bondi/sonido.ts`): mismo volumen maestro, mismo tope de voces, mismo sello que calla todo.
 *
 * **La música es el tema, en 8 bits:** la figura de guitarra con que arranca *Un Pacman en el
 * Savoy* y, abajo, el bajo de la estrofa. Se toca de a corcheas contra el reloj del mundo, así
 * que con la pausa se calla sola. Con hambre se corre a otra cosa: una sirena de dos notas.
 *
 * Entre piso y piso suena el tema de verdad: un tramo distinto por ascensor (`partes`, en
 * `savoy.json`) si el sitio lo tiene entero, y si no, el pedazo de diez segundos.
 * Ningún sonido es el único aviso de nada.
 */

import { sonarNotas, type Nota } from '../bondi/sonido.ts';
import type { Evento } from './mundo.ts';

export {
  armarSonido, callar, cargarTema, cortarTema, estaCallado, latirTema, parteQueSuena, prepararEntero, tocarParte, tocarTema, type Tramo,
} from '../bondi/sonido.ts';

/** Cuántos cuadros del mundo dura una corchea. */
export const CORCHEA = 9;

const HZ: Readonly<Record<string, number>> = {
  Bb1: 58.27, A1: 55, C2: 65.41, D2: 73.42, F2: 87.31, G2: 98, C3: 130.81,
  D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, Bb4: 466.16, C5: 523.25, D5: 587.33,
};
const leer = (texto: string): readonly (number | null)[] => texto.trim().split(/\s+/).map((n) => (n === '-' ? null : HZ[n]!));

/** La entrada de la guitarra, y la vuelta que la cierra. */
export const PUNTEO = leer(`
  D4 E4 F4 D4 E4 F4 D4 -   G4 A4 Bb4 G4 A4 Bb4 G4 -
  D4 E4 F4 D4 E4 F4 F4 -   D5 - Bb4 - D5 - - -
  - - - - - - - -          - - - - - - - -
  D4 E4 F4 D4 E4 F4 D4 -   A4 - G4 - F4 - E4 -`);
/** El bajo de la estrofa. */
export const BAJO = leer(`
  D2 - D2 - C2 - D2 -      G2 - G2 - F2 - G2 -
  D2 - D2 - C2 - D2 -      Bb1 - Bb1 - A1 - A1 -
  D2 - D2 - C2 - D2 -      G2 - G2 - F2 - G2 -
  D2 - D2 - C2 - D2 -      Bb1 - Bb1 - A1 - C2 -`);

/** Lo que suena en la corchea `n`. Pura, para poder probarla. */
export function notasDelCompas(n: number, hambre: boolean): readonly Nota[] {
  if (hambre) {
    const f = n % 2 === 0 ? 220 : 330;
    return [['triangle', f, f * 1.45, 0, 0.13, 0.6]];
  }
  const i = n % PUNTEO.length;
  const notas: Nota[] = [];
  const alto = PUNTEO[i];
  const bajo = BAJO[i];
  if (alto) notas.push(['square', alto, alto, 0, 0.12, 0.15]);
  if (bajo) notas.push(['triangle', bajo * 2, bajo * 2, 0, 0.2, 0.7]);
  return notas;
}
export const tocarCompas = (n: number, hambre: boolean): boolean => sonarNotas(notasDelCompas(n, hambre));

/** Los redonditos van aparte, en `mascar`: son dos notas que se turnan. */
export const EFECTOS: Readonly<Partial<Record<Evento, readonly Nota[]>>> = {
  ojo: [
    ['square', 330, 660, 0, 0.12, 0.4],
    ['square', 440, 880, 0.12, 0.18, 0.4],
  ],
  come: [
    ['sawtooth', 160, 60, 0, 0.12, 0.6],
    ['square', 440, 1320, 0.1, 0.3, 0.4],
  ],
  asomaRegalo: [['sine', 880, 1175, 0, 0.16, 0.4]],
  regalo: [
    ['square', 784, 784, 0, 0.07, 0.4],
    ['square', 1047, 1047, 0.08, 0.07, 0.4],
    ['square', 1319, 1319, 0.16, 0.16, 0.4],
  ],
  // El mono: un chillido.
  asomaMono: [
    ['square', 1200, 1700, 0, 0.06, 0.22],
    ['square', 1300, 1900, 0.09, 0.07, 0.22],
  ],
  mono: [
    ['square', 1300, 1900, 0, 0.06, 0.3],
    ['square', 1500, 2100, 0.08, 0.06, 0.3],
    ['square', 1300, 2000, 0.16, 0.1, 0.3],
  ],
  monoPaga: [
    ['square', 2000, 500, 0, 0.3, 0.35],
    ['sawtooth', 200, 70, 0.05, 0.2, 0.5],
  ],
  golpe: [
    ['square', 587, 294, 0.28, 0.2, 0.5],
    ['square', 466, 233, 0.5, 0.2, 0.5],
    ['square', 349, 110, 0.72, 0.5, 0.5],
  ],
  ficha: [
    ['square', 1047, 1047, 0, 0.07, 0.4],
    ['square', 1319, 1319, 0.08, 0.07, 0.4],
    ['square', 1568, 1568, 0.16, 0.24, 0.4],
  ],
  limpio: [
    ['square', 587, 587, 0, 0.1, 0.45],
    ['square', 698, 698, 0.11, 0.1, 0.45],
    ['square', 880, 880, 0.22, 0.1, 0.45],
    ['square', 1175, 1175, 0.33, 0.35, 0.45],
    ['triangle', 147, 147, 0.33, 0.35, 0.9],
  ],
  fin: [
    ['square', 294, 294, 0, 0.18, 0.45],
    ['square', 262, 262, 0.2, 0.18, 0.45],
    ['square', 220, 147, 0.4, 0.5, 0.45],
  ],
};

export function sonar(evento: Evento): boolean {
  const notas = EFECTOS[evento];
  return notas ? sonarNotas(notas) : false;
}

/** El mordisco: sube uno, baja el otro. */
export const notaDeMordisco = (n: number): Nota => (n % 2 === 0 ? ['triangle', 260, 520, 0, 0.06, 0.55] : ['triangle', 520, 260, 0, 0.06, 0.55]);
export const mascar = (n: number): boolean => sonarNotas([notaDeMordisco(n)]);
