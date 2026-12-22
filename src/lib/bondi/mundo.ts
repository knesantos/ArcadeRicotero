/**
 * El mundo de "Último bondi a Finisterre" (`IDEA-04`, `D-94`).
 *
 * **Todo lo que decide el juego vive acá**, y acá no hay ni un `document` ni un `canvas`: la
 * vereda, el Zumba, los bichos, el bondi que arranca, los puntos y las vidas. La isla
 * (`src/scripts/partida-bondi.ts`) escucha las teclas, llama a `avanzar()` una vez por cuadro
 * y dibuja lo que quedó. Es el reparto de `skayboy/mundo.ts`, por la misma razón: lo que
 * decide se puede jugar en Node, cuadro por cuadro, y `mundo.test.ts` y el jugador automático
 * de `piloto.ts` lo juegan.
 *
 * ## De dónde sale cada cosa: la letra de *Gualicho*
 *
 * - *"El zumba se colgó del bondi a Finisterre"*: el nivel termina cuando el Zumba **se cuelga**
 *   del bondi, que arranca apenas lo ve venir. No lo toma: se le cuelga de atrás, o le cae en el
 *   techo.
 * - *"Rajando del amor"*: el reloj. Cuando se acaba, **el amor lo alcanza**: un corazón que lo
 *   sigue por toda la cuadra y que no se puede pisar.
 * - *"Con lo que cuesta armar un full"*: cinco naipes por nivel. Los cinco son un full, y un
 *   full es una vida.
 * - *"Gualicho de olvidar, apretado en las manos"*: el gualicho. Mientras dura, nada lo lastima.
 * - *"Puede ser chaparrón, pero también tormenta"*: los tres climas. En el chaparrón los charcos
 *   patinan; en la tormenta caen rayos. Los otros climas no son de la letra: en el apagón solo se ve
 *   lo que está cerca (eso es del dibujo), y en la costanera el viento lo lleva en el aire.
 *
 * La birra, el faso, el linyera con su fueguito, la parada y la vereda los pidió el usuario
 * (2026-12-09), y son de la calle, no de la letra.
 *
 * ## Un cuadro es siempre un cuadro
 *
 * `avanzar()` juega **un sexagésimo de segundo**, siempre. La isla junta el tiempo real y
 * llama las veces que haga falta (`jugarTiempo()`); el mundo no sabe qué hora es. Y no hay ni
 * un `Math.random`: lo que parece azar sale de la cuenta de cuadros, así que la misma lista de
 * teclas da siempre la misma partida — que es lo que deja que una máquina la juegue en el build.
 */

/** El lado de una baldosa, en píxeles nativos. */
export const TILE = 16;
/** El alto del nivel, en baldosas: una pantalla, ni una fila más. */
export const FILAS = 11;
/** El alto del área, en píxeles nativos. */
export const ALTO = TILE * FILAS;
/** Cuadros por segundo del mundo. */
export const CUADROS = 60;
const DT = 1 / CUADROS;

export const AIRE = 0;
export const SOLIDO = 1;
/** Se sube por abajo y se pisa por arriba: toldos, balcones, techos de parada. */
export const PASANTE = 2;

export type Clima = 'noche' | 'chaparron' | 'tormenta' | 'apagon' | 'madrugada' | 'amanecer' | 'viento';

export type TipoBicho =
  | 'birra'
  | 'faso'
  | 'gualicho'
  | 'naipe'
  | 'rata'
  | 'perro'
  | 'paloma'
  | 'maceta'
  | 'vidrios'
  | 'rayo'
  | 'linyera';

export interface Semilla {
  readonly tipo: TipoBicho;
  /** El centro de la celda donde se plantó, en px. */
  readonly cx: number;
  /** El piso de la celda donde se plantó, en px. */
  readonly base: number;
  /** El número del naipe (0 a 4); en lo demás, 0. */
  readonly dato: number;
}

export interface Decorado {
  readonly tipo: 'farol' | 'arbol' | 'tacho' | 'cabina' | 'poste' | 'antena' | 'parada';
  readonly cx: number;
  readonly base: number;
}

export interface Nivel {
  readonly id: string;
  readonly clima: Clima;
  readonly columnas: number;
  /** `AIRE`, `SOLIDO` o `PASANTE`, fila por fila. */
  readonly celdas: Uint8Array;
  /** El caracter del mapa en cada celda: es lo que el dibujo mira para vestirla. */
  readonly piel: readonly string[];
  readonly semillas: readonly Semilla[];
  readonly decorados: readonly Decorado[];
  readonly inicio: { readonly x: number; readonly y: number };
  /** Dónde espera el bondi: la x de su cola, en px. */
  readonly paradaX: number;
  /** La y del asfalto por donde rueda. */
  readonly pisoBondi: number;
  /** Cuánto dura la huida antes de que el amor lo alcance. */
  readonly segundos: number;
  /** A cuántos px de la parada el chofer lo ve y arranca. */
  readonly aviso: number;
  /** La aceleración del bondi, en px/s². */
  readonly empuje: number;
  readonly fachadas: readonly string[];
}

export interface Mando {
  izquierda: boolean;
  derecha: boolean;
  salto: boolean;
}

export const MANDO_SUELTO: Readonly<Mando> = { izquierda: false, derecha: false, salto: false };

export interface Zumba {
  x: number;
  y: number;
  vx: number;
  vy: number;
  enPiso: boolean;
  mira: 1 | -1;
  /** Cuadros de gracia para saltar después de dejar el borde. */
  coyote: number;
  /** Cuadros que el pedido de salto sigue en pie antes de tocar el piso. */
  pedido: number;
  saltoAntes: boolean;
  /** Cuadros que le quedan sin que nada lo toque (después de volver al fueguito). */
  intocable: number;
  /** Cuadros de faso: cae despacio. */
  flota: number;
  /** Cuadros de gualicho: nada lo lastima. */
  gualicho: number;
}

export interface Bicho {
  tipo: TipoBicho;
  x: number;
  y: number;
  vx: number;
  vy: number;
  vivo: boolean;
  estado: number;
  reloj: number;
  x0: number;
  y0: number;
  dato: number;
}

/** `espera` en la parada, `arranca` (cierra la puerta), `rueda`, y `seFue`. */
export type EstadoBondi = 'espera' | 'arranca' | 'rueda' | 'seFue';

export interface Bondi {
  /** La x de la cola. */
  x: number;
  vx: number;
  estado: EstadoBondi;
  reloj: number;
}

/**
 * - `jugando`: se juega.
 * - `golpeado`: lo tocaron o se cayó; salta, cae y vuelve al último fueguito (o se acaba).
 * - `colgado`: va agarrado del bondi, o arriba del techo. Ya ganó el nivel.
 * - `pasado`: el bondi se lo llevó. La isla pasa al nivel que sigue.
 * - `terminado`: se quedó sin vidas.
 */
export type Fase = 'jugando' | 'golpeado' | 'colgado' | 'pasado' | 'terminado';

export type Evento =
  | 'salto'
  | 'rebote'
  | 'birra'
  | 'naipe'
  | 'full'
  | 'faso'
  | 'gualicho'
  | 'pisa'
  | 'ladra'
  | 'golpe'
  | 'pozo'
  | 'fueguito'
  | 'bocina'
  | 'colgado'
  | 'techo'
  | 'seFue'
  | 'rayo'
  | 'maceta'
  | 'viento'
  | 'amor';

export interface Mundo {
  readonly nivel: Nivel;
  cuadro: number;
  fase: Fase;
  /** Cuadros que lleva la fase, cuando la fase tiene reloj propio. */
  pausa: number;
  zumba: Zumba;
  bichos: Bicho[];
  bondi: Bondi;
  amor: { activo: boolean; x: number; y: number };
  vidas: number;
  puntos: number;
  birras: number;
  naipes: boolean[];
  /** Cuadros que quedan antes de que el amor lo alcance. */
  reloj: number;
  /** El último fueguito, donde vuelve. */
  control: { x: number; y: number };
  /** `true` si quedó arriba del techo y no colgado de atrás. */
  enTecho: boolean;
  /** Lo que el reloj valió al colgarse, para la cuenta del final. */
  premioReloj: number;
  /** Lo que pasó en este cuadro, para que la isla suene y salpique. */
  eventos: Evento[];
}

// ---- La física del Zumba ---------------------------------------------------------------

/** La caja del Zumba: más angosta que el dibujo (16 × 24), que es lo justo. */
export const ANCHO_ZUMBA = 10;
export const ALTO_ZUMBA = 20;

export const VEL_MAX = 92;
const ACEL = 560;
const FRENO = 640;
const ACEL_AIRE = 420;
/** En un charco: arranca despacio y casi no frena. */
const ACEL_CHARCO = 170;
const FRENO_CHARCO = 70;
export const SALTO = 262;
const GRAVEDAD_SUBE = 540;
const GRAVEDAD_CORTA = 1500;
const GRAVEDAD_CAE = 1050;
const CAIDA_MAX = 330;
/** Con faso: cae como una pluma. */
const CAIDA_FASO = 42;
/** Las pieles que devuelven el salto: el toldo y la soga con ropa. */
const REBOTAN = 'TS';
const REBOTE_TOLDO = 318;
const REBOTE_TOLDO_SUAVE = 200;
const REBOTE_PISA = 215;
const REBOTE_PISA_ALTO = 285;
const COYOTE = 6;
const PEDIDO = 7;

export const CUADROS_FASO = CUADROS * 7;
export const CUADROS_GUALICHO = CUADROS * 8;
const CUADROS_INTOCABLE = 100;
const CUADROS_GOLPE = 80;
/** Cuánto viaja colgado antes de que el nivel se dé por pasado. */
export const CUADROS_COLGADO = 190;

// ---- Los puntos ------------------------------------------------------------------------

export const PUNTOS = {
  birra: 100,
  naipe: 500,
  full: 2000,
  rata: 200,
  paloma: 300,
  arrollado: 100,
  colgado: 1000,
  techo: 3000,
  /** Por cada segundo que le sobró al reloj. */
  segundo: 10,
} as const;

export const VIDAS_INICIALES = 3;
export const VIDAS_MAX = 5;

// ---- El bondi --------------------------------------------------------------------------

export const LARGO_BONDI = 120;
export const ALTO_BONDI = 46;
const VEL_BONDI_MAX = 170;
const CUADROS_ARRANQUE = 34;

/** Las cajas de cada bicho: ancho y alto, en px. */
const CAJA: Readonly<Record<TipoBicho, readonly [number, number]>> = {
  birra: [8, 12],
  faso: [12, 8],
  gualicho: [10, 12],
  naipe: [10, 13],
  rata: [13, 7],
  perro: [18, 12],
  paloma: [12, 8],
  maceta: [10, 10],
  vidrios: [12, 4],
  rayo: [8, 0],
  linyera: [28, 22],
};

export function cajaDe(tipo: TipoBicho): readonly [number, number] {
  return CAJA[tipo];
}

const VEL_RATA = 26;
const VEL_PERRO = 50;
const VEL_AMOR = 58;
/** Hasta dónde se mueve lo que no está cerca: más lejos, el bicho espera quieto. */
const RADIO_DESPIERTO = 230;

/** El ciclo de un rayo, en cuadros: callado, avisa, cae. */
export const RAYO_CICLO = 210;
export const RAYO_AVISO = 66;
export const RAYO_CAE = 16;

/** El ciclo del viento, en cuadros: calma, avisa, sopla. Una ráfaga en contra y la otra a favor. */
export const VIENTO_CICLO = 420;
export const VIENTO_AVISO = 60;
export const VIENTO_SOPLA = 120;
/** Lo que la ráfaga lo corre en el aire, en px/s. En el piso, apenas lo frena o lo apura. */
const VIENTO_AIRE = 26;
const VIENTO_PISO = 8;

// ---- Leer el nivel ---------------------------------------------------------------------

export function celda(n: Nivel, col: number, fila: number): number {
  if (col < 0 || col >= n.columnas) return SOLIDO; // los costados del nivel son pared
  if (fila < 0 || fila >= FILAS) return AIRE;
  return n.celdas[fila * n.columnas + col]!;
}

export function pielDe(n: Nivel, col: number, fila: number): string {
  if (col < 0 || col >= n.columnas || fila < 0 || fila >= FILAS) return '.';
  return n.piel[fila]![col]!;
}

/** En qué fase del ciclo está un rayo: `0` callado, `1` avisa, `2` cae. */
export function faseDelRayo(b: Bicho, cuadro: number): 0 | 1 | 2 {
  const t = (cuadro + b.dato) % RAYO_CICLO;
  if (t >= RAYO_CICLO - RAYO_CAE) return 2;
  if (t >= RAYO_CICLO - RAYO_CAE - RAYO_AVISO) return 1;
  return 0;
}

/**
 * El viento de este cuadro. `fase`: `0` calma, `1` avisa, `2` sopla. `sentido` es para dónde va
 * (`-1` en contra, `1` a favor). Sale de la cuenta de cuadros, como los rayos: se puede aprender.
 */
export function vientoEn(clima: Clima, cuadro: number): { readonly fase: 0 | 1 | 2; readonly sentido: 1 | -1 } {
  const sentido = Math.floor(cuadro / VIENTO_CICLO) % 2 === 0 ? -1 : 1;
  if (clima !== 'viento') return { fase: 0, sentido };
  const t = cuadro % VIENTO_CICLO;
  if (t >= VIENTO_CICLO - VIENTO_SOPLA) return { fase: 2, sentido };
  if (t >= VIENTO_CICLO - VIENTO_SOPLA - VIENTO_AVISO) return { fase: 1, sentido };
  return { fase: 0, sentido };
}

// ---- Armar el mundo --------------------------------------------------------------------

function sembrar(n: Nivel): Bicho[] {
  return n.semillas.map((s) => {
    const [w, h] = CAJA[s.tipo];
    const x = s.cx - w / 2;
    const y = s.tipo === 'rayo' ? 0 : s.base - h;
    let vx = 0;
    if (s.tipo === 'rata') vx = -VEL_RATA;
    if (s.tipo === 'perro') vx = -VEL_PERRO;
    // El rayo guarda en `dato` su desfase: cada columna cae a su tiempo.
    const dato = s.tipo === 'rayo' ? Math.round(s.cx * 1.7) % RAYO_CICLO : s.dato;
    return { tipo: s.tipo, x, y, vx, vy: 0, vivo: true, estado: 0, reloj: 0, x0: x, y0: y, dato };
  });
}

function zumbaEn(x: number, y: number): Zumba {
  return {
    x,
    y,
    vx: 0,
    vy: 0,
    enPiso: false,
    mira: 1,
    coyote: 0,
    pedido: 0,
    saltoAntes: false,
    intocable: 0,
    flota: 0,
    gualicho: 0,
  };
}

export function crearMundo(nivel: Nivel, trae: { vidas?: number; puntos?: number; birras?: number } = {}): Mundo {
  return {
    nivel,
    cuadro: 0,
    fase: 'jugando',
    pausa: 0,
    zumba: zumbaEn(nivel.inicio.x, nivel.inicio.y),
    bichos: sembrar(nivel),
    bondi: { x: nivel.paradaX, vx: 0, estado: 'espera', reloj: 0 },
    amor: { activo: false, x: 0, y: 0 },
    vidas: trae.vidas ?? VIDAS_INICIALES,
    puntos: trae.puntos ?? 0,
    birras: trae.birras ?? 0,
    naipes: [false, false, false, false, false],
    reloj: nivel.segundos * CUADROS,
    control: { x: nivel.inicio.x, y: nivel.inicio.y },
    enTecho: false,
    premioReloj: 0,
    eventos: [],
  };
}

/** Una copia que se puede jugar aparte sin tocar la original: es lo que usa el piloto. */
export function clonar(m: Mundo): Mundo {
  return {
    nivel: m.nivel,
    cuadro: m.cuadro,
    fase: m.fase,
    pausa: m.pausa,
    zumba: { ...m.zumba },
    bichos: m.bichos.map((b) => ({ ...b })),
    bondi: { ...m.bondi },
    amor: { ...m.amor },
    vidas: m.vidas,
    puntos: m.puntos,
    birras: m.birras,
    naipes: m.naipes.slice(),
    reloj: m.reloj,
    control: { ...m.control },
    enTecho: m.enTecho,
    premioReloj: m.premioReloj,
    eventos: [],
  };
}

// ---- Chocar contra la vereda -----------------------------------------------------------

function tocaSolido(n: Nivel, x: number, y: number, w: number, h: number): boolean {
  const c0 = Math.floor(x / TILE);
  const c1 = Math.floor((x + w - 0.001) / TILE);
  const f0 = Math.floor(y / TILE);
  const f1 = Math.floor((y + h - 0.001) / TILE);
  for (let f = f0; f <= f1; f++) for (let c = c0; c <= c1; c++) if (celda(n, c, f) === SOLIDO) return true;
  return false;
}

/** La piel de lo que hay justo debajo de los pies, si pisa algo: `'.'` si está en el aire. */
function pielBajoLosPies(n: Nivel, z: Zumba): string {
  const fila = Math.floor((z.y + ALTO_ZUMBA + 1) / TILE);
  const c0 = Math.floor(z.x / TILE);
  const c1 = Math.floor((z.x + ANCHO_ZUMBA - 0.001) / TILE);
  const medio = Math.floor((z.x + ANCHO_ZUMBA / 2) / TILE);
  for (const c of [medio, c0, c1]) if (celda(n, c, fila) !== AIRE) return pielDe(n, c, fila);
  return '.';
}

function moverZumba(m: Mundo, mando: Mando): void {
  const n = m.nivel;
  const z = m.zumba;
  const bajo = z.enPiso ? pielBajoLosPies(n, z) : '.';
  const charco = bajo === '~';

  // Para los costados.
  const quiere = (mando.derecha ? 1 : 0) - (mando.izquierda ? 1 : 0);
  const acel = !z.enPiso ? ACEL_AIRE : charco ? ACEL_CHARCO : ACEL;
  const freno = !z.enPiso ? 0 : charco ? FRENO_CHARCO : FRENO;
  if (quiere !== 0) {
    z.vx += quiere * acel * DT;
    // Dar vuelta en el piso frena además de acelerar: no patina salvo en el charco.
    if (z.enPiso && !charco && Math.sign(z.vx) !== quiere) z.vx += quiere * freno * DT;
    z.mira = quiere as 1 | -1;
  } else if (z.vx !== 0) {
    const baja = freno * DT;
    z.vx = Math.abs(z.vx) <= baja ? 0 : z.vx - Math.sign(z.vx) * baja;
  }
  if (z.vx > VEL_MAX) z.vx = VEL_MAX;
  if (z.vx < -VEL_MAX) z.vx = -VEL_MAX;

  // El salto: se pide un rato antes y vale un rato después del borde.
  if (mando.salto && !z.saltoAntes) z.pedido = PEDIDO;
  else if (z.pedido > 0) z.pedido--;
  z.saltoAntes = mando.salto;
  if (z.enPiso) z.coyote = COYOTE;
  else if (z.coyote > 0) z.coyote--;
  if (z.pedido > 0 && z.coyote > 0) {
    z.vy = -SALTO;
    z.pedido = 0;
    z.coyote = 0;
    z.enPiso = false;
    m.eventos.push('salto');
  }

  // La gravedad: sube liviano si sostiene, corta en seco si suelta.
  if (z.vy < 0) z.vy += (mando.salto ? GRAVEDAD_SUBE : GRAVEDAD_CORTA) * DT;
  else z.vy += GRAVEDAD_CAE * DT;
  const tope = z.flota > 0 ? CAIDA_FASO : CAIDA_MAX;
  if (z.vy > tope) z.vy = tope;

  // Primero de costado.
  // Parado no lo corre nadie: el viento se siente en el salto, y en el piso solo si camina.
  const viento = vientoEn(n.clima, m.cuadro);
  const sopla = viento.fase !== 2 ? 0 : viento.sentido * (!z.enPiso ? VIENTO_AIRE : z.vx !== 0 ? VIENTO_PISO : 0);
  const vx = z.vx + sopla;
  let nx = z.x + vx * DT;
  if (tocaSolido(n, nx, z.y, ANCHO_ZUMBA, ALTO_ZUMBA)) {
    if (vx > 0) nx = Math.floor((nx + ANCHO_ZUMBA) / TILE) * TILE - ANCHO_ZUMBA;
    else if (vx < 0) nx = Math.floor(nx / TILE) * TILE + TILE;
    if (tocaSolido(n, nx, z.y, ANCHO_ZUMBA, ALTO_ZUMBA)) nx = z.x;
    z.vx = 0;
  }
  z.x = nx;

  // Después para arriba o para abajo.
  const piesAntes = z.y + ALTO_ZUMBA;
  let ny = z.y + z.vy * DT;
  z.enPiso = false;
  if (z.vy < 0) {
    if (tocaSolido(n, z.x, ny, ANCHO_ZUMBA, ALTO_ZUMBA)) {
      ny = Math.floor(ny / TILE) * TILE + TILE;
      z.vy = 0;
    }
  } else {
    const pies = ny + ALTO_ZUMBA;
    const fila = Math.floor((pies - 0.001) / TILE);
    const techoDeLaFila = fila * TILE;
    const c0 = Math.floor(z.x / TILE);
    const c1 = Math.floor((z.x + ANCHO_ZUMBA - 0.001) / TILE);
    let apoya = false;
    let rebota = false;
    for (let c = c0; c <= c1; c++) {
      const tipo = celda(n, c, fila);
      if (tipo === SOLIDO) apoya = true;
      // El pasante sostiene solo si venía de arriba.
      else if (tipo === PASANTE && piesAntes <= techoDeLaFila + 0.5) {
        apoya = true;
        if (REBOTAN.includes(pielDe(n, c, fila))) rebota = true;
      }
    }
    if (apoya) {
      ny = techoDeLaFila - ALTO_ZUMBA;
      if (rebota && z.vy > 60) {
        // El toldo devuelve: el barrio entero es una cama elástica.
        z.vy = -(mando.salto ? REBOTE_TOLDO : REBOTE_TOLDO_SUAVE);
        m.eventos.push('rebote');
      } else {
        z.vy = 0;
        z.enPiso = true;
      }
    }
  }
  z.y = ny;

  if (z.intocable > 0) z.intocable--;
  if (z.flota > 0) z.flota--;
  if (z.gualicho > 0) z.gualicho--;
}

// ---- Los bichos ------------------------------------------------------------------------

function caminar(n: Nivel, b: Bicho, w: number, h: number): void {
  const nx = b.x + b.vx * DT;
  const frente = b.vx > 0 ? nx + w : nx;
  const col = Math.floor(frente / TILE);
  const filaCuerpo = Math.floor((b.y + h - 1) / TILE);
  const filaPiso = Math.floor((b.y + h + 1) / TILE);
  const pared = celda(n, col, filaCuerpo) === SOLIDO;
  const sinPiso = celda(n, col, filaPiso) === AIRE;
  if (pared || sinPiso) b.vx = -b.vx;
  else b.x = nx;
}

function seSolapan(ax: number, ay: number, aw: number, ah: number, bx: number, by: number, bw: number, bh: number): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function golpear(m: Mundo, evento: Evento = 'golpe'): void {
  if (m.fase !== 'jugando') return;
  m.fase = 'golpeado';
  m.pausa = 0;
  m.vidas--;
  m.zumba.vx = 0;
  m.zumba.vy = -230;
  m.zumba.flota = 0;
  m.zumba.gualicho = 0;
  m.eventos.push(evento);
}

function sumarVida(m: Mundo): void {
  if (m.vidas < VIDAS_MAX) m.vidas++;
}

function moverBichos(m: Mundo, piesAntes: number): void {
  const n = m.nivel;
  const z = m.zumba;
  const cxZ = z.x + ANCHO_ZUMBA / 2;

  for (const b of m.bichos) {
    if (!b.vivo) continue;
    const [w, h] = CAJA[b.tipo];
    const lejos = Math.abs(b.x + w / 2 - cxZ) > RADIO_DESPIERTO;

    // -- Cada uno hace lo suyo.
    if (b.tipo === 'rata' && !lejos) caminar(n, b, w, h);
    else if (b.tipo === 'perro' && !lejos) {
      if (b.estado === 1) {
        if (--b.reloj <= 0) b.estado = 0;
      } else caminar(n, b, w, h);
    } else if (b.tipo === 'paloma') {
      // Va y viene por el aire, sola: no mira a nadie. Sale de la cuenta de cuadros.
      const antes = b.x;
      b.x = b.x0 + Math.sin(m.cuadro * 0.021 + b.x0) * 42;
      b.y = b.y0 + Math.sin(m.cuadro * 0.083 + b.x0) * 7;
      b.vx = b.x - antes;
    } else if (b.tipo === 'maceta') {
      if (b.estado === 0) {
        if (!lejos && Math.abs(b.x + w / 2 - cxZ) < 26 && z.y > b.y) {
          b.estado = 1;
          b.reloj = 22;
        }
      } else if (b.estado === 1) {
        if (--b.reloj <= 0) {
          b.estado = 2;
          m.eventos.push('maceta');
        }
      } else if (b.estado === 2) {
        b.vy = Math.min(b.vy + GRAVEDAD_CAE * DT, CAIDA_MAX);
        b.y += b.vy * DT;
        if (tocaSolido(n, b.x, b.y, w, h) || b.y > ALTO) b.vivo = false;
      }
    }

    if (m.fase !== 'jugando') continue;

    // -- Y después se cruza con el Zumba.
    if (b.tipo === 'rayo') {
      if (faseDelRayo(b, m.cuadro) !== 2) continue;
      if (faseDelRayo(b, m.cuadro - 1) !== 2 && !lejos) m.eventos.push('rayo');
      // Cae desde el cielo hasta lo primero firme que encuentra.
      const col = Math.floor((b.x + w / 2) / TILE);
      let fila = 0;
      while (fila < FILAS && celda(n, col, fila) !== SOLIDO) fila++;
      const toca = seSolapan(z.x, z.y, ANCHO_ZUMBA, ALTO_ZUMBA, b.x, 0, w, fila * TILE);
      if (toca && z.intocable === 0 && z.gualicho === 0) golpear(m);
      continue;
    }

    if (!seSolapan(z.x, z.y, ANCHO_ZUMBA, ALTO_ZUMBA, b.x, b.y, w, h)) continue;

    switch (b.tipo) {
      case 'birra':
        b.vivo = false;
        m.birras++;
        m.puntos += PUNTOS.birra;
        m.eventos.push('birra');
        break;
      case 'faso':
        b.vivo = false;
        z.flota = CUADROS_FASO;
        m.eventos.push('faso');
        break;
      case 'gualicho':
        b.vivo = false;
        z.gualicho = CUADROS_GUALICHO;
        m.eventos.push('gualicho');
        break;
      case 'naipe':
        b.vivo = false;
        m.naipes[b.dato] = true;
        m.puntos += PUNTOS.naipe;
        if (m.naipes.every(Boolean)) {
          m.puntos += PUNTOS.full;
          sumarVida(m);
          m.eventos.push('full');
        } else m.eventos.push('naipe');
        break;
      case 'linyera':
        // El fueguito: acá vuelve si lo tocan. No se gasta y no cobra nada.
        if (b.estado === 0) {
          b.estado = 1;
          m.control = { x: b.x + w / 2 - ANCHO_ZUMBA / 2, y: b.y + h - ALTO_ZUMBA };
          m.eventos.push('fueguito');
        }
        break;
      case 'vidrios':
        if (z.intocable === 0 && z.gualicho === 0) golpear(m);
        break;
      case 'maceta':
        if (b.estado !== 2) break;
        if (z.gualicho > 0) b.vivo = false;
        else if (z.intocable === 0) golpear(m);
        break;
      case 'rata':
      case 'paloma':
      case 'perro': {
        if (b.tipo === 'perro' && b.estado === 1) break; // sentado no muerde
        const desdeArriba = z.vy > 0 && piesAntes <= b.y + 5;
        if (desdeArriba) {
          z.vy = -(z.saltoAntes ? REBOTE_PISA_ALTO : REBOTE_PISA);
          z.enPiso = false;
          if (b.tipo === 'perro') {
            // Al perro no se lo pisa: se le rebota en el lomo y se queda sentado un rato.
            b.estado = 1;
            b.reloj = 70;
            m.eventos.push('ladra');
          } else {
            b.vivo = false;
            m.puntos += b.tipo === 'rata' ? PUNTOS.rata : PUNTOS.paloma;
            m.eventos.push('pisa');
          }
        } else if (z.gualicho > 0) {
          if (b.tipo === 'perro') {
            b.estado = 1;
            b.reloj = 90;
          } else b.vivo = false;
          m.puntos += PUNTOS.arrollado;
          m.eventos.push('pisa');
        } else if (z.intocable === 0) golpear(m);
        break;
      }
    }
  }
}

// ---- El amor, que lo alcanza -----------------------------------------------------------

function moverAmor(m: Mundo): void {
  const z = m.zumba;
  if (!m.amor.activo) {
    if (m.reloj > 0) {
      m.reloj--;
      return;
    }
    m.amor.activo = true;
    m.amor.x = z.x - 150;
    m.amor.y = Math.max(8, z.y - 40);
    m.eventos.push('amor');
    return;
  }
  const dx = z.x + ANCHO_ZUMBA / 2 - (m.amor.x + 7);
  const dy = z.y + ALTO_ZUMBA / 2 - (m.amor.y + 6);
  const d = Math.hypot(dx, dy) || 1;
  m.amor.x += (dx / d) * VEL_AMOR * DT;
  m.amor.y += (dy / d) * VEL_AMOR * DT;
  // El amor no se pisa y el gualicho no lo espanta: de eso se raja, nada más.
  if (z.intocable === 0 && seSolapan(z.x, z.y, ANCHO_ZUMBA, ALTO_ZUMBA, m.amor.x + 2, m.amor.y + 2, 10, 8)) golpear(m);
}

// ---- El bondi --------------------------------------------------------------------------

/** La caja del pasamanos de atrás: de ahí se cuelga. */
export function agarreDelBondi(m: Mundo): { x: number; y: number; w: number; h: number } {
  return { x: m.bondi.x - 6, y: m.nivel.pisoBondi - 48, w: 13, h: 24 };
}

/** La y del techo del bondi. */
export function techoDelBondi(m: Mundo): number {
  return m.nivel.pisoBondi - ALTO_BONDI;
}

function moverBondi(m: Mundo, piesAntes: number): void {
  const n = m.nivel;
  const z = m.zumba;
  const b = m.bondi;
  if (b.estado === 'espera') {
    if (m.fase === 'jugando' && z.x + ANCHO_ZUMBA > n.paradaX - n.aviso) {
      b.estado = 'arranca';
      b.reloj = CUADROS_ARRANQUE;
      m.eventos.push('bocina');
    }
  } else if (b.estado === 'arranca') {
    if (--b.reloj <= 0) b.estado = 'rueda';
  } else if (b.estado === 'rueda') {
    b.vx = Math.min(b.vx + n.empuje * DT, VEL_BONDI_MAX);
    b.x += b.vx * DT;
    if (m.fase === 'jugando' && b.x > n.columnas * TILE + 24) {
      // Se fue sin él. Es el último: no pasa otro.
      b.estado = 'seFue';
      golpear(m, 'seFue');
    }
  }

  if (m.fase === 'jugando' && b.estado !== 'seFue') {
    const a = agarreDelBondi(m);
    const techo = techoDelBondi(m);
    const pies = z.y + ALTO_ZUMBA;
    const cx = z.x + ANCHO_ZUMBA / 2;
    const caeAlTecho = z.vy > 0 && piesAntes <= techo + 1 && pies >= techo && cx > b.x + 2 && cx < b.x + LARGO_BONDI - 6;
    if (caeAlTecho) colgarse(m, true);
    else if (seSolapan(z.x, z.y, ANCHO_ZUMBA, ALTO_ZUMBA, a.x, a.y, a.w, a.h)) colgarse(m, false);
  }

  if (m.fase === 'colgado') {
    // Ya va con el bondi: lo que se mueve es el bondi.
    if (b.estado !== 'rueda') {
      b.estado = 'rueda';
      m.eventos.push('bocina');
    }
    if (m.enTecho) z.y = techoDelBondi(m) - ALTO_ZUMBA;
    else {
      z.x = b.x - ANCHO_ZUMBA + 1;
      z.y = n.pisoBondi - 40;
    }
    if (m.enTecho) z.x += b.vx * DT;
    z.vx = 0;
    z.vy = 0;
    if (++m.pausa >= CUADROS_COLGADO) m.fase = 'pasado';
  }
}

function colgarse(m: Mundo, enTecho: boolean): void {
  m.fase = 'colgado';
  m.pausa = 0;
  m.enTecho = enTecho;
  m.zumba.mira = 1;
  m.zumba.enPiso = enTecho;
  m.amor.activo = false;
  const segundos = Math.ceil(m.reloj / CUADROS);
  m.premioReloj = segundos * PUNTOS.segundo;
  m.puntos += (enTecho ? PUNTOS.techo : PUNTOS.colgado) + m.premioReloj;
  m.eventos.push(enTecho ? 'techo' : 'colgado');
}

// ---- Volver al fueguito ----------------------------------------------------------------

function volver(m: Mundo): void {
  const n = m.nivel;
  m.zumba = zumbaEn(m.control.x, m.control.y);
  m.zumba.intocable = CUADROS_INTOCABLE;
  // Los bichos vuelven a su lugar; lo que ya se juntó, se queda juntado.
  const frescos = sembrar(n);
  m.bichos = m.bichos.map((viejo, i) => {
    const nuevo = frescos[i]!;
    const seJunta = viejo.tipo === 'birra' || viejo.tipo === 'faso' || viejo.tipo === 'gualicho' || viejo.tipo === 'naipe';
    if (seJunta) return viejo;
    if (viejo.tipo === 'linyera') return viejo;
    return nuevo;
  });
  m.bondi = { x: n.paradaX, vx: 0, estado: 'espera', reloj: 0 };
  m.amor.activo = false;
  m.reloj = Math.max(m.reloj, 45 * CUADROS);
  m.fase = 'jugando';
  m.pausa = 0;
}

// ---- Un cuadro -------------------------------------------------------------------------

/** Juega un sexagésimo de segundo. Cambia el mundo que recibe. */
export function avanzar(m: Mundo, mando: Readonly<Mando>): void {
  m.eventos.length = 0;
  if (m.fase === 'pasado' || m.fase === 'terminado') return;
  m.cuadro++;

  if (m.fase === 'golpeado') {
    // El salto del golpe: sube, cae, y se va por abajo de la pantalla. Nada lo frena.
    const z = m.zumba;
    z.vy = Math.min(z.vy + GRAVEDAD_CAE * DT, CAIDA_MAX);
    z.y += z.vy * DT;
    moverBichos(m, 0);
    if (m.bondi.estado === 'rueda') {
      m.bondi.vx = Math.min(m.bondi.vx + m.nivel.empuje * DT, VEL_BONDI_MAX);
      m.bondi.x += m.bondi.vx * DT;
    }
    if (++m.pausa >= CUADROS_GOLPE) {
      if (m.vidas <= 0) m.fase = 'terminado';
      else volver(m);
    }
    return;
  }

  if (m.fase === 'colgado') {
    moverBichos(m, 0);
    moverBondi(m, 0);
    return;
  }

  const piesAntes = m.zumba.y + ALTO_ZUMBA;
  moverZumba(m, mando);
  // Se cayó a un pozo: la obra no tiene fondo.
  if (m.zumba.y > ALTO + 24) {
    golpear(m, 'pozo');
    m.zumba.vy = 0;
    return;
  }
  if (vientoEn(m.nivel.clima, m.cuadro).fase === 1 && vientoEn(m.nivel.clima, m.cuadro - 1).fase === 0) m.eventos.push('viento');
  moverBichos(m, piesAntes);
  if (m.fase === 'jugando') moverAmor(m);
  moverBondi(m, piesAntes);
}

/**
 * Lo que la isla llama con el tiempo real: junta lo que pasó y juega cuadros enteros, con
 * tope de tres por llamada (una pestaña que vuelve de estar escondida no adelanta la partida).
 * Devuelve lo que sobró del tiempo y todos los eventos de los cuadros jugados.
 */
export function jugarTiempo(
  m: Mundo,
  mando: Readonly<Mando>,
  sobra: number,
  dt: number,
): { sobra: number; eventos: Evento[] } {
  let resto = sobra + Math.max(0, dt);
  const eventos: Evento[] = [];
  let jugados = 0;
  while (resto >= DT && jugados < 3) {
    avanzar(m, mando);
    for (const e of m.eventos) eventos.push(e);
    resto -= DT;
    jugados++;
  }
  if (resto >= DT) resto = 0;
  return { sobra: resto, eventos };
}

/** Los segundos que le quedan al reloj, redondeados para arriba. */
export function segundosQueQuedan(m: Mundo): number {
  return Math.ceil(m.reloj / CUADROS);
}
