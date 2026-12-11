/**
 * La ciudad de "Toxi Taxi" (`D-95`): el mapa de `src/data/taxi.json`, leído.
 *
 * Una grilla vista desde arriba. Cada caracter es una baldosa de `LADO` pixeles: calle, manzana,
 * pasto de la plaza, o la letra de un lugar. Un lugar es una baldosa de su manzana, y **su
 * parada** es la baldosa de calle que tiene pegada: ahí sube y baja el pasaje.
 *
 * Acá no hay regla de juego ni dibujo. Hay geometría: qué baldosa es calle, cuánto hay de una
 * parada a otra andando por la calle, y qué baldosas forman una misma manzana (para pintarlas
 * del mismo techo). Y `problemasDeLaCiudad()`, que rompe el build si el mapa está mal escrito.
 */

/** Pixeles por baldosa. */
export const LADO = 16;

export type LugarId = 'terminal' | 'zoo' | 'optica' | 'bodegon' | 'plaza' | 'kiosco' | 'cancha' | 'mercado';

export interface Banco {
  readonly juego: string;
  readonly version: number;
  readonly tema: string;
  readonly leyenda: Readonly<Record<string, string>>;
  readonly lugares: readonly { readonly letra: string; readonly id: LugarId }[];
  readonly arranque: string;
  readonly jaula: string;
  readonly mapa: readonly string[];
}

/** Arriba, derecha, abajo, izquierda. */
export type Dir = 0 | 1 | 2 | 3;
export const DX = [0, 1, 0, -1] as const;
export const DY = [-1, 0, 1, 0] as const;
export const DIRS: readonly Dir[] = [0, 1, 2, 3];
export const opuesta = (d: Dir): Dir => ((d + 2) % 4) as Dir;

export interface Parada {
  readonly lugar: LugarId;
  /** La baldosa del edificio (donde está la letra). */
  readonly ex: number;
  readonly ey: number;
  /** La baldosa de calle donde para el taxi. */
  readonly px: number;
  readonly py: number;
}

export interface Ciudad {
  readonly ancho: number;
  readonly alto: number;
  readonly filas: readonly string[];
  /** Las baldosas de calle, como índice `y * ancho + x`. */
  readonly calles: readonly number[];
  readonly paradas: readonly Parada[];
  /** `campos[i][baldosa]`: cuántas baldosas de calle hay desde ahí hasta la parada `i`. `-1` si no se llega. */
  readonly campos: readonly Int16Array[];
  /** A qué manzana pertenece cada baldosa que no es calle. `-1` en la calle. */
  readonly manzanas: Int16Array;
  /** El lugar de cada manzana que tiene uno, por número de manzana. */
  readonly lugarDeManzana: ReadonlyMap<number, LugarId>;
  readonly arranque: number;
  readonly jaula: number;
}

const CALLE = '.';

export function esCalle(c: Pick<Ciudad, 'ancho' | 'alto' | 'filas'>, x: number, y: number): boolean {
  return x >= 0 && y >= 0 && x < c.ancho && y < c.alto && c.filas[y]![x] === CALLE;
}

/** Cuántas baldosas de calle hay desde cada una hasta `(x, y)`, a lo ancho. */
function campoDesde(c: Pick<Ciudad, 'ancho' | 'alto' | 'filas'>, x: number, y: number): Int16Array {
  const campo = new Int16Array(c.ancho * c.alto).fill(-1);
  if (!esCalle(c, x, y)) return campo;
  const cola = [y * c.ancho + x];
  campo[cola[0]!] = 0;
  for (let i = 0; i < cola.length; i++) {
    const b = cola[i]!;
    const bx = b % c.ancho;
    const by = (b - bx) / c.ancho;
    for (const d of DIRS) {
      const nx = bx + DX[d];
      const ny = by + DY[d];
      const n = ny * c.ancho + nx;
      if (esCalle(c, nx, ny) && campo[n] === -1) {
        campo[n] = campo[b]! + 1;
        cola.push(n);
      }
    }
  }
  return campo;
}

/** Lee el banco. No valida: eso es `problemasDeLaCiudad()`, que se corre antes. */
export function armarCiudad(banco: Banco): Ciudad {
  const filas = banco.mapa;
  const alto = filas.length;
  const ancho = filas[0]?.length ?? 0;
  const base = { ancho, alto, filas };

  const calles: number[] = [];
  for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) if (esCalle(base, x, y)) calles.push(y * ancho + x);

  const paradas: Parada[] = [];
  for (const lugar of banco.lugares) {
    for (let y = 0; y < alto; y++) {
      const x = filas[y]!.indexOf(lugar.letra);
      if (x < 0) continue;
      // La parada: primero la calle de abajo, que es por donde se le ve la puerta.
      const d = ([2, 0, 3, 1] as const).find((dir) => esCalle(base, x + DX[dir], y + DY[dir]));
      if (d !== undefined) paradas.push({ lugar: lugar.id, ex: x, ey: y, px: x + DX[d], py: y + DY[d] });
      break;
    }
  }

  // Las manzanas: cada mancha de baldosas que no son calle, pegadas por un lado.
  const manzanas = new Int16Array(ancho * alto).fill(-1);
  let cuantas = 0;
  for (let b = 0; b < ancho * alto; b++) {
    if (manzanas[b] !== -1 || filas[(b - (b % ancho)) / ancho]![b % ancho] === CALLE) continue;
    const cola = [b];
    manzanas[b] = cuantas;
    for (let i = 0; i < cola.length; i++) {
      const bx = cola[i]! % ancho;
      const by = (cola[i]! - bx) / ancho;
      for (const d of DIRS) {
        const nx = bx + DX[d];
        const ny = by + DY[d];
        if (nx < 0 || ny < 0 || nx >= ancho || ny >= alto || esCalle(base, nx, ny)) continue;
        const n = ny * ancho + nx;
        if (manzanas[n] === -1) {
          manzanas[n] = cuantas;
          cola.push(n);
        }
      }
    }
    cuantas++;
  }
  const lugarDeManzana = new Map<number, LugarId>();
  for (const p of paradas) lugarDeManzana.set(manzanas[p.ey * ancho + p.ex]!, p.lugar);

  return {
    ancho,
    alto,
    filas,
    calles,
    paradas,
    campos: paradas.map((p) => campoDesde(base, p.px, p.py)),
    manzanas,
    lugarDeManzana,
    arranque: Math.max(0, paradas.findIndex((p) => p.lugar === banco.arranque)),
    jaula: paradas.findIndex((p) => p.lugar === banco.jaula),
  };
}

/** Cuántas baldosas de calle hay de la parada `a` a la parada `b`. */
export function cuadras(c: Ciudad, a: number, b: number): number {
  const p = c.paradas[b]!;
  return c.campos[a]![p.py * c.ancho + p.px]!;
}

/** Lo más cerca que puede quedar el destino de un viaje, en baldosas. Lo usa el mundo y lo exige el mapa. */
export const VIAJE_MINIMO = 10;

/** Todo lo que está mal escrito en el mapa, con el renglón. Vacío si se puede jugar. */
export function problemasDeLaCiudad(banco: Banco): string[] {
  const mal: string[] = [];
  const filas = banco.mapa;
  const ancho = filas[0]?.length ?? 0;
  filas.forEach((fila, y) => {
    if (fila.length !== ancho) mal.push(`la fila ${y} mide ${fila.length} y la primera ${ancho}`);
    for (const ch of fila) if (!Object.hasOwn(banco.leyenda, ch)) mal.push(`la fila ${y} tiene «${ch}», que no está en la leyenda`);
  });
  if (mal.length > 0) return mal;

  const todo = filas.join('');
  for (const l of banco.lugares) {
    const veces = todo.split(l.letra).length - 1;
    if (veces !== 1) mal.push(`el lugar «${l.id}» (${l.letra}) aparece ${veces} veces en el mapa`);
  }
  const ids = banco.lugares.map((l) => l.id);
  if (new Set(ids).size !== ids.length) mal.push('hay un lugar repetido');
  if (!ids.includes(banco.arranque as LugarId)) mal.push(`el arranque «${banco.arranque}» no es un lugar`);
  if (!ids.includes(banco.jaula as LugarId)) mal.push(`la jaula «${banco.jaula}» no es un lugar`);
  if (mal.length > 0) return mal;

  const c = armarCiudad(banco);
  if (c.paradas.length !== banco.lugares.length) mal.push('hay un lugar sin una calle al lado');
  const donde = new Set(c.paradas.map((p) => `${p.px},${p.py}`));
  if (donde.size !== c.paradas.length) mal.push('dos lugares comparten la parada');

  for (const b of c.calles) {
    const x = b % c.ancho;
    const y = (b - x) / c.ancho;
    const salidas = DIRS.filter((d) => esCalle(c, x + DX[d], y + DY[d])).length;
    // En un callejón el taxi frena, y al que frena lo alcanza la sombra: no se dibuja ninguno.
    if (salidas < 2) mal.push(`la calle (${x}, ${y}) es un callejón sin salida`);
  }
  const campo = c.campos[0];
  if (campo && c.calles.some((b) => campo[b] === -1)) mal.push('hay calles a las que no se llega');

  c.paradas.forEach((p, i) => {
    const lejos = c.paradas.filter((_, j) => j !== i && j !== c.jaula && cuadras(c, i, j) >= VIAJE_MINIMO).length;
    if (lejos < 2) mal.push(`desde «${p.lugar}» no hay dos destinos a ${VIAJE_MINIMO} baldosas o más`);
  });
  return mal;
}
