/**
 * Las cuentas de «Otros modos» (`D-121`): qué temas entran, cómo se corta la cinta y a quién se
 * le recomiendan. Sin navegador, para que `cuentas.test.ts` las corra.
 */
import { armarVuelta, LARGO_VUELTA } from '../vuelta.ts';
import type { ConSlug } from '../memoria.ts';
import type { Guardado } from '../sin-fin.ts';

export const SR = 44100;
/** Los segundos de cinta que usa cada modo, como mucho. El recorte del tema dura diez. */
export const LARGO = 10;
/** Lo que hace falta de música para jugar: «Picado» corta ocho segundos. */
export const PICADO_SEG = 8;
/** El recorte dura diez: si la música arranca después de esto, no quedan ocho. */
export const INICIO_MAX = LARGO - PICADO_SEG;

export const IDS = ['reves', 'dos', 'picado', 'pistas', 'mesa'] as const;
export type IdModo = (typeof IDS)[number];
export const esModo = (x: string | null): x is IdModo => IDS.some((id) => id === x);

export type Onda = Float32Array<ArrayBuffer>;

/** Una vuelta de cuatro. Con dos temas por ronda, dos vueltas sin repetir, puestas a la par. */
export function armarRondas<T extends ConSlug>(
  pozo: readonly T[],
  porRonda: number,
  azar: () => number = Math.random,
  oidos: readonly string[] = [],
): T[][] {
  const usados = new Set<string>();
  const vueltas = Array.from({ length: porRonda }, () => {
    const v = armarVuelta(pozo.filter((t) => !usados.has(t.slug)), azar, oidos);
    v.forEach((t) => usados.add(t.slug));
    return v;
  });
  return Array.from({ length: LARGO_VUELTA }, (_, i) => vueltas.flatMap((v) => (v[i] ? [v[i]!] : [])));
}

// ------------------------------------------------------------------ la recomendación

/** «Alguien muy bueno, que hace menos de 45 segundos» (el usuario, 2026-12-24). */
export const VELOZ_MS = 45_000;
export const esVeloz = (marcador: readonly number[], ms: number): boolean =>
  marcador.length > 0 && marcador.every((p) => p > 0) && ms < VELOZ_MS;

/** `localStorage`: los modos que ya jugó este aparato, para recomendar primero los que no. */
export const CLAVE_MODOS = 'arcade.tema.modos';
export const CUANTOS_RECOMENDAR = 3;

export function modosJugados(guardado: Guardado | null): IdModo[] {
  try {
    const leido: unknown = JSON.parse(guardado?.getItem(CLAVE_MODOS) ?? '[]');
    return Array.isArray(leido) ? leido.filter((x): x is IdModo => typeof x === 'string' && esModo(x)) : [];
  } catch {
    return [];
  }
}
export function anotarModo(guardado: Guardado | null, id: IdModo): void {
  try {
    guardado?.setItem(CLAVE_MODOS, JSON.stringify([...modosJugados(guardado).filter((x) => x !== id), id]));
  } catch {
    // Sin dónde guardar se recomienda en el orden de siempre.
  }
}
/** Tres: primero los que no jugó, en el orden de la lista; después, los que jugó hace más. */
export const recomendados = (jugados: readonly IdModo[]): IdModo[] =>
  [...IDS.filter((id) => !jugados.includes(id)), ...jugados].slice(0, CUANTOS_RECOMENDAR);

// ------------------------------------------------------------------ la cinta

export const alReves = (x: Onda): Onda => x.slice().reverse();

export const fuerza = (x: Onda): number => {
  let e = 0;
  for (const v of x) e += v * v;
  return Math.sqrt(e / (x.length || 1));
};
export const porGanancia = (x: Onda, g: number): Onda => x.map((v) => v * g);
export const sumar = (...l: Onda[]): Onda => {
  const o = new Float32Array(Math.max(...l.map((a) => a.length)));
  for (const a of l) for (let i = 0; i < a.length; i++) o[i]! += a[i]!;
  return o;
};

/** Un orden donde ningún pedazo cae en su lugar ni queda pegado al que le seguía. */
export function ordenPicado(n: number, azar: () => number = Math.random): number[] {
  if (n === 1) return [0];
  if (n === 2) return [1, 0];
  for (;;) {
    const o = [...Array(n).keys()];
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(azar() * (i + 1));
      [o[i], o[j]] = [o[j]!, o[i]!];
    }
    if (!o.some((v, i) => v === i || (i > 0 && v === o[i - 1]! + 1))) return o;
  }
}
/** La cinta cortada en `orden.length` pedazos y vuelta a pegar en ese orden, sin chasquidos. */
export function picar(x: Onda, orden: readonly number[], segundos: number, sr = SR): Onda {
  const n = orden.length;
  const c = Math.floor((segundos * sr) / n);
  const o = new Float32Array(c * n);
  const f = n === 1 ? 1 : 220;
  orden.forEach((p, j) => {
    for (let i = 0; i < c; i++) o[j * c + i] = (x[p * c + i] ?? 0) * Math.min(1, i / f, (c - 1 - i) / f);
  });
  return o;
}

/** El dibujo del sonido: el pico de cada tajada, de 0 a 1. */
export function perfil(x: Onda, tajadas: number): number[] {
  const c = Math.max(1, Math.floor(x.length / tajadas));
  const o = Array.from({ length: tajadas }, (_, i) => {
    let m = 0;
    for (let k = i * c; k < Math.min(x.length, (i + 1) * c); k += 3) m = Math.max(m, Math.abs(x[k]!));
    return m;
  });
  const tope = Math.max(...o, 0.001);
  return o.map((v) => v / tope);
}
