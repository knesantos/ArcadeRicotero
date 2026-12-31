/**
 * Las consignas de «Armá tu recital» (`D-118`): una idea para que la lista de hoy no sea la de
 * ayer. Se sortean al empezar, se cambian o se ignoran, y **no le marcan error a nadie**
 * (`BR-22`): las que se pueden verificar solo dicen si la lista las cumple.
 *
 * El texto vive en `copy.ts` (lo audita `voz.test.ts`); acá está la regla de cada una, que sale
 * de los datos del repo y nunca de una lista de títulos a mano, salvo *Jijiji*, que se nombra.
 * Módulo hoja: sin DOM, sin `node:*`, sin JSON importado.
 */

import { RARO_HASTA } from '../ponelos/datos.ts';
import type { Armado } from './armado.ts';
import type { IdConsigna } from './copy.ts';

/** Lo que se sabe de un tema del catálogo para verificar una consigna. */
export interface TemaConDatos {
  readonly slug: string;
  readonly disco: string;
  readonly anio: number;
  readonly pista: number;
  readonly segundos: number | null;
  /** Cuántas veces figura en las listas de setlist.fm; 0 si no figura. */
  readonly veces: number;
  /** Está entre los que más figuran. */
  readonly clasico: boolean;
  readonly bicho: boolean;
  readonly personaje: boolean;
  readonly lugar: boolean;
}

/** La lista armada, ya resuelta: la lista, los bises y todo en orden de ejecución. */
export interface Noche {
  readonly lista: readonly TemaConDatos[];
  readonly bises: readonly TemaConDatos[];
  readonly todos: readonly TemaConDatos[];
  /** Cuántos temas tiene cada disco en el catálogo. */
  readonly pistas: (disco: string) => number;
}

export interface Consigna {
  readonly id: IdConsigna;
  /** Sin regla, la consigna es para armar a gusto y no se verifica. */
  readonly cumple?: (n: Noche) => boolean;
  /** Sale del conteo citado: la pantalla pone la fuente al lado (`CTR-19`). */
  readonly conFuente?: true;
}

const cuantos = (n: Noche, f: (t: TemaConDatos) => boolean): number => n.todos.filter(f).length;
const discos = (n: Noche): number => new Set(n.todos.map((t) => t.disco)).size;
const raro = (t: TemaConDatos): boolean => t.veces <= RARO_HASTA;
/** Los segundos de la noche, o `null` si algún tema no tiene la duración medida. */
function dura(n: Noche): number | null {
  let s = 0;
  for (const t of n.todos) {
    if (t.segundos === null) return null;
    s += t.segundos;
  }
  return s;
}
const enOrdenDeAnio = (n: Noche, signo: 1 | -1): boolean =>
  n.todos.every((t, i) => i === 0 || signo * (t.anio - n.todos[i - 1]!.anio) >= 0) &&
  new Set(n.todos.map((t) => t.anio)).size >= 3;
const ultimo = (n: Noche): TemaConDatos | undefined => n.todos[n.todos.length - 1];

export const CONSIGNAS: readonly Consigna[] = [
  { id: 'sin-jijiji', cumple: (n) => cuantos(n, (t) => t.slug === 'jijiji') === 0 },
  { id: 'cierra-jijiji', cumple: (n) => ultimo(n)?.slug === 'jijiji' },
  { id: 'abre-raro', cumple: (n) => !!n.todos[0] && raro(n.todos[0]), conFuente: true },
  { id: 'abre-clasico', cumple: (n) => n.todos[0]?.clasico === true, conFuente: true },
  { id: 'ochenta', cumple: (n) => n.todos.every((t) => t.anio < 1990) },
  { id: 'noventa', cumple: (n) => n.todos.every((t) => t.anio >= 1990) },
  { id: 'una-hora', cumple: (n) => (dura(n) ?? Infinity) <= 3600 },
  { id: 'hora-y-media', cumple: (n) => n.todos.reduce((s, t) => s + (t.segundos ?? 0), 0) > 5400 },
  { id: 'media-hora', cumple: (n) => (dura(n) ?? Infinity) <= 1800 },
  { id: 'al-toque', cumple: (n) => n.todos.every((t) => t.segundos !== null && t.segundos < 240) },
  { id: 'uno-largo', cumple: (n) => cuantos(n, (t) => (t.segundos ?? 0) >= 360) >= 1 },
  { id: 'cinco-discos', cumple: (n) => discos(n) >= 5 },
  { id: 'un-disco', cumple: (n) => discos(n) === 1 },
  { id: 'diez-discos', cumple: (n) => discos(n) === 10 },
  { id: 'sin-oktubre', cumple: (n) => cuantos(n, (t) => t.disco === 'oktubre') === 0 },
  { id: 'tres-gulp', cumple: (n) => cuantos(n, (t) => t.disco === 'gulp') >= 3 },
  { id: 'tres-luzbelito', cumple: (n) => cuantos(n, (t) => t.disco === 'luzbelito') >= 3 },
  { id: 'cierra-momo', cumple: (n) => ultimo(n)?.disco === 'momo-sampler' },
  { id: 'abre-primero', cumple: (n) => n.todos[0]?.pista === 1 },
  {
    id: 'cierra-ultimo',
    cumple: (n) => {
      const t = ultimo(n);
      return !!t && t.pista === n.pistas(t.disco);
    },
  },
  { id: 'tres-bichos', cumple: (n) => cuantos(n, (t) => t.bicho) >= 3 },
  { id: 'dos-lugares', cumple: (n) => cuantos(n, (t) => t.lugar) >= 2 },
  { id: 'cinco-personajes', cumple: (n) => cuantos(n, (t) => t.personaje) >= 5 },
  { id: 'sin-bises', cumple: (n) => n.bises.length === 0 },
  { id: 'cuatro-bises', cumple: (n) => n.bises.length === 4 },
  { id: 'bis-raro', cumple: (n) => n.bises.some(raro), conFuente: true },
  { id: 'tres-raros', cumple: (n) => cuantos(n, raro) >= 3, conFuente: true },
  { id: 'del-viejo-al-nuevo', cumple: (n) => enOrdenDeAnio(n, 1) },
  { id: 'del-nuevo-al-viejo', cumple: (n) => enOrdenDeAnio(n, -1) },
  { id: 'sin-pegados', cumple: (n) => n.todos.every((t, i) => i === 0 || t.disco !== n.todos[i - 1]!.disco) },
  { id: 'cinco-justos', cumple: (n) => n.todos.length === 5 },
  { id: 'hoja-llena', cumple: (n) => n.lista.length === 24 },
  { id: 'para-un-nuevo' },
  { id: 'vuelta-en-micro' },
  { id: 'con-lluvia' },
  { id: 'sin-voz' },
];

export function consignaPorId(id: string | null | undefined): Consigna | null {
  return CONSIGNAS.find((c) => c.id === id) ?? null;
}

/** Resuelve los índices de la lista contra el catálogo. */
export function nocheDe(armado: Armado, catalogo: readonly TemaConDatos[]): Noche {
  const tira = (t: readonly number[]): TemaConDatos[] => t.map((i) => catalogo[i]!);
  const lista = tira(armado.lista);
  const bises = tira(armado.bises);
  return {
    lista,
    bises,
    todos: [...lista, ...bises],
    pistas: (disco) => catalogo.filter((t) => t.disco === disco).length,
  };
}

/** La clave de una consigna en la memoria del aparato (`memoria.ts`). */
export const claveConsigna = (id: string): string => `c:${id}`;

/**
 * Sortea una consigna que no haya salido hace poco ni sea la puesta. `hace` son las claves
 * recientes (`recientes()` de `memoria.ts`).
 */
export function sortearConsigna(
  hace: ReadonlySet<string>,
  puesta: string | null = null,
  azar: () => number = Math.random,
): Consigna {
  const otras = CONSIGNAS.filter((c) => c.id !== puesta);
  const frescas = otras.filter((c) => !hace.has(claveConsigna(c.id)));
  const pozo = frescas.length > 0 ? frescas : otras;
  return pozo[Math.min(pozo.length - 1, Math.floor(azar() * pozo.length))]!;
}
