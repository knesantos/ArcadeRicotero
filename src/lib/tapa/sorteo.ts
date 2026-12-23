/**
 * Que la segunda partida de "Adiviná la tapa" no sea la primera (`D-115`). Son diez tapas y no
 * va a haber más: la variedad sale de **cómo se mira** cada una.
 *
 * Todo lo que ya salió se anota en una sola lista (`lib/memoria.ts`, juego `tapa`), con un
 * signo que dice qué es:
 *
 *   `TP-004`           salió la tapa
 *   `TP-004/2`         con su tercer recorte
 *   `TP-004~ondas`     deformada así
 *   `TP-004@colores`   en la mezcla, de esta manera
 *   `TP-004=luz`       con las tintas en este orden
 *
 * De cada cosa sale **lo que hace más tiempo que no sale**, y lo que nunca salió va primero.
 *
 * Módulo hoja: lo lee la isla (`islas.test.ts`).
 */

import type { Dificultad } from '../quiz/banco.ts';
import { TITULOS_DE_DISCO } from './banco.ts';
import type { Tinta } from './colores.ts';
import { MANERAS, TINTAS_BARRA, type Manera } from './modos.ts';

export type Azar = () => number;

function barajar<T>(xs: readonly T[], azar: Azar): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** La tapa a la que se refiere una anotación. */
const tapaDe = (anotado: string): string => anotado.split(/[/~@=]/, 1)[0]!;

/** Las últimas `cuantas` tapas distintas que salieron. */
export function tapasRecientes(vistos: readonly string[], cuantas: number): ReadonlySet<string> {
  const salida = new Set<string>();
  for (let i = vistos.length - 1; i >= 0 && salida.size < cuantas; i--) salida.add(tapaDe(vistos[i]!));
  return salida;
}

/** Lo que nunca salió, sorteado; si ya salió todo, lo más viejo. */
export function menosVisto<T>(
  opciones: readonly T[],
  vistos: readonly string[],
  clave: (opcion: T) => string,
  azar: Azar,
): T {
  return barajar(opciones, azar).sort((a, b) => vistos.lastIndexOf(clave(a)) - vistos.lastIndexOf(clave(b)))[0]!;
}

/** Cuántos de los tres distractores salen de los parecidos, por dificultad. */
export const PARECIDOS_EN_LAS_OPCIONES: Readonly<Record<Dificultad, number>> = { facil: 0, media: 2, dificil: 3 };

/**
 * Las cuatro opciones de una partida: la buena y tres discos sorteados de los otros nueve. En
 * las difíciles, los tres salen de los que más se confunden con el de la tapa; en las fáciles,
 * de cualquiera. El orden lo baraja después `armarRonda()`.
 */
export function opcionesDe(
  item: { readonly dificultad: Dificultad; readonly imagen: { readonly disco: string }; readonly parecidos: readonly string[] },
  azar: Azar,
): { texto: string; correcta: boolean }[] {
  const disco = item.imagen.disco;
  const cerca = barajar(item.parecidos, azar).slice(0, PARECIDOS_EN_LAS_OPCIONES[item.dificultad]);
  const resto = barajar(
    TITULOS_DE_DISCO.filter((t) => t !== disco && !cerca.includes(t)),
    azar,
  ).slice(0, 3 - cerca.length);
  return [{ texto: disco, correcta: true }, ...[...cerca, ...resto].map((texto) => ({ texto, correcta: false }))];
}

/** Las seis de la mezcla: la imprenta y los colores una vez, el recorte y la deformada dos. */
const BOLSA: readonly Manera[] = ['imprenta', 'detalle', 'detalle', 'remolino', 'remolino', 'colores'];

/**
 * De qué manera llega cada tapa de una ronda mezclada. Arranca por una fácil (imprenta o
 * recorte), nunca van dos iguales seguidas, están las cuatro, y entre los órdenes posibles se
 * queda con el que menos repite la manera en que cada tapa llegó la última vez.
 */
export function repartirManeras(ids: readonly string[], vistos: readonly string[], azar: Azar): Manera[] {
  const ultima = (id: string): Manera | undefined =>
    MANERAS.map((m) => [m, vistos.lastIndexOf(`${id}@${m}`)] as const)
      .filter(([, i]) => i >= 0)
      .sort((a, b) => b[1] - a[1])[0]?.[0];
  const antes = ids.map(ultima);

  let mejor: Manera[] | null = null;
  let repetidas = Infinity;
  for (let intento = 0; intento < 600 && repetidas > 0; intento++) {
    const orden = barajar(BOLSA, azar);
    if (orden[0] !== 'imprenta' && orden[0] !== 'detalle') continue;
    if (orden.some((m, i) => m === orden[i - 1])) continue;
    const n = ids.filter((_, i) => orden[i] === antes[i]).length;
    if (n < repetidas) {
      mejor = orden;
      repetidas = n;
    }
  }
  const orden = mejor ?? ['imprenta', 'detalle', 'remolino', 'detalle', 'colores', 'remolino'];
  return ids.map((_, i) => orden[i % orden.length]!);
}

/** En qué orden van las franjas de la barra. */
export const ORDENES_DE_BARRA = ['mayor', 'menor', 'luz', 'revuelta'] as const;
export type OrdenDeBarra = (typeof ORDENES_DE_BARRA)[number];

export interface Barra {
  /** Cuántas tintas como mucho. */
  readonly tintas: number;
  readonly orden: OrdenDeBarra;
  /** Franjas acostadas, una arriba de otra, en vez de paradas una al lado de otra. */
  readonly acostada: boolean;
}

/** La barra de una partida: una tinta más o menos que la base, y otro orden que la vez pasada. */
export function sortearBarra(id: string, dificultad: Dificultad, vistos: readonly string[], azar: Azar): Barra {
  return {
    tintas: TINTAS_BARRA[dificultad] - 1 + Math.floor(azar() * 3),
    orden: menosVisto(ORDENES_DE_BARRA, vistos, (o) => `${id}=${o}`, azar),
    acostada: azar() < 0.5,
  };
}

/** Las tintas en el orden pedido. Las partes no cambian: la proporción es la pista. */
export function ordenarTintas(tintas: readonly Tinta[], orden: OrdenDeBarra, azar: Azar): Tinta[] {
  const luz = (t: Tinta): number => t.r * 0.3 + t.g * 0.59 + t.b * 0.11;
  if (orden === 'mayor') return [...tintas].sort((a, b) => b.parte - a.parte);
  if (orden === 'menor') return [...tintas].sort((a, b) => a.parte - b.parte);
  if (orden === 'luz') return [...tintas].sort((a, b) => luz(b) - luz(a));
  return barajar(tintas, azar);
}
