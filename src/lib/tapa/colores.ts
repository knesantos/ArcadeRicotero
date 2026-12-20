/**
 * La barra de colores de "Adiviná la tapa" (`modos.ts`): de los píxeles de una tapa, sus
 * tintas y cuánto ocupa cada una. Puro, sin DOM.
 *
 * Corte por la mediana: se arranca con una caja con todos los píxeles y se parte siempre la
 * que más color abarca, por su canal más largo, hasta tener `cuantas`. Cada caja da su
 * promedio y su parte. Después se juntan las que quedaron casi iguales, para que la barra no
 * muestre dos negros pegados, y se ordenan de la que más ocupa a la que menos.
 */

export interface Tinta {
  readonly r: number;
  readonly g: number;
  readonly b: number;
  /** Fracción de la tapa, de 0 a 1. Las de una barra suman 1. */
  readonly parte: number;
}

type Px = [number, number, number];

/** Debajo de esta distancia (RGB) dos tintas se leen como una. */
const IGUALES = 28;

function rango(caja: readonly Px[], c: 0 | 1 | 2): number {
  let min = 255;
  let max = 0;
  for (const p of caja) {
    if (p[c] < min) min = p[c];
    if (p[c] > max) max = p[c];
  }
  return max - min;
}

export function tintasDe(rgba: Uint8ClampedArray, cuantas: number): Tinta[] {
  const px: Px[] = [];
  for (let i = 0; i + 3 < rgba.length; i += 4) {
    if (rgba[i + 3]! < 128) continue; // lo transparente no es tinta
    px.push([rgba[i]!, rgba[i + 1]!, rgba[i + 2]!]);
  }
  if (px.length === 0) return [];

  const cajas: Px[][] = [px];
  while (cajas.length < cuantas) {
    let mejor = -1;
    let peso = 0;
    let canal: 0 | 1 | 2 = 0;
    cajas.forEach((caja, i) => {
      if (caja.length < 2) return;
      for (const c of [0, 1, 2] as const) {
        const p = rango(caja, c) * Math.sqrt(caja.length);
        if (p > peso) {
          peso = p;
          mejor = i;
          canal = c;
        }
      }
    });
    if (mejor < 0) break;
    const caja = cajas[mejor]!.slice().sort((a, b) => a[canal] - b[canal]);
    const medio = caja.length >> 1;
    cajas.splice(mejor, 1, caja.slice(0, medio), caja.slice(medio));
  }

  const total = px.length;
  let tintas = cajas
    .filter((c) => c.length > 0)
    .map((c) => {
      let r = 0;
      let g = 0;
      let b = 0;
      for (const p of c) {
        r += p[0];
        g += p[1];
        b += p[2];
      }
      return { r: r / c.length, g: g / c.length, b: b / c.length, n: c.length };
    });

  // Se juntan las casi iguales, promediando por peso.
  const juntas: typeof tintas = [];
  for (const t of tintas.sort((a, b) => b.n - a.n)) {
    const par = juntas.find((j) => Math.hypot(j.r - t.r, j.g - t.g, j.b - t.b) < IGUALES);
    if (!par) {
      juntas.push({ ...t });
      continue;
    }
    const n = par.n + t.n;
    par.r = (par.r * par.n + t.r * t.n) / n;
    par.g = (par.g * par.n + t.g * t.n) / n;
    par.b = (par.b * par.n + t.b * t.n) / n;
    par.n = n;
  }
  tintas = juntas.sort((a, b) => b.n - a.n);

  return tintas.map((t) => ({
    r: Math.round(t.r),
    g: Math.round(t.g),
    b: Math.round(t.b),
    parte: t.n / total,
  }));
}
