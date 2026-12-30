/**
 * El jugo de "Toxi Taxi" (`D-95`): lo que se ve y no cuenta.
 *
 * Las monedas que saltan cuando se cobra, el humo del caño, el número que sube, el pasaje que se
 * baja y se va caminando, el anillo del bocinazo, el sacudón cuando alcanza la sombra, la luz que
 * se adelanta un poco para donde va el taxi. **Nada de esto es regla:** el mundo no lo mira, los
 * tests de las reglas no lo necesitan, y con movimiento reducido el pintor lo deja casi todo
 * afuera. Vive aparte del mundo justamente para que no se mezclen.
 *
 * Avanza un paso por cada paso del mundo (`animarJugo`, después de `avanzar`) y lee lo que el
 * mundo dijo que pasó. Tiene su propio azar, de semilla, para que el mundo siga siendo uno solo.
 */

import { DX, DY, type Dir } from './ciudad.ts';
import { CASTIGO_SEG, llevaALaFiera, radioDeLuz, type Mundo } from './mundo.ts';
import type { Tinta } from './tintas.ts';

/** Cuánto dura el anillo del bocinazo, y cuánto se adelanta la luz. */
export const ONDA_PASOS = 16;
export const LUZ_ADELANTE = 14;
const CHISPAS_TOPE = 90;

export interface Chispa {
  x: number;
  y: number;
  vx: number;
  vy: number;
  vida: number;
  dura: number;
  tinta: Tinta;
  lado: number;
}

/** Un número que sube y se va: lo cobrado, los segundos ganados o perdidos. */
export interface Cartel {
  x: number;
  y: number;
  texto: string;
  vida: number;
  dura: number;
  tinta: Tinta;
}

/** El que se bajó, caminando de la parada a su puerta. */
export interface Caminante {
  x: number;
  y: number;
  vx: number;
  vy: number;
  vida: number;
  pinta: number;
  fiera: boolean;
}

export interface Jugo {
  chispas: Chispa[];
  carteles: Cartel[];
  caminantes: Caminante[];
  /** Pasos desde el último bocinazo; `-1` si no hay anillo. */
  onda: number;
  ondaX: number;
  ondaY: number;
  temblor: number;
  /** Cuánto se corre la luz del centro del taxi, suavizado. */
  luzX: number;
  luzY: number;
  /** El radio de la luz, que baja de a poco cuando cae la noche. */
  radio: number;
  pasos: number;
  semilla: number;
}

export function crearJugo(noche = 1): Jugo {
  return { chispas: [], carteles: [], caminantes: [], onda: -1, ondaX: 0, ondaY: 0, temblor: 0, luzX: 0, luzY: 0, radio: radioDeLuz(noche), pasos: 0, semilla: 9 };
}

function azar(j: Jugo): number {
  j.semilla = (Math.imul(j.semilla, 1664525) + 1013904223) | 0;
  return (j.semilla >>> 0) / 4294967296;
}

function chispa(j: Jugo, x: number, y: number, vx: number, vy: number, dura: number, tinta: Tinta, lado = 1): void {
  if (j.chispas.length >= CHISPAS_TOPE) j.chispas.shift();
  j.chispas.push({ x, y, vx, vy, vida: dura, dura, tinta, lado });
}

function reventar(j: Jugo, x: number, y: number, cuantas: number, fuerza: number, tintas: readonly Tinta[], dura: number): void {
  for (let i = 0; i < cuantas; i++) {
    const giro = azar(j) * Math.PI * 2;
    const empuje = fuerza * (0.4 + azar(j) * 0.6);
    chispa(j, x, y, Math.cos(giro) * empuje, Math.sin(giro) * empuje, dura * (0.6 + azar(j) * 0.4), tintas[i % tintas.length]!, i % 3 === 0 ? 2 : 1);
  }
}

function cartel(j: Jugo, x: number, y: number, texto: string, tinta: Tinta, dura = 70): void {
  j.carteles.push({ x, y, texto, vida: dura, dura, tinta });
}

/** Un paso del jugo. Se llama después de cada `avanzar(m, …)`, con sus eventos todavía puestos. */
export function animarJugo(j: Jugo, m: Mundo): void {
  j.pasos++;
  const atrasX = -DX[m.dir as Dir];
  const atrasY = -DY[m.dir as Dir];

  for (const evento of m.eventos) {
    if (evento === 'cobra' || evento === 'propina') {
      const total = m.cobro.tarifa + m.cobro.propina + m.cobro.racha;
      reventar(j, m.x, m.y, evento === 'propina' ? 14 : 9, 1.5, ['amarillo', 'faro', 'amarillo-sombra'], 34);
      cartel(j, m.x, m.y - 12, `$${total}`, 'amarillo');
      cartel(j, m.x, m.y - 4, `+${m.cobro.segundos}s`, 'cal', 82);
      // El que se bajó camina de la parada hasta su puerta.
      const parada = m.ciudad.paradas[m.destino]!;
      const hx = parada.ex - parada.px;
      const hy = parada.ey - parada.py;
      j.caminantes.push({ x: m.x + hx * 8, y: m.y + hy * 8, vx: hx * 0.16, vy: hy * 0.16, vida: 46, pinta: m.pinta, fiera: m.fiera });
    } else if (evento === 'sombra') {
      j.temblor = 22;
      reventar(j, m.x, m.y, 16, 1.9, ['sombra', 'ojo', 'sombra'], 30);
      cartel(j, m.x, m.y - 10, `-${CASTIGO_SEG}s`, 'ojo', 84);
    } else if (evento === 'toque') {
      j.onda = 0;
      j.ondaX = m.x;
      j.ondaY = m.y;
    } else if (evento === 'choque') {
      j.temblor = Math.max(j.temblor, 6);
      reventar(j, m.x - atrasX * 6, m.y - atrasY * 6, 5, 1.1, ['faro', 'cal'], 14);
    } else if (evento === 'topa') {
      j.temblor = Math.max(j.temblor, 10);
      reventar(j, m.x - atrasX * 6, m.y - atrasY * 6, 9, 1.3, ['faro', 'cal', 'vereda-sombra'], 20);
    } else if (evento === 'sube' || evento === 'fiera') {
      reventar(j, m.x, m.y, 6, 0.8, evento === 'fiera' ? ['fiera', 'faro'] : ['cal', 'vidrio'], 18);
    }
  }

  // El caño de escape: humo; con la fiera arriba, fuego.
  if (m.andando && !m.terminado) {
    const conFiera = llevaALaFiera(m);
    if (j.pasos % (conFiera ? 3 : 7) === 0) {
      const ladoX = atrasY * (azar(j) - 0.5) * 4;
      const ladoY = atrasX * (azar(j) - 0.5) * 4;
      chispa(j, m.x + atrasX * 7 + ladoX, m.y + atrasY * 7 + ladoY, atrasX * 0.18, atrasY * 0.18, conFiera ? 16 : 22, conFiera ? (j.pasos % 2 === 0 ? 'fiera' : 'faro') : 'vereda-sombra', 2);
    }
  }

  for (let i = j.chispas.length - 1; i >= 0; i--) {
    const c = j.chispas[i]!;
    c.x += c.vx;
    c.y += c.vy;
    c.vx *= 0.93;
    c.vy *= 0.93;
    if (--c.vida <= 0) j.chispas.splice(i, 1);
  }
  for (let i = j.carteles.length - 1; i >= 0; i--) {
    if (--j.carteles[i]!.vida <= 0) j.carteles.splice(i, 1);
  }
  for (let i = j.caminantes.length - 1; i >= 0; i--) {
    const c = j.caminantes[i]!;
    c.x += c.vx;
    c.y += c.vy;
    if (--c.vida <= 0) j.caminantes.splice(i, 1);
  }
  if (j.onda >= 0 && ++j.onda > ONDA_PASOS) j.onda = -1;
  if (j.temblor > 0) j.temblor--;

  const quiereX = m.andando ? DX[m.dir as Dir] * LUZ_ADELANTE : 0;
  const quiereY = m.andando ? DY[m.dir as Dir] * LUZ_ADELANTE : 0;
  j.luzX += (quiereX - j.luzX) * 0.07;
  j.luzY += (quiereY - j.luzY) * 0.07;
  const radio = radioDeLuz(m.noche);
  // Cae la noche: rápido mientras queda mucho por bajar, y despacio al final, en unos tres segundos.
  j.radio = j.radio > radio ? Math.max(radio, j.radio - Math.max(0.25, (j.radio - radio) * 0.03)) : radio;
}

/** Cuánto corre la pantalla el sacudón, en pixeles enteros. */
export function sacudon(j: Jugo): { x: number; y: number } {
  if (j.temblor <= 0) return { x: 0, y: 0 };
  const fuerza = Math.min(3, Math.ceil(j.temblor / 6));
  return { x: ((j.temblor * 7) % (fuerza * 2 + 1)) - fuerza, y: ((j.temblor * 13) % (fuerza * 2 + 1)) - fuerza };
}

/** Cuánto ocupa un texto en la letra del juego (`LETRAS` en `pintor.ts`): tres de ancho y uno de aire. */
export const anchoDeTexto = (texto: string): number => texto.length * 4 - 1;
