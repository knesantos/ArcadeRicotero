/**
 * Cuánto mide el área de "Toxi Taxi" (`D-95`): en el mueble y en pantalla completa.
 *
 * El modo en sí —el atributo en `<html>`, la pantalla del sistema, las tres puertas de salida—
 * es el que ya abrió el último bondi (`bondi/pantalla.ts`, `T-541`), con el atributo de este
 * juego. Lo que cambia es la forma: acá se mira para los cuatro lados, así que el mando **no va
 * encima del área**. Lo que sobra de pantalla se gasta en ver más ciudad, no en agrandar el pixel.
 */

import { ALTO } from './pintor.ts';

/** El atributo de este juego en `<html>`: `data-taxi-pantalla="completa"`. Lo lee `taxi.css`. */
export const ATRIBUTO = 'taxiPantalla';

/** El ancho nativo más grande antes de agrandar el pixel, el tope del mueble y el piso. */
export const ANCHO_COMODO = 232;
export const ANCHO_TOPE = 320;
export const ANCHO_PISO = 176;
/** En pantalla completa, el lado corto mide esto y el largo crece hasta la ciudad entera. */
export const LADO_CORTO = 192;
export const ANCHO_CIUDAD = 400;
export const ALTO_CIUDAD = 336;
/** Cuánto se puede mover la escala para que el pixel caiga entero en el aparato. */
const REDONDEO = 0.1;

export interface Medida {
  /** El canvas, en pixeles propios. */
  readonly nativo: number;
  readonly nativoAlto: number;
  /** Su caja, en px de CSS. */
  readonly ancho: number;
  readonly alto: number;
}

const entre = (piso: number, tope: number, valor: number): number => Math.max(piso, Math.min(tope, valor));

/** En el mueble: el pixel entero más grande que entra en el tubo sin pasar de `altoLibre`. */
export function medidaEnElMueble(anchoDelTubo: number, altoLibre: number, dpr: number): Medida {
  const d = Math.min(3, dpr || 1);
  const anchoCss = Math.max(160, anchoDelTubo);
  const altoCss = Math.max(150, altoLibre);
  // Que el piso de la ciudad (`ANCHO_PISO`) no empuje el área más ancha que el tubo: ahí baja el grano.
  const grano = Math.min(
    Math.max(1, Math.ceil((anchoCss * d) / ANCHO_COMODO)),
    Math.max(1, Math.floor((altoCss * d) / ALTO)),
    Math.max(1, Math.floor((anchoCss * d) / ANCHO_PISO)),
  );
  const nativo = entre(ANCHO_PISO, ANCHO_TOPE, Math.floor((anchoCss * d) / grano));
  return { nativo, nativoAlto: ALTO, ancho: (nativo * grano) / d, alto: (ALTO * grano) / d };
}

/** En pantalla completa: el área llena la caja que le dejan, y no pasa de la ciudad. */
export function medidaEnPantalla(anchoDeLaCaja: number, altoDeLaCaja: number, dpr: number): Medida {
  const d = Math.min(3, dpr || 1);
  const a = Math.max(1, anchoDeLaCaja);
  const h = Math.max(1, altoDeLaCaja);
  // Una caja más grande que la ciudad entera agranda el pixel: si no, quedaban bandas.
  let escala = Math.max(Math.min(a, h) / LADO_CORTO, a / ANCHO_CIUDAD, h / ALTO_CIUDAD);
  const entera = Math.round(escala * d);
  if (entera >= 1 && Math.abs(entera / (escala * d) - 1) <= REDONDEO) escala = entera / d;
  const nativo = Math.max(1, Math.min(ANCHO_CIUDAD, Math.floor(a / escala)));
  const nativoAlto = Math.max(1, Math.min(ALTO_CIUDAD, Math.floor(h / escala)));
  return { nativo, nativoAlto, ancho: nativo * escala, alto: nativoAlto * escala };
}
