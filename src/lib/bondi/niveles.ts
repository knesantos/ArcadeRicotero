/**
 * Leer los niveles de "Último bondi a Finisterre" (`src/data/bondi.json`, `D-94`).
 *
 * El nivel se escribe como se ve: **once renglones de texto por tramo**, un caracter por
 * baldosa, y los tramos se pegan uno al lado del otro. La leyenda de caracteres vive en el
 * mismo JSON. Este módulo arma con eso el `Nivel` que juega `mundo.ts`, y dice con el renglón
 * exacto qué está mal escrito (`problemasDelBanco()`), para que un nivel roto rompa el build
 * y no la partida de alguien.
 */

import { AIRE, FILAS, PASANTE, SOLIDO, TILE, type Clima, type Decorado, type Nivel, type Semilla, type TipoBicho } from './mundo.ts';

export interface NivelCrudo {
  readonly id: string;
  readonly clima: Clima;
  readonly segundos: number;
  /** A cuántas baldosas de la parada el chofer lo ve y arranca. */
  readonly aviso: number;
  readonly empuje: number;
  readonly fachadas: readonly string[];
  readonly tramos: readonly (readonly string[])[];
}

/** Los momentos del juego que tienen su tramo del tema: el menú y cada cinemática. */
export const MOMENTOS = ['menu', 'intro', 'entre-1', 'entre-2', 'entre-3', 'entre-4', 'entre-5', 'entre-6', 'entre-7', 'entre-8', 'final'] as const;
export type Momento = (typeof MOMENTOS)[number];

/** Un tramo del tema entero, en segundos del archivo. */
export interface ParteDelTema {
  readonly desdeSeg: number;
  readonly hastaSeg: number;
  /** Cuánto tarda en entrar. Sin esto entra de golpe: el corte cae en el primer tiempo del compás. */
  readonly entraSeg?: number;
  /** Por cuánto se multiplica el volumen: el arranque del tema suena mucho más bajo que el resto. */
  readonly nivel?: number;
  /** Si al terminar vuelve a empezar. */
  readonly vuelve?: boolean;
}

export interface Banco {
  readonly juego: string;
  readonly version: number;
  readonly tema: string;
  readonly partes: Readonly<Record<Momento, ParteDelTema>>;
  readonly leyenda: Readonly<Record<string, string>>;
  readonly niveles: readonly NivelCrudo[];
}

const SOLIDOS = '#~%XVULQ';
const PASANTES = 'TBPA=S';
const BICHOS: Readonly<Record<string, TipoBicho>> = {
  b: 'birra',
  f: 'faso',
  g: 'gualicho',
  '1': 'naipe',
  '2': 'naipe',
  '3': 'naipe',
  '4': 'naipe',
  '5': 'naipe',
  r: 'rata',
  d: 'perro',
  p: 'paloma',
  m: 'maceta',
  v: 'vidrios',
  '!': 'rayo',
  l: 'linyera',
};
const DECORADOS: Readonly<Record<string, Decorado['tipo']>> = {
  i: 'farol',
  t: 'arbol',
  c: 'tacho',
  k: 'cabina',
  s: 'poste',
  a: 'antena',
};

/** Todos los caracteres que un mapa puede traer. */
export const CARACTERES = '.' + SOLIDOS + PASANTES + Object.keys(BICHOS).join('') + Object.keys(DECORADOS).join('') + 'zF';

/** El ancho de un tramo: el de su renglón más largo. Los más cortos se completan con aire. */
function anchoDe(tramo: readonly string[]): number {
  return Math.max(...tramo.map((r) => r.length));
}

/** Los once renglones del nivel entero, con los tramos ya pegados. */
export function renglonesDe(crudo: NivelCrudo): string[] {
  const filas: string[] = Array.from({ length: FILAS }, () => '');
  for (const tramo of crudo.tramos) {
    const ancho = anchoDe(tramo);
    for (let f = 0; f < FILAS; f++) filas[f] += (tramo[f] ?? '').padEnd(ancho, '.');
  }
  return filas;
}

export function armarNivel(crudo: NivelCrudo): Nivel {
  const filas = renglonesDe(crudo);
  const columnas = filas[0]!.length;
  const celdas = new Uint8Array(columnas * FILAS);
  const semillas: Semilla[] = [];
  const decorados: Decorado[] = [];
  let inicio = { x: TILE * 2, y: 0 };
  let colParada = columnas - 20;

  for (let f = 0; f < FILAS; f++) {
    for (let c = 0; c < columnas; c++) {
      const ch = filas[f]![c]!;
      const cx = c * TILE + TILE / 2;
      const base = (f + 1) * TILE;
      if (SOLIDOS.includes(ch)) celdas[f * columnas + c] = SOLIDO;
      else if (PASANTES.includes(ch)) celdas[f * columnas + c] = PASANTE;
      else {
        celdas[f * columnas + c] = AIRE;
        const bicho = BICHOS[ch];
        const decorado = DECORADOS[ch];
        if (bicho) semillas.push({ tipo: bicho, cx, base, dato: bicho === 'naipe' ? Number(ch) - 1 : 0 });
        else if (decorado) decorados.push({ tipo: decorado, cx, base });
        else if (ch === 'z') inicio = { x: cx - 5, y: base - 20 };
        else if (ch === 'F') {
          colParada = c;
          decorados.push({ tipo: 'parada', cx, base });
        }
      }
    }
  }

  // El bondi espera con la cola dos baldosas después del poste, sobre lo primero firme.
  const colBondi = colParada + 2;
  let filaPiso = 0;
  while (filaPiso < FILAS && celdas[filaPiso * columnas + Math.min(colBondi + 1, columnas - 1)] !== SOLIDO) filaPiso++;

  return {
    id: crudo.id,
    clima: crudo.clima,
    columnas,
    celdas,
    piel: filas,
    semillas,
    decorados,
    inicio,
    paradaX: colBondi * TILE,
    pisoBondi: filaPiso * TILE,
    segundos: crudo.segundos,
    aviso: crudo.aviso * TILE,
    empuje: crudo.empuje,
    fachadas: crudo.fachadas,
  };
}

/**
 * Lo que está mal escrito en el banco, renglón por renglón. Vacío si está todo bien.
 *
 * No mira si el nivel **se puede pasar**: eso lo contesta el piloto (`piloto.ts`), jugándolo.
 */
export function problemasDelBanco(banco: Banco): string[] {
  const problemas: string[] = [];
  const vistos = new Set<string>();
  for (const ch of CARACTERES) if (!(ch in banco.leyenda)) problemas.push(`la leyenda no explica «${ch}»`);
  for (const ch of Object.keys(banco.leyenda)) if (!CARACTERES.includes(ch)) problemas.push(`la leyenda explica «${ch}», que ningún mapa puede traer`);

  for (const momento of MOMENTOS) {
    const parte = banco.partes?.[momento];
    if (!parte) problemas.push(`el tema no tiene tramo para «${momento}»`);
    else if (!(parte.desdeSeg >= 0 && parte.hastaSeg > parte.desdeSeg + 1)) problemas.push(`el tramo de «${momento}» no dura ni un segundo`);
  }

  for (const nivel of banco.niveles) {
    const donde = nivel.id;
    if (vistos.has(nivel.id)) problemas.push(`${donde}: id repetido`);
    vistos.add(nivel.id);
    nivel.tramos.forEach((tramo, t) => {
      if (tramo.length !== FILAS) problemas.push(`${donde}, tramo ${t + 1}: tiene ${tramo.length} renglones y van ${FILAS}`);
      const ancho = anchoDe(tramo);
      // El piso se escribe entero: un renglón corto ahí sería un pozo que nadie dibujó.
      for (const f of [FILAS - 2, FILAS - 1]) {
        if ((tramo[f] ?? '').length !== ancho) problemas.push(`${donde}, tramo ${t + 1}, renglón ${f + 1}: el piso mide ${(tramo[f] ?? '').length} y el tramo ${ancho}`);
      }
      tramo.forEach((renglon, f) => {
        for (const ch of renglon) if (!CARACTERES.includes(ch)) problemas.push(`${donde}, tramo ${t + 1}, renglón ${f + 1}: «${ch}» no está en la leyenda`);
      });
    });

    const todo = renglonesDe(nivel).join('');
    const cuenta = (ch: string): number => [...todo].filter((x) => x === ch).length;
    if (cuenta('z') !== 1) problemas.push(`${donde}: tiene ${cuenta('z')} arranques y va uno`);
    if (cuenta('F') !== 1) problemas.push(`${donde}: tiene ${cuenta('F')} paradas finales y va una`);
    for (const naipe of '12345') if (cuenta(naipe) !== 1) problemas.push(`${donde}: el naipe ${naipe} aparece ${cuenta(naipe)} veces y va una`);
    if (cuenta('l') < 2) problemas.push(`${donde}: tiene ${cuenta('l')} fueguitos y van dos por lo menos, uno cerca de la parada`);

    const armado = armarNivel(nivel);
    const pista = armado.columnas * TILE - armado.paradaX;
    if (pista < 24 * TILE) problemas.push(`${donde}: al bondi le quedan ${pista / TILE} baldosas para irse y necesita 24`);
    if (armado.pisoBondi >= FILAS * TILE) problemas.push(`${donde}: el bondi no tiene asfalto abajo`);
    if (nivel.fachadas.length === 0) problemas.push(`${donde}: no tiene fachadas`);
  }
  return problemas;
}
