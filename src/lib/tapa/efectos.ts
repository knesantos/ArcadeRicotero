/**
 * Las deformaciones del modo "Enderezala" (`D-102`, ampliadas en `D-115`). Cada partida sortea
 * cuál le toca a cada tapa y con qué parámetros —para qué lado gira, dónde está el centro, cuán
 * apretada viene la onda—, así que la misma tapa no llega dos veces igual.
 *
 * Todas son lo mismo por dentro: para cada píxel de destino, de qué punto de la tapa sale. El
 * muestreo es bilineal y lo que cae afuera rebota en el borde, así no quedan serruchos ni
 * agujeros. Los pedidos en radianes y fracciones no dependen del tamaño de la ficha.
 *
 * Módulo hoja: lo lee la isla (`islas.test.ts`).
 */

import type { Dificultad } from '../quiz/banco.ts';

export type Efecto =
  /** Retorcida como un trapo. `fuerza` en radianes, con signo: el signo es para qué lado. */
  | { readonly tipo: 'remolino'; readonly cx: number; readonly cy: number; readonly fuerza: number }
  /** Ondas cruzadas, como una tapa vista a través del agua. */
  | { readonly tipo: 'ondas'; readonly amplitud: number; readonly ciclos: number; readonly fase: number }
  /** Ladrillos de vidrio: cada uno es una lente que da vuelta su pedazo. */
  | { readonly tipo: 'vidrio'; readonly celdas: number; readonly lente: number }
  /** Abultada (`potencia` > 1) o chupada hacia un punto (`potencia` < 1). */
  | { readonly tipo: 'bulto'; readonly cx: number; readonly cy: number; readonly potencia: number }
  /** Cortada en tiras corridas, cada una para su lado. */
  | { readonly tipo: 'tiras'; readonly vertical: boolean; readonly corrimientos: readonly number[] }
  /** Caleidoscopio: un gajo de la tapa repetido en espejo alrededor del centro. */
  | { readonly tipo: 'espejos'; readonly gajos: number; readonly giro: number };

export type TipoDeEfecto = Efecto['tipo'];

export const TIPOS_DE_EFECTO: readonly TipoDeEfecto[] = ['remolino', 'ondas', 'vidrio', 'bulto', 'tiras', 'espejos'];

/**
 * Lo que a una tapa no le sirve. *Momo Sampler* es una moneda en un negro: el caleidoscopio
 * agarra la franja del canto y devuelve un octógono gris que no es de nadie.
 */
export const EFECTOS_VETADOS: Readonly<Record<string, readonly TipoDeEfecto[]>> = { 'momo-sampler': ['espejos'] };

export const efectosDe = (slug: string): readonly TipoDeEfecto[] =>
  TIPOS_DE_EFECTO.filter((t) => !EFECTOS_VETADOS[slug]?.includes(t));

/** Un número entre `de` y `a`. */
const entre = (azar: () => number, de: number, a: number): number => de + azar() * (a - de);
const signo = (azar: () => number): 1 | -1 => (azar() < 0.5 ? -1 : 1);

/**
 * Sortea los parámetros de un efecto. Cuanto más difícil la tapa, más deforme. Los rangos se
 * miraron sobre las diez: en el extremo bravo todavía se reconoce de qué tapa se trata.
 */
export function sortearEfecto(tipo: TipoDeEfecto, dificultad: Dificultad, azar: () => number): Efecto {
  const grado = dificultad === 'facil' ? 0 : dificultad === 'media' ? 1 : 2;
  switch (tipo) {
    case 'remolino':
      return {
        tipo,
        cx: entre(azar, 0.38, 0.62),
        cy: entre(azar, 0.38, 0.62),
        fuerza: signo(azar) * ([8, 10, 12][grado]! + entre(azar, 0, 3)),
      };
    case 'ondas':
      return {
        tipo,
        amplitud: [0.05, 0.062, 0.075][grado]! + entre(azar, 0, 0.012),
        ciclos: entre(azar, 2.6, 4.6),
        fase: entre(azar, 0, Math.PI * 2),
      };
    case 'vidrio':
      return { tipo, celdas: [10, 9, 7][grado]! + Math.floor(azar() * 3), lente: -entre(azar, 1.1, 1.9) };
    case 'bulto': {
      // Abultar de más agranda cuatro píxeles hasta una mancha lisa; chupar aguanta más.
      const chupada = azar() < 0.5;
      const potencia = chupada
        ? 1 / ([1.7, 1.95, 2.2][grado]! + entre(azar, 0, 0.3))
        : [1.6, 1.75, 1.9][grado]! + entre(azar, 0, 0.2);
      return { tipo, cx: entre(azar, 0.35, 0.65), cy: entre(azar, 0.35, 0.65), potencia };
    }
    case 'tiras': {
      const cuantas = [9, 11, 14][grado]! + Math.floor(azar() * 4);
      const salto = [0.14, 0.2, 0.26][grado]!;
      return {
        tipo,
        vertical: azar() < 0.5,
        // Alternadas, para que dos vecinas nunca queden casi en su sitio.
        corrimientos: Array.from({ length: cuantas }, (_, i) => (i % 2 ? 1 : -1) * entre(azar, salto * 0.5, salto)),
      };
    }
    case 'espejos':
      return { tipo, gajos: [3, 4, 5][grado]! + Math.floor(azar() * 2), giro: entre(azar, 0, Math.PI * 2) };
  }
}

/** Lleva una coordenada adentro de [0, max] rebotando en los bordes. */
function rebotar(v: number, max: number): number {
  const periodo = max * 2;
  const m = ((v % periodo) + periodo) % periodo;
  return m > max ? periodo - m : m;
}

/** De qué punto de la tapa (en píxeles) sale el píxel (x, y). */
function origen(e: Efecto, w: number, h: number): (x: number, y: number) => [number, number] {
  switch (e.tipo) {
    case 'remolino': {
      const cx = e.cx * (w - 1);
      const cy = e.cy * (h - 1);
      const radio = Math.min(w, h) / 2;
      return (x, y) => {
        const dx = x - cx;
        const dy = y - cy;
        const r = Math.hypot(dx, dy);
        const resto = Math.max(0, 1 - r / radio);
        const a = Math.atan2(dy, dx) + e.fuerza * resto * resto;
        return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
      };
    }
    case 'ondas': {
      const amp = e.amplitud * w;
      const k = (e.ciclos * Math.PI * 2) / w;
      return (x, y) => [x + amp * Math.sin(y * k + e.fase), y + amp * Math.sin(x * k + e.fase * 1.7)];
    }
    case 'vidrio': {
      const lado = w / e.celdas;
      return (x, y) => {
        const mx = (Math.floor(x / lado) + 0.5) * lado;
        const my = (Math.floor(y / lado) + 0.5) * lado;
        return [mx + (x - mx) * e.lente, my + (y - my) * e.lente];
      };
    }
    case 'bulto': {
      const cx = e.cx * (w - 1);
      const cy = e.cy * (h - 1);
      const radio = Math.min(w, h) * 0.62;
      return (x, y) => {
        const r = Math.hypot(x - cx, y - cy);
        if (r === 0 || r >= radio) return [x, y];
        const f = Math.pow(r / radio, e.potencia - 1);
        return [cx + (x - cx) * f, cy + (y - cy) * f];
      };
    }
    case 'tiras': {
      const n = e.corrimientos.length;
      return (x, y) => {
        const i = Math.min(n - 1, Math.floor(((e.vertical ? x : y) / (e.vertical ? w : h)) * n));
        const corre = e.corrimientos[i]!;
        return e.vertical ? [x, y + corre * h] : [x + corre * w, y];
      };
    }
    case 'espejos': {
      const cx = (w - 1) / 2;
      const cy = (h - 1) / 2;
      const gajo = (Math.PI * 2) / e.gajos;
      return (x, y) => {
        const r = Math.hypot(x - cx, y - cy);
        let a = Math.atan2(y - cy, x - cx) % gajo;
        if (a < 0) a += gajo;
        if (a > gajo / 2) a = gajo - a;
        a += e.giro;
        return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
      };
    }
  }
}

/**
 * El gajo del caleidoscopio que más tiene para contar: de ocho giros repartidos desde el
 * sorteado, el que junta más contraste. Sin esto, un gajo que cae en un fondo liso —el cielo
 * negro de Oktubre, el rojo de La mosca— devuelve un hexágono de un solo color.
 */
function mejorGiro(datos: Uint8ClampedArray, w: number, h: number, e: Extract<Efecto, { tipo: 'espejos' }>): number {
  let mejor = e.giro;
  let puntaje = -1;
  for (let i = 0; i < 8; i++) {
    const giro = e.giro + (i * Math.PI) / 4;
    let suma = 0;
    let cuadrados = 0;
    let n = 0;
    for (let r = 0.04; r < 0.6; r += 0.02) {
      for (let t = 0; t <= 1; t += 0.125) {
        const a = giro + (t * Math.PI) / e.gajos;
        const x = Math.round(rebotar((w - 1) / 2 + r * w * Math.cos(a), w - 1));
        const y = Math.round(rebotar((h - 1) / 2 + r * w * Math.sin(a), h - 1));
        const o = (y * w + x) * 4;
        const luz = datos[o]! * 0.3 + datos[o + 1]! * 0.59 + datos[o + 2]! * 0.11;
        suma += luz;
        cuadrados += luz * luz;
        n++;
      }
    }
    const varianza = cuadrados / n - (suma / n) ** 2;
    if (varianza > puntaje) {
      puntaje = varianza;
      mejor = giro;
    }
  }
  return mejor;
}

/** Devuelve una copia deformada de la imagen RGBA. No toca la que recibe. */
export function deformar(datos: Uint8ClampedArray, w: number, h: number, efecto: Efecto): Uint8ClampedArray<ArrayBuffer> {
  const salida = new Uint8ClampedArray(datos.length);
  const de = origen(efecto.tipo === 'espejos' ? { ...efecto, giro: mejorGiro(datos, w, h, efecto) } : efecto, w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const [ox, oy] = de(x, y);
      const sx = rebotar(ox, w - 1);
      const sy = rebotar(oy, h - 1);
      const x0 = Math.floor(sx);
      const y0 = Math.floor(sy);
      const x1 = Math.min(w - 1, x0 + 1);
      const y1 = Math.min(h - 1, y0 + 1);
      const fx = sx - x0;
      const fy = sy - y0;
      const destino = (y * w + x) * 4;
      for (let c = 0; c < 4; c++) {
        const arriba = datos[(y0 * w + x0) * 4 + c]! * (1 - fx) + datos[(y0 * w + x1) * 4 + c]! * fx;
        const abajo = datos[(y1 * w + x0) * 4 + c]! * (1 - fx) + datos[(y1 * w + x1) * 4 + c]! * fx;
        salida[destino + c] = arriba * (1 - fy) + abajo * fy;
      }
    }
  }
  return salida;
}

/**
 * Empasta el título antes de deformar (`UX-13`: no se gana leyendo). Los rectángulos son los de
 * `tapa-cintas.json`; cada uno queda hecho bloques grandes del color que tenía, que después se
 * deforman con el resto. Una onda o un vidrio dejan letras enteras donde un remolino no.
 */
export function empastar(
  datos: Uint8ClampedArray,
  w: number,
  h: number,
  rectangulos: readonly (readonly [number, number, number, number])[],
  bloque = Math.max(1, Math.round(w / 9)),
): void {
  for (const [rx, ry, rw, rh] of rectangulos) {
    const x0 = Math.floor(rx * w);
    const y0 = Math.floor(ry * h);
    const x1 = Math.min(w, Math.ceil((rx + rw) * w));
    const y1 = Math.min(h, Math.ceil((ry + rh) * h));
    for (let by = y0; by < y1; by += bloque) {
      for (let bx = x0; bx < x1; bx += bloque) {
        const finX = Math.min(x1, bx + bloque);
        const finY = Math.min(y1, by + bloque);
        const suma = [0, 0, 0];
        let n = 0;
        for (let y = by; y < finY; y++)
          for (let x = bx; x < finX; x++, n++) for (let c = 0; c < 3; c++) suma[c]! += datos[(y * w + x) * 4 + c]!;
        for (let y = by; y < finY; y++)
          for (let x = bx; x < finX; x++) for (let c = 0; c < 3; c++) datos[(y * w + x) * 4 + c] = suma[c]! / n;
      }
    }
  }
}
