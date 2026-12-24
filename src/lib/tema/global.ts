/**
 * Los diez mejores **de todos** en «Adiviná el tema» (`D-104`): la tabla que comparte la gente,
 * al lado de la de cada aparato (`records.ts`).
 *
 * Pedido del usuario, textual (2026-12-21): *"quiero que el top sea global, osea entre las
 * personas, me gusta un top personal tambien pero tiene que ser entre todos"*.
 *
 * Este módulo son las reglas, sin red ni base: lo leen la isla del juego y el Worker que guarda
 * la tabla (`servicios/tabla-global/`), así los dos cuentan igual. Lo que no se puede probar acá
 * —la base, el reloj del servidor— está en el Worker.
 *
 * ## Cómo se defiende la tabla, sin cuentas
 *
 * No hay login (los molinetes van abiertos, `D-14`), así que nadie firma su vuelta. Lo que hay:
 *
 * 1. **La vuelta se abre en el servidor.** Al arrancar, el juego avisa qué pozo y qué cuatro
 *    temas sonaron; el servidor anota la hora y devuelve un número de vuelta al azar. Sin ese
 *    número no se anota nada.
 * 2. **El reloj del servidor es el techo.** El tiempo que manda el juego es el de decidir (corre
 *    callado y se frena al revelar, `reloj.ts`), y nunca puede ser más que lo que pasó de verdad
 *    entre abrir y cerrar la vuelta. Para mostrar 9 segundos hay que haber jugado en 9 segundos.
 * 3. **Los puntos se recalculan acá**, con la escalera (`escalera.ts`): el juego manda en qué
 *    paso sacó cada tema, no cuántos puntos hizo.
 * 4. **Un piso por tema**: nadie decide un tema en menos de `PISO_MS_POR_TEMA`.
 * 5. **Una vuelta, una marca**: el número se gasta al cerrar.
 *
 * Un programa decidido igual puede jugar contra el servidor. Para un sitio de fans es
 * proporcionado (`D-14`): si aparece basura se borra a mano (`servicios/tabla-global/README.md`).
 */

import { ESCALERA, puntos } from './escalera.ts';
import { LARGO_VUELTA } from './vuelta.ts';
import { ALFABETO, LETRAS, LUGARES } from './records.ts';

/** Dónde atiende el Worker. Si cambia, se cambia acá y en ningún otro lado. */
export const URL_TABLA_GLOBAL = 'https://fichin-tabla.ondadatasoluciones.workers.dev';

/** La tabla de todos los discos se llama así en la base; un disco, por su slug. */
export const POZO_TODOS = 'todos';

/** Menos que esto no tarda nadie en decidir un tema: hay que tocar, escuchar y elegir. */
export const PISO_MS_POR_TEMA = 600;

/** Cuánto vive una vuelta abierta sin cerrarse. Una vuelta de verdad dura dos o tres minutos. */
export const VIDA_VUELTA_MS = 30 * 60 * 1000;

/** Cuánto tiempo después de anotar se pueden cambiar las tres letras. */
export const VENTANA_LETRAS_MS = 30 * 60 * 1000;

/** Lo que el reloj del juego y el del servidor pueden diferir sin que sea trampa. */
export const HOLGURA_MS = 1500;

/** El slug de un tema o de un disco: minúsculas, números y guiones. */
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Una fila de la tabla de todos, como la devuelve el Worker. */
export interface FilaGlobal {
  readonly iniciales: string;
  readonly puntos: number;
  readonly ms: number;
  readonly aciertos: number;
  /** `true` en la fila de quien preguntó: la vuelta recién cerrada. */
  readonly vos?: boolean;
}

/** Lo que contesta el Worker al cerrar una vuelta. */
export interface Cierre {
  /** El puesto entre todos, aunque no entre en la tabla. `null` con cero puntos. */
  readonly puesto: number | null;
  readonly tabla: readonly FilaGlobal[];
}

/** El pozo de una vuelta: `todos` o el slug de un disco. */
export function pozoDe(disco: string | null): string {
  return disco ?? POZO_TODOS;
}

/** Tres letras del alfabeto del fichín, o `null`. El servidor no completa: rechaza. */
export function inicialesValidas(texto: unknown): string | null {
  if (typeof texto !== 'string') return null;
  const letras = [...texto];
  return letras.length === LETRAS && letras.every((l) => ALFABETO.includes(l)) ? texto : null;
}

/**
 * Cuántos temas tiene una vuelta de este pozo: cuatro, o todos los del disco si tiene menos
 * (*Cordero atado* tiene tres con audio).
 */
export function largoDeLaVuelta(pozo: string, discoDe: Readonly<Record<string, string>>): number {
  const enElPozo = pozo === POZO_TODOS ? Object.keys(discoDe).length : Object.values(discoDe).filter((d) => d === pozo).length;
  return Math.min(LARGO_VUELTA, enElPozo);
}

/** Los temas de una vuelta que se abre, si son válidos: distintos, del pozo, y los que le tocan. */
export function temasValidos(
  temas: unknown,
  pozo: string,
  discoDe: Readonly<Record<string, string>>,
): string[] | null {
  if (!Array.isArray(temas) || temas.length !== largoDeLaVuelta(pozo, discoDe)) return null;
  if (!temas.every((t) => typeof t === 'string' && SLUG.test(t) && t in discoDe)) return null;
  if (new Set(temas).size !== temas.length) return null;
  if (pozo !== POZO_TODOS && !temas.every((t) => discoDe[t] === pozo)) return null;
  return temas as string[];
}

/** Un pozo que existe: `todos` o un disco con algún tema. */
export function pozoValido(pozo: unknown, discoDe: Readonly<Record<string, string>>): string | null {
  if (typeof pozo !== 'string') return null;
  if (pozo === POZO_TODOS) return pozo;
  return SLUG.test(pozo) && Object.values(discoDe).includes(pozo) ? pozo : null;
}

/** Lo que manda el juego al cerrar: en qué paso salió cada tema (0 = no salió) y cuánto tardó. */
export interface PedidoDeCierre {
  readonly pasos: readonly number[];
  readonly ms: readonly number[];
  readonly iniciales: string;
}

/** Una marca lista para guardar, o el motivo por el que no se guarda. */
export type Veredicto =
  | { readonly ok: true; readonly puntos: number; readonly ms: number; readonly aciertos: number; readonly iniciales: string }
  | { readonly ok: false; readonly motivo: string };

/**
 * Las reglas 2 a 4 de la cabecera, sin la base: `transcurrido` es lo que midió el servidor entre
 * abrir y cerrar la vuelta, y `largo` cuántos temas tenía.
 */
export function juzgar(pedido: unknown, transcurrido: number, largo: number = LARGO_VUELTA): Veredicto {
  if (!pedido || typeof pedido !== 'object') return { ok: false, motivo: 'pedido vacío' };
  const { pasos, ms, iniciales } = pedido as Record<string, unknown>;
  const letras = inicialesValidas(iniciales);
  if (!letras) return { ok: false, motivo: 'letras' };
  if (!Array.isArray(pasos) || pasos.length !== largo) return { ok: false, motivo: 'pasos' };
  if (!Array.isArray(ms) || ms.length !== largo) return { ok: false, motivo: 'tiempos' };
  if (!pasos.every((p) => Number.isInteger(p) && p >= 0 && p <= ESCALERA.length)) return { ok: false, motivo: 'pasos' };
  if (!ms.every((m) => Number.isInteger(m) && m >= PISO_MS_POR_TEMA && m < VIDA_VUELTA_MS)) {
    return { ok: false, motivo: 'tiempos' };
  }
  const total = (ms as number[]).reduce((a, b) => a + b, 0);
  if (total > transcurrido + HOLGURA_MS) return { ok: false, motivo: 'más rápido que el reloj' };
  const aciertos = (pasos as number[]).filter((p) => p > 0).length;
  const suma = (pasos as number[]).reduce((a, p) => a + (p > 0 ? puntos(p) : 0), 0);
  if (suma === 0) return { ok: false, motivo: 'sin puntos' };
  return { ok: true, puntos: suma, ms: total, aciertos, iniciales: letras };
}

/** Cuántas filas devuelve el Worker: las mismas diez del fichín. */
export const FILAS_GLOBAL = LUGARES;
