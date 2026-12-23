/**
 * El motor del test de dos ejes (`US-06`). Implementa `CTR-08` v2 (`D-57`).
 *
 * Funciones puras, y son puras porque si no, no hay test. El azar entra por parámetro con un
 * valor por defecto: con un generador determinista, `node --test` puede afirmar que salió un
 * ítem de cada eje por momento, que no se repite nada, y que el error salta con una celda
 * vacía. Un `Math.random()` incrustado convierte esas afirmaciones en una inspección a ojo.
 *
 * ## La noche (`D-57` punto 1)
 *
 * Desde el ciclo 18 la partida no es una lista de diez preguntas sueltas: es una noche de
 * recital contada en cinco momentos —la previa, la ida, la vereda, adentro, la vuelta—, y en
 * cada momento sale un ítem de cada eje. Siguen siendo cinco por eje, impar (`BR-17` regla 3),
 * porque los momentos son tantos como `preguntasPorEje`. Dentro del momento, cuál de los dos
 * ejes va primero se sortea: el intercalado estricto de antes (ABAB) dejaba adivinar el eje de
 * las diez sabiendo el de la primera.
 *
 * **Lo que este archivo no hace, y es a propósito:** no devuelve el conteo por eje.
 * `resolverCuadrante` tiene tres campos de retorno y ninguno es un número. Es la forma de hacer
 * cumplir desde el tipo el criterio 3 de `US-06` —el test devuelve una identidad, no un
 * puntaje— en vez de confiar en que quien pinte la pantalla se acuerde. Lo que no está en el
 * tipo no se puede mostrar.
 */

import { recientes } from '../memoria.ts';

export type Eje = 'luz-oscuridad' | 'orden-caos';
export type Polo = 'luz' | 'oscuridad' | 'orden' | 'caos';

export interface Opcion {
  readonly texto: string;
  readonly polo: Polo;
}

export interface Item {
  readonly id: string;
  readonly eje: Eje;
  /** De qué momento de la noche es. Los retirados no lo llevan (`CTR-08` v2). */
  readonly momento?: string;
  readonly enunciado: string;
  readonly opciones: readonly Opcion[];
  readonly estado: string;
}

/** Un momento de la noche: el sello seco y la línea que canta (`CNT-30`). */
export interface Momento {
  readonly id: string;
  readonly nombre: string;
  readonly canta: string;
  /** Otras líneas para el mismo momento: cada noche sale una (`D-117`). */
  readonly otrasCantan?: readonly string[];
}

export interface Cuadrante {
  readonly id: string;
  readonly luzOscuridad: 'luz' | 'oscuridad';
  readonly ordenCaos: 'orden' | 'caos';
  readonly nombre: string;
  /** La de la tarjeta, la postal y la grilla. */
  readonly bajada: string;
  /** Otras bajadas de la misma manera, para la hoja del resultado (`D-117`). */
  readonly otrasBajadas?: readonly string[];
  readonly estado: string;
}

export interface Banco {
  readonly preguntasPorEje: number;
  readonly momentos: readonly Momento[];
  readonly cuadrantes: readonly Cuadrante[];
  readonly items: readonly Item[];
}

/** Lo que se le muestra al jugador: sin `estado`, con su momento y las opciones barajadas. */
export interface ItemServido {
  readonly id: string;
  readonly eje: Eje;
  readonly momento: string;
  readonly enunciado: string;
  readonly opciones: readonly Opcion[];
}

/** El resultado. Tres campos, **ninguno numérico** — ver el encabezado. */
export interface Resultado {
  readonly id: string;
  readonly nombre: string;
  readonly bajada: string;
}

export class PartidaImposible extends Error {}

const EJES: readonly Eje[] = ['luz-oscuridad', 'orden-caos'];

/** Fisher-Yates sobre una copia, con azar inyectable. */
function barajar<T>(xs: readonly T[], rnd: () => number): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/**
 * Uno al azar entre los que nunca salieron; si ya salieron todos, entre los que no salieron hace
 * poco (`recientes()`: la mitad más nueva espera). `vistos` va del más viejo al más nuevo.
 */
function fresco<T>(xs: readonly T[], vistos: readonly string[], idDe: (x: T) => string, rnd: () => number): T {
  return barajar(frescos(xs, vistos, idDe), rnd)[0]!;
}

function frescos<T>(xs: readonly T[], vistos: readonly string[], idDe: (x: T) => string): readonly T[] {
  const nuevos = xs.filter((x) => !vistos.includes(idDe(x)));
  if (nuevos.length > 0) return nuevos;
  const hace = recientes(xs, vistos, idDe);
  return xs.filter((x) => !hace.has(idDe(x)));
}

/**
 * Las palabras que se recuerdan de una escena: dos con la misma en una noche suenan a la misma
 * escena. Van por raíz, sin tildes (`D-117`).
 */
const FUERTES = [
  'barr', 'mugre', 'humo', 'trapo', 'mate', 'mochila', 'foto', 'papel', 'guitarra', 'parlante', 'cantito', 'remera',
  'chori', 'sanguch', 'birra', 'buzo', 'amigo', 'telefono', 'hambre', 'silencio', 'zapatilla', 'cocina', 'cabeza',
];

/** Palabras de cuatro letras o más que dos respuestas pueden compartir sin parecerse. */
const SIN_PESO = new Set([
  'para', 'como', 'donde', 'hasta', 'antes', 'cuando', 'algo', 'otra', 'otro', 'cual', 'cuanto', 'entre', 'bien', 'esta',
]);

const enPalabras = (t: string): string[] =>
  t.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').split(/[^a-z]+/).filter(Boolean);

/** Lo que una escena no debería compartir con otra de la misma noche: su palabra fuerte y sus respuestas. */
export function marcas(i: Pick<Item, 'enunciado' | 'opciones'>): Set<string> {
  const escena = enPalabras(i.enunciado);
  const respuestas = enPalabras(i.opciones.map((o) => o.texto).join(' '));
  return new Set([
    ...FUERTES.filter((f) => escena.some((p) => p.startsWith(f))).map((f) => `escena:${f}`),
    ...respuestas.filter((p) => p.length >= 4 && !SIN_PESO.has(p)).map((p) => `respuesta:${p.slice(0, 5)}`),
  ]);
}

/** Cuántas marcas se repiten entre las escenas de una noche. Cero es lo que se busca. */
export function parecidos(noche: readonly Pick<Item, 'enunciado' | 'opciones'>[]): number {
  const todas = noche.flatMap((i) => [...marcas(i)]);
  return todas.length - new Set(todas).size;
}

/** Tope de cambios al repartir las noches: casi siempre llega a cero mucho antes. */
const CAMBIOS = 600;

/**
 * Reparte lo que queda sin ver en tantas noches como alcance, y va cambiando escenas de noche
 * hasta que ninguna se parezca a otra de la suya. Se planean todas juntas y no solo la de hoy:
 * si cada noche se queda con lo que mejor combina, lo que choca se amontona en la última.
 */
function repartir(celdas: readonly (readonly Item[])[], rnd: () => number): Item[][] {
  const cuantas = Math.min(...celdas.map((c) => c.length));
  const mezcladas = celdas.map((c) => barajar(c, rnd));
  const noches = Array.from({ length: cuantas }, (_, n) => mezcladas.map((c) => c[n]!));
  const suyas = new Map(celdas.flat().map((i) => [i, [...marcas(i)]]));
  const costo = (noche: readonly Item[]): number => {
    const todas = noche.flatMap((i) => suyas.get(i)!);
    return todas.length - new Set(todas).size;
  };
  const costos = noches.map(costo);
  for (let paso = 0; paso < CAMBIOS && cuantas > 1; paso++) {
    const malas = costos.flatMap((x, n) => (x > 0 ? [n] : []));
    if (malas.length === 0) break;
    const a = malas[Math.floor(rnd() * malas.length)]!;
    const b = (a + 1 + Math.floor(rnd() * (cuantas - 1))) % cuantas;
    const c = Math.floor(rnd() * celdas.length);
    const cambiar = () => ([noches[a]![c], noches[b]![c]] = [noches[b]![c]!, noches[a]![c]!]);
    cambiar();
    const [na, nb] = [costo(noches[a]!), costo(noches[b]!)];
    if (na + nb <= costos[a]! + costos[b]!) [costos[a], costos[b]] = [na, nb];
    else cambiar();
  }
  return noches;
}

/** Un texto sorteado entre varias versiones, con el id que se anota en la memoria. */
export interface Version {
  readonly id: string;
  readonly texto: string;
}

/** `canta` y `bajada` son la versión 0. */
function version(clave: string, textos: readonly string[], vistos: readonly string[], rnd: () => number): Version {
  return fresco(textos.map((texto, n) => ({ id: `${clave}:${n}`, texto })), vistos, (v) => v.id, rnd);
}

/** La línea que canta de un momento, para una noche (`D-117`). */
export function sortearCanta(m: Momento, vistos: readonly string[], rnd: () => number = Math.random): Version {
  return version(`canta:${m.id}`, [m.canta, ...(m.otrasCantan ?? [])], vistos, rnd);
}

/** La bajada de la hoja del resultado: el mismo tipo dos veces no lee el mismo texto (`D-117`). */
export function sortearBajada(c: Cuadrante, vistos: readonly string[], rnd: () => number = Math.random): Version {
  return version(`bajada:${c.id}`, [c.bajada, ...(c.otrasBajadas ?? [])], vistos, rnd);
}

/**
 * Arma una noche: por cada momento, en orden, un ítem de cada eje.
 *
 * `vistos` son los ids que ya salieron en este aparato, del más viejo al más nuevo (`BR-37`,
 * enmendada por `D-117`; los guarda `memoria.ts`). En cada celda sale primero lo que nunca se
 * vio; cuando se vio entera, lo que no salió hace poco (`fresco()`). Con ocho por celda, ocho
 * noches seguidas no repiten ninguna escena.
 *
 * Las noches que quedan se reparten juntas (`repartir()`), para que en ninguna haya dos escenas
 * con la misma palabra fuerte ni dos respuestas casi iguales. Hoy sale una de ellas, al azar.
 *
 * **Falla ruidoso si la noche no se puede armar**: si los momentos no son tantos como
 * `preguntasPorEje`, una partida podría salir con un eje par y empatar; si una celda está
 * vacía, la noche saldría con un momento cojo. En los dos casos tira en vez de devolver lo que
 * haya.
 */
export function sortearPartida(
  banco: Banco,
  rnd: () => number = Math.random,
  vistos: readonly string[] = [],
): ItemServido[] {
  if (banco.momentos.length !== banco.preguntasPorEje) {
    throw new PartidaImposible(
      `la noche tiene ${banco.momentos.length} momentos y la partida pide ${banco.preguntasPorEje} por eje`,
    );
  }

  const celdas = banco.momentos.flatMap((momento) =>
    EJES.map((eje) => {
      const celda = banco.items.filter((i) => i.estado === 'listo' && i.eje === eje && i.momento === momento.id);
      if (celda.length === 0) {
        throw new PartidaImposible(`el momento ${momento.id} no tiene ningún ítem listo del eje ${eje}`);
      }
      return frescos(celda, vistos, (i) => i.id);
    }),
  );
  const noches = repartir(celdas, rnd);
  const noche = noches[Math.floor(rnd() * noches.length)]!;

  const servidos: ItemServido[] = [];
  for (const [m, momento] of banco.momentos.entries()) {
    for (const it of barajar(noche.slice(m * EJES.length, (m + 1) * EJES.length), rnd)) {
      servidos.push({
        id: it.id,
        eje: it.eje,
        momento: momento.id,
        enunciado: it.enunciado,
        opciones: barajar(it.opciones, rnd),
      });
    }
  }
  return servidos;
}

/**
 * De los polos elegidos al cuadrante.
 *
 * La mayoría de cada eje **siempre existe** porque `preguntasPorEje` es impar — el schema lo
 * hace cumplir con `not: { multipleOf: 2 }`, así que no hay rama de empate que escribir.
 */
export function resolverCuadrante(banco: Banco, elegidos: readonly Polo[]): Resultado {
  const cuenta = (p: Polo) => elegidos.filter((x) => x === p).length;
  const luzOscuridad = cuenta('luz') > cuenta('oscuridad') ? 'luz' : 'oscuridad';
  const ordenCaos = cuenta('orden') > cuenta('caos') ? 'orden' : 'caos';

  const cuadrante = banco.cuadrantes.find(
    (c) => c.luzOscuridad === luzOscuridad && c.ordenCaos === ordenCaos,
  );
  if (!cuadrante) {
    throw new PartidaImposible(`no hay cuadrante para ${luzOscuridad} + ${ordenCaos}`);
  }
  return { id: cuadrante.id, nombre: cuadrante.nombre, bajada: cuadrante.bajada };
}

function cuadranteDe(banco: Banco, id: string): Cuadrante {
  const c = banco.cuadrantes.find((x) => x.id === id);
  if (!c) throw new PartidaImposible(`no hay cuadrante ${id}`);
  return c;
}

function buscar(banco: Banco, lo: Cuadrante['luzOscuridad'], oc: Cuadrante['ordenCaos']): Cuadrante {
  const c = banco.cuadrantes.find((x) => x.luzOscuridad === lo && x.ordenCaos === oc);
  if (!c) throw new PartidaImposible(`no hay cuadrante para ${lo} + ${oc}`);
  return c;
}

const otroLO = (p: Cuadrante['luzOscuridad']) => (p === 'luz' ? 'oscuridad' : 'luz');
const otroOC = (p: Cuadrante['ordenCaos']) => (p === 'orden' ? 'caos' : 'orden');

/**
 * Las cuatro maneras, en el orden de la grilla de dos por dos (`D-57` punto 7).
 *
 * **La tuya primero, para cada uno la suya.** Al lado, la que comparte tu polo de
 * luz-oscuridad (el mismo renglón); abajo, la que comparte tu polo de orden-caos (la misma
 * columna); en diagonal, la opuesta. Así el renglón de arriba es siempre tu polo de
 * luz-oscuridad y la columna de la izquierda tu polo de orden-caos, y **ninguna manera queda
 * fija arriba para todos**: el rombo de antes dejaba las dos caras de luz siempre encima, que
 * era la jerarquía que decía evitar.
 *
 * Devuelve además los rótulos de los márgenes, que son los polos y no los cuadrantes.
 */
export function disposicion(
  banco: Banco,
  id: string,
): {
  readonly celdas: readonly [Cuadrante, Cuadrante, Cuadrante, Cuadrante];
  readonly renglones: readonly [Cuadrante['luzOscuridad'], Cuadrante['luzOscuridad']];
  readonly columnas: readonly [Cuadrante['ordenCaos'], Cuadrante['ordenCaos']];
} {
  const t = cuadranteDe(banco, id);
  const lo = t.luzOscuridad;
  const oc = t.ordenCaos;
  return {
    celdas: [t, buscar(banco, lo, otroOC(oc)), buscar(banco, otroLO(lo), oc), buscar(banco, otroLO(lo), otroOC(oc))],
    renglones: [lo, otroLO(lo)],
    columnas: [oc, otroOC(oc)],
  };
}

/**
 * El plano de dos ejes del resultado, **fijo** (`D-62` enmienda 3, elegido por el usuario el
 * 2026-10-05: *"B, el fijo como el rombo viejo"*): Luz arriba y Orden a la izquierda, el mismo
 * dibujo para todos. Así se ve dónde cayó cada uno, y dos amigos con resultados opuestos miran
 * el mismo mapa.
 *
 * Es distinto de `disposicion()`, que sigue siendo relativa y ordena **la grilla** (la tuya
 * primero, para leer). El plano es el mapa; la grilla, la lista.
 *
 * Las celdas van arriba a la izquierda, arriba a la derecha, abajo a la izquierda y abajo a la
 * derecha. No hay ningún número: los lugares son los de los polos, no una medida (`BR-17`).
 */
export const PLANO_FIJO = {
  renglones: ['luz', 'oscuridad'],
  columnas: ['orden', 'caos'],
} as const satisfies {
  readonly renglones: readonly [Cuadrante['luzOscuridad'], Cuadrante['luzOscuridad']];
  readonly columnas: readonly [Cuadrante['ordenCaos'], Cuadrante['ordenCaos']];
};

export function planoFijo(banco: Banco): {
  readonly celdas: readonly [Cuadrante, Cuadrante, Cuadrante, Cuadrante];
  readonly renglones: typeof PLANO_FIJO.renglones;
  readonly columnas: typeof PLANO_FIJO.columnas;
} {
  const [arriba, abajo] = PLANO_FIJO.renglones;
  const [izquierda, derecha] = PLANO_FIJO.columnas;
  return {
    celdas: [buscar(banco, arriba, izquierda), buscar(banco, arriba, derecha), buscar(banco, abajo, izquierda), buscar(banco, abajo, derecha)],
    renglones: PLANO_FIJO.renglones,
    columnas: PLANO_FIJO.columnas,
  };
}

/** Qué comparten dos maneras: todo, un polo de un eje, o nada. Nunca quién ganó. */
export type Relacion = 'misma' | 'luz-oscuridad' | 'orden-caos' | 'opuesta';

/**
 * El contraste de `CNT-29`, entre la manera de quien juega y la de quien le mandó el enlace.
 *
 * Es simétrica a propósito: `relacion(a, b) === relacion(b, a)`. Si dependiera del orden, una
 * de las dos personas quedaría como la referencia y la otra como la desviación.
 */
export function relacion(banco: Banco, mio: string, suyo: string): Relacion {
  const a = cuadranteDe(banco, mio);
  const b = cuadranteDe(banco, suyo);
  const lo = a.luzOscuridad === b.luzOscuridad;
  const oc = a.ordenCaos === b.ordenCaos;
  if (lo && oc) return 'misma';
  if (lo) return 'luz-oscuridad';
  if (oc) return 'orden-caos';
  return 'opuesta';
}
