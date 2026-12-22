/**
 * Las cinemáticas de "Último bondi a Finisterre" (`D-94`, enmienda de `T-540`).
 *
 * Diez funciones cortas que cuentan lo que el juego no puede contar jugando: de qué raja el
 * Zumba, por qué se baja del bondi en cada cuadra, y cómo termina. La historia sale de la letra
 * de «Gualicho» —el amor del que raja, el beso nuevo, el gualicho de olvidar apretado en las
 * manos— y el final lo pidió el usuario (2026-12-09): **llega con su amor nuevo, y no olvida.**
 *
 * - **La entrada** (cinco planos) explica el juego mientras cuenta: la pieza con la tele, la
 *   noche que se fue, el amor que lo corre (el reloj), el gualicho y los naipes, y el bondi.
 * - **Ocho entreactos**, uno antes de cada cuadra desde la segunda: por qué está otra vez a
 *   pata. El cuarto trae a la del beso nuevo.
 * - **El final** (cuatro planos): Finisterre, los dos mirando el agua, la mano abierta con un
 *   gualicho que no hizo nada, y el corazón que lo corrió todo el juego sentado al lado.
 *
 * ## Están hechas con el juego
 *
 * Los planos de calle **son el juego**: un `Mundo` puesto a mano (dónde está el Zumba, dónde el
 * bondi, si el amor lo corre) y pintado con el mismo `pintarCuadro` de la partida, sobre la
 * escena de la cuadra que toca. Lo único que se dibuja aparte es la pieza, la costa y la gente
 * que el juego no tiene.
 *
 * ## Es puro y de paso fijo
 *
 * Como el mundo: un plano es una función de su número de cuadro, sin reloj y sin azar. La isla
 * junta el tiempo y llama a `pasarCuadro`; el test la recorre entera con un pincel de mentira.
 * Con movimiento reducido cada plano se pinta **quieto**, en su pose (`POSE`), y no pasa solo.
 *
 * El texto de cada plano es de `copy.ts` (`CINE.planos`), que es donde lo audita `voz.test.ts`.
 * No reproduce la letra: la cuenta con palabras propias. Y nadie habla en primera persona.
 */

import { CUADRO_ZUMBA } from './figuras.ts';
import {
  ALTO,
  ALTO_ZUMBA,
  ANCHO_ZUMBA,
  FILAS,
  LARGO_BONDI,
  TILE,
  VEL_MAX,
  crearMundo,
  type Mundo,
  type Nivel,
} from './mundo.ts';
import {
  BONDI_ARRIBA,
  BONDI_IZQ,
  armarEscena,
  azar,
  disco,
  escribir,
  obraEn,
  pintarCielo,
  pintarCuadro,
  pintarRueda,
  sello,
  type Escena,
  type Estampa,
  type Hoja,
  type Obra,
  type Pincel,
  type Taller,
} from './pintor.ts';
import type { Tinta } from './tintas.ts';

// ---- El programa -----------------------------------------------------------------------

export type CualCine = 'intro' | 'entre-1' | 'entre-2' | 'entre-3' | 'entre-4' | 'entre-5' | 'entre-6' | 'entre-7' | 'entre-8' | 'final';

/** Cada plano tiene su nombre, que es también la clave de su texto en `CINE.planos`. */
export type IdPlano =
  | 'pieza'
  | 'ventana'
  | 'raje'
  | 'gualicho'
  | 'ultimo'
  | 'frenazo'
  | 'atras'
  | 'rama'
  | 'refugio'
  | 'seFue'
  | 'corte'
  | 'chancho'
  | 'alfajor'
  | 'rafaga'
  | 'llegada'
  | 'hombro'
  | 'mano'
  | 'otra';

/** Los dos pedazos del tema que el sitio tiene grabados: el riff de entrada y el verso del Zumba. */
export type Clip = 'riff' | 'verso';

export interface Plano {
  readonly id: IdPlano;
  /** Lo que dura, en cuadros de un sexagésimo. */
  readonly cuadros: number;
  /** El pedazo del tema que arranca con este plano, si arranca alguno. */
  readonly suena?: Clip;
}

export const CINES: Readonly<Record<CualCine, readonly Plano[]>> = {
  intro: [
    { id: 'pieza', cuadros: 280, suena: 'riff' },
    { id: 'ventana', cuadros: 300 },
    { id: 'raje', cuadros: 270 },
    { id: 'gualicho', cuadros: 330 },
    { id: 'ultimo', cuadros: 560, suena: 'verso' },
  ],
  'entre-1': [{ id: 'frenazo', cuadros: 280 }],
  'entre-2': [{ id: 'atras', cuadros: 340 }],
  'entre-3': [{ id: 'rama', cuadros: 320 }],
  'entre-4': [
    { id: 'refugio', cuadros: 320 },
    { id: 'seFue', cuadros: 250 },
  ],
  'entre-5': [{ id: 'corte', cuadros: 320 }],
  'entre-6': [{ id: 'chancho', cuadros: 290 }],
  'entre-7': [{ id: 'alfajor', cuadros: 320 }],
  'entre-8': [{ id: 'rafaga', cuadros: 320 }],
  final: [
    { id: 'llegada', cuadros: 360, suena: 'riff' },
    { id: 'hombro', cuadros: 330 },
    { id: 'mano', cuadros: 330 },
    { id: 'otra', cuadros: 480, suena: 'verso' },
  ],
};

/** Qué función va antes de la cuadra `indice` (la primera es la 0). `null` si no va ninguna. */
export function cineAntesDe(indice: number): CualCine | null {
  if (indice === 0) return 'intro';
  if (indice >= 1 && indice <= 8) return `entre-${indice}` as CualCine;
  return null;
}

/** En qué fracción de su duración se pinta un plano cuando no se puede mover. */
export const POSE = 0.72;

// ---- La función: por dónde va ----------------------------------------------------------

export interface Funcion {
  readonly cual: CualCine;
  readonly planos: readonly Plano[];
  /** El plano que se está viendo. */
  plano: number;
  /** El cuadro adentro de ese plano. */
  cuadro: number;
  /** Los cuadros desde que empezó la función: lo que mueve la lluvia y el fuego. */
  total: number;
  terminada: boolean;
}

export function abrirFuncion(cual: CualCine): Funcion {
  return { cual, planos: CINES[cual], plano: 0, cuadro: 0, total: 0, terminada: false };
}

export function planoDe(f: Funcion): Plano {
  return f.planos[Math.min(f.plano, f.planos.length - 1)]!;
}

/** Pasa al plano que sigue ya. Si era el último, la función termina. */
export function pasarPlano(f: Funcion): void {
  if (f.terminada) return;
  f.cuadro = 0;
  if (f.plano + 1 >= f.planos.length) f.terminada = true;
  else f.plano++;
}

/**
 * Juega un sexagésimo de segundo. Devuelve `true` si cambió de plano (o terminó), que es cuando
 * la isla tiene que cambiar el texto.
 */
export function pasarCuadro(f: Funcion): boolean {
  if (f.terminada) return false;
  f.total++;
  if (++f.cuadro < planoDe(f).cuadros) return false;
  pasarPlano(f);
  return true;
}

// ---- El telón: lo que las funciones necesitan tener armado ------------------------------

export interface Telon {
  readonly ancho: number;
  readonly niveles: readonly Nivel[];
  readonly escenas: (Escena | undefined)[];
  readonly mundos: (Mundo | undefined)[];
  /** El cielo del amanecer, para la costa. Se pinta la primera vez que hace falta. */
  costa: Hoja | null;
}

export function armarTelon(niveles: readonly Nivel[], ancho: number): Telon {
  return { ancho, niveles, escenas: [], mundos: [], costa: null };
}

interface Toma {
  readonly pincel: Pincel;
  readonly o: Obra;
  readonly taller: Taller;
  readonly telon: Telon;
  readonly ancho: number;
  /** El cuadro adentro del plano (o su pose, si no se puede mover). */
  readonly k: number;
  /** Lo que dura el plano. */
  readonly T: number;
  /** El reloj de lo que se mueve solo: la lluvia, el fuego, el mar. */
  readonly reloj: number;
  readonly quieto: boolean;
}

const SUELO = (FILAS - 2) * TILE;
/** La `y` del Zumba parado en la vereda. */
const PIE = SUELO - ALTO_ZUMBA;
const PASO = VEL_MAX / 60;

function mezcla(a: number, b: number, p: number): number {
  return a + (b - a) * Math.min(1, Math.max(0, p));
}

/** Arranca rápido y llega despacio. */
function frena(p: number): number {
  const q = 1 - Math.min(1, Math.max(0, p));
  return 1 - q * q;
}

// ---- La calle: el juego, puesto a mano -------------------------------------------------

interface Calle {
  readonly m: Mundo;
  readonly escena: Escena;
  readonly nivel: Nivel;
}

/** La cuadra `id`, con el mundo en blanco: nadie corre, nadie cuelga, el bondi espera. */
function calle(c: Toma, id: string): Calle {
  // Por su id y no por su lugar: las cuadras se pueden correr sin que cambie el decorado.
  const i = Math.max(0, c.telon.niveles.findIndex((n) => n.id === id));
  const nivel = c.telon.niveles[i]!;
  let escena = c.telon.escenas[i];
  if (!escena) {
    escena = armarEscena(c.taller, nivel, c.ancho);
    c.telon.escenas[i] = escena;
  }
  let m = c.telon.mundos[i];
  if (!m) {
    m = crearMundo(nivel);
    // En una cinemática no hay ni ratas ni naipes: queda el linyera, que es de la vereda.
    m.bichos = m.bichos.filter((b) => b.tipo === 'linyera');
    c.telon.mundos[i] = m;
  }
  m.cuadro = c.reloj;
  m.fase = 'jugando';
  m.enTecho = false;
  m.amor.activo = false;
  m.bondi.x = nivel.paradaX;
  m.bondi.vx = 0;
  m.bondi.estado = 'espera';
  const z = m.zumba;
  z.vx = 0;
  z.vy = 0;
  z.enPiso = true;
  z.mira = 1;
  z.intocable = 0;
  z.flota = 0;
  z.gualicho = 0;
  return { m, escena, nivel };
}

function parado(m: Mundo, x: number, mira: 1 | -1 = 1): void {
  const z = m.zumba;
  z.x = x;
  z.y = PIE;
  z.vx = 0;
  z.mira = mira;
}

function andando(m: Mundo, x: number, vel: number): void {
  const z = m.zumba;
  z.x = x;
  z.y = PIE;
  z.vx = vel;
  z.mira = vel < 0 ? -1 : 1;
}

/** Lo cuelga de atrás del bondi, como en la partida. */
function colgado(m: Mundo): void {
  m.fase = 'colgado';
  m.enTecho = false;
  m.zumba.x = m.bondi.x - ANCHO_ZUMBA + 1;
  m.zumba.y = m.nivel.pisoBondi - 40;
  m.zumba.mira = 1;
}

/** Pinta la calle con la cámara donde se le pide, sin salirse de la cuadra. */
function mostrar(c: Toma, calle: Calle, cam: number, destello = 0): number {
  const tope = Math.max(0, calle.nivel.columnas * TILE - c.ancho);
  const camara = Math.round(Math.min(tope, Math.max(0, cam)));
  pintarCuadro(c.pincel, c.taller, calle.escena, calle.m, camara, { destello, chispas: [], quieto: c.quieto });
  return camara;
}

function selloGrande(pincel: Pincel, estampa: Estampa, cuadro: number, x: number, y: number, escala: number): void {
  const hoja = estampa.cuadros[cuadro] ?? estampa.cuadros[0]!;
  pincel.drawImage(hoja.lienzo, Math.round(x), Math.round(y), estampa.ancho * escala, estampa.alto * escala);
}

/** Un corazón de siete pixeles: el del beso nuevo, que no es el que lo corre. */
function corazoncito(o: Obra, x: number, y: number, tinta: Tinta): void {
  const { t } = o;
  t(tinta, x + 1, y, 2, 1);
  t(tinta, x + 4, y, 2, 1);
  t(tinta, x, y + 1, 7, 2);
  t(tinta, x + 1, y + 3, 5, 1);
  t(tinta, x + 2, y + 4, 3, 1);
  t(tinta, x + 3, y + 5, 1, 1);
  t('blanco', x + 1, y + 1, 1, 1);
}

// ---- La entrada ------------------------------------------------------------------------

/** La pieza: los dos de espaldas, la tele prendida y el corazón entre los dos. */
function pieza(c: Toma): void {
  const { t } = c.o;
  const { pincel, ancho: a, k, T } = c;
  const e = c.taller.estampas;
  const cx = Math.floor(a / 2);

  t('muro-1', 0, 0, a, ALTO);
  for (let x = 6; x < a; x += 12) t('muro-2', x, 0, 1, 150);
  t('tinta', 0, 148, a, 2);
  t('madera', 0, 150, a, 26);
  for (let x = 0; x < a; x += 22) t('tinta', x + 9, 150, 1, 26);
  t('madera-luz', 0, 150, a, 1);

  // La ventana, con la noche de la que se va a ir.
  const vx = Math.max(5, cx - 96);
  t('tinta', vx, 24, 40, 52);
  t('noche-2', vx + 2, 26, 36, 48);
  t('noche-3', vx + 2, 56, 36, 18);
  for (let i = 0; i < 7; i++) t('estrella', vx + 4 + Math.floor(azar(i, 91) * 32), 28 + Math.floor(azar(i, 92) * 26), 1, 1);
  disco(t, 'luna', vx + 28, 38, 5);
  t('tinta', vx + 19, 26, 2, 48);
  t('tinta', vx + 2, 49, 36, 2);

  // Un cuadro torcido, del otro lado.
  const qx = Math.min(a - 32, cx + 56);
  t('tinta', qx, 32, 26, 22);
  t('ambar', qx + 2, 34, 22, 18);
  t('rojo', qx + 7, 39, 12, 8);
  t('ambar-luz', qx + 2, 34, 22, 1);

  // La tele, sobre su mesita.
  const tx = cx - 23;
  const ty = 62;
  t('tinta', tx + 8, ty - 13, 1, 13);
  t('tinta', tx + 22, ty - 16, 1, 16);
  t('tinta', tx + 9, ty - 13, 13, 1);
  t('madera', tx - 5, ty + 34, 56, 5);
  t('tinta', tx - 5, ty + 39, 56, 1);
  t('tinta', tx - 2, ty + 40, 3, 110 - ty);
  t('tinta', tx + 45, ty + 40, 3, 110 - ty);
  t('tinta', tx, ty, 46, 34);
  t('gris-sombra', tx + 2, ty + 2, 42, 30);
  const parpadeo = c.quieto ? 0 : Math.floor(k / 9) % 3;
  t(parpadeo === 1 ? 'celeste' : 'ventana-fria', tx + 4, ty + 4, 30, 24);
  if (!c.quieto) t('blanco', tx + 4, ty + 4 + ((k >> 1) % 24), 30, 1);
  t('interior', tx + 9, ty + 18, 8, 10);
  t('interior', tx + 21, ty + 14, 7, 14);
  t('gris', tx + 37, ty + 6, 5, 5);
  t('gris', tx + 37, ty + 14, 5, 5);
  t('tinta', tx + 37, ty + 22, 5, 1);
  t('tinta', tx + 37, ty + 25, 5, 1);
  // Lo que la tele alumbra: baja en escalones, hasta el respaldo.
  pincel.globalAlpha = parpadeo === 1 ? 0.13 : 0.09;
  for (let i = 0; i < 5; i++) t('ventana-fria', tx - 6 - i * 9, ty + 34 + i * 4, 58 + i * 18, 4);
  pincel.globalAlpha = 1;

  // El sillón, de espaldas, y ellos dos.
  const sx = cx - 52;
  t('tinta', sx - 10, 122, 124, 54);
  t('rojo-sombra', sx - 8, 124, 120, 52);
  t('tinta', sx - 2, 112, 108, 64);
  t('rojo-sombra', sx, 114, 104, 62);
  // Él se va corriendo en el sillón antes de irse de la casa.
  const corrido = Math.min(9, Math.max(0, Math.floor((k - T * 0.5) / 12)));
  sello(pincel, e.espaldaRosa!, 0, cx - 24, 100);
  sello(pincel, e.espaldaZumba!, 0, cx + 6 + corrido, 100);
  t('tinta', sx - 2, 112, 108, 2);
  t('rojo', sx, 114, 104, 4);
  t('tinta', cx, 118, 1, 58);
  t('rojo', sx - 8, 124, 6, 3);
  t('rojo', sx + 106, 124, 6, 3);
  const late = !c.quieto && c.reloj % 34 < 8 ? 1 : 0;
  sello(pincel, e.corazon!, 0, cx - 9, 82 - late);
}

/** La noche que se fue: ella en la ventana prendida, y el corazón que sale atrás de él. */
function ventana(c: Toma): void {
  const { t } = c.o;
  const { k, T } = c;
  const lugar = calle(c, 'BON-01');
  const x = 26 + k * 0.44;
  andando(lugar.m, x, 44);
  mostrar(c, lugar, 0);

  const wx = 28;
  const wy = 44;
  t('tinta', wx - 2, wy - 2, 26, 31);
  t('ambar', wx, wy, 22, 26);
  t('ambar-luz', wx, wy, 22, 3);
  t('rojo-sombra', wx, wy, 4, 26);
  t('rojo-sombra', wx + 18, wy, 4, 26);
  t('tinta', wx - 3, wy + 27, 28, 2);
  // Ella, a contraluz.
  disco(t, 'tinta', wx + 11, wy + 11, 4);
  t('tinta', wx + 6, wy + 12, 11, 14);
  t('tinta', wx + 4, wy + 18, 15, 8);

  if (k > T * 0.42) {
    const p = (k - T * 0.42) / (T * 0.58);
    const hx = mezcla(wx + 4, x - 46, frena(p));
    const hy = mezcla(wy + 6, 108, p) + (c.quieto ? 0 : Math.sin(k * 0.12) * 3);
    t('rosa', hx - 5, hy + 4, 2, 2);
    sello(c.pincel, c.taller.estampas.corazon!, 0, hx, hy);
  }
}

/** El raje: corre por la calle y el amor atrás. Es el reloj de cada cuadra, dicho sin reloj. */
function raje(c: Toma): void {
  const { k } = c;
  const lugar = calle(c, 'BON-01');
  const { m, nivel } = lugar;
  const x = nivel.paradaX - 230 + k * PASO;
  andando(m, x, VEL_MAX);
  m.bondi.x = -9999;
  m.amor.activo = true;
  m.amor.x = x - 62 + (c.quieto ? 0 : Math.sin(k * 0.05) * 9);
  m.amor.y = 102 + (c.quieto ? 0 : Math.sin(k * 0.11) * 7);
  mostrar(c, lugar, x - c.ancho * 0.52);
}

/** El gualicho apretado en las manos, y los cinco naipes que arman el full. */
function gualicho(c: Toma): void {
  const { t } = c.o;
  const { k, pincel } = c;
  const e = c.taller.estampas;
  const lugar = calle(c, 'BON-01');
  const zx = Math.min(92, Math.floor(c.ancho / 2) - 8);
  parado(lugar.m, zx);
  lugar.m.zumba.gualicho = 200;
  mostrar(c, lugar, 0);

  const flota = c.quieto ? 0 : Math.round(Math.sin(k * 0.08) * 2);
  sello(pincel, e.gualicho!, 0, zx, 100 + flota);
  const cx = zx + 5;
  let juntos = 0;
  for (let i = 0; i < 5; i++) {
    const sale = 80 + i * 38;
    if (k < sale) continue;
    juntos++;
    const ang = Math.PI * (0.14 + (0.72 * i) / 4);
    const sube = frena((k - sale) / 20);
    const nx = cx - Math.cos(ang) * 40 - 4;
    const ny = mezcla(112, 92 - Math.sin(ang) * 30, sube);
    sello(pincel, e.naipe!, i < 3 ? 0 : 1, nx, ny);
  }
  if (juntos === 5 && k > 80 + 4 * 38 + 28) {
    const texto = 'FULL';
    escribir(t, texto, cx - 14, 41, 'tinta', 2);
    escribir(t, texto, cx - 15, 40, 'amarillo', 2);
  }
}

/** El último: llega corriendo, el bondi arranca apenas lo ve, y se le cuelga de atrás. */
function ultimo(c: Toma): void {
  const { k } = c;
  const lugar = calle(c, 'BON-01');
  const { m, nivel } = lugar;
  const b = m.bondi;
  const SALTA = 150;
  const xSalto = nivel.paradaX - 14;

  if (k >= 130) {
    const tt = (k - 130) / 60;
    b.estado = 'rueda';
    b.vx = Math.min(52, 16 * tt);
    b.x = nivel.paradaX + (tt < 3.25 ? 8 * tt * tt : 84.5 + 52 * (tt - 3.25));
  } else if (k >= 88) {
    b.estado = 'arranca';
  }

  const z = m.zumba;
  if (k < SALTA) andando(m, xSalto - (SALTA - k) * PASO, VEL_MAX);
  else if (k < SALTA + 16) {
    const p = (k - SALTA) / 16;
    z.x = mezcla(xSalto, b.x - ANCHO_ZUMBA + 1, p);
    z.y = mezcla(PIE, nivel.pisoBondi - 40, p) - Math.sin(p * Math.PI) * 9;
    z.enPiso = false;
    z.vy = -1;
  } else colgado(m);

  mostrar(c, lugar, z.x + ANCHO_ZUMBA / 2 - c.ancho * 0.36);
}

// ---- Los entreactos --------------------------------------------------------------------

/** Antes de la segunda cuadra: el chofer lo bajó, y llueve. */
function frenazo(c: Toma): void {
  const { t } = c.o;
  const { k, T } = c;
  const lugar = calle(c, 'BON-02');
  const { m } = lugar;
  const llega = Math.min(86, Math.floor(c.ancho * 0.4));
  // El bondi: clavado un instante, y después se va por la derecha sin mirar atrás.
  const b = m.bondi;
  const freno = llega + 58;
  if (k < 26) b.estado = 'arranca';
  else {
    const tt = (k - 26) / 60;
    b.estado = 'rueda';
    b.vx = Math.min(80, 40 * tt);
    b.x = freno + 20 * tt * tt;
  }
  if (k < 26) b.x = freno;
  if (k < 100) {
    // Sale despedido de la cola, cae de costado y patina.
    parado(m, mezcla(freno - 9, llega - 30, frena(k / 46)));
    m.fase = 'golpeado';
  } else if (k < T - 44) {
    parado(m, llega - 30, k > 170 && k < 232 ? -1 : 1);
  } else {
    andando(m, llega - 30 + (k - (T - 44)) * PASO, VEL_MAX);
  }
  mostrar(c, lugar, 0);
  // Lo que deja el bondi: el humo del escape, quedándose atrás.
  if (k > 26 && k < 130 && !c.quieto) {
    for (let i = 0; i < 5; i++) {
      const hx = freno - 4 + (k - 26) * 0.3 - i * 9;
      t(i % 2 === 0 ? 'humo' : 'gris-sombra', hx, 138 - i * 3 - Math.floor((k - 26) / 9), 3, 3);
    }
  }
}

/** Antes de la tercera: colgado, mira para atrás, el amor lo viene siguiendo, y se suelta. */
function atras(c: Toma): void {
  const { k, T } = c;
  const lugar = calle(c, 'BON-02');
  const { m, nivel } = lugar;
  const b = m.bondi;
  const SUELTA = T - 96;
  const dondeEsta = (cuadro: number): number => nivel.paradaX + 30 + (46 * cuadro) / 60;
  b.estado = 'rueda';
  b.vx = 46;
  b.x = dondeEsta(k);

  const z = m.zumba;
  if (k < SUELTA) colgado(m);
  else {
    const cae = dondeEsta(SUELTA) - ANCHO_ZUMBA + 1;
    const p = (k - SUELTA) / 14;
    z.x = cae - 8 * Math.min(1, p);
    z.y = mezcla(nivel.pisoBondi - 40, PIE, p);
    z.mira = -1;
    if (p < 1) {
      z.enPiso = false;
      z.vy = 1;
    } else if (k < SUELTA + 44) m.fase = 'golpeado';
  }

  m.amor.activo = true;
  m.amor.x = Math.min(dondeEsta(k) - 176 + (30 * k) / 60, z.x - 46);
  m.amor.y = 100 + (c.quieto ? 0 : Math.sin(k * 0.1) * 7);

  const destello = k > T - 34 ? Math.max(0, 1 - (k - (T - 34)) / 30) : 0;
  mostrar(c, lugar, dondeEsta(Math.min(k, SUELTA)) - c.ancho * 0.5, destello);
}

/** Antes de la cuarta: colgado y a oscuras, se lo lleva puesto una rama. */
function rama(c: Toma): void {
  const { t } = c.o;
  const { k } = c;
  const lugar = calle(c, 'BON-06');
  const { m, nivel } = lugar;
  const b = m.bondi;
  const GOLPE = 150;
  const bondiEn = (cuadro: number): number => nivel.paradaX + 20 + (54 * cuadro) / 60;
  b.estado = 'rueda';
  b.vx = 54;
  b.x = bondiEn(k);
  const ramaX = bondiEn(GOLPE) - 2;
  const z = m.zumba;
  if (k < GOLPE) colgado(m);
  else {
    const p = (k - GOLPE) / 22;
    z.x = bondiEn(GOLPE) - 9 - 12 * frena(p);
    z.y = mezcla(nivel.pisoBondi - 40, PIE, p * p);
    if (k < GOLPE + 92) m.fase = 'golpeado';
  }
  const cam = mostrar(c, lugar, bondiEn(Math.min(k, GOLPE)) - c.ancho * 0.5);
  // El árbol de la esquina, adelante de todo: el bondi pasa por atrás y la rama queda a su altura.
  const x = ramaX - cam;
  const cabecea = c.quieto || k < GOLPE ? 0 : Math.round(Math.sin((k - GOLPE) * 0.35) * Math.max(0, 4 - (k - GOLPE) / 18));
  const tx = x + 34;
  t('tinta', tx - 1, 0, 11, SUELO + 12);
  t('tronco', tx, 0, 9, SUELO + 12);
  t('madera', tx + 1, 0, 2, SUELO + 12);
  t('cal', tx, SUELO - 26, 9, 30);
  t('revoque-sombra', tx + 6, SUELO - 26, 3, 30);
  for (let i = 0; i < 9; i++) {
    const y = 78 + i * 2 + Math.round((cabecea * i) / 8);
    t('tinta', tx - 4 - i * 4, y - 1, 5, 6 - Math.floor(i / 3));
    t('tronco', tx - 4 - i * 4, y, 5, 4 - Math.floor(i / 3));
  }
  for (const [dx, dy, r] of [[0, 92, 6], [9, 86, 7], [-7, 99, 5], [17, 92, 5], [3, 102, 4]] as const) {
    disco(t, 'hoja-sombra', x + dx, dy + cabecea, r);
    disco(t, 'hoja', x + dx - 1, dy - 1 + cabecea, r - 2);
  }
  // Las hojas que caen con él.
  if (k > GOLPE && !c.quieto) {
    for (let i = 0; i < 6; i++) {
      const cae = (k - GOLPE) * (0.5 + azar(i, 95) * 0.4);
      if (cae < 56) t('hoja-luz', x - 14 + i * 6 + Math.round(Math.sin(k * 0.1 + i) * 3), 88 + cae, 2, 1);
    }
  }
}

/** Antes de la quinta, primer plano: paró de llover, y bajo el refugio hay un beso nuevo. */
function refugio(c: Toma): void {
  const { k, pincel } = c;
  const e = c.taller.estampas;
  const lugar = calle(c, 'BON-04');
  const ELLA = 112;
  const llega = k > 236 ? mezcla(86, 96, (k - 236) / 30) : 86;
  if (k < 126) andando(lugar.m, mezcla(-14, 86, k / 126), 46);
  else parado(lugar.m, llega);
  mostrar(c, lugar, 0);

  sello(pincel, e.nueva!, 0, ELLA, SUELO - 24);
  if (k > 160 && k < 250) sello(pincel, e.birra!, 0, ELLA - 9, SUELO - 20);
  if (k > 262) {
    const sube = Math.min(16, (k - 262) / 3);
    corazoncito(c.o, ELLA - 6, 112 - sube, 'celeste');
  }
}

/** Antes de la quinta, segundo plano: ella se va a tomar el último, y él atrás. */
function seFue(c: Toma): void {
  const { k, T, pincel } = c;
  const lugar = calle(c, 'BON-04');
  if (k < T - 56) parado(lugar.m, 96);
  else andando(lugar.m, 96 + (k - (T - 56)) * PASO, VEL_MAX);
  mostrar(c, lugar, 0);
  const x = 112 + k * 0.95;
  const paso = c.quieto ? 0 : Math.floor(k / 9) % 2;
  sello(pincel, c.taller.estampas.nueva!, paso, x, SUELO - 24 - paso);
}

/** Antes de la sexta: la calle está cortada, el bondi dobla, y quedan los techos. */
function corte(c: Toma): void {
  const { t } = c.o;
  const { k, T } = c;
  const lugar = calle(c, 'BON-07');
  const { m } = lugar;
  const b = m.bondi;
  const VALLA = 118;
  // Frena adelante de la valla, lo piensa, y se va marcha atrás.
  if (k < 70) {
    b.estado = 'rueda';
    b.vx = 60;
    b.x = mezcla(-70, VALLA - LARGO_BONDI - 10, frena(k / 70));
  } else if (k < 130) {
    b.estado = 'arranca';
    b.x = VALLA - LARGO_BONDI - 10;
  } else {
    const tt = (k - 130) / 60;
    b.estado = 'rueda';
    b.vx = 30;
    b.x = VALLA - LARGO_BONDI - 10 - 26 * tt * tt;
  }
  const SUBE = T - 92;
  const z = m.zumba;
  if (k < 84) m.zumba.x = -60;
  else if (k < SUBE) parado(m, VALLA + 12, k > 150 && k < 200 ? -1 : 1);
  else {
    // Corre hasta la medianera y se sube de un salto.
    const q = k - SUBE;
    const pared = 160;
    const correr = Math.ceil((pared - 14 - (VALLA + 12)) / PASO);
    if (q < correr) andando(m, VALLA + 12 + q * PASO, VEL_MAX);
    else {
      const p = Math.min(1, (q - correr) / 30);
      z.mira = 1;
      z.x = mezcla(pared - 14, pared + 18, p);
      z.y = mezcla(PIE, PIE - 2 * TILE, p) - Math.sin(p * Math.PI) * 22;
      z.enPiso = p >= 1;
      z.vy = p < 0.5 ? -1 : 1;
      if (p >= 1) andando(m, pared + 18 + (q - correr - 30) * PASO, VEL_MAX), (z.y = PIE - 2 * TILE);
    }
  }
  const cam = mostrar(c, lugar, 0);
  // La valla, cruzada de lado a lado.
  const vx = VALLA - cam;
  for (const px of [vx, vx + 26]) t('tinta', px, SUELO - 22, 3, 22);
  for (const vy of [SUELO - 21, SUELO - 12]) {
    t('tinta', vx - 4, vy - 1, 37, 7);
    for (let i = 0; i < 7; i++) t(i % 2 === 0 ? 'rojo' : 'blanco', vx - 3 + i * 5, vy, 5, 5);
  }
  if (c.quieto || c.reloj % 40 < 22) disco(t, 'ambar-luz', vx + 14, SUELO - 25, 2);
}

/** Antes de la séptima: sube el inspector, y él no sacó boleto. */
function chancho(c: Toma): void {
  const { t } = c.o;
  const { k } = c;
  const lugar = calle(c, 'BON-07');
  const { m, nivel } = lugar;
  const b = m.bondi;
  const SALTA = 142;
  const SE_VA = 190;
  if (k >= SE_VA) {
    const tt = (k - SE_VA) / 60;
    b.estado = 'rueda';
    b.vx = 40 * tt;
    b.x = nivel.paradaX + 34 * tt * tt;
  }
  const z = m.zumba;
  const enBaranda = nivel.paradaX - ANCHO_ZUMBA + 1;
  if (k < SALTA) colgado(m);
  else if (k < SALTA + 14) {
    const p = (k - SALTA) / 14;
    z.x = enBaranda - 10 * p;
    z.y = mezcla(nivel.pisoBondi - 40, PIE, p * p);
    z.mira = -1;
    z.enPiso = false;
    z.vy = 1;
  } else andando(m, enBaranda - 10 - (k - SALTA - 14) * PASO * 0.8, -VEL_MAX * 0.8);

  const cam = mostrar(c, lugar, nivel.paradaX - c.ancho * 0.48);
  // El inspector: gorra, saco y la mano estirada pidiendo el boleto.
  const camina = Math.min(1, k / 110);
  const ix = Math.round(mezcla(nivel.paradaX + 84, nivel.paradaX + 10, camina)) - cam;
  const iy = SUELO - 25;
  if (k < SE_VA + 8) {
    const paso = camina < 1 && !c.quieto ? Math.floor(k / 8) % 2 : 0;
    t('tinta', ix - 1, iy, 12, 25);
    t('jean-sombra', ix + 1, iy, 8, 3);
    t('jean-sombra', ix - 2, iy + 3, 8, 1);
    t('amarillo', ix + 4, iy + 1, 2, 1);
    t('piel', ix + 1, iy + 4, 7, 5);
    t('tinta', ix + 2, iy + 5, 1, 1);
    t('pelo', ix + 1, iy + 7, 4, 1);
    t('jean', ix, iy + 9, 10, 9);
    t('blanco', ix + 2, iy + 9, 2, 4);
    t('rojo', ix + 2, iy + 10, 1, 4);
    t('gris-sombra', ix + 1, iy + 18, 3, 6 - paso);
    t('gris-sombra', ix + 6, iy + 18, 3, 5 + paso);
    if (camina >= 1) {
      t('tinta', ix - 8, iy + 10, 9, 4);
      t('jean', ix - 5, iy + 11, 6, 2);
      t('piel', ix - 7, iy + 11, 2, 2);
    }
  }
}

/** Antes de la octava: bajó al kiosco por un alfajor, y el bondi se fue con ella adentro. */
function alfajor(c: Toma): void {
  const { t } = c.o;
  const { k } = c;
  const lugar = calle(c, 'BON-04');
  const { m, nivel } = lugar;
  const b = m.bondi;
  if (k >= 44) {
    const tt = (k - 44) / 60;
    b.estado = 'rueda';
    b.vx = Math.min(60, 20 * tt);
    b.x = nivel.paradaX + (tt < 3 ? 10 * tt * tt : 90 + 60 * (tt - 3));
  } else if (k >= 8) b.estado = 'arranca';

  const zx = nivel.paradaX - 58;
  parado(m, zx);
  // Con los brazos arriba: el mismo cuadro del que festeja en el techo, acá de el que hace señas.
  if (k > 96) {
    m.fase = 'colgado';
    m.enTecho = true;
  }
  const cam = mostrar(c, lugar, nivel.paradaX - c.ancho * 0.6);

  // Ella, en el segundo ojo de buey, mirando para atrás.
  const ox = Math.round(b.x) + 35 - cam;
  const oy = nivel.pisoBondi - 31;
  disco(t, 'ambar', ox, oy, 3);
  t('piel', ox - 2, oy, 3, 2);
  t('celeste', ox - 3, oy + 3, 7, 3);
  // El alfajor, que quedó en la mano.
  if (k <= 96) {
    t('tinta', zx + 9 - cam, PIE + 9, 5, 4);
    t('blanco', zx + 10 - cam, PIE + 10, 3, 2);
  }
}

/** Antes de la novena: ya se ve el mar, y una ráfaga lo arranca de la baranda. */
function rafaga(c: Toma): void {
  const { k } = c;
  const lugar = calle(c, 'BON-09');
  const { m, nivel } = lugar;
  const b = m.bondi;
  const VUELA = 130;
  // El viento de la partida: calma, dos papeles, y la ráfaga en contra justo cuando se suelta.
  m.cuadro = 170 + k;
  const bondiEn = (cuadro: number): number => nivel.paradaX + 40 + (44 * cuadro) / 60;
  b.estado = 'rueda';
  b.vx = 44;
  b.x = bondiEn(k);
  const z = m.zumba;
  const suelta = bondiEn(VUELA) - ANCHO_ZUMBA + 1;
  if (k < VUELA) colgado(m);
  else {
    const p = Math.min(1, (k - VUELA) / 52);
    z.x = suelta - 62 * p;
    z.y = mezcla(nivel.pisoBondi - 40, PIE, p * p) - Math.sin(p * Math.PI) * 20;
    z.mira = 1;
    if (p < 1) {
      z.enPiso = false;
      z.vy = p < 0.4 ? -1 : 1;
    } else if (k < VUELA + 104) m.fase = 'golpeado';
  }
  mostrar(c, lugar, bondiEn(Math.min(k, VUELA)) - c.ancho * 0.56);
}

// ---- El final: Finisterre --------------------------------------------------------------

/** El cielo, el sol que sube y el mar, hasta la raya de `hasta`. */
function costa(c: Toma, horizonte: number, hasta: number, sube: number): void {
  const { t } = c.o;
  const a = c.ancho;
  if (!c.telon.costa) {
    const hoja = c.taller.fabrica(a, ALTO);
    pintarCielo(obraEn(hoja.pincel, c.taller.paleta, c.taller.carteles), a, 'amanecer');
    c.telon.costa = hoja;
  }
  c.pincel.globalAlpha = 1;
  c.pincel.drawImage(c.telon.costa.lienzo, 0, 0);
  const cx = Math.floor(a * 0.66);
  const cy = 126 - Math.round(sube);
  disco(t, 'sol', cx, cy, 19);
  disco(t, 'sol-luz', cx, cy, 12);

  t('mar', 0, horizonte, a, hasta - horizonte);
  for (let y = horizonte + 3; y < hasta; y += 5) t('mar-sombra', 0, y, a, 2);
  t('alba-4', 0, horizonte, a, 1);
  // El reflejo: una escalera de luz que se abre hacia la orilla.
  const ola = c.quieto ? 0 : c.reloj * 0.06;
  for (let y = horizonte + 1; y < hasta; y += 3) {
    const largo = 8 + Math.round((y - horizonte) * 0.7);
    const corre = Math.round(Math.sin(ola + y * 0.6) * 2);
    t('sol', cx - Math.floor(largo / 2) + corre, y, largo, 1);
    t('sol-luz', cx - Math.floor(largo / 4) + corre, y, Math.floor(largo / 2), 1);
  }
  const brillos = Math.round(a / 7);
  for (let i = 0; i < brillos; i++) {
    if (!c.quieto && (Math.floor(c.reloj / 22) + i) % 3 === 0) continue;
    t('mar-luz', Math.floor(azar(i, 81) * a), horizonte + 3 + Math.floor(azar(i, 82) * (hasta - horizonte - 5)), 3, 1);
  }
}

function gaviota(o: Obra, x: number, y: number, aleteo: boolean): void {
  const { t } = o;
  t('blanco', x, y + (aleteo ? 1 : 0), 2, 1);
  t('blanco', x + 2, y + (aleteo ? 0 : 1), 1, 1);
  t('blanco', x + 3, y + (aleteo ? 1 : 0), 2, 1);
}

/** El murallón de la costanera, de la raya `arriba` para abajo. */
function murallon(o: Obra, ancho: number, arriba: number, alto: number): void {
  const { t } = o;
  t('tinta', 0, arriba - 1, ancho, 1);
  t('revoque-luz', 0, arriba, ancho, 3);
  t('revoque', 0, arriba + 3, ancho, alto - 3);
  t('revoque-sombra', 0, arriba + alto - 2, ancho, 2);
  for (let x = 14; x < ancho; x += 38) t('revoque-sombra', x, arriba + 3, 1, alto - 5);
}

/** Finisterre: el último llega a la costa, da la vuelta, y bajan los dos. */
function llegada(c: Toma): void {
  const { t } = c.o;
  const { k, pincel, ancho: a } = c;
  const e = c.taller.estampas;
  costa(c, 112, 138, 0);
  gaviota(c.o, Math.floor(a * 0.3) + Math.floor(c.reloj / 14), 60, !c.quieto && c.reloj % 40 < 20);
  gaviota(c.o, Math.floor(a * 0.18) + Math.floor(c.reloj / 18), 74, !c.quieto && c.reloj % 40 >= 20);
  murallon(c.o, a, 136, 12);
  // La calle de la costanera.
  t('cordon', 0, 148, a, 2);
  t('asfalto', 0, 150, a, 26);
  for (let x = 6; x < a; x += 26) t('asfalto-luz', x, 172, 12, 1);

  // El cartel del final del recorrido.
  const px = a - 28;
  t('gris-sombra', px, 98, 2, 50);
  t('tinta', px - 22, 84, 46, 15);
  t('cal', px - 21, 85, 44, 13);
  escribir(t, c.taller.carteles.destino, px - 19, 89, 'tinta');

  const piso = 170;
  const para = Math.max(10, Math.floor(a * 0.5) - 78);
  const LLEGA = 190;
  const bx = Math.round(mezcla(-LARGO_BONDI - 14, para, frena(k / LLEGA)));
  const tiembla = k < LLEGA && !c.quieto && c.reloj % 4 < 2 ? 1 : 0;
  const y = piso - 52 - tiembla;
  pincel.drawImage(c.taller.bondi.lienzo, bx - BONDI_IZQ, y);
  const yy = y + BONDI_ARRIBA;
  if (k >= LLEGA) {
    // Paró: la puerta se abre, como en cada parada.
    t('interior', bx + 85, yy + 8, 11, 30);
    t('ambar-luz', bx + 85, yy + 8, 11, 3);
    t('chapa-sombra', bx + 85, yy + 8, 2, 30);
    t('chapa-sombra', bx + 94, yy + 8, 2, 30);
    t('ambar', bx + 87, yy + 33, 7, 2);
  }
  pintarRueda(t, bx + 24, piso - 7, bx / 6);
  pintarRueda(t, bx + 96, piso - 7, bx / 6);

  if (k < LLEGA + 12) {
    sello(pincel, e.zumba!, CUADRO_ZUMBA.colgado[c.quieto ? 0 : Math.floor(c.reloj / 14) % 2]!, bx - ANCHO_ZUMBA - 2, piso - 44);
  } else {
    sello(pincel, e.zumba!, CUADRO_ZUMBA.quieto, bx - 22, piso - 24);
  }
  if (k > LLEGA + 46) {
    const baja = frena((k - LLEGA - 46) / 24);
    sello(pincel, e.nueva!, 0, mezcla(bx + 83, bx + 66, baja), piso - 24);
  }
}

/** Los dos sentados en el murallón, de espaldas, y el mar. `apoyada`: ella con la cabeza en su hombro. */
function sentados(c: Toma, sube: number, apoyada: boolean): { cx: number; arriba: number } {
  const { pincel, ancho: a } = c;
  const e = c.taller.estampas;
  const arriba = 150;
  costa(c, 106, arriba, sube);
  gaviota(c.o, Math.floor(a * 0.22) + Math.floor(c.reloj / 16), 52, !c.quieto && c.reloj % 44 < 22);
  murallon(c.o, a, arriba, ALTO - arriba);
  const cx = Math.floor(a * 0.42);
  selloGrande(pincel, e.espaldaZumba!, 0, cx - 28, arriba - 32, 2);
  selloGrande(pincel, e.espaldaNueva!, apoyada ? 1 : 0, cx + (apoyada ? 0 : 4), arriba - 32, 2);
  c.o.t('revoque-luz', cx - 30, arriba, 64, 1);
  return { cx, arriba };
}

function hombro(c: Toma): void {
  sentados(c, 2 + (c.k / c.T) * 5, c.k > c.T * 0.42);
}

/** El único primer plano: la mano abierta y el gualicho, que se apaga sin haber hecho nada. */
function mano(c: Toma): void {
  const { t } = c.o;
  const { pincel, k, T, ancho: a } = c;
  const e = c.taller.estampas;
  sentados(c, 7, true);
  pincel.globalAlpha = 0.62;
  t('alba-1', 0, 0, a, ALTO);
  pincel.globalAlpha = 1;

  const cx = Math.floor(a / 2);
  const entra = Math.max(0, 36 - k) * 2;
  const mx = cx - 60;
  const my = 92 + entra;
  selloGrande(pincel, e.mano!, 0, mx, my, 5);
  const gx = cx - 16;
  const gy = my + 16;
  selloGrande(pincel, e.gualicho!, 0, gx, gy, 3);
  // Las chispas se van apagando de a una. Cuando no queda ninguna, no pasó nada.
  const quedan = Math.max(0, 6 - Math.floor(k / ((T * 0.56) / 6)));
  for (let i = 0; i < quedan; i++) {
    const ang = (c.quieto ? 0 : k * 0.07) + i * 1.047;
    const sx = gx + 15 + Math.round(Math.cos(ang) * 30);
    const sy = gy + 18 + Math.round(Math.sin(ang) * 26);
    const tam = i % 2 === 0 ? 3 : 2;
    t(i % 2 === 0 ? 'violeta-luz' : 'amarillo', sx, sy, tam, tam);
  }
}

/** El último plano: abraza a una, y el corazón que lo corrió todo el camino se sienta al lado. */
function otra(c: Toma): void {
  const { k, pincel } = c;
  const { cx, arriba } = sentados(c, 9 + (c.k / c.T) * 9, true);
  const LLEGA = 150;
  const p = k / LLEGA;
  const hx = mezcla(-34, cx - 64, frena(p));
  const salto = p < 1 ? Math.sin(Math.min(1, p) * Math.PI) * 26 : 0;
  const late = p >= 1 && !c.quieto && c.reloj % 40 < 9 ? 2 : 0;
  selloGrande(pincel, c.taller.estampas.corazon!, 0, hx, arriba - 24 - salto - late, 2);
  c.o.t('revoque-luz', Math.round(hx) + 2, arriba, 24, 1);
}

const PINTORES: Readonly<Record<IdPlano, (c: Toma) => void>> = {
  pieza,
  ventana,
  raje,
  gualicho,
  ultimo,
  frenazo,
  atras,
  rama,
  refugio,
  seFue,
  corte,
  chancho,
  alfajor,
  rafaga,
  llegada,
  hombro,
  mano,
  otra,
};

/** Pinta el plano que la función está mostrando. Con `quieto`, lo pinta en su pose. */
export function pintarPlano(pincel: Pincel, taller: Taller, telon: Telon, f: Funcion, quieto: boolean): void {
  const plano = planoDe(f);
  const toma: Toma = {
    pincel,
    o: obraEn(pincel, taller.paleta, taller.carteles),
    taller,
    telon,
    ancho: telon.ancho,
    k: quieto ? Math.floor(plano.cuadros * POSE) : f.cuadro,
    T: plano.cuadros,
    reloj: quieto ? 0 : f.total,
    quieto,
  };
  pincel.globalAlpha = 1;
  PINTORES[plano.id](toma);
  pincel.globalAlpha = 1;
}
