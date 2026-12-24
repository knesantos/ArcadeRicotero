/**
 * Lo que se sabe de cada tema, sacado de los datos del repo (`D-118`). Lo usan las páginas de
 * «Ponelos en fila» y «Armá tu recital» en build, sus islas y sus tests, así que es un módulo
 * hoja: sin DOM, sin `node:*` y sin JSON importado. **Ningún título está copiado** (`D-13`).
 */

/** Cuántos entran en «los que más figuran». */
export const LOS_QUE_MAS_FIGURAN = 16;

/** Hasta cuántas apariciones en las listas de setlist.fm un tema «casi no figura». */
export const RARO_HASTA = 3;

/** Las veces que figura cada tema del catálogo en el conteo citado (`CTR-19`). */
export function vecesPorSlug(
  lineas: readonly { readonly slug?: string; readonly veces: number }[],
): ReadonlyMap<string, number> {
  const salida = new Map<string, number>();
  for (const l of lineas) if (l.slug) salida.set(l.slug, l.veces);
  return salida;
}

/** Los slugs de los `n` que más figuran. A igualdad, gana el que viene antes en el catálogo. */
export function masFiguran(
  temas: readonly { readonly slug: string; readonly veces?: number }[],
  n: number = LOS_QUE_MAS_FIGURAN,
): ReadonlySet<string> {
  return new Set(
    temas
      .map((t, i) => ({ slug: t.slug, veces: t.veces ?? 0, i }))
      .filter((t) => t.veces > 0)
      .sort((a, b) => b.veces - a.veces || a.i - b.i)
      .slice(0, n)
      .map((t) => t.slug),
  );
}

/**
 * Las palabras que dicen un lugar. Es la única lista a mano de este archivo, y son palabras y
 * no títulos: qué temas entran lo decide el catálogo.
 */
const LUGARES = [
  'ciudad', 'puticlub', 'savoy', 'shangai', 'astilleros', 'roma', 'telmo', 'shopping',
  'cybersiberia', 'templo', 'infierno',
] as const;

/** ¿El título nombra un lugar? */
export function nombraLugar(titulo: string): boolean {
  const palabras = titulo.toLowerCase().split(/[^\p{L}]+/u);
  return LUGARES.some((l) => palabras.includes(l));
}

/** Lo que hace falta de una ficha del bestiario. */
export interface BestiaDelCatalogo {
  readonly id: string;
  readonly nombre: string;
  readonly clase: string;
  readonly tema?: string;
}

/** Los temas donde vive alguien de una clase del bestiario (`bestia`, `personaje`). */
export function temasConClase(bestias: readonly BestiaDelCatalogo[], clase: string): ReadonlySet<string> {
  return new Set(bestias.flatMap((b) => (b.clase === clase && b.tema ? [b.tema] : [])));
}

/** Cuántos signos tiene la palabra más larga de un nombre: con eso se achica el cuerpo para no cortarla. */
export function palabraMasLarga(nombre: string): number {
  return Math.max(...nombre.split(/[\s-]+/).map((p) => Array.from(p).length));
}
