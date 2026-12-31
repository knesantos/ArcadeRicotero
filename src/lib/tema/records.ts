/**
 * Los diez mejores de «Adiviná el tema», como en los fichines de antes: si tu vuelta entra
 * en la tabla, ponés tus tres letras.
 *
 * Pedido del usuario, textual (2026-12-20): *"me gustaria poder guardar los buenos tiempos y
 * anotar 3 caracteres como en los fichines de antes, osea si quedas en los mejores 10 podes
 * poner tus 3 caracteres"*.
 *
 * ## Las reglas, y por qué
 *
 * **1. La tabla es de este aparato.** El sitio no tiene backend ni cuentas (`CLAUDE.md`,
 * alcance de la v1; `.claude/rules/codigo-juegos.md`): la tabla vive en `localStorage`, como
 * la mejor corrida de «Jugá sin fin» (`sin-fin.ts`). Es la tabla del fichín del bar, no la del
 * mundo. Si el navegador niega el `localStorage` (modo privado), no hay tabla y el juego sigue.
 *
 * **2. Manda el puntaje, y el reloj desempata.** Es la regla del duelo del reto (`D-97` §3, y
 * `duelo()` en `reto.ts`): pasar los seis escalones sin escuchar es el camino más rápido, así
 * que una tabla solo de tiempos la ganaría el que no juega. Entre dos vueltas con los mismos
 * puntos —las de los que la clavan todas a la décima— decide el reloj, al milisegundo, que es lo
 * que se pidió. Si empatan hasta el milisegundo, queda arriba la más vieja: el que llegó primero.
 *
 * **3. Sin aciertos no se entra.** Una vuelta de cero puntos no es una marca.
 *
 * **4. Una tabla por pozo.** Todos los discos o el disco elegido, igual que la mejor corrida del
 * sin fin: adivinar dentro de un disco es otro juego que adivinar entre todos.
 *
 * **5. Las letras son tres**, de la A a la Z con la Ñ, y los números. La vuelta entra a la tabla
 * apenas termina, con las últimas letras que usaste en este aparato (o `AAA`, como el fichín), y
 * cambiarlas reescribe esa fila: irse sin tocar «Anotá» no pierde la marca.
 */

import type { Guardado } from './sin-fin.ts';

/** Cuántas filas tiene la tabla. */
export const LUGARES = 10;

/** Cuántas letras se anotan. */
export const LETRAS = 3;

/** Lo que se puede poner en cada casilla, en el orden en que las giran las flechas. */
export const ALFABETO = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ0123456789';

/** Las letras de quien nunca anotó nada, como en el fichín. */
export const INICIALES_DE_FABRICA = 'AAA';

/** Una vuelta anotada en la tabla. */
export interface Marca {
  readonly id: string;
  readonly iniciales: string;
  readonly puntos: number;
  /** El tiempo total de la vuelta, en milisegundos enteros. */
  readonly ms: number;
  readonly aciertos: number;
  readonly temas: number;
  /** Cuándo se jugó (`Date.now()`): desempata dos vueltas idénticas. */
  readonly cuando: number;
}

/** La clave de `localStorage` de la tabla, una por pozo (regla 4). */
export function claveTabla(disco: string | null): string {
  return disco ? `arcade.tema.mejores.${disco}` : 'arcade.tema.mejores';
}

/** La clave de las últimas letras usadas, una para todo el aparato. */
export const CLAVE_INICIALES = 'arcade.tema.iniciales';

/** El orden de la tabla (regla 2): más puntos, menos tiempo, más vieja. */
export function comparar(a: Marca, b: Marca): number {
  return b.puntos - a.puntos || a.ms - b.ms || a.cuando - b.cuando;
}

/** Una letra válida, en mayúscula, o `null`. */
export function letraValida(letra: string): string | null {
  const l = letra.toLocaleUpperCase('es-AR');
  return l.length === 1 && ALFABETO.includes(l) ? l : null;
}

/**
 * Las tres letras, limpias: en mayúscula y solo del alfabeto. Lo que falta o no sirve se
 * completa con la `A`, así la fila siempre tiene tres.
 */
export function limpiarIniciales(texto: string): string {
  const letras = [...texto].map(letraValida).filter((l): l is string => l !== null);
  return letras.concat(Array<string>(LETRAS).fill('A')).slice(0, LETRAS).join('');
}

/** La letra que sigue (`paso` 1) o la anterior (`paso` -1), dando la vuelta como una rueda. */
export function girar(letra: string, paso: number): string {
  const i = ALFABETO.indexOf(letraValida(letra) ?? 'A');
  const n = ALFABETO.length;
  return ALFABETO[(((i + paso) % n) + n) % n]!;
}

function esMarca(x: unknown): x is Marca {
  if (typeof x !== 'object' || x === null) return false;
  const m = x as Record<string, unknown>;
  const entero = (v: unknown, min: number): boolean => typeof v === 'number' && Number.isInteger(v) && v >= min;
  return (
    typeof m.id === 'string' &&
    typeof m.iniciales === 'string' &&
    entero(m.puntos, 1) &&
    entero(m.ms, 0) &&
    entero(m.aciertos, 1) &&
    entero(m.temas, 1) &&
    entero(m.cuando, 0)
  );
}

/**
 * La tabla guardada, ordenada y de diez como mucho. Lo que no se pueda leer (otra versión,
 * alguien que la editó a mano) se descarta fila por fila: una fila rota no borra las demás.
 */
export function leerTabla(guardado: Guardado | null, disco: string | null): Marca[] {
  if (!guardado) return [];
  try {
    const crudo: unknown = JSON.parse(guardado.getItem(claveTabla(disco)) ?? '[]');
    if (!Array.isArray(crudo)) return [];
    return crudo
      .filter(esMarca)
      .map((m) => ({ ...m, iniciales: limpiarIniciales(m.iniciales) }))
      .sort(comparar)
      .slice(0, LUGARES);
  } catch {
    return [];
  }
}

function escribir(guardado: Guardado, disco: string | null, tabla: readonly Marca[]): void {
  guardado.setItem(claveTabla(disco), JSON.stringify(tabla));
}

/** En qué puesto entraría una vuelta (1 a 10), o `null` si no entra. No escribe nada. */
export function puestoDe(tabla: readonly Marca[], marca: Marca): number | null {
  if (marca.puntos <= 0) return null;
  const puesto = tabla.filter((m) => comparar(m, marca) < 0).length + 1;
  return puesto <= LUGARES ? puesto : null;
}

/** Lo que devuelve anotar una vuelta: la tabla como quedó y en qué puesto entró, si entró. */
export interface Anotada {
  readonly tabla: readonly Marca[];
  readonly puesto: number | null;
}

/**
 * Anota la vuelta si entra en los diez (reglas 2 y 3) y devuelve la tabla como quedó. Sin
 * `localStorage`, o si escribir falla (el aparato lleno), devuelve `null`: no hay tabla que
 * mostrar y la partida sigue igual.
 */
export function anotar(guardado: Guardado | null, disco: string | null, marca: Marca): Anotada | null {
  if (!guardado) return null;
  try {
    const antes = leerTabla(guardado, disco);
    const puesto = puestoDe(antes, marca);
    if (puesto === null) return { tabla: antes, puesto: null };
    const tabla = [...antes, marca].sort(comparar).slice(0, LUGARES);
    escribir(guardado, disco, tabla);
    return { tabla, puesto };
  } catch {
    return null;
  }
}

/**
 * Le cambia las letras a una fila ya anotada, y las recuerda para la próxima vuelta.
 * Devuelve la tabla como quedó (sin cambios si la fila ya no está).
 */
export function renombrar(
  guardado: Guardado | null,
  disco: string | null,
  id: string,
  iniciales: string,
): readonly Marca[] {
  if (!guardado) return [];
  const limpias = limpiarIniciales(iniciales);
  try {
    const tabla = leerTabla(guardado, disco).map((m) => (m.id === id ? { ...m, iniciales: limpias } : m));
    escribir(guardado, disco, tabla);
    guardado.setItem(CLAVE_INICIALES, limpias);
    return tabla;
  } catch {
    return leerTabla(guardado, disco);
  }
}

/** Las últimas letras que se anotaron en este aparato, o las de fábrica. */
export function ultimasIniciales(guardado: Guardado | null): string {
  try {
    const leidas = guardado?.getItem(CLAVE_INICIALES);
    return leidas ? limpiarIniciales(leidas) : INICIALES_DE_FABRICA;
  } catch {
    return INICIALES_DE_FABRICA;
  }
}
