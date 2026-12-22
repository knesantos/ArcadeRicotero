/**
 * La barra de colores de "Adiviná la tapa" (`modos.ts`): de los píxeles de una tapa, sus
 * tintas y cuánto ocupa cada una. Puro, sin DOM.
 *
 * **La proporción es la pista, así que tiene que ser verdad.** La primera versión partía los
 * píxeles por la mediana, y ese corte da mitades, cuartos y octavos con cualquier tapa: la
 * barra medía el método y no el disco. Acá cada píxel va con la tinta que más se le parece
 * (k-medias) y la parte es cuántos le tocaron.
 *
 * Es determinista: las tintas de arranque se eligen siempre igual, cada una la más lejana de
 * las que ya están, y así entra también el color chico que hace reconocible a una tapa.
 */

export interface Tinta {
  readonly r: number;
  readonly g: number;
  readonly b: number;
  /** Fracción de la tapa, de 0 a 1. Las de una barra suman 1. */
  readonly parte: number;
}

type Px = readonly [number, number, number];

/** Debajo de esta distancia (RGB) dos tintas se leen como una. */
const IGUALES = 28;
const VUELTAS = 12;

const lejos = (a: Px, b: Px): number => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;

function promedio(px: readonly Px[]): Px {
  const s = [0, 0, 0];
  for (const p of px) {
    s[0]! += p[0];
    s[1]! += p[1];
    s[2]! += p[2];
  }
  return [s[0]! / px.length, s[1]! / px.length, s[2]! / px.length];
}

/** Reparte los píxeles entre los centros: a cada uno, los que más se le parecen. */
function repartir(px: readonly Px[], centros: readonly Px[]): Px[][] {
  const grupos: Px[][] = centros.map(() => []);
  for (const p of px) {
    let cual = 0;
    let menor = Infinity;
    centros.forEach((c, i) => {
      const d = lejos(p, c);
      if (d < menor) {
        menor = d;
        cual = i;
      }
    });
    grupos[cual]!.push(p);
  }
  return grupos.filter((g) => g.length > 0);
}

export function tintasDe(rgba: Uint8ClampedArray, cuantas: number): Tinta[] {
  const px: Px[] = [];
  for (let i = 0; i + 3 < rgba.length; i += 4) {
    if (rgba[i + 3]! < 128) continue; // lo transparente no es tinta
    px.push([rgba[i]!, rgba[i + 1]!, rgba[i + 2]!]);
  }
  if (px.length === 0 || cuantas < 1) return [];

  let centros: Px[] = [promedio(px)];
  while (centros.length < cuantas) {
    let otro = px[0]!;
    let mayor = 0;
    for (const p of px) {
      const d = Math.min(...centros.map((c) => lejos(p, c)));
      if (d > mayor) {
        mayor = d;
        otro = p;
      }
    }
    if (mayor === 0) break;
    centros.push(otro);
  }
  for (let v = 0; v < VUELTAS; v++) centros = repartir(px, centros).map(promedio);

  // Dos tintas casi iguales son una sola: se juntan antes de contar.
  const distintas: Px[] = [];
  for (const g of repartir(px, centros).sort((a, b) => b.length - a.length)) {
    const c = promedio(g);
    if (distintas.every((d) => lejos(c, d) >= IGUALES ** 2)) distintas.push(c);
  }

  return repartir(px, distintas)
    .sort((a, b) => b.length - a.length)
    .map((g) => {
      const [r, gr, b] = promedio(g);
      return { r: Math.round(r), g: Math.round(gr), b: Math.round(b), parte: g.length / px.length };
    });
}
