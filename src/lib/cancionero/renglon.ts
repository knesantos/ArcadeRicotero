/**
 * Un renglón del cancionero listo para leer: con las palabras enteras y los acordes en su sílaba.
 *
 * La fuente cambió los nombres latinos de las notas por su cifra, y se llevó puestas las palabras:
 * «SOLO DE GUITARRA» quedó «G  O DE GUITARRA», y «mi amor», «E  amor». `cancionero.json` queda como
 * vino; se corrige al mostrar, igual que hacen los juegos con `tipeo.ts`.
 */

import type { Marca } from './acordes.ts';
import { corregirTipeo } from './tipeo.ts';

/** Una por una y no con una regla: `D` y `G` sueltas también son acordes. */
const NOTAS_METIDAS: readonly (readonly [RegExp, string])[] = [
  [/\bPD[-_ ]+E STRIBILLO/g, 'PRE-ESTRIBILLO'],
  [/\bPD ?[-_] ?(?=[A-Za-z]{3}|G {2}O)/g, 'PRE-'],
  [/\bG {2}O\b/g, 'SOLO'],
  [/\bD (?=PITE\b|PETIR\b)/g, 'RE'],
  [/\bPD STEN\b/g, 'PRESTEN'],
  [/\bSOBD {2}/g, 'SOBRE '],
  [/\bTERE NA\b/g, 'TERMINA'],
  [/\bTOC S\b/g, 'TODOS'],
  [/\bTOC {2}DE\b/g, 'TODO DE'],
  [/\bARDG LO/g, 'ARREGLO'],
  [/\bEL E NUTO\b/g, 'EL MINUTO'],
  [/\b(DE|ESCUCHEN|Y despu[eé]s) A {2}(?=[A-Z]{3})/g, '$1 LA '],
  [/\btapa A {2}bateria/g, 'tapa la batería'],
  [/ {0,2}E {2,3}amor\b/g, ' mi amor'],
  [/\bni D {2}A {2}patita\b/g, 'ni da la patita'],
  [/\bD {2}fugia C {2}en tu so le {2}dad/g, 'refugiado en tu soledad'],
];

/** El «¡» que la fuente guardó como guion blando, y los guiones blandos que sobran. */
const guionesBlandos = (t: string): string =>
  t.replace(/\u00ad(?=\p{L}[^\u00ad]*!)/gu, '¡').replace(/\u00ad/g, '');

export function limpiarTexto(texto: string, esLetra: boolean): string {
  const sinNotas = NOTAS_METIDAS.reduce((t, [mal, bien]) => t.replace(mal, bien), guionesBlandos(texto));
  return esLetra ? corregirTipeo(sinNotas) : sinNotas;
}

const pelada = (c: string): string => c.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/**
 * A qué columna del texto corregido va cada columna del original. Alinea los dos letra por letra
 * (la subsecuencia común más larga): lo que está sobre una letra que sigue, la sigue.
 */
export function mapaDeColumnas(antes: string, despues: string): (col: number) => number {
  if (antes === despues) return (col) => col;
  const a = [...antes].map(pelada);
  const b = [...despues].map(pelada);
  const largo = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      largo[i]![j] = a[i] === b[j] ? largo[i + 1]![j + 1]! + 1 : Math.max(largo[i + 1]![j]!, largo[i]![j + 1]!);
    }
  }
  const destino: number[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length) {
    if (j < b.length && a[i] === b[j] && largo[i]![j] === largo[i + 1]![j + 1]! + 1) destino[i++] = j++;
    else if (j < b.length && largo[i]![j + 1]! >= largo[i + 1]![j]!) j++;
    else destino[i++] = j;
  }
  return (col) => destino[col] ?? Math.max(0, col + b.length - a.length);
}

export interface Limpio {
  readonly texto: string;
  readonly mover: (col: number) => number;
}

/**
 * El renglón corregido, y por dónde llevar lo que tiene encima. Si al juntar las sílabas dos
 * acordes se quedan sin lugar, se deja el texto separado como vino: los separaron para eso.
 */
export function limpiarRenglon(texto: string, esLetra: boolean, encima: readonly Marca[] = []): Limpio {
  for (const conTipeo of esLetra ? [true, false] : [false]) {
    const limpio = limpiarTexto(texto, conTipeo);
    const mover = mapaDeColumnas(texto, limpio);
    const orden = [...encima].sort((x, y) => x[1] - y[1]);
    const seChocan = orden.some(([, col], i) => {
      const previo = orden[i - 1];
      if (!previo) return false;
      const cabian = col > previo[1] + previo[0].length;
      return cabian && mover(col) <= mover(previo[1]) + previo[0].length;
    });
    if (!seChocan) return { texto: limpio, mover };
  }
  return { texto, mover: (col) => col };
}
