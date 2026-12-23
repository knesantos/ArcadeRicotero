/**
 * Anotaciones de la tablatura que sobreviven a `sirveComoVerso()` y se veían en los dos juegos de
 * letras como si se cantaran (`D-113`, `D-114`). Salieron de leer los tramos uno por uno.
 *
 * `limpiarNotas()` saca lo que viene pegado a un verso bueno; `esNotaDeTablatura()` dice si el
 * renglón entero es del que transcribió. Los paréntesis cantados («(dejó)», «(¡Vamos!)») se quedan.
 */

import { corregirTipeo } from './tipeo.ts';

const NOTAS: readonly RegExp[] = [
  /\b(verso|puente|estribillo|intro|intermedio)\b\s*\d*\s*[:;(]/i,
  /\b(VERSO|PUENTE|INTERMEDIO|VIOLIN|SAXO|BAJ0)\b/,
  /\(\s*(el resto )?(sigue )?igual\b|\bsigue igual\b|^\s*sigue as[ií]|^\s*ac[aá] cambia|^\s*sigue\s*\.*\s*$/i,
  /^\s*(fin del )?s[oó]lo de (viola|saxo|guitarra|viol[ií]n)\b/i,
  /\bHACE TOC\b|\bredondos\b/i,
  // Firmas, dedicatorias y explicaciones del que subió la tablatura.
  /^\s*(te?mina en|tema dedicado|solo te pido que se vuelvan|desde la plata, "|esto est[aá] muy shangai)|\bme falta :|\bRIFF/i,
  // La leyenda de la tablatura («br=», «p: pellizcar») y las marcas de tramo.
  /^\s*(br|[a-z])\s*[:=]|\(\s*silencio\s*\)/i,
  /durante el solo|falta el solo|^\s*guitarra solo\b|\bWAH WAH\b|\bparte \d+ de \d+\b|^\s*despu[eé]s\s*\.+\s*$/i,
  // Un acorde suelto metido en el renglón («D  fugia C  en tu so le  dad»). La «A» no cuenta:
  // «A  linda jaula» se canta.
  /(^|\s)[B-G](#|b|m|7)?\s{2,}/,
];

export function limpiarNotas(texto: string): string {
  return corregirTipeo(
    texto
      // La fuente guardó el «¡» como guion blando: adelante de una exclamación vuelve a serlo.
      .replace(/\u00ad(?=\p{L}[^\u00ad]*!)/gu, '¡')
      .replace(/\u00ad/g, '')
      .replace(/_+/g, '')
      // Entre corchetes, y las aclaraciones de «El lobo caído» que no se cantan.
      .replace(/\[[^\]]*\]?|\]/g, '')
      .replace(/\((album negro|pajamagia|pesadilla)\)/gi, '')
      .replace(/(\s*\.\.\.)?\s+[Xx]\s?\d+\s*$/, '')
      // Las vueltas numeradas de «Sorpresa de Shangai» («…4ta», «…7ma»).
      .replace(/\.{2,}\s*\d(ra|da|ta|ma|va)\b/g, '...')
      .replace(/\(\s*[uú]ltima vuelta[^)]*\)/i, '')
      .replace(/(?<=\S) {2}(?=[(.,])/g, ' ')
      .trim(),
  );
}

export function esNotaDeTablatura(texto: string): boolean {
  return NOTAS.some((r) => r.test(texto));
}
