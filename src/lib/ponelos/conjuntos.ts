/**
 * Los conjuntos que se pueden repartir en "Ponelos en fila" (`US-08`). Implementa `CTR-13`.
 *
 * ## De dónde salen las fichas, y por qué no hay un JSON de banco
 *
 * De los 105 temas de `RES-20` y de las diez fichas de disco de `cancionero/banco.ts`.
 * **No hay `src/data/ponelos.json` y no es un olvido**: copiar los 105 títulos a un
 * archivo sería exactamente la segunda verdad que `D-13` existe para impedir, y esa regla
 * no es teórica — `RES-23` midió que las fuentes de fans listan 149 temas mezclando
 * material solista, y todo el sitio se defiende de eso cruzando contra una sola lista.
 *
 * Lo que sí escribe la página es el **catálogo**: los 105 temas y los diez discos, ya
 * resueltos en build, serializados en un `<script type="application/json">`. Son ~9 KB, el
 * mismo orden de magnitud que el catálogo de "Adiviná el tema", que ya está medido y
 * documentado como cómodo.
 *
 * ## Por qué este módulo corre en el navegador y no en build
 *
 * Porque el jugador cambia de conjunto sin recargar, y porque **una lista compartida tiene
 * que poder reconstruirse desde el fragmento**. El link trae un id de conjunto; si armar
 * un conjunto fuera trabajo de build, cada id posible sería una página, y los doce al azar
 * serían infinitas. Con el catálogo del lado del navegador, cualquier id se resuelve
 * leyendo la misma lista que ya está en pantalla.
 *
 * **Y por eso este archivo no importa nada de Node.** `islas.test.ts` lo verifica siguiendo
 * el grafo entero desde la isla; el precedente que escribió ese test es `tema/paleta.ts`,
 * que trajo `node:fs` dos saltos más allá y mató un juego con los tres comandos en verde.
 *
 * ## El orden canónico, que es lo que hace legible un link viejo
 *
 * Un reparto compartido son tres bits por ficha **en un orden que no viaja** (`ADR-06`).
 * Ese orden se define acá y en ningún otro lado:
 *
 * 1. Los discos, en el orden de `DISCOS` (cronológico).
 * 2. Los temas, por disco en ese mismo orden y, dentro de un disco, por número de pista.
 *    Es también el orden de "Todos los temas" (`D-69`), que son los 105 de un saque.
 * 3. Los conjuntos sorteados, por el barajado determinista de su semilla.
 *
 * Los de `D-118` (por lo que figura, por lo que dura, por lo que nombra) entran en el mismo
 * orden canónico. **Quiénes entran sale de los datos**, así que si un dato cambia, un link viejo
 * abriría con otras fichas: `conjuntos.test.ts` tiene la huella de cada uno y se cae.
 *
 * Si alguna de las tres cambia, **los links viejos abren corridos y nadie se entera**. Es
 * el defecto que `VERSION_REPARTO` existe para volver ruidoso: cambiar el orden obliga a
 * subir esa versión.
 */

import { DISCOS } from '../letra/discos.ts';
import { rutaFicha } from '../tapa/pasadas.ts';
import { CONJUNTOS } from './copy.ts';
import { masFiguran, nombraLugar, temasConClase, RARO_HASTA, type BestiaDelCatalogo } from './datos.ts';
import type { Conjunto, Ficha, FormatoFicha } from './tablero.ts';
import { ORDEN_BESTIARIO } from './orden-bestiario.ts';

export type { Conjunto, Ficha, FormatoFicha };

/** Un tema del catálogo, tal como lo escribe la página en build desde `RES-20`. */
export interface TemaDelCatalogo {
  readonly slug: string;
  readonly titulo: string;
  readonly disco: string;
  readonly pista: number;
  /** Lo que dura en el disco, o `null` si `RES-20` no lo midió. */
  readonly segundos?: number | null;
  /** Cuántas veces figura en el conteo citado; 0 si no figura, `undefined` sin conteo. */
  readonly veces?: number;
}

/** Un disco del catálogo, desde `FICHAS`. */
export interface DiscoDelCatalogo {
  readonly slug: string;
  readonly titulo: string;
  readonly anio: number;
}

/** Todo lo que la isla necesita para armar cualquier conjunto (`CTR-13`). */
export interface Catalogo {
  readonly temas: readonly TemaDelCatalogo[];
  readonly discos: readonly DiscoDelCatalogo[];
  /**
   * Los slugs de los temas que tienen recorte de audio (`D-69`). No arma ningún conjunto:
   * le dice a la isla qué ficha puede sonar. Opcional, porque sin él el juego se juega mudo.
   */
  readonly conAudio?: readonly string[];
  /** Cuándo se consultó el conteo. Sin él no se arman los conjuntos de «figura». */
  readonly consultado?: string;
  /** Las fichas del bestiario, para los conjuntos de bichos y de personajes (`D-118`). */
  readonly bestias?: readonly BestiaDelCatalogo[];
  /** El orden canónico del bestiario; sin él, el del repo (`orden-bestiario.ts`). */
  readonly ordenBestias?: readonly string[];
}

/** En qué estante de la elección va un conjunto (`D-118`). */
export type Estante = 'siempre' | 'suena' | 'dicen' | 'bestiario';
export const ESTANTES: readonly Estante[] = ['siempre', 'suena', 'dicen', 'bestiario'];

/** Los conjuntos derivados de datos, con su estante, en el orden en que se ofrecen. */
export const DERIVADOS = [
  { id: 'tocados', estante: 'suena' },
  { id: 'raros', estante: 'suena' },
  { id: 'largos', estante: 'suena' },
  { id: 'cortos', estante: 'suena' },
  { id: 'bestiario', estante: 'bestiario' },
  { id: 'bichos', estante: 'dicen' },
  { id: 'personajes', estante: 'bestiario' },
  { id: 'lugares', estante: 'dicen' },
] as const satisfies readonly { readonly id: string; readonly estante: Estante }[];

export type IdDerivado = (typeof DERIVADOS)[number]['id'];

/** Cuántos entran en «los más largos» y «los más cortos». */
export const LARGO_POR_DURACION = 12;

/** Cuántos sorteos anteriores se cuidan de no repetir en «Doce al azar». */
export const SORTEOS_SIN_REPETIR = 4;

/** Cuántas semillas se prueban, como mucho, hasta dar con una que no repita. */
const INTENTOS_DE_SEMILLA = 3000;

/** Lo que la pantalla de elección muestra de cada conjunto, sin armarlo entero. */
export interface Resumen {
  readonly id: string;
  readonly nombre: string;
  readonly bajada: string;
  readonly cuantas: number;
  readonly formato: FormatoFicha;
  /** El disco que viste la entrada, cuando el conjunto es de un disco solo. */
  readonly disco: string | null;
  readonly estante: Estante;
}

/** Cuántos temas trae el conjunto sorteado. Doce entran en una sesión de dos o tres minutos. */
export const LARGO_SORTEO = 12;

/** El prefijo del conjunto sorteado. La semilla va detrás: `az-a1b2c3`. */
export const PREFIJO_SORTEO = 'az-';

/** El prefijo de los conjuntos por disco. El número es la posición en `DISCOS`. */
export const PREFIJO_DISCO = 't';

/**
 * El id de "Todos los temas" (`D-69`): los 105, cada uno con el nombre de su disco al lado.
 *
 * Es el conjunto que el usuario pidió por nombre, y el que da vuelta la cuenta vieja de este
 * archivo: el tope de dieciséis fichas cuidaba una sesión de dos o tres minutos, y el usuario
 * lo dijo sin vueltas —*"la gracia de los tierlist así es que sean muchísimas cosas las que
 * estás poniendo en orden, así que más está bien"*—. Lo que hace jugable el largo no es
 * achicarlo: es repartir de a una (`mazo.ts`) y que la partida quede guardada para seguirla.
 */
export const ID_TODOS = 'todos';

/**
 * El generador determinista del sorteo (mulberry32).
 *
 * Determinista y no `Math.random()` porque **la semilla viaja en el id del conjunto**: el
 * que recibe el link tiene que sortear exactamente los mismos doce temas. Un sorteo que no
 * se puede repetir es un conjunto que no se puede compartir.
 */
function azarDeSemilla(semilla: string): () => number {
  let s = 0;
  for (const c of semilla) s = (Math.imul(s, 31) + c.charCodeAt(0)) | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fisher-Yates sobre una copia, con el azar inyectado. */
function barajar<T>(xs: readonly T[], rnd: () => number): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/**
 * Una semilla nueva para un sorteo: seis caracteres de base 36.
 *
 * El azar entra por parámetro con un valor por defecto, como en `dos-ejes/partida.ts` y
 * por el mismo motivo: con un generador determinista, el test puede afirmar que la semilla
 * cumple la gramática del id de conjunto de `ADR-06` en vez de mirarla a ojo.
 */
export function semillaNueva(rnd: () => number = Math.random): string {
  let s = '';
  for (let i = 0; i < 6; i++) s += Math.floor(rnd() * 36).toString(36);
  return PREFIJO_SORTEO + s;
}

/** Los temas de un disco, por número de pista. Es una pata del orden canónico. */
function temasDe(cat: Catalogo, disco: string): readonly TemaDelCatalogo[] {
  return cat.temas.filter((t) => t.disco === disco).sort((a, b) => a.pista - b.pista);
}

/** Los temas de los diez discos, en el orden canónico entero. */
function todosLosTemas(cat: Catalogo): readonly TemaDelCatalogo[] {
  return DISCOS.flatMap((d) => temasDe(cat, d));
}

/** El título de un disco, o su slug si el catálogo no lo trae (hueco declarado). */
function tituloDeDisco(cat: Catalogo, slug: string): string {
  return cat.discos.find((d) => d.slug === slug)?.titulo ?? slug;
}

/**
 * Una ficha de disco. **La tapa entra solo cuando el conjunto es el de las tapas.**
 *
 * Los dos conjuntos de discos tienen las mismas diez fichas, así que lo único que los
 * distingue es qué se mira para decidir: en "Los diez discos" se ordena el disco —el
 * título y el año, como quien mira el lomo en la estantería— y en "Las diez tapas" se
 * ordena el dibujo. Servir los dos con la tapa los volvía **la misma pantalla dos veces**,
 * y el piso de `US-08` pasaba a contar catorce conjuntos donde había trece.
 */
function fichaDeDisco(d: DiscoDelCatalogo, conTapa: boolean): Ficha {
  return {
    slug: d.slug,
    titulo: d.titulo,
    disco: d.slug,
    pie: String(d.anio),
    imagen: conTapa ? rutaFicha(d.slug) : null,
  };
}

/**
 * Una ficha de tema: se lee, así que no lleva imagen y se viste con la tinta de su disco.
 *
 * `conDisco` decide qué dice el renglón chico. En el conjunto de un disco, decirlo diez
 * veces sería ruido y lo que hace falta es el número de pista; en un conjunto que cruza
 * discos, el número de pista solo no ubica nada y lo que hace falta es el disco.
 */
function fichaDeTema(cat: Catalogo, t: TemaDelCatalogo, conDisco: boolean): Ficha {
  return {
    slug: t.slug,
    titulo: t.titulo,
    disco: t.disco,
    pie: conDisco ? tituloDeDisco(cat, t.disco) : `${t.pista}`,
    imagen: null,
  };
}

/** El id del conjunto de temas de un disco: `t1` … `t10`, por su posición en `DISCOS`. */
export function idDeDisco(slug: string): string | null {
  const i = (DISCOS as readonly string[]).indexOf(slug);
  return i < 0 ? null : `${PREFIJO_DISCO}${i + 1}`;
}

/** El slug de disco detrás de un id `t<n>`, o `null` si el id no es de esa forma. */
function discoDeId(id: string): string | null {
  const m = /^t([1-9]|10)$/.exec(id);
  if (!m) return null;
  return DISCOS[Number(m[1]) - 1] ?? null;
}

/** Los temas de un conjunto derivado de datos, en el orden canónico. */
function temasDerivados(cat: Catalogo, id: IdDerivado): readonly TemaDelCatalogo[] {
  const todos = todosLosTemas(cat);
  switch (id) {
    case 'tocados': {
      const mas = masFiguran(todos);
      return todos.filter((t) => mas.has(t.slug));
    }
    case 'raros':
      return todos.filter((t) => t.veces !== undefined && t.veces <= RARO_HASTA);
    case 'largos':
    case 'cortos': {
      const signo = id === 'largos' ? -1 : 1;
      const medidos = todos
        .map((t, i) => ({ t, i }))
        .filter((x) => typeof x.t.segundos === 'number')
        .sort((a, b) => signo * (a.t.segundos! - b.t.segundos!) || a.i - b.i)
        .slice(0, LARGO_POR_DURACION);
      return medidos.sort((a, b) => a.i - b.i).map((x) => x.t);
    }
    case 'bichos': {
      const con = temasConClase(cat.bestias ?? [], 'bestia');
      return todos.filter((t) => con.has(t.slug));
    }
    case 'lugares':
      return todos.filter((t) => nombraLugar(t.titulo));
    case 'personajes':
    case 'bestiario':
      return [];
  }
}

/** El dibujo chico de una ficha del bestiario, impreso por `scripts/miniaturas-bestiario.mjs`. */
export const miniaturaDe = (id: string): string => `/bestiario-mini/${id}.webp`;

/**
 * El prefijo de «Doce del bestiario». Detrás va cuántas fichas tenía el bestiario y la semilla
 * (`bz122-a1b2c3`): el sorteo se hace sobre las primeras de `orden-bestiario.ts`, así el link
 * sigue trayendo las mismas doce cuando se sume un bicho.
 */
export const PREFIJO_BESTIAS = 'bz';

/** ¿Es un conjunto de fichas del bestiario? Tiene sus propios juegos de filas. */
export const esDelBestiario = (id: string): boolean =>
  /^(bestiario|personajes)(-\d+)?$/.test(id) || id.startsWith(PREFIJO_BESTIAS);

/** Las primeras `n` fichas del orden canónico, o `null` si el orden no tiene tantas. */
function primerasBestias(cat: Catalogo, n: number): readonly BestiaDelCatalogo[] | null {
  const porId = new Map((cat.bestias ?? []).map((b) => [b.id, b]));
  const orden = cat.ordenBestias ?? ORDEN_BESTIARIO;
  if (n > orden.length) return null;
  const salida = orden.slice(0, n).flatMap((id) => porId.get(id) ?? []);
  return salida.length === n ? salida : null;
}

/** Cuántas fichas del orden canónico existen hoy: con eso se arman los links nuevos. */
const cuantasBestias = (cat: Catalogo): number => {
  const hay = new Set((cat.bestias ?? []).map((b) => b.id));
  return (cat.ordenBestias ?? ORDEN_BESTIARIO).filter((id) => hay.has(id)).length;
};

/** La ficha de un bicho: su nombre, su dibujo y, si sale en un tema, de cuál. */
function fichaDeBestia(cat: Catalogo, b: BestiaDelCatalogo): Ficha {
  const t = cat.temas.find((x) => x.slug === b.tema);
  return {
    slug: b.id,
    titulo: b.nombre,
    disco: t?.disco ?? '',
    pie: t?.titulo ?? CONJUNTOS.bestiario.sinTema,
    imagen: null,
    miniatura: miniaturaDe(b.id),
    ...(t ? { tema: t.slug } : {}),
  };
}

/**
 * Arma el conjunto que pide un id, o `null` si el id no nombra ninguno.
 *
 * **`null` y no una excepción**, porque el id llega de una dirección que escribió
 * cualquiera: un conjunto que no existe es un link viejo o roto, y ante eso el juego abre
 * en la pantalla de elección — nunca se rompe (`D-14`).
 */
export function armarConjunto(cat: Catalogo, id: string): Conjunto | null {
  const discos = DISCOS.map((slug) => cat.discos.find((d) => d.slug === slug)).filter(
    (d): d is DiscoDelCatalogo => d !== undefined,
  );

  if (id === 'discos' || id === 'tapas') {
    const conTapa = id === 'tapas';
    const c = conTapa ? CONJUNTOS.tapas : CONJUNTOS.discos;
    return {
      id,
      nombre: c.nombre,
      bajada: c.bajada,
      formato: conTapa ? 'tapa' : 'titulo',
      fichas: discos.map((d) => fichaDeDisco(d, conTapa)),
    };
  }

  if (id === ID_TODOS) {
    const fichas = todosLosTemas(cat).map((t) => fichaDeTema(cat, t, true));
    return fichas.length > 0
      ? { id, nombre: CONJUNTOS.todos.nombre, bajada: CONJUNTOS.todos.bajada, formato: 'titulo', fichas }
      : null;
  }

  if (id === 'abren' || id === 'cierran') {
    const c = id === 'abren' ? CONJUNTOS.abren : CONJUNTOS.cierran;
    const fichas = DISCOS.map((d) => {
      const suyos = temasDe(cat, d);
      return id === 'abren' ? suyos[0] : suyos[suyos.length - 1];
    })
      .filter((t): t is TemaDelCatalogo => t !== undefined)
      .map((t) => fichaDeTema(cat, t, true));
    return fichas.length > 0
      ? { id, nombre: c.nombre, bajada: c.bajada, formato: 'titulo', fichas }
      : null;
  }

  // «Todo el bestiario» y «Los personajes» dicen en su id con cuántas fichas se armaron.
  const entero = /^(bestiario|personajes)(?:-(\d{1,3}))?$/.exec(id);
  if (entero) {
    const cual = entero[1] as 'bestiario' | 'personajes';
    const n = entero[2] ? Number(entero[2]) : cuantasBestias(cat);
    const primeras = primerasBestias(cat, n) ?? [];
    const fichas = primeras.filter((b) => cual === 'bestiario' || b.clase === 'personaje').map((b) => fichaDeBestia(cat, b));
    if (fichas.length === 0) return null;
    const { nombre, bajada } = CONJUNTOS[cual];
    return { id: `${cual}-${n}`, nombre, bajada, formato: 'titulo', fichas };
  }

  const derivado = DERIVADOS.find((d) => d.id === id)?.id;
  if (derivado) {
    const fichas = temasDerivados(cat, derivado).map((t) => fichaDeTema(cat, t, true));
    if (fichas.length === 0) return null;
    const c = CONJUNTOS[derivado];
    const conFuente = derivado === 'tocados' || derivado === 'raros';
    if (conFuente && !cat.consultado) return null;
    const bajada = typeof c.bajada === 'function' ? c.bajada(cat.consultado ?? '') : c.bajada;
    return {
      id,
      nombre: c.nombre,
      bajada,
      formato: 'titulo',
      fichas,
      ...(conFuente ? { fuente: bajada } : {}),
    };
  }

  if (id.startsWith(PREFIJO_SORTEO)) {
    // La semilla es el id entero, no solo su cola: así dos prefijos distintos nunca
    // podrían sortear lo mismo si algún día hubiera un segundo tipo de sorteo.
    if (!/^az-[a-z0-9]{6}$/.test(id)) return null;
    const pozo = todosLosTemas(cat);
    if (pozo.length < LARGO_SORTEO) return null;
    const fichas = barajar(pozo, azarDeSemilla(id))
      .slice(0, LARGO_SORTEO)
      .map((t) => fichaDeTema(cat, t, true));
    return {
      id,
      nombre: CONJUNTOS.azar.nombre,
      bajada: CONJUNTOS.azar.bajada,
      formato: 'titulo',
      fichas,
    };
  }

  const bz = /^bz(\d{2,3})-[a-z0-9]{6}$/.exec(id);
  if (bz) {
    const n = Number(bz[1]);
    const primeras = n < LARGO_SORTEO ? null : primerasBestias(cat, n);
    if (!primeras) return null;
    const fichas = barajar(primeras, azarDeSemilla(id))
      .slice(0, LARGO_SORTEO)
      .map((b) => fichaDeBestia(cat, b));
    return { id, nombre: CONJUNTOS.doceBestias.nombre, bajada: CONJUNTOS.doceBestias.bajada, formato: 'titulo', fichas };
  }

  const disco = discoDeId(id);
  if (disco) {
    const fichas = temasDe(cat, disco).map((t) => fichaDeTema(cat, t, false));
    if (fichas.length === 0) return null;
    const titulo = tituloDeDisco(cat, disco);
    return {
      id,
      nombre: CONJUNTOS.temas.nombre(titulo),
      bajada: CONJUNTOS.temas.bajada(titulo),
      formato: 'titulo',
      fichas,
    };
  }

  return null;
}

/**
 * Una semilla para «Doce al azar» que no repita lo de los últimos sorteos (`D-118`).
 *
 * **No toca el barajado**: la semilla sigue diciendo sola qué doce son, así que los links
 * viejos abren igual. Lo que se elige es la semilla: se prueban varias y queda la primera que
 * no trae ningún tema reciente, o la que menos trae. `vistos` es la memoria del aparato
 * (`memoria.ts`), del más viejo al más nuevo.
 */
export function semillaSinRepetir(
  cat: Catalogo,
  vistos: readonly string[],
  rnd: () => number = Math.random,
  otra: () => string = () => semillaNueva(rnd),
): string {
  const hace = new Set(vistos.slice(-LARGO_SORTEO * SORTEOS_SIN_REPETIR));
  let mejor = otra();
  if (hace.size === 0) return mejor;
  let menos = Infinity;
  let id = mejor;
  for (let k = 0; k < INTENTOS_DE_SEMILLA; k++) {
    const repetidos = armarConjunto(cat, id)?.fichas.filter((f) => hace.has(f.slug)).length ?? 0;
    if (repetidos < menos) {
      mejor = id;
      menos = repetidos;
    }
    if (menos === 0) break;
    id = otra();
  }
  return mejor;
}

/**
 * Los conjuntos que ofrece la pantalla de elección, en el orden en que se muestran.
 *
 * El sorteado va **con una semilla nueva cada vez que se arma esta lista**: entrar dos
 * veces al juego no ofrece los mismos doce temas, y con `vistos` tampoco los de hace poco. Los
 * derivados solo aparecen si el catálogo trae el dato del que salen.
 */
export function conjuntosOfrecidos(
  cat: Catalogo,
  rnd: () => number = Math.random,
  vistos: readonly string[] = [],
): readonly Resumen[] {
  const salida: Resumen[] = [];
  const sumar = (id: string | null, estante: Estante, disco: string | null = null): void => {
    const c = id ? armarConjunto(cat, id) : null;
    if (!c) return;
    salida.push({ id: c.id, nombre: c.nombre, bajada: c.bajada, cuantas: c.fichas.length, formato: c.formato, disco, estante });
  };
  // "Todos los temas" va primero: es el conjunto entero, y el que se pidió por nombre.
  for (const id of [ID_TODOS, 'discos', 'tapas', 'abren', 'cierran']) sumar(id, 'siempre');
  sumar(semillaSinRepetir(cat, vistos, rnd), 'siempre');
  const n = cuantasBestias(cat);
  if (n >= LARGO_SORTEO) {
    const otra = (): string => `${PREFIJO_BESTIAS}${n}-${semillaNueva(rnd).slice(PREFIJO_SORTEO.length)}`;
    sumar(semillaSinRepetir(cat, vistos, rnd, otra), 'bestiario');
  }
  for (const d of DERIVADOS) sumar(d.id, d.estante);
  for (const d of DISCOS) sumar(idDeDisco(d), 'siempre', d);
  return salida;
}
