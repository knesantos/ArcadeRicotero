/**
 * El sonido de "Alien Duce invaders" (`D-96` punto 2, `UX-41` §6).
 *
 * **Comparte el motor del plataformas** (`bondi/sonido.ts`): el mismo volumen maestro, el
 * mismo sello que calla todo y el mismo `<audio>` del tema entero, que baja de a tramos. Lo que
 * es de este juego son los efectos y la marcha. Los dos juegos nunca suenan a la vez, porque
 * son dos páginas.
 *
 * - **Los efectos** van en onda cuadrada, en 8 bits, uno por cada cosa que pasa en el mundo.
 *   **Ninguno es el único aviso:** cada uno tiene su par a la vista.
 * - **La marcha** es el paso de la formación: un golpe de bajo por paso, en un ciclo de cuatro
 *   notas que baja. Se apura sola, porque el paso se apura. **No se pelea con el tema:** va en
 *   triángulo, grave y bajito, y más bajito todavía mientras suena *Alien Duce*.
 * - ***Alien Duce* suena durante la partida.** Es una excepción declarada a `D-37` punto 4:
 *   acá no hay nada que adivinar. Sale del archivo entero, por el tramo que dice
 *   `invaders.json`. Si el archivo no está, suena en vuelta el pedazo de diez segundos que el
 *   sitio ya servía.
 *
 * Todo se calla sin quejarse si no hay Web Audio: el juego se juega igual (los molinetes van
 * abiertos).
 */

import { sonarNotas, type Nota } from '../bondi/sonido.ts';
import type { Evento } from './mundo.ts';

export {
  armarSonido,
  callar,
  cargarTema,
  cortarTema,
  estaCallado,
  latirTema,
  prepararEntero,
  suenaElTema,
  suspenderTema,
  tocarParte,
  tocarTema,
} from '../bondi/sonido.ts';

/**
 * Los efectos, por evento del mundo. Los que no están acá no suenan: la marcha va aparte, y el
 * tiro de cada bicho no suena, porque con siete oleadas tirando sería un ruido de fondo que
 * tapa al tema.
 */
export const EFECTOS: Readonly<Partial<Record<Evento, readonly Nota[]>>> = {
  // El tiro de la nave: un chasquido que sube.
  disparo: [['square', 880, 1760, 0, 0.07, 0.32]],
  // Un bicho que cae: un ruido que baja de golpe.
  cae: [
    ['square', 620, 120, 0, 0.12, 0.45],
    ['sawtooth', 300, 60, 0.02, 0.1, 0.3],
  ],
  // La racha que sube un escalón: dos notas, la segunda una quinta arriba.
  racha: [
    ['square', 784, 784, 0, 0.06, 0.35],
    ['square', 1175, 1175, 0.07, 0.14, 0.35],
  ],
  // La racha que se corta: una que se cae.
  corta: [['square', 330, 165, 0, 0.14, 0.28]],
  // Tu tiro que se come uno de ellos en el aire.
  choque: [['square', 1200, 600, 0, 0.05, 0.3]],
  // Uno que se larga en picada: la sirena.
  pica: [
    ['square', 660, 990, 0, 0.12, 0.3],
    ['square', 990, 660, 0.12, 0.12, 0.3],
  ],
  // La nave rota.
  golpe: [
    ['square', 420, 50, 0, 0.5, 0.6],
    ['sawtooth', 200, 40, 0.05, 0.45, 0.45],
  ],
  // La nave que vuelve, parpadeando.
  vuelve: [
    ['square', 523, 523, 0, 0.06, 0.35],
    ['square', 784, 784, 0.07, 0.1, 0.35],
  ],
  // El jefe entra: la bocina de un bondi, dos toques con dos notas a la vez.
  jefe: [
    ['square', 311, 311, 0, 0.18, 0.4],
    ['square', 392, 392, 0, 0.18, 0.4],
    ['square', 311, 311, 0.26, 0.42, 0.4],
    ['square', 392, 392, 0.26, 0.42, 0.4],
  ],
  // El Zumba acusa el golpe.
  toca: [['square', 520, 180, 0, 0.1, 0.45]],
  // La chapa se come el tiro: un golpe a lata, agudo y corto.
  chapa: [['square', 1865, 1480, 0, 0.04, 0.2]],
  // Se prenden las luces: está por atacar.
  avisa: [['square', 247, 370, 0, 0.16, 0.25]],
  // Se rompe algo y acelera.
  enoja: [
    ['square', 440, 880, 0.1, 0.2, 0.35],
    ['sawtooth', 90, 260, 0, 0.35, 0.5],
  ],
  // Una parada que pierde un pedazo: un crujido grave y bajito, porque pasa seguido.
  astilla: [['square', 150, 70, 0, 0.05, 0.16]],
  // El último bondi asoma allá arriba: la bocina del jefe, de lejos.
  asoma: [
    ['square', 311, 311, 0, 0.09, 0.2],
    ['square', 392, 392, 0.12, 0.2, 0.2],
  ],
  // Le diste: chapa que se hunde y el motor que acelera.
  abolla: [
    ['square', 988, 494, 0, 0.09, 0.4],
    ['square', 247, 740, 0.1, 0.3, 0.35],
  ],
  // El bondi que se viene abajo.
  derrumbe: [
    ['square', 160, 30, 0.1, 0.8, 0.45],
    ['sawtooth', 320, 40, 0, 0.9, 0.5],
  ],
  // Oleada limpia: tres notas que suben.
  limpia: [
    ['square', 523, 523, 0, 0.08, 0.4],
    ['square', 659, 659, 0.09, 0.08, 0.4],
    ['square', 784, 784, 0.18, 0.2, 0.4],
  ],
  // Los bichos tocan la vereda.
  invasion: [
    ['square', 220, 55, 0, 0.6, 0.55],
    ['sawtooth', 110, 40, 0.1, 0.5, 0.4],
  ],
  // Se acabó la función.
  fin: [
    ['square', 392, 392, 0, 0.16, 0.45],
    ['square', 330, 330, 0.18, 0.16, 0.45],
    ['square', 262, 196, 0.36, 0.45, 0.45],
  ],
  // Limpiaste el disco.
  ganado: [
    ['square', 523, 523, 0, 0.09, 0.45],
    ['square', 659, 659, 0.1, 0.09, 0.45],
    ['square', 784, 784, 0.2, 0.09, 0.45],
    ['square', 1047, 1047, 0.3, 0.09, 0.45],
    ['square', 1319, 1319, 0.4, 0.4, 0.45],
    ['triangle', 131, 131, 0.4, 0.4, 0.9],
  ],
};

/** Suena lo que pasó. Devuelve si sonó. */
export function sonar(evento: Evento): boolean {
  const notas = EFECTOS[evento];
  return notas ? sonarNotas(notas) : false;
}

/** Hasta qué bicho seguido sube la nota: después se queda arriba, para no chillar. */
const TOPE_DE_SUBIDA = 24;

/**
 * Un bicho que cae, con la racha que llevás: es el efecto de siempre, medio tono más agudo cada
 * dos seguidos. Se oye que venís bien sin mirar el marcador. Pura, para poder probarla.
 */
export function notasDeCaida(racha: number): readonly Nota[] {
  const sube = 2 ** (Math.floor(Math.min(Math.max(racha, 1), TOPE_DE_SUBIDA) / 2) / 12);
  return EFECTOS.cae!.map(([onda, desde, hasta, arranca, dura, nivel]) => [onda, desde * sube, hasta * sube, arranca, dura, nivel] as Nota);
}

export function caer(racha: number): boolean {
  return sonarNotas(notasDeCaida(racha));
}

/** Las cuatro notas de la marcha, que bajan: un la, un sol, un fa y un mi, dos octavas abajo. */
export const MARCHA = [110, 98, 87.31, 82.41] as const;
/** Qué tan fuerte va la marcha, sola o con el tema de fondo (`UX-41` §6). */
export const NIVEL_MARCHA = { sola: 0.9, conTema: 0.45 } as const;

/** La nota de marcha del paso `n`. Pura, para poder probarla. */
export function notaDeMarcha(paso: number, conTema: boolean): Nota {
  const hz = MARCHA[((paso % MARCHA.length) + MARCHA.length) % MARCHA.length]!;
  return ['triangle', hz, hz, 0, 0.09, conTema ? NIVEL_MARCHA.conTema : NIVEL_MARCHA.sola];
}

/** Un paso de la formación. */
export function marchar(paso: number, conTema: boolean): boolean {
  return sonarNotas([notaDeMarcha(paso, conTema)]);
}
