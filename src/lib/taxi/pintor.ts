/**
 * El pintor de "Toxi Taxi" (`D-95`): lo que se ve adentro del tubo.
 *
 * La ciudad desde arriba, en pixel. Se pinta entera **una sola vez** en una hoja aparte
 * (`armarPlano`) y cada cuadro la copia corrida por la cámara y le pone encima lo que se mueve:
 * los pasajes que esperan (con las monedas que pagan encima), la marca de adónde hay que ir, las
 * moscas, la sombra, el taxi, y el jugo de `jugo.ts`. Arriba de todo va la noche: un círculo de
 * luz alrededor del taxi con el borde en damero (no hay un degradado en todo el juego), que cada
 * noche se achica. Lo que tiene que verse siempre —los faroles de las esquinas, los carteles de
 * los lugares, las flechas, las dos luces de la sombra y los números— se pinta después de la noche.
 *
 * No decide nada: mira el mundo. Y no trae un color escrito: pide tintas por nombre a la paleta
 * que la isla leyó de `tokens.css`.
 */

import { DIRS, DX, DY, LADO, esCalle, type Ciudad, type Dir, type LugarId } from './ciudad.ts';
import { ONDA_PASOS, anchoDeTexto, sacudon, type Jugo } from './jugo.ts';
import { APURO_SEG, PASOS_POR_SEG, RADIO_TOQUE, ganasDePropina, llevaALaFiera, pagaDe, radioDeLuz, type Auto, type Mundo, type Pasaje } from './mundo.ts';
import type { Paleta, Tinta } from './tintas.ts';

/** El alto del área en el mueble, en pixeles del juego. El ancho, y el alto en pantalla completa, los mide `pantalla.ts`. */
export const ALTO = 192;

/** Lo mínimo que hace falta de un `CanvasRenderingContext2D`: así los tests pintan sin navegador. */
export interface Pincel {
  fillStyle: string | CanvasGradient | CanvasPattern;
  fillRect(x: number, y: number, ancho: number, alto: number): void;
  drawImage(imagen: CanvasImageSource, x: number, y: number): void;
}

export interface Hoja {
  readonly lienzo: CanvasImageSource;
  readonly pincel: Pincel;
  readonly ancho: number;
  readonly alto: number;
}

export type Fabrica = (ancho: number, alto: number) => Hoja;

/** Un dibujo chico: un renglón por fila, un caracter por pixel, y qué tinta es cada caracter. */
interface Figura {
  readonly filas: readonly string[];
  readonly tintas: Readonly<Record<string, Tinta>>;
}

/** Lo que tiene en el techo cada lugar, para reconocerlo de pasada. Diez por diez. */
export const ICONOS: Readonly<Partial<Record<LugarId, Figura>>> = {
  // Los anteojos.
  optica: {
    filas: ['..........', '..........', 'cccc..cccc', 'cvvc..cvvc', 'cvvccccvvc', 'cvvc..cvvc', 'cccc..cccc', '..........', '..........', '..........'],
    tintas: { c: 'cal', v: 'vidrio' },
  },
  // La olla, con el humo.
  bodegon: {
    filas: ['...c..c...', '..c..c....', '...c..c...', '..........', 'jrrrrrrrrj', 'jrrrrrrrrj', '.rrrrrrrr.', '.rrrrrrrr.', '.rrrrrrrr.', '..rrrrrr..'],
    tintas: { c: 'cal', j: 'jaula', r: 'toldo' },
  },
  // Tres micros en sus dársenas.
  terminal: {
    filas: ['..........', '.cc.cc.cc.', '.cc.cc.cc.', '.cc.cc.cc.', '.cc.cc.cc.', '.vv.vv.vv.', '..........', 'aaaaaaaaaa', '..........', '..........'],
    tintas: { c: 'cal', v: 'vidrio', a: 'amarillo' },
  },
  // El toldo a rayas.
  kiosco: {
    filas: ['rrccrrccrr', 'rrccrrccrr', 'rrccrrccrr', 'rrccrrccrr', '..........', 'a.r.c.a.r.', '..........', 'c.a.r.c.a.', '..........', '..........'],
    tintas: { r: 'toldo', c: 'cal', a: 'amarillo' },
  },
  // Los cajones.
  mercado: {
    filas: ['aa.rr.vv..', 'aa.rr.vv..', '..........', 'rr.vv.aa..', 'rr.vv.aa..', '..........', 'vv.aa.rr..', 'vv.aa.rr..', '..........', '..........'],
    tintas: { a: 'amarillo', r: 'toldo', v: 'pasto-luz' },
  },
  // La jaula, con la puerta abierta.
  zoo: {
    filas: ['jjjjjjjjjj', 'j.j.j.j..j', 'j.j.j.j..j', 'j.j.j.j..j', 'j.j.j.j..j', 'j.j.j.j..j', 'j.j.j.j...', 'j.j.j.j...', 'j.j.j.j...', 'jjjjjjj...'],
    tintas: { j: 'jaula' },
  },
  // El monumento.
  plaza: {
    filas: ['..........', '...vvvv...', '..vccccv..', '..vccccv..', '..vccccv..', '..vccccv..', '...vvvv...', '..........', '..........', '..........'],
    tintas: { v: 'vereda', c: 'cal' },
  },
};

/** Los lugares que son un edificio: llevan el techo de lugar. Los otros son pasto. */
const CON_TECHO: readonly LugarId[] = ['optica', 'bodegon', 'terminal', 'kiosco', 'mercado'];
const TECHOS: readonly Tinta[] = ['techo-1', 'techo-2', 'techo-3'];

/** Un número fijo para cada baldosa: de ahí sale qué techo tiene tanque y qué pasto tiene árbol. */
const ruido = (x: number, y: number): number => (Math.imul(x + 11, 73856093) ^ Math.imul(y + 7, 19349663)) >>> 0;

function rect(p: Pincel, tinta: string, x: number, y: number, ancho: number, alto: number): void {
  p.fillStyle = tinta;
  p.fillRect(x, y, ancho, alto);
}

function pintarFigura(p: Pincel, paleta: Paleta, figura: Figura, x: number, y: number): void {
  figura.filas.forEach((fila, fy) => {
    for (let fx = 0; fx < fila.length; fx++) {
      const tinta = figura.tintas[fila[fx]!];
      if (tinta) rect(p, paleta[tinta], x + fx, y + fy, 1, 1);
    }
  });
}

function pintarCalle(p: Pincel, paleta: Paleta, c: Ciudad, x: number, y: number): void {
  const X = x * LADO;
  const Y = y * LADO;
  rect(p, paleta.asfalto, X, Y, LADO, LADO);
  const salidas = DIRS.filter((d) => esCalle(c, x + DX[d], y + DY[d]));
  if (salidas.length !== 2) return;
  // La raya del medio, solo en mitad de cuadra.
  if (salidas[0] === 1 && salidas[1] === 3) rect(p, paleta['asfalto-luz'], X + 5, Y + 7, 6, 2);
  if (salidas[0] === 0 && salidas[1] === 2) rect(p, paleta['asfalto-luz'], X + 7, Y + 5, 2, 6);
}

function pintarManzana(p: Pincel, paleta: Paleta, c: Ciudad, x: number, y: number): void {
  const X = x * LADO;
  const Y = y * LADO;
  const manzana = c.manzanas[y * c.ancho + x]!;
  const lugar = c.lugarDeManzana.get(manzana);
  const esPasto = lugar === 'zoo' || lugar === 'plaza' || lugar === 'cancha';
  const techo = esPasto ? 'pasto' : lugar && CON_TECHO.includes(lugar) ? 'lugar' : TECHOS[manzana % TECHOS.length]!;

  // La vereda, y adentro el techo: tres pixeles de vereda donde la baldosa da a la calle.
  rect(p, paleta.vereda, X, Y, LADO, LADO);
  const [arriba, derecha, abajo, izquierda] = DIRS.map((d) => (esCalle(c, x + DX[d], y + DY[d]) ? 3 : 0)) as [number, number, number, number];
  rect(p, paleta[techo], X + izquierda, Y + arriba, LADO - izquierda - derecha, LADO - arriba - abajo);
  if (arriba) rect(p, paleta['vereda-sombra'], X, Y, LADO, 1);
  if (abajo) rect(p, paleta['vereda-sombra'], X, Y + LADO - 1, LADO, 1);
  if (izquierda) rect(p, paleta['vereda-sombra'], X, Y, 1, LADO);
  if (derecha) rect(p, paleta['vereda-sombra'], X + LADO - 1, Y, 1, LADO);

  const r = ruido(x, y);
  if (esPasto) {
    rect(p, paleta['pasto-luz'], X + 4 + (r % 7), Y + 5 + ((r >> 3) % 6), 2, 1);
    if (lugar !== 'cancha' && r % 3 === 0 && !arriba && !abajo) {
      rect(p, paleta.arbol, X + 4, Y + 4, 8, 8);
      rect(p, paleta['arbol-luz'], X + 5, Y + 5, 4, 3);
    }
    return;
  }
  // Abajo y a la derecha, el techo hace su sombra sobre la vereda.
  if (abajo) rect(p, paleta['techo-sombra'], X + izquierda, Y + LADO - abajo, LADO - izquierda - derecha, 1);
  if (derecha) rect(p, paleta['techo-sombra'], X + LADO - derecha, Y + arriba, 1, LADO - arriba - abajo);
  if (lugar && CON_TECHO.includes(lugar)) {
    if (r % 2 === 0) rect(p, paleta['lugar-luz'], X + 4 + (r % 5), Y + 4 + ((r >> 4) % 5), 3, 1);
    return;
  }
  if (r % 5 === 0) rect(p, paleta.tanque, X + 5 + (r % 4), Y + 5 + ((r >> 5) % 4), 3, 3);
  else if (r % 7 === 0) rect(p, paleta['techo-sombra'], X + 6, Y + 4 + ((r >> 2) % 5), 2, 5);
}

/** Las rayas de la cancha: el borde, la del medio y el círculo. */
function pintarCancha(p: Pincel, paleta: Paleta, c: Ciudad): void {
  const numero = [...c.lugarDeManzana].find(([, lugar]) => lugar === 'cancha')?.[0];
  if (numero === undefined) return;
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -1;
  let y1 = -1;
  c.manzanas.forEach((m, b) => {
    if (m !== numero) return;
    const x = b % c.ancho;
    const y = Math.floor(b / c.ancho);
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x);
    y1 = Math.max(y1, y);
  });
  const X = x0 * LADO + 6;
  const Y = y0 * LADO + 6;
  const ancho = (x1 - x0 + 1) * LADO - 12;
  const alto = (y1 - y0 + 1) * LADO - 12;
  const cal = paleta.cal;
  rect(p, cal, X, Y, ancho, 1);
  rect(p, cal, X, Y + alto - 1, ancho, 1);
  rect(p, cal, X, Y, 1, alto);
  rect(p, cal, X + ancho - 1, Y, 1, alto);
  const medio = X + Math.floor(ancho / 2);
  rect(p, cal, medio, Y, 1, alto);
  const cy = Y + Math.floor(alto / 2);
  rect(p, cal, medio - 4, cy - 4, 9, 1);
  rect(p, cal, medio - 4, cy + 4, 9, 1);
  rect(p, cal, medio - 4, cy - 4, 1, 9);
  rect(p, cal, medio + 4, cy - 4, 1, 9);
  // Las dos áreas.
  rect(p, cal, X, cy - 6, 6, 1);
  rect(p, cal, X, cy + 6, 6, 1);
  rect(p, cal, X + 5, cy - 6, 1, 13);
  rect(p, cal, X + ancho - 6, cy - 6, 6, 1);
  rect(p, cal, X + ancho - 6, cy + 6, 6, 1);
  rect(p, cal, X + ancho - 6, cy - 6, 1, 13);
}

/** La ciudad entera, pintada una vez. */
export function armarPlano(c: Ciudad, paleta: Paleta, fabrica: Fabrica): Hoja {
  const hoja = fabrica(c.ancho * LADO, c.alto * LADO);
  const p = hoja.pincel;
  for (let y = 0; y < c.alto; y++) {
    for (let x = 0; x < c.ancho; x++) {
      if (esCalle(c, x, y)) pintarCalle(p, paleta, c, x, y);
      else pintarManzana(p, paleta, c, x, y);
    }
  }
  pintarCancha(p, paleta, c);
  pintarSendas(p, paleta, c);
  for (const parada of c.paradas) {
    const icono = ICONOS[parada.lugar];
    if (icono) pintarFigura(p, paleta, icono, parada.ex * LADO + 3, parada.ey * LADO + 3);
    // La parada: cuatro esquinas amarillas en el asfalto.
    const X = parada.px * LADO;
    const Y = parada.py * LADO;
    for (const [ex, ey] of [[1, 1], [LADO - 4, 1], [1, LADO - 4], [LADO - 4, LADO - 4]] as const) {
      rect(p, paleta['amarillo-sombra'], X + ex, Y + ey, 3, 3);
      rect(p, paleta.asfalto, X + ex + (ex === 1 ? 1 : 0), Y + ey + (ey === 1 ? 1 : 0), 2, 2);
    }
  }
  return hoja;
}

/** Dónde mira la cámara: el taxi en el medio, sin salirse de la ciudad. */
export function camaraDe(m: Mundo, ancho: number, alto = ALTO): { x: number; y: number } {
  const total = m.ciudad.ancho * LADO;
  const totalAlto = m.ciudad.alto * LADO;
  const acotar = (v: number, tope: number): number => (tope <= 0 ? Math.round(tope / 2) : Math.max(0, Math.min(tope, v)));
  return { x: acotar(Math.round(m.x - ancho / 2), total - ancho), y: acotar(Math.round(m.y - alto / 2), totalAlto - alto) };
}

/**
 * Un rectángulo del auto, dicho como lo ve el que maneja: `a` es a lo largo (el frente es
 * positivo) y `b` a lo ancho. Lo gira según para dónde va.
 */
function chapa(p: Pincel, tinta: string, cx: number, cy: number, dir: Dir, a0: number, a1: number, b0: number, b1: number): void {
  const fx = DX[dir];
  const fy = DY[dir];
  const xa = cx + a0 * fx - b0 * fy;
  const xb = cx + a1 * fx - b1 * fy;
  const ya = cy + a0 * fy + b0 * fx;
  const yb = cy + a1 * fy + b1 * fx;
  rect(p, tinta, Math.min(xa, xb), Math.min(ya, yb), Math.abs(xb - xa), Math.abs(yb - ya));
}

function pintarTaxi(p: Pincel, paleta: Paleta, cx: number, cy: number, dir: Dir, cartel: Tinta, frenado: boolean): void {
  chapa(p, paleta.tinta, cx, cy, dir, -6, 6, -4, 4);
  // Las cuatro ruedas, que asoman.
  chapa(p, paleta.tinta, cx, cy, dir, 2, 5, -5, 5);
  chapa(p, paleta.tinta, cx, cy, dir, -5, -2, -5, 5);
  chapa(p, paleta.amarillo, cx, cy, dir, -3, 2, -3, 3);
  chapa(p, paleta['amarillo-sombra'], cx, cy, dir, -3, -2, -3, 3);
  chapa(p, paleta.vidrio, cx, cy, dir, 2, 4, -3, 3);
  chapa(p, paleta.vidrio, cx, cy, dir, -5, -4, -3, 3);
  chapa(p, paleta.faro, cx, cy, dir, 5, 6, -4, -2);
  chapa(p, paleta.faro, cx, cy, dir, 5, 6, 2, 4);
  chapa(p, paleta[cartel], cx, cy, dir, -1, 1, -1, 1);
  if (frenado) {
    chapa(p, paleta.ojo, cx, cy, dir, -6, -5, -4, -2);
    chapa(p, paleta.ojo, cx, cy, dir, -6, -5, 2, 4);
  }
}

/** De qué chapa es cada auto. Ninguno amarillo: de ese color hay uno solo. */
const CHAPAS: readonly Tinta[] = ['vidrio', 'toldo', 'tanque', 'pasto-luz'];

/** Un auto del tránsito, o un colectivo: más largo, con la franja. Arrimado, prende las balizas. */
function pintarAuto(p: Pincel, paleta: Paleta, a: Auto, cx: number, cy: number, titila: boolean): void {
  const largo = a.colectivo ? 10 : 6;
  const d = a.dir;
  chapa(p, paleta.tinta, cx, cy, d, -largo, largo, -4, 4);
  if (a.colectivo) {
    chapa(p, paleta.cal, cx, cy, d, 1 - largo, largo - 1, -3, 3);
    chapa(p, paleta['lugar-luz'], cx, cy, d, 1 - largo, largo - 4, -3, -1);
    chapa(p, paleta['lugar-luz'], cx, cy, d, 1 - largo, largo - 4, 1, 3);
    chapa(p, paleta.vidrio, cx, cy, d, largo - 3, largo - 1, -3, 3);
  } else {
    chapa(p, paleta[CHAPAS[a.pinta % CHAPAS.length]!], cx, cy, d, -5, 5, -3, 3);
    chapa(p, paleta.tinta, cx, cy, d, 1, 3, -2, 2);
    chapa(p, paleta.tinta, cx, cy, d, -4, -2, -2, 2);
  }
  if (a.arrimado > 0 && titila) {
    for (const largoDe of [-largo, largo - 1]) {
      chapa(p, paleta.amarillo, cx, cy, d, largoDe, largoDe + 1, -4, -2);
      chapa(p, paleta.amarillo, cx, cy, d, largoDe, largoDe + 1, 2, 4);
    }
  }
}

/** Para dónde va la sombra: lo dice su propio rastro. */
function dirDeLaSombra(m: Mundo): Dir {
  const s = m.sombra;
  const i = Math.max(0, s.rastro.length / 2 - 1 - s.atras);
  const nx = s.rastro[(i + 1) * 2];
  const ny = s.rastro[(i + 1) * 2 + 1];
  if (nx === undefined || ny === undefined) return m.dir;
  return (DIRS.find((d) => DX[d] === Math.sign(nx - s.x) && DY[d] === Math.sign(ny - s.y)) ?? m.dir) as Dir;
}

/** La noche: todo oscuro salvo un círculo alrededor de `(cx, cy)`, con el borde en damero. */
function pintarNoche(p: Pincel, tinta: string, cx: number, cy: number, radio: number, ancho: number, alto: number): void {
  const lejos = Math.max(cx, ancho - cx) ** 2 + Math.max(cy, alto - cy) ** 2;
  if (radio * radio >= lejos) return;
  p.fillStyle = tinta;
  const afuera = radio + 8;
  for (let y = 0; y < alto; y += 2) {
    const dy = y + 1 - cy;
    if (dy * dy >= afuera * afuera) {
      p.fillRect(0, y, ancho, 2);
      continue;
    }
    const wo = Math.floor(Math.sqrt(afuera * afuera - dy * dy));
    const wi = dy * dy < radio * radio ? Math.floor(Math.sqrt(radio * radio - dy * dy)) : 0;
    if (cx - wo > 0) p.fillRect(0, y, cx - wo, 2);
    if (cx + wo < ancho) p.fillRect(cx + wo, y, ancho - cx - wo, 2);
    // La franja entre los dos radios: un pixel doble sí y uno no.
    for (const [desde, hasta] of [[cx - wo, cx - wi], [cx + wi, cx + wo]] as const) {
      for (let x = Math.max(0, desde - (desde & 1)); x < Math.min(ancho, hasta); x += 2) {
        if (((x >> 1) + (y >> 1)) & 1) p.fillRect(x, y, 2, 2);
      }
    }
  }
}

/**
 * La flecha, dibujada a mano en dos poses: derecho (al este) y en diagonal (al noreste). Las
 * otras seis salen de girarlas de a cuarto de vuelta. Una cuenta de triángulos a esta escala
 * daba manchas que no apuntaban a ningún lado.
 */
const FLECHA_DERECHA = ['...#...', '...##..', '######.', '#######', '######.', '...##..', '...#...'] as const;
const FLECHA_DIAGONAL = ['..#####', '....###', '...####', '..###.#', '.###...', '###....', '.#.....'] as const;

/** Gira un dibujo cuadrado un cuarto de vuelta en el sentido del reloj. */
function girar(filas: readonly string[]): string[] {
  const n = filas.length;
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => filas[n - 1 - c]![r]).join(''));
}

/** Las ocho flechas, en el orden de los ángulos de pantalla: este, sureste, sur… noreste. */
const FLECHAS: readonly (readonly string[])[] = (() => {
  const vueltas = (f: readonly string[], k: number): readonly string[] => (k === 0 ? f : vueltas(girar(f), k - 1));
  return Array.from({ length: 8 }, (_, i) => (i % 2 === 0 ? vueltas(FLECHA_DERECHA, i / 2) : vueltas(FLECHA_DIAGONAL, ((i + 1) / 2) % 4)));
})();

/** Una flecha centrada en `(x, y)` que apunta a `(ux, uy)`, con borde de tinta. La grande va de a dos pixeles. */
function pintarFlecha(p: Pincel, paleta: Paleta, tinta: Tinta, x: number, y: number, ux: number, uy: number, chica: boolean): void {
  const filas = FLECHAS[(Math.round(Math.atan2(uy, ux) / (Math.PI / 4)) + 8) % 8]!;
  const g = chica ? 1 : 2;
  const x0 = Math.round(x - (filas.length * g) / 2);
  const y0 = Math.round(y - (filas.length * g) / 2);
  for (const [borde, color] of [[1, paleta.tinta], [0, paleta[tinta]]] as const) {
    filas.forEach((fila, r) => {
      for (let c = 0; c < fila.length; c++) {
        if (fila[c] === '#') rect(p, color, x0 + c * g - borde, y0 + r * g - borde, g + 2 * borde, g + 2 * borde);
      }
    });
  }
}

/** La letra del juego: tres por cinco. Números y lo justo para decir plata y segundos. `$` es una moneda. */
export const LETRAS: Readonly<Record<string, readonly string[]>> = {
  '0': ['###', '#.#', '#.#', '#.#', '###'],
  '1': ['.#.', '##.', '.#.', '.#.', '###'],
  '2': ['###', '..#', '###', '#..', '###'],
  '3': ['###', '..#', '.##', '..#', '###'],
  '4': ['#.#', '#.#', '###', '..#', '..#'],
  '5': ['###', '#..', '###', '..#', '###'],
  '6': ['###', '#..', '###', '#.#', '###'],
  '7': ['###', '..#', '.#.', '.#.', '.#.'],
  '8': ['###', '#.#', '###', '#.#', '###'],
  '9': ['###', '#.#', '###', '..#', '###'],
  '+': ['...', '.#.', '###', '.#.', '...'],
  '-': ['...', '...', '###', '...', '...'],
  $: ['.#.', '###', '###', '###', '.#.'],
  s: ['...', '.##', '##.', '.##', '##.'],
};

/** Un texto corto en la letra del juego, con su borde de tinta para que se lea sobre cualquier cosa. */
function pintarTexto(p: Pincel, paleta: Paleta, tinta: Tinta, texto: string, x: number, y: number): void {
  rect(p, paleta.tinta, x - 1, y - 1, anchoDeTexto(texto) + 2, 7);
  for (let i = 0; i < texto.length; i++) {
    const letra = LETRAS[texto[i]!];
    if (!letra) continue;
    letra.forEach((fila, fy) => {
      for (let fx = 0; fx < fila.length; fx++) if (fila[fx] === '#') rect(p, paleta[tinta], x + i * 4 + fx, y + fy, 1, 1);
    });
  }
}

/** De qué viste el que espera: lo sortea el mundo (`pinta`). */
const ROPAS: readonly Tinta[] = ['cal', 'toldo', 'vidrio', 'pasto-luz'];

/**
 * Uno de a pie. El que espera (`mano` ≥ 0) para el taxi con el brazo en alto, y lo agita: con
 * `mano` par lo tiene arriba, impar al costado. El que camina (`mano` < 0) va con los brazos abajo.
 */
function pintarPasajero(p: Pincel, paleta: Paleta, hx: number, hy: number, pinta: number, fiera: boolean, mano = -1): void {
  if (fiera) {
    rect(p, paleta.tinta, hx - 4, hy - 4, 8, 8);
    rect(p, paleta.fiera, hx - 3, hy - 3, 6, 6);
    rect(p, paleta.cal, hx - 2, hy - 2, 1, 2);
    rect(p, paleta.cal, hx + 1, hy - 2, 1, 2);
    if (mano >= 0) {
      // Las orejas, que se paran y se bajan.
      const alta = mano % 2 === 0 ? 2 : 1;
      rect(p, paleta.tinta, hx - 4, hy - 4 - alta, 3, alta);
      rect(p, paleta.tinta, hx + 1, hy - 4 - alta, 3, alta);
    }
    return;
  }
  rect(p, paleta.tinta, hx - 3, hy - 4, 6, 8);
  rect(p, paleta.piel, hx - 1, hy - 3, 2, 2);
  rect(p, paleta[ROPAS[pinta % ROPAS.length]!], hx - 2, hy - 1, 4, 4);
  if (mano < 0) return;
  // El brazo que para el taxi.
  if (mano % 2 === 0) {
    rect(p, paleta.tinta, hx + 2, hy - 8, 3, 6);
    rect(p, paleta.piel, hx + 3, hy - 7, 1, 2);
  } else {
    rect(p, paleta.tinta, hx + 2, hy - 6, 5, 3);
    rect(p, paleta.piel, hx + 5, hy - 5, 1, 1);
  }
}

/** Cuánto paga, a la vista: una, dos o tres monedas en fila, centradas en `x`. */
function pintarMonedas(p: Pincel, paleta: Paleta, x: number, y: number, cuantas: number): void {
  const ancho = cuantas * 3 + 1;
  const x0 = Math.round(x - ancho / 2);
  rect(p, paleta.tinta, x0, y - 1, ancho, 4);
  for (let i = 0; i < cuantas; i++) rect(p, paleta.amarillo, x0 + 1 + i * 3, y, 2, 2);
}

/** Cuatro esquinas alrededor de una parada: ahí hay que ir. */
function pintarMarca(p: Pincel, tinta: string, mx: number, my: number, abre: number): void {
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
    rect(p, tinta, mx + sx * abre - (sx > 0 ? 3 : 0), my + sy * abre - (sy > 0 ? 1 : 0), 4, 2);
    rect(p, tinta, mx + sx * abre - (sx > 0 ? 1 : 0), my + sy * abre - (sy > 0 ? 3 : 0), 2, 4);
  }
}

const esquinasDe = new WeakMap<Ciudad, readonly number[]>();

/** Las esquinas: las baldosas de calle de donde salen tres calles o más. Ahí hay farol y sendas. */
export function esquinas(c: Ciudad): readonly number[] {
  let lista = esquinasDe.get(c);
  if (!lista) {
    lista = c.calles.filter((b) => {
      const x = b % c.ancho;
      const y = (b - x) / c.ancho;
      return DIRS.filter((d) => esCalle(c, x + DX[d], y + DY[d])).length >= 3;
    });
    esquinasDe.set(c, lista);
  }
  return lista;
}

/** Las sendas peatonales, en las cuatro bocas de cada esquina. Van en el plano. */
function pintarSendas(p: Pincel, paleta: Paleta, c: Ciudad): void {
  for (const b of esquinas(c)) {
    const x = b % c.ancho;
    const y = (b - x) / c.ancho;
    for (const d of DIRS) {
      const nx = x + DX[d];
      const ny = y + DY[d];
      if (!esCalle(c, nx, ny)) continue;
      const X = nx * LADO;
      const Y = ny * LADO;
      for (let k = 0; k < 4; k++) {
        if (d === 1) rect(p, paleta['asfalto-luz'], X + 1, Y + 1 + k * 4, 3, 2);
        else if (d === 3) rect(p, paleta['asfalto-luz'], X + LADO - 4, Y + 1 + k * 4, 3, 2);
        else if (d === 2) rect(p, paleta['asfalto-luz'], X + 1 + k * 4, Y + 1, 2, 3);
        else rect(p, paleta['asfalto-luz'], X + 1 + k * 4, Y + LADO - 4, 2, 3);
      }
    }
  }
}

/**
 * Un cuadro entero. `cuadro` es la cuenta de cuadros pintados (mueve el pulso de la marca y las
 * moscas); con `quieto` nada late ni salta: es para quien pidió menos movimiento. `jugo` es lo
 * que no cuenta (`jugo.ts`); sin él se pinta el mundo pelado.
 */
export function pintarCuadro(p: Pincel, plano: Hoja, m: Mundo, paleta: Paleta, ancho: number, cuadro: number, quieto = false, jugo: Jugo | null = null, alto = ALTO): void {
  const c = m.ciudad;
  const fija = camaraDe(m, ancho, alto);
  const tiembla = jugo && !quieto ? sacudon(jugo) : { x: 0, y: 0 };
  const cam = { x: fija.x + tiembla.x, y: fija.y + tiembla.y };
  const t = quieto ? 0 : cuadro;
  const aLaVista = (x: number, y: number, margen: number): boolean => x > -margen && y > -margen && x < ancho + margen && y < alto + margen;
  rect(p, paleta.noche, 0, 0, ancho, alto);
  p.drawImage(plano.lienzo, -cam.x, -cam.y);

  const tx = m.x - cam.x;
  const ty = m.y - cam.y;
  const centroDe = (parada: number): { x: number; y: number } => {
    const q = c.paradas[parada]!;
    return { x: q.px * LADO + LADO / 2 - cam.x, y: q.py * LADO + LADO / 2 - cam.y };
  };
  const apurado = (e: Pasaje): boolean => e.paciencia < APURO_SEG * PASOS_POR_SEG;
  /** El que se está por ir titila, y su flecha con él. */
  const seVe = (e: Pasaje): boolean => quieto || !apurado(e) || Math.floor(cuadro / 6) % 2 === 0;

  if (!m.terminado) {
    const abre = 7 + (Math.floor(t / 18) % 2);
    // Con alguien arriba, la marca es una sola: adónde va.
    if (m.fase === 'lleva') {
      const meta = centroDe(m.destino);
      pintarMarca(p, paleta.destino, meta.x, meta.y, abre);
    }
    // Los que esperan, en la vereda, del lado de su puerta, con lo que pagan encima.
    for (const e of m.esperan) {
      const q = c.paradas[e.origen]!;
      const meta = centroDe(e.origen);
      if (!aLaVista(meta.x, meta.y, 20)) continue;
      if (m.fase === 'busca') pintarMarca(p, paleta[e.fiera ? 'fiera' : 'amarillo'], meta.x, meta.y, abre);
      if (!seVe(e)) continue;
      const hx = meta.x + (q.ex - q.px) * 8;
      const hy = meta.y + (q.ey - q.py) * 8;
      // Agita el brazo; apurado, más ligero.
      pintarPasajero(p, paleta, hx, hy, e.pinta, e.fiera, Math.floor(t / (apurado(e) ? 7 : 14)));
      // Lo que paga, adentro de la marca, donde frena el taxi: arriba del pasajero pisaba el cartel del lugar.
      pintarMonedas(p, paleta, meta.x, meta.y - (q.ey - q.py) * 2, pagaDe(c, e));
    }
  }

  // El que se bajó, yéndose a su puerta.
  if (jugo && !quieto) {
    for (const k of jugo.caminantes) {
      const paso = Math.floor(k.vida / 5) % 2;
      pintarPasajero(p, paleta, Math.round(k.x - cam.x), Math.round(k.y - cam.y) - paso, k.pinta, k.fiera);
    }
  }

  // Las moscas: siete por enjambre, dando vueltas; espantadas se abren y no frenan.
  for (const e of m.moscas) {
    const ex = e.x - cam.x;
    const ey = e.y - cam.y;
    if (!aLaVista(ex, ey, 24)) continue;
    for (let k = 0; k < 7; k++) {
      const giro = t * 0.19 * (1 + k * 0.17) + k * 0.9;
      const radio = e.espantado > 0 ? 11 + (k % 3) * 3 : 2 + (k % 3) * 2.5;
      const fx = Math.round(ex + Math.cos(giro) * radio);
      const fy = Math.round(ey + Math.sin(giro * 1.3) * radio);
      rect(p, paleta['mosca-ala'], fx - 1, fy, 3, 1);
      rect(p, paleta.mosca, fx, fy, 1, 1);
    }
  }

  // El tránsito, cada uno por su mano.
  const autos = m.autos
    .map((a) => ({ a, x: Math.round(a.x + a.ladoX) - cam.x, y: Math.round(a.y + a.ladoY) - cam.y }))
    .filter((q) => aLaVista(q.x, q.y, 12));
  for (const q of autos) pintarAuto(p, paleta, q.a, q.x, q.y, quieto || Math.floor(cuadro / 12) % 2 === 0);

  // Las obras: dónde están. Se pintan con lo que se ve en lo oscuro, más abajo.
  const vallas = c.obras
    .map((b) => {
      const bx = b % c.ancho;
      const by = (b - bx) / c.ancho;
      return { x: bx * LADO - cam.x, y: by * LADO - cam.y, acostada: !esCalle(c, bx + 1, by) && !esCalle(c, bx - 1, by) };
    })
    .filter((v) => aLaVista(v.x + LADO / 2, v.y + LADO / 2, LADO));

  const s = m.sombra;
  const sx = s.x - cam.x;
  const sy = s.y - cam.y;
  const dirSombra = s.despierta ? dirDeLaSombra(m) : m.dir;
  if (s.despierta) chapa(p, paleta.sombra, sx, sy, dirSombra, -6, 6, -4, 4);

  // El taxi. Recién alcanzado, titila.
  if (m.gracia === 0 || quieto || Math.floor(cuadro / 4) % 2 === 0) {
    const cartel: Tinta = llevaALaFiera(m) ? 'fiera' : m.fase === 'lleva' ? 'tinta' : 'faro';
    pintarTaxi(p, paleta, tx, ty, m.dir, cartel, m.arranco && !m.andando);
  }

  // Las monedas, el humo y las chispas: al final se achican.
  if (jugo && !quieto) {
    for (const k of jugo.chispas) {
      const lado = k.vida < k.dura * 0.35 ? 1 : k.lado;
      rect(p, paleta[k.tinta], Math.round(k.x - cam.x), Math.round(k.y - cam.y), lado, lado);
    }
  }

  // La luz va un poco adelante del taxi, y baja de a poco cuando cae la noche.
  const radio = jugo ? Math.round(jugo.radio) : radioDeLuz(m.noche);
  const lx = tx + (jugo && !quieto ? Math.round(jugo.luzX) : 0);
  const ly = ty + (jugo && !quieto ? Math.round(jugo.luzY) : 0);
  pintarNoche(p, paleta.noche, lx, ly, radio, ancho, alto);

  // ---- Lo que se ve aunque esté oscuro ----

  // Los faroles de las esquinas: un punto de luz y lo que derrama.
  for (const b of esquinas(c)) {
    const bx = b % c.ancho;
    const X = bx * LADO - cam.x;
    const Y = ((b - bx) / c.ancho) * LADO - cam.y;
    if (!aLaVista(X, Y, LADO)) continue;
    rect(p, paleta.faro, X - 2, Y - 2, 2, 2);
    rect(p, paleta['asfalto-luz'], X + 1, Y + 1, 1, 1);
    rect(p, paleta['asfalto-luz'], X + 3, Y, 1, 1);
    rect(p, paleta['asfalto-luz'], X, Y + 3, 1, 1);
  }
  // Los carteles de los lugares, prendidos: de noche se manejan de memoria.
  for (const q of c.paradas) {
    const icono = ICONOS[q.lugar];
    const X = q.ex * LADO + 3 - cam.x;
    const Y = q.ey * LADO + 3 - cam.y;
    if (icono && aLaVista(X + 5, Y + 5, 8)) pintarFigura(p, paleta, icono, X, Y);
  }

  // Los faros del tránsito: en lo oscuro se lo ve venir. Blancos: los rojos son de la sombra.
  for (const { a, x, y } of autos) {
    const punta = a.colectivo ? 10 : 6;
    chapa(p, paleta.faro, x, y, a.dir, punta - 1, punta + 1, -3, -1);
    chapa(p, paleta.faro, x, y, a.dir, punta - 1, punta + 1, 1, 3);
  }
  // Las vallas de obra, atravesadas de cordón a cordón: rayas amarillas y negras entre dos postes.
  // Se ven en lo oscuro, como los carteles: la obra se ve venir. La baliza del medio titila.
  for (const v of vallas) {
    for (let k = 0; k < 6; k++) {
      const tinta = k % 2 === 0 ? paleta.amarillo : paleta.tinta;
      if (v.acostada) rect(p, tinta, v.x + 2 + k * 2, v.y + 6, 2, 3);
      else rect(p, tinta, v.x + 6, v.y + 2 + k * 2, 3, 2);
    }
    if (v.acostada) {
      rect(p, paleta.cal, v.x + 1, v.y + 5, 1, 6);
      rect(p, paleta.cal, v.x + 14, v.y + 5, 1, 6);
    } else {
      rect(p, paleta.cal, v.x + 5, v.y + 1, 6, 1);
      rect(p, paleta.cal, v.x + 5, v.y + 14, 6, 1);
    }
    if (quieto || Math.floor(cuadro / 20) % 2 === 0) rect(p, paleta.faro, v.x + 7, v.y + 7, 2, 1);
  }
  // Las dos luces de la sombra: clavada por un toque, se le apagan a azul.
  if (s.despierta) {
    const ojo = paleta[s.quieta > 0 ? 'vidrio' : 'ojo'];
    chapa(p, ojo, sx, sy, dirSombra, 5, 6, -4, -2);
    chapa(p, ojo, sx, sy, dirSombra, 5, 6, 2, 4);
  }

  if (jugo) {
    // El anillo del bocinazo: puntos que se abren hasta donde llega.
    if (jugo.onda >= 0 && !quieto) {
      const r = (RADIO_TOQUE * jugo.onda) / ONDA_PASOS;
      const ox = jugo.ondaX - cam.x;
      const oy = jugo.ondaY - cam.y;
      for (let k = 0; k < 28; k++) {
        const giro = (k / 28) * Math.PI * 2;
        rect(p, paleta[k % 2 === 0 ? 'faro' : 'cal'], Math.round(ox + Math.cos(giro) * r) - 1, Math.round(oy + Math.sin(giro) * r) - 1, 2, 2);
      }
    }
    // Los números: lo cobrado, los segundos. Suben y se van.
    for (const k of jugo.carteles) {
      const sube = quieto ? 0 : Math.round((k.dura - k.vida) * 0.3);
      const X = Math.round(k.x - cam.x - anchoDeTexto(k.texto) / 2);
      const Y = Math.round(k.y - cam.y) - sube;
      pintarTexto(p, paleta, k.tinta, k.texto, Math.max(2, Math.min(ancho - anchoDeTexto(k.texto) - 2, X)), Math.max(2, Math.min(alto - 8, Y)));
    }
  }
  if (m.terminado) return;

  // Las ganas de dejar propina: una barrita sobre el taxi, que se vacía.
  const ganas = ganasDePropina(m);
  if (ganas > 0) {
    const by = ty < 16 ? ty + 9 : ty - 13;
    rect(p, paleta.tinta, tx - 8, by, 16, 4);
    rect(p, paleta.faro, tx - 7, by + 1, Math.max(1, Math.round(14 * ganas)), 2);
  }

  // Las flechas: una grande al destino, o una chica a cada uno de los que esperan y no se ven.
  const apuntar = (parada: number, tinta: Tinta, chica: boolean, monedas: number, aro = 60): void => {
    const meta = centroDe(parada);
    const lejos = Math.hypot(meta.x - tx, meta.y - ty);
    const enLaLuz = Math.hypot(meta.x - lx, meta.y - ly) < radio - 10 && aLaVista(meta.x, meta.y, -8);
    if (enLaLuz || lejos === 0) return;
    const ux = (meta.x - tx) / lejos;
    const uy = (meta.y - ty) / lejos;
    const alcance = Math.max(12, Math.min(lejos - 14, radio - 14, aro));
    const fx = Math.max(10, Math.min(ancho - 10, tx + ux * alcance));
    const fy = Math.max(10, Math.min(alto - 10, ty + uy * alcance));
    pintarFlecha(p, paleta, tinta, fx, fy, ux, uy, chica);
    // Las monedas van al costado de la flecha, no atrás: así dos flechas para el mismo lado no se pisan.
    if (monedas > 0) pintarMonedas(p, paleta, Math.round(fx - uy * 9), Math.round(fy + ux * 9) - 1, monedas);
  };
  if (m.fase === 'lleva') {
    apuntar(m.destino, 'destino', false, 0);
  } else {
    // Cada flecha en su aro: si dos apuntan para el mismo lado, quedan una atrás de la otra.
    m.esperan.forEach((e, i) => {
      if (seVe(e)) apuntar(e.origen, e.fiera ? 'fiera' : 'amarillo', true, pagaDe(c, e), 46 - i * 13);
    });
  }
}
