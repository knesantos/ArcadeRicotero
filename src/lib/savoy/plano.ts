/**
 * El plano de un piso del Savoy (`D-112`): del texto de `savoy.json` a una grilla que el mundo
 * y el pintor leen igual.
 *
 * En los datos va **medio piso**: diez columnas, de la pared de la izquierda al eje. La otra
 * mitad es el espejo, como en el fichín original, y así no se puede escribir un piso torcido.
 *
 *   `#` pared · `.` un redondito · `o` un ojo de vidrio · ` ` pasillo pelado
 *   `T` boca de pasillo (se sale por un costado y se entra por el otro; ahí todos van más lento)
 *   `-` la puerta del ascensor · `H` adentro del ascensor · `P` donde arranca el pac-man
 *
 * El ascensor está siempre en el mismo lugar, en el medio: es el mismo en los siete pisos.
 */

export const COLS = 19;
export const FILAS = 21;
export const CELDA = 12;
export const ANCHO = COLS * CELDA;
export const ALTO = FILAS * CELDA;
/** El eje del espejo: la columna del ascensor. */
export const EJE = 9;
/** La fila de afuera de la puerta, y la de adentro. */
export const FILA_AFUERA = 7;
export const FILA_ADENTRO = 9;
/** Donde aparece el regalo del piso. */
export const FILA_REGALO = 11;

export type Terreno = 'pared' | 'pasillo' | 'boca' | 'puerta' | 'ascensor';
export type Comida = 'nada' | 'redondito' | 'ojo';

export interface Plano {
  readonly terreno: readonly Terreno[];
  /** Lo que hay para comer al empezar el piso. El mundo se lleva una copia. */
  readonly comida: readonly Comida[];
  readonly total: number;
  readonly arranque: { readonly c: number; readonly f: number };
}

const TERRENO: Readonly<Record<string, Terreno>> = {
  '#': 'pared', '.': 'pasillo', o: 'pasillo', ' ': 'pasillo', P: 'pasillo', T: 'boca', '-': 'puerta', H: 'ascensor',
};

export const indice = (c: number, f: number): number => f * COLS + (((c % COLS) + COLS) % COLS);
export const centro = (n: number): number => n * CELDA + CELDA / 2;
export const celdaDe = (px: number): number => Math.floor(px / CELDA);

/** El renglón entero: la mitad escrita y su espejo. */
export function espejar(mitad: string): string {
  return mitad + [...mitad.slice(0, EJE)].reverse().join('');
}

export function armarPlano(mitades: readonly string[]): Plano {
  const texto = mitades.map(espejar).join('');
  const celdas = [...texto];
  const comida = celdas.map((ch): Comida => (ch === '.' ? 'redondito' : ch === 'o' ? 'ojo' : 'nada'));
  const p = celdas.indexOf('P');
  return {
    terreno: celdas.map((ch) => TERRENO[ch] ?? 'pared'),
    comida,
    total: comida.filter((c) => c !== 'nada').length,
    arranque: { c: p % COLS, f: Math.floor(p / COLS) },
  };
}

/** Si por ahí se camina. La puerta y el ascensor son solo de las supersticiones. */
export function seCamina(plano: Plano, c: number, f: number): boolean {
  if (f < 0 || f >= FILAS) return false;
  const t = plano.terreno[indice(c, f)];
  return t === 'pasillo' || t === 'boca';
}

export const VECINOS = [[0, -1], [-1, 0], [0, 1], [1, 0]] as const;

/** Todo lo que le falta a un piso para poder jugarse. Una lista vacía es un piso bien escrito. */
export function problemasDelPlano(mitades: readonly string[]): string[] {
  if (mitades.length !== FILAS) return [`tiene ${mitades.length} renglones y van ${FILAS}`];
  const largos = mitades.flatMap((m, f) => (m.length === EJE + 1 ? [] : [`renglón ${f}: mide ${m.length} y va ${EJE + 1}`]));
  if (largos.length) return largos;
  const raros = mitades.flatMap((m, f) => [...m].filter((ch) => !(ch in TERRENO)).map((ch) => `renglón ${f}: «${ch}» no es nada`));
  if (raros.length) return raros;

  const problemas: string[] = [];
  const cuantos = (ch: string): number => mitades.join('').split(ch).length - 1;
  if (cuantos('P') !== 1 || !mitades.some((m) => m[EJE] === 'P')) problemas.push('el pac-man arranca una sola vez, y sobre el eje');
  if (cuantos('o') !== 2) problemas.push(`tiene ${cuantos('o') * 2} ojos de vidrio y van cuatro`);
  if (mitades[FILA_AFUERA + 1]!.slice(7) !== '##-' || mitades[FILA_ADENTRO]!.slice(7) !== '#HH' || mitades[FILA_ADENTRO + 1]!.slice(7) !== '###') {
    problemas.push('el ascensor no está en su lugar');
  }
  if (problemas.length) return problemas;

  const plano = armarPlano(mitades);
  // Se llega a todos lados caminando desde donde arranca el pac-man.
  const vistos = new Set<number>([indice(plano.arranque.c, plano.arranque.f)]);
  const cola = [plano.arranque];
  while (cola.length) {
    const { c, f } = cola.pop()!;
    for (const [dc, df] of VECINOS) {
      const n = indice(c + dc, f + df);
      if (!seCamina(plano, c + dc, f + df) || vistos.has(n)) continue;
      vistos.add(n);
      cola.push({ c: (c + dc + COLS) % COLS, f: f + df });
    }
  }
  for (let f = 0; f < FILAS; f++) {
    for (let c = 0; c < COLS; c++) {
      if (!seCamina(plano, c, f)) continue;
      const donde = `columna ${c}, renglón ${f}`;
      if (!vistos.has(indice(c, f))) problemas.push(`${donde}: no se llega`);
      const salidas = VECINOS.filter(([dc, df]) => seCamina(plano, c + dc, f + df)).length;
      if (salidas < 2) problemas.push(`${donde}: es un callejón sin salida`);
      if (seCamina(plano, c + 1, f) && seCamina(plano, c, f + 1) && seCamina(plano, c + 1, f + 1) && c + 1 < COLS) {
        problemas.push(`${donde}: hay un cuarto de dos por dos, y esto son pasillos`);
      }
      if ((c === 0 || c === COLS - 1) && plano.terreno[indice(c, f)] !== 'boca') problemas.push(`${donde}: sale del hotel sin ser una boca`);
    }
  }
  if (!seCamina(plano, EJE, FILA_AFUERA)) problemas.push('la puerta del ascensor da a una pared');
  if (!seCamina(plano, EJE, FILA_REGALO)) problemas.push('el regalo cae adentro de una pared');
  return problemas;
}
