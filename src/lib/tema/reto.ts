/**
 * El duelo del reto de "Adiviná el tema" (`D-97`): quién le ganó a quién.
 *
 * El link lo arma y lo lee `desafio.ts` (`armarLinkReto`, `leerReto`); acá vive solo la
 * cuenta, pura, para que un test la corra sin pantalla.
 *
 * ## La regla: primero los puntos, después el reloj
 *
 * El usuario lo pidió como carrera: *"a ver quién es más rápido"*. Pero el reloj solo no
 * puede decidir, porque el camino más rápido de la vuelta es **pasar los seis escalones sin
 * escuchar**: cuatro temas regalados en diez segundos le ganarían a cualquiera que los sacó.
 * Así que gana el que suma más puntos, y **si empatan en puntos, el más rápido**. Entre dos
 * que la clavan con una décima —que es donde está la gente que hace 20 y 30 segundos—
 * decide el reloj, que es lo que se quería.
 *
 * ## La décima
 *
 * El reloj del juego se escribe en segundos enteros (`reloj.ts`), y está bien para una
 * vuelta suelta. En un duelo no alcanza: 27,4 contra 27,9 es un empate en segundos y no lo
 * es. Por eso el reto se mide y se escribe **en décimas**, y solo en la pantalla del reto.
 * El link ya viaja en décimas (`aDecimas`), así que las dos marcas se comparan en la misma
 * unidad: la propia se redondea igual antes de comparar.
 */

import { puntos } from './escalera.ts';
import { aDecimas } from '../desafio.ts';

/** Lo que hizo uno de los dos: el paso de cada tema (0 = no salió) y su tiempo en décimas. */
export interface Marca {
  readonly pasos: readonly number[];
  readonly decimas: readonly number[];
}

export type Lado = 'vos' | 'rival' | 'empate';

export interface Duelo {
  readonly ganador: Lado;
  /** Por qué ganó: si alcanzó con los puntos o hizo falta el reloj. */
  readonly porReloj: boolean;
  readonly puntosVos: number;
  readonly puntosRival: number;
  readonly decimasVos: number;
  readonly decimasRival: number;
  /** Uno por tema, con la misma regla aplicada al tema solo. */
  readonly temas: readonly Lado[];
}

/** Los puntos de una marca, con la escalera de siempre. */
export function puntosDe(pasos: readonly number[]): number {
  return pasos.reduce((suma, p) => suma + (p > 0 ? puntos(p) : 0), 0);
}

function sumar(xs: readonly number[]): number {
  return xs.reduce((a, b) => a + b, 0);
}

function quien(pVos: number, pRival: number, dVos: number, dRival: number): Lado {
  if (pVos !== pRival) return pVos > pRival ? 'vos' : 'rival';
  if (dVos !== dRival) return dVos < dRival ? 'vos' : 'rival';
  return 'empate';
}

/** La marca propia, desde lo que guarda la isla (pasos y milisegundos). */
export function marcaPropia(pasos: readonly number[], ms: readonly number[]): Marca {
  return { pasos: [...pasos], decimas: ms.map(aDecimas) };
}

/** El duelo entero. Las dos marcas tienen que ser de la misma vuelta (mismo largo). */
export function duelo(vos: Marca, rival: Marca): Duelo {
  if (vos.pasos.length !== rival.pasos.length) throw new RangeError('las marcas no son de la misma vuelta');
  const puntosVos = puntosDe(vos.pasos);
  const puntosRival = puntosDe(rival.pasos);
  const decimasVos = sumar(vos.decimas);
  const decimasRival = sumar(rival.decimas);
  const ganador = quien(puntosVos, puntosRival, decimasVos, decimasRival);
  const temas = vos.pasos.map((p, i) =>
    quien(p > 0 ? puntos(p) : 0, (rival.pasos[i] ?? 0) > 0 ? puntos(rival.pasos[i]!) : 0, vos.decimas[i] ?? 0, rival.decimas[i] ?? 0),
  );
  return {
    ganador,
    porReloj: ganador !== 'empate' && puntosVos === puntosRival,
    puntosVos,
    puntosRival,
    decimasVos,
    decimasRival,
    temas,
  };
}

/**
 * Un tiempo del reto, con su décima: `8,4 s`, `1 m 04,2 s`. Registro 3, coma decimal.
 * Topeado en 99 minutos como el reloj de siempre.
 */
export function tiempoDelReto(decimas: number): string {
  const d = Math.max(0, Math.round(decimas));
  const min = Math.floor(d / 600);
  if (min > 99) return '+99 m';
  const resto = d - min * 600;
  const seg = Math.floor(resto / 10);
  const dec = resto % 10;
  if (min === 0) return `${seg},${dec} s`;
  return `${min} m ${String(seg).padStart(2, '0')},${dec} s`;
}
