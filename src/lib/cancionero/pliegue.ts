/**
 * Un verso con sus acordes, partido para que entre en la pantalla.
 *
 * Los acordes se alinean contando caracteres, así que un verso largo no se puede dejar partir al
 * navegador: movería la letra y dejaría los acordes donde estaban. Hasta `D-128` se corría la caja
 * de costado, y con la guitarra en la mano no hay con qué correrla. Acá se cortan los dos renglones
 * **en la misma columna**, y nunca por el medio de una palabra ni de un acorde.
 *
 * Todo puro: lo usan la página, la isla (que además transporta) y el cancionero que se descarga.
 */

import { transportar, type Marca, type Trozo } from './acordes.ts';

/** Un pedazo del renglón de arriba: texto, columna, si es acorde y si va pegado al anterior. */
export type Celda = readonly [texto: string, col: number, acorde: 0 | 1, pegada: 0 | 1];

/** Una celda en su lugar definitivo. `original` es la cifra del disco, o `null` si no es acorde. */
export interface Ubicada {
  readonly texto: string;
  readonly col: number;
  readonly original: string | null;
}

export interface Tramo {
  readonly arriba: readonly Ubicada[];
  readonly abajo: string;
}

/** Cuánto entra la continuación de un verso partido, para que no parezca un verso nuevo. */
export const SANGRIA = 2;

export const celdasDeMarcas = (marcas: readonly Marca[]): Celda[] =>
  [...marcas].sort((a, b) => a[1] - b[1]).map(([acorde, col]) => [acorde, col, 1, 0]);

export function celdasDeTrozos(trozos: readonly Trozo[]): Celda[] {
  const celdas: Celda[] = [];
  let col = 0;
  let fin = -1;
  for (const t of trozos) {
    if (t.texto.trim()) {
      celdas.push([t.texto, col, t.esAcorde ? 1 : 0, col === fin ? 1 : 0]);
      fin = col + t.texto.length;
    }
    col += t.texto.length;
  }
  return celdas;
}

/** Transporta y corre lo justo: un acorde que se alarga no pisa al que sigue. */
export function ubicar(celdas: readonly Celda[], semitonos = 0, tono?: string | null): Ubicada[] {
  let fin = -1;
  return celdas.map(([texto, col, acorde, pegada]) => {
    const escrito = acorde ? transportar(texto, semitonos, tono) : texto;
    const lugar = pegada ? fin : Math.max(col, fin < 0 ? 0 : fin + 1);
    fin = lugar + escrito.length;
    return { texto: escrito, col: lugar, original: acorde ? texto : null };
  });
}

/** El renglón de arriba escrito, con los espacios puestos. */
export function escribirCeldas(celdas: readonly Ubicada[]): string {
  let salida = '';
  for (const c of celdas) salida = salida.padEnd(c.col) + c.texto;
  return salida;
}

/** Corta el par de renglones en tramos de hasta `columnas` caracteres. */
export function partir(arriba: readonly Ubicada[], abajo: string, columnas: number): Tramo[] {
  const letra = abajo.trimEnd();
  const ultima = arriba.at(-1);
  const largo = Math.max(letra.length, ultima ? ultima.col + ultima.texto.length : 0);
  if (largo <= columnas) return [{ arriba, abajo: letra }];

  const pisa = (c: number): boolean => arriba.some((a) => a.col < c && c < a.col + a.texto.length);
  const enPalabra = (c: number): boolean => c < letra.length && letra[c] !== ' ' && letra[c - 1] !== ' ';

  const tramos: Tramo[] = [];
  let desde = 0;
  while (desde < largo) {
    const sangria = desde === 0 ? 0 : SANGRIA;
    const tope = desde + Math.max(1, columnas - sangria);
    let corte = largo;
    if (largo > tope) {
      corte = tope;
      // Si no hay dónde cortar bien en dos tercios del renglón, se corta en el tope: es una palabra
      // más larga que la pantalla.
      for (let c = tope; c > desde + (tope - desde) / 3; c--) {
        if (pisa(c) || enPalabra(c)) continue;
        corte = c;
        break;
      }
    }
    // El espacio donde se cortó no viaja al renglón que sigue.
    while (corte < letra.length && letra[corte] === ' ' && !arriba.some((a) => a.col <= corte && corte < a.col + a.texto.length)) {
      corte++;
    }
    tramos.push({
      arriba: arriba
        .filter((a) => a.col >= desde && a.col < corte)
        .map((a) => ({ ...a, col: a.col - desde + sangria })),
      abajo: (' '.repeat(sangria) + letra.slice(desde, corte)).trimEnd(),
    });
    desde = corte;
  }
  return tramos;
}
