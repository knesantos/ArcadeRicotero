/**
 * El mundo de "Alien Duce invaders" (`D-96`, `US-13`): las reglas del juego, y nada más.
 *
 * Es el molde de `D-94`: **puro, de paso fijo y sin azar suelto**. No sabe de DOM, de canvas
 * ni de sonido; recibe un mando por cuadro (`avanzar`) y deja anotado lo que pasó en
 * `eventos`, para que la isla lo pinte y lo haga sonar. El azar que hay —qué bicho tira, cuál
 * se tira en picada— sale de una semilla guardada en el mismo mundo, así que una partida
 * jugada con las mismas teclas sale siempre igual. Eso es lo que deja que el piloto
 * (`piloto.ts`) la juegue en los tests (`BR-45`).
 *
 * **Lo que cambia de oleada a oleada no está acá**: está en `src/data/invaders.json`
 * (`BR-42`, la curva vive en datos). Acá están las reglas que no cambian: un tiro tuyo en
 * pantalla por vez, la formación que marcha de a pasos y baja cuando toca un borde, tres
 * naves, y que se pierde de una si un bicho llega a la altura de la nave (`BR-43`).
 *
 * **La racha** (`D-96`, enmienda del 2026-12-19): cada bicho que bajás sin errar un tiro suma
 * uno, y a los 5, 12 y 24 seguidos cada bicho vale el doble, el triple y el cuádruple. Un tiro
 * que se va por arriba, o una nave rota, la corta. Es lo que hace que soltar el dedo y guardarse
 * el tiro (`UX-41` §1) sea una decisión.
 *
 * **El jefe** (`D-96`, enmienda del 2026-12-21): limpia la séptima, viene el último bondi, grande,
 * con el Zumba colgado del estribo. La chapa se come los tiros; el que duele es el Zumba. Baja un
 * poco cada vez que toca un borde, así que también se puede perder por invasión. Lo que cambia de
 * tramo en tramo está en `invaders.json` (`jefe`).
 *
 * **Las paradas y el bondi que pasa** (`D-96`, enmienda del 2026-12-21, ronda 3): en la vereda hay
 * dos paradas que se comen las balas de los dos lados y no se arreglan en toda la partida. Y una
 * vez por oleada el último bondi cruza el cielo: pegarle paga y lo deja golpeado para la final.
 *
 * Las medidas son las de `UX-41` §2: un área de 160 × 208 nativos, celdas de 16.
 */

export const ANCHO = 160;
export const ALTO = 208;
export const CELDA = 16;
export const CUADROS = 60;
export const DT = 1 / CUADROS;

/** La fila de la nave es la 11 de 13 (`UX-41` §2): la nave está a esta altura. */
export const NAVE_Y = 10 * CELDA + 2;
export const ANCHO_NAVE = 16;
export const ALTO_NAVE = 12;
/** Un bicho que llega acá ya está en la fila de la nave: se perdió (`BR-43`). */
export const LINEA_INVASION = 10 * CELDA;
/** La vereda: los tiros de los bichos se apagan contra ella. */
export const VEREDA = 11 * CELDA;

/** Lo que el bicho ocupa adentro de su celda de 16 (`UX-41` §4: figura de 14 × 12). */
export const ANCHO_BICHO = 14;
export const ALTO_BICHO = 12;

/** Píxeles por cuadro: la nave, tu tiro. */
export const VEL_NAVE = 1.6;
export const VEL_TIRO = 4;

export const VIDAS = 3;
/** Lo que vale cada nave que sobra cuando cae el jefe (`BR-41`). */
export const BONO_POR_NAVE = 1000;

/** Cuántos seguidos hacen falta para que cada bicho valga ×2, ×3 y ×4. */
export const ESCALONES_DE_RACHA = [5, 12, 24] as const;

/** Por cuánto se multiplica lo que vale un bicho con esta racha. */
export function multiplicador(racha: number): number {
  return 1 + ESCALONES_DE_RACHA.filter((n) => racha >= n).length;
}

/** La ráfaga: cuántas balas y cada cuántos cuadros. */
export const RAFAGA = { balas: 3, cada: 9 } as const;
/** El tiro que se mece: cuánto se abre a cada lado, y qué tan rápido va y viene. */
const MECIDA = { ancho: 9, giro: 0.085 } as const;

/** El bondi del jefe, sin contar al que cuelga. */
export const ANCHO_JEFE = 64;
export const ALTO_JEFE = 28;
/** El Zumba grande: cuelga de un estribo, y las piernas pasan por abajo del bondi. */
export const ANCHO_ZUMBA = 14;
export const ALTO_ZUMBA = 24;
/** Cuánto más abajo que el techo del bondi arranca el Zumba. */
export const CUELGA = 15;
/** Los dos estribos, desde el costado izquierdo: son simétricos, así el bondi puede dar la vuelta. */
export const ESTRIBOS = [7, ANCHO_JEFE - ANCHO_ZUMBA - 7] as const;
/** Cuántos cuadros prende las luces del techo antes de atacar: es el aviso. */
export const AVISO_JEFE = 26;

/** Las paradas: de 20 × 12, entre la nave y los bichos. Se rompen de a pedazos de 2 × 2. */
export const ANCHO_PARADA = 20;
export const ALTO_PARADA = 12;
export const PARADA_Y = 9 * CELDA;
/** La de ida y la de vuelta. El medio queda libre: la nave arranca ahí y su primer tiro no da en una. */
export const PARADAS_X = [30, 110] as const;
export const PEDAZO = 2;
const COLUMNAS_PARADA = ANCHO_PARADA / PEDAZO;
const FILAS_PARADA = ALTO_PARADA / PEDAZO;
/** Los pedazos que tiene una parada entera: abajo quedan solo los dos postes. */
export const PARADA_ENTERA: readonly boolean[] = Array.from(
  { length: COLUMNAS_PARADA * FILAS_PARADA },
  (_, i) => i < COLUMNAS_PARADA * (FILAS_PARADA - 1) || i % COLUMNAS_PARADA < 2 || i % COLUMNAS_PARADA >= COLUMNAS_PARADA - 2,
);

/** El último bondi cuando pasa de lejos, por arriba de la formación. */
export const ANCHO_PASA = 28;
export const ALTO_PASA = 11;
export const PASA_Y = 5;
/** Cuántas veces más rápido se va cuando le diste. */
const HUYE = 3;

/** Cuántos cuadros dura cada espera. */
export const ESPERA = {
  /** La nave rota: el juego se congela (`UX-41` §3.4, ~0,8 s). */
  golpe: 48,
  /** Lo que la nave parpadea al volver, sin poder tirar ni ser tocada (~2 s). */
  gracia: 120,
  /** Entre oleada y oleada, con el cielo vacío y el rótulo a la vista. */
  cambio: 56,
  /** La formación que entra por los costados. Con el cambio, suma ~1,6 s. */
  entrada: 40,
  /** Un bicho llegó abajo: el último cuadro queda quieto un segundo. */
  invasion: 60,
  /** El jefe se viene abajo a los estallidos, y la tarjeta viene después. */
  cierre: 110,
  /** Lo que dura la explosión de un bicho, en cuadros. */
  estallido: 14,
} as const;

// ---- La curva: lo que vive en `invaders.json` --------------------------------------------

export type Movimiento = 'fila' | 'ola' | 'vaiven' | 'picada';
/** `rafaga`: tres balas seguidas de la misma columna. `mecido`: baja yendo de lado a lado. */
export type Tiro = 'zigzag' | 'recto' | 'lento' | 'rafaga' | 'mecido';
/** El paisaje del fondo, uno por tema (`escenas.ts`). */
export type Escena = 'teles' | 'antenas' | 'arbol' | 'bloques' | 'mar' | 'nieve' | 'alba';

export interface FilaDeOleada {
  /** La figura de `figuras.ts`: el `id` del bicho, con `:arriba` si es la variante. */
  readonly figura: string;
  readonly mueve: Movimiento;
  readonly tira: Tiro;
}

export interface Oleada {
  readonly tema: string;
  readonly escena: Escena;
  readonly columnas: number;
  /** A qué altura arranca la formación. */
  readonly arriba: number;
  /** Cuadros entre paso y paso con la formación entera, y con el último que queda. */
  readonly intervalo: number;
  readonly intervaloMin: number;
  /** Cuánto se corre la formación en cada paso, y cuánto baja al tocar un borde. */
  readonly paso: number;
  readonly baja: number;
  /** Cuadros entre tiro y tiro de los bichos, en promedio. */
  readonly cadencia: number;
  /** Cuánto más rápido van sus tiros y sus picadas que los de la primera. */
  readonly apuro: number;
  readonly maxTiros: number;
  /** Lo que vale un bicho de la fila de abajo; cada fila de arriba vale uno más. */
  readonly valor: number;
  /** Cada cuántos cuadros se larga uno en picada, si alguna fila pica. 0: ninguno. */
  readonly picada: number;
  /** A los cuántos cuadros de juego pasa el último bondi por arriba. 0: no pasa. */
  readonly pasa: number;
  readonly filas: readonly FilaDeOleada[];
}

/** `abanico`: balas abiertas, la del medio a la nave. `rafaga`: tres del Zumba. `suelta`: un zumba en picada. */
export type Ataque = 'abanico' | 'rafaga' | 'suelta';

/** Un tramo de la vida del jefe: se reparten la vida en partes iguales. */
export interface TramoDeJefe {
  /** Píxeles por cuadro, de lado a lado. */
  readonly velocidad: number;
  /** Cuadros entre ataque y ataque. */
  readonly cadencia: number;
  /** Cada cuántos cuadros el Zumba se pasa al otro estribo. 0: se queda. */
  readonly cambia: number;
  /** Cuántas balas abre el abanico. */
  readonly balas: number;
  /** Los ataques, que van en este orden y vuelven a empezar. */
  readonly ataques: readonly Ataque[];
}

export interface CurvaDelJefe {
  readonly vida: number;
  /** Lo que vale cada golpe, antes de la racha, y lo que vale bajarlo. */
  readonly valor: number;
  readonly premio: number;
  readonly arriba: number;
  /** Cuánto baja cada vez que toca un borde. */
  readonly baja: number;
  readonly apuro: number;
  readonly tramos: readonly TramoDeJefe[];
}

/** El último bondi cuando pasa de lejos, una vez por oleada. */
export interface CurvaDelBondi {
  /** Lo que vale darle, antes de la racha. */
  readonly valor: number;
  /** Píxeles por cuadro. */
  readonly velocidad: number;
  /** Con cuánta vida de menos llega a la final por cada vez que le diste. */
  readonly abolla: number;
}

export interface Curva {
  readonly juego: 'invaders';
  readonly version: number;
  readonly tema: string;
  /** Qué tramo del tema entero suena durante la partida, en segundos del archivo (`D-96` punto 2). */
  readonly suena: { readonly desdeSeg: number; readonly hastaSeg: number; readonly vuelve: boolean };
  readonly tiros: Readonly<Record<Tiro, number>>;
  readonly oleadas: readonly Oleada[];
  readonly bondi: CurvaDelBondi;
  readonly jefe: CurvaDelJefe;
}

// ---- El estado -----------------------------------------------------------------------------

export interface Mando {
  izquierda: boolean;
  derecha: boolean;
  disparo: boolean;
  /**
   * Adónde quiere ir el centro de la nave, si la mueve un dedo (`UX-41` §1: la tira es
   * relativa, la isla convierte el arrastre en un punto). Manda sobre las flechas. La nave
   * va a su velocidad: el dedo puede ir más rápido, la nave no se teletransporta.
   */
  hacia: number | null;
}

export const MANDO_SUELTO: Readonly<Mando> = { izquierda: false, derecha: false, disparo: false, hacia: null };

export interface Bicho {
  readonly fila: number;
  readonly col: number;
  vivo: boolean;
  /** Dónde va, si se largó en picada; `null` si está en la formación. */
  pica: { x: number; y: number } | null;
}

export interface TiroDeBicho {
  x: number;
  /** De dónde salió: el tiro que se mece va y viene alrededor de acá. */
  readonly x0: number;
  edad: number;
  y: number;
  readonly vel: number;
  readonly clase: Tiro;
  /** Lo que se abre por cuadro, si salió de un abanico. */
  readonly abre?: number;
}

export interface Jefe {
  /** La esquina de arriba a la izquierda del bondi. */
  x: number;
  y: number;
  dir: 1 | -1;
  vida: number;
  /** El estribo del que cuelga, y dónde está el Zumba contra el bondi mientras se pasa. */
  estribo: 0 | 1;
  cuelgaX: number;
  cambiaReloj: number;
  ataqueReloj: number;
  /** Cuántos ataques lleva en este tramo: dice cuál toca. */
  turno: number;
  rafaga: { quedan: number; reloj: number } | null;
  /** Cuadros que faltan para poder mostrar otro golpe: el Zumba se aclara tres veces por segundo, no más. */
  tocado: number;
}

export interface Estallido {
  readonly x: number;
  readonly y: number;
  readonly figura: string;
  /** Por cuánto valía cuando cayó: con más racha, más chispas. */
  readonly por: number;
  edad: number;
}

export type Fase = 'jugando' | 'golpeado' | 'cambio' | 'entrando' | 'invadido' | 'cierre' | 'terminado' | 'ganado';

export type Evento =
  | 'disparo'
  | 'cae'
  | 'racha'
  | 'corta'
  | 'choque'
  | 'tiro'
  | 'marcha'
  | 'pica'
  | 'golpe'
  | 'vuelve'
  | 'limpia'
  | 'oleada'
  | 'invasion'
  | 'fin'
  | 'ganado'
  | 'jefe'
  | 'toca'
  | 'chapa'
  | 'avisa'
  | 'enoja'
  | 'derrumbe'
  | 'astilla'
  | 'asoma'
  | 'abolla';

export interface Parada {
  readonly x: number;
  /** Los pedazos que le quedan, por filas (`PARADA_ENTERA`). */
  pedazos: boolean[];
}

/** El último bondi que cruza el cielo. Con `huye`, ya le diste y se va echando humo. */
export interface BondiQuePasa {
  x: number;
  readonly dir: 1 | -1;
  huye: boolean;
}

export interface Formacion {
  x: number;
  y: number;
  dir: 1 | -1;
  /** Los pasos que dio: es el reloj de la marcha, y el que alterna los cuadros. */
  pasos: number;
  reloj: number;
  tiroReloj: number;
  picaReloj: number;
  /** La ráfaga que se está tirando: quién, cuántas balas le quedan y cuándo sale la próxima. */
  rafaga: { readonly fila: number; readonly col: number; quedan: number; reloj: number } | null;
}

export interface Mundo {
  readonly curva: Curva;
  /** La oleada que se juega, desde 0. */
  indice: number;
  fase: Fase;
  /** Cuadros que le quedan a la espera de la fase (golpe, cambio, invasión, cierre). */
  espera: number;
  cuadro: number;
  vidas: number;
  puntos: number;
  /** Los bichos que bajaste en toda la partida: lo dice la tarjeta del final. */
  abatidos: number;
  /** Los bichos que van seguidos sin errar un tiro, y la racha más larga de la partida. */
  racha: number;
  mejorRacha: number;
  nave: { x: number; gracia: number };
  tiro: { x: number; y: number } | null;
  tirosBichos: TiroDeBicho[];
  formacion: Formacion;
  bichos: Bicho[];
  paradas: Parada[];
  /** El bondi que pasa, cuánto falta para que asome, y cuántas veces le diste en la partida. */
  pasa: BondiQuePasa | null;
  pasaReloj: number;
  abolladuras: number;
  /** El último bondi, cuando ya se limpiaron las siete. */
  jefe: Jefe | null;
  estallidos: Estallido[];
  /** Por qué terminó: sin naves, o porque llegaron abajo. */
  motivo: 'naves' | 'invasion' | null;
  semilla: number;
  eventos: Evento[];
}

// ---- El azar con semilla -------------------------------------------------------------------

/** Un número entre 0 y 1 que sale de la semilla del mundo, y la corre. */
function azar(m: Mundo): number {
  m.semilla = (Math.imul(m.semilla, 1664525) + 1013904223) | 0;
  return (m.semilla >>> 8) / 16777216;
}

// ---- Armar ---------------------------------------------------------------------------------

export function oleadaDe(m: Mundo): Oleada {
  return m.curva.oleadas[m.indice]!;
}

function armarOleada(m: Mundo, indice: number): void {
  m.indice = indice;
  const o = oleadaDe(m);
  m.bichos = [];
  for (let fila = 0; fila < o.filas.length; fila++) {
    for (let col = 0; col < o.columnas; col++) m.bichos.push({ fila, col, vivo: true, pica: null });
  }
  m.formacion = {
    x: Math.floor((ANCHO - o.columnas * CELDA) / 2),
    y: o.arriba,
    dir: 1,
    pasos: 0,
    reloj: o.intervalo,
    tiroReloj: Math.round(o.cadencia * 1.5),
    picaReloj: o.picada,
    rafaga: null,
  };
  // El bondi que venía cruzando termina de cruzar: el reloj de esta oleada espera a que se vaya.
  m.pasaReloj = o.pasa;
  m.tiro = null;
  m.tirosBichos = [];
}

/** Entra el jefe: el cielo queda para él, y el índice sigue en la séptima (es su paisaje). */
function armarJefe(m: Mundo): void {
  const c = m.curva.jefe;
  m.bichos = [];
  m.tiro = null;
  m.tirosBichos = [];
  m.formacion.rafaga = null;
  m.pasa = null;
  m.jefe = {
    x: (ANCHO - ANCHO_JEFE) / 2,
    y: c.arriba,
    dir: 1,
    // Llega con las abolladuras que le hiciste cuando pasaba.
    vida: c.vida - m.abolladuras * m.curva.bondi.abolla,
    estribo: 0,
    cuelgaX: ESTRIBOS[0],
    cambiaReloj: c.tramos[0]!.cambia,
    ataqueReloj: c.tramos[0]!.cadencia,
    turno: 0,
    rafaga: null,
    tocado: 0,
  };
}

export function crearMundo(curva: Curva, semilla = 1996): Mundo {
  const m: Mundo = {
    curva,
    indice: 0,
    fase: 'jugando',
    espera: 0,
    cuadro: 0,
    vidas: VIDAS,
    puntos: 0,
    abatidos: 0,
    racha: 0,
    mejorRacha: 0,
    nave: { x: (ANCHO - ANCHO_NAVE) / 2, gracia: 0 },
    tiro: null,
    tirosBichos: [],
    formacion: { x: 0, y: 0, dir: 1, pasos: 0, reloj: 0, tiroReloj: 0, picaReloj: 0, rafaga: null },
    bichos: [],
    paradas: PARADAS_X.map((x) => ({ x, pedazos: [...PARADA_ENTERA] })),
    pasa: null,
    pasaReloj: 0,
    abolladuras: 0,
    jefe: null,
    estallidos: [],
    motivo: null,
    semilla,
    eventos: [],
  };
  armarOleada(m, 0);
  return m;
}

/** Una copia que se puede jugar sin tocar el original: la usa el piloto para ensayar. */
export function clonar(m: Mundo): Mundo {
  return {
    ...m,
    nave: { ...m.nave },
    tiro: m.tiro ? { ...m.tiro } : null,
    tirosBichos: m.tirosBichos.map((t) => ({ ...t })),
    formacion: { ...m.formacion, rafaga: m.formacion.rafaga ? { ...m.formacion.rafaga } : null },
    bichos: m.bichos.map((b) => ({ ...b, pica: b.pica ? { ...b.pica } : null })),
    paradas: m.paradas.map((p) => ({ x: p.x, pedazos: p.pedazos.slice() })),
    pasa: m.pasa ? { ...m.pasa } : null,
    jefe: m.jefe ? { ...m.jefe, rafaga: m.jefe.rafaga ? { ...m.jefe.rafaga } : null } : null,
    estallidos: m.estallidos.map((e) => ({ ...e })),
    eventos: [],
  };
}

// ---- Dónde está cada cosa ------------------------------------------------------------------

/** Lo que se corre una fila por su manera de moverse, en el paso en que va la formación. */
export function corrimiento(mueve: Movimiento, col: number, pasos: number): { dx: number; dy: number } {
  if (mueve === 'ola') return { dx: 0, dy: (col + pasos) % 2 === 0 ? 0 : 3 };
  if (mueve === 'vaiven') return { dx: (col + pasos) % 2 === 0 ? -2 : 2, dy: 0 };
  return { dx: 0, dy: 0 };
}

/** La esquina de arriba a la izquierda del dibujo de un bicho (14 × 12). */
export function posicionDe(m: Mundo, b: Bicho): { x: number; y: number } {
  if (b.pica) return { x: Math.round(b.pica.x), y: Math.round(b.pica.y) };
  const f = m.formacion;
  const { dx, dy } = corrimiento(oleadaDe(m).filas[b.fila]!.mueve, b.col, f.pasos);
  return { x: f.x + b.col * CELDA + 1 + dx, y: f.y + b.fila * CELDA + 2 + dy };
}

/**
 * Cuánto le falta a una fila para llegar a su lugar, mientras la formación entra: las pares
 * vienen de la izquierda y las impares de la derecha, y frenan al llegar.
 */
export function faltaParaEntrar(m: Mundo, fila: number): number {
  if (m.fase !== 'entrando') return 0;
  const k = m.espera / ESPERA.entrada;
  return Math.round((fila % 2 === 0 ? -1 : 1) * ANCHO * k * k);
}

/** En qué tramo de su vida va el jefe, desde 0. */
export function tramoDelJefe(m: Mundo): number {
  const { vida, tramos } = m.curva.jefe;
  if (!m.jefe) return 0;
  return Math.min(tramos.length - 1, Math.floor(((vida - m.jefe.vida) * tramos.length) / vida));
}

/** Cuánto le falta al jefe para llegar a su lugar: entra manejando, desde la izquierda. */
export function faltaParaElJefe(m: Mundo): number {
  if (m.fase !== 'entrando') return 0;
  const k = m.espera / ESPERA.entrada;
  return Math.round(-ANCHO * k * k);
}

/** La esquina de arriba a la izquierda del Zumba que cuelga. */
export function posicionDelZumba(j: Jefe): { x: number; y: number } {
  return { x: Math.round(j.x + j.cuelgaX), y: Math.round(j.y) + CUELGA };
}

/** La figura de un bicho, como la nombra la curva. */
export function figuraDe(m: Mundo, b: Bicho): string {
  return oleadaDe(m).filas[b.fila]!.figura;
}

function tocan(ax: number, ay: number, aw: number, ah: number, bx: number, by: number, bw: number, bh: number): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

/** La caja que se puede tocar de un bicho: un pixel adentro del dibujo, para no pegar en el aire. */
function cajaDeBicho(m: Mundo, b: Bicho): [number, number, number, number] {
  const p = posicionDe(m, b);
  return [p.x + 1, p.y + 1, ANCHO_BICHO - 2, ALTO_BICHO - 2];
}

function cajaDeNave(m: Mundo): [number, number, number, number] {
  return [m.nave.x + 2, NAVE_Y + 3, ANCHO_NAVE - 4, ALTO_NAVE - 3];
}

export function vivos(m: Mundo): number {
  return m.bichos.filter((b) => b.vivo).length;
}

// ---- Las paradas ---------------------------------------------------------------------------

/** Cuánto queda en pie de las paradas, de 0 a 1. */
export function quedaDeParadas(m: Mundo): number {
  const enteros = PARADA_ENTERA.filter(Boolean).length * m.paradas.length;
  return m.paradas.reduce((n, p) => n + p.pedazos.filter(Boolean).length, 0) / enteros;
}

/** Los pedazos en pie que toca una caja: de qué parada, y cuáles, de arriba para abajo. */
function pedazosEn(m: Mundo, x: number, y: number, w: number, h: number): { parada: Parada; cuales: number[] } | null {
  if (y + h <= PARADA_Y || y >= PARADA_Y + ALTO_PARADA) return null;
  for (const parada of m.paradas) {
    if (x + w <= parada.x || x >= parada.x + ANCHO_PARADA) continue;
    const cuales: number[] = [];
    parada.pedazos.forEach((entero, i) => {
      if (!entero) return;
      const px = parada.x + (i % COLUMNAS_PARADA) * PEDAZO;
      const py = PARADA_Y + Math.floor(i / COLUMNAS_PARADA) * PEDAZO;
      if (tocan(x, y, w, h, px, py, PEDAZO, PEDAZO)) cuales.push(i);
    });
    if (cuales.length > 0) return { parada, cuales };
  }
  return null;
}

/**
 * Una bala que da en una parada: le saca el pedazo que tocó, el que sigue en la misma dirección, y
 * a veces los de los costados. `sentido`: 1 si baja, -1 si sube. Devuelve si dio.
 */
function astillar(m: Mundo, x: number, y: number, w: number, h: number, sentido: 1 | -1): boolean {
  const toca = pedazosEn(m, x, y, w, h);
  if (!toca) return false;
  const { parada, cuales } = toca;
  const i = sentido > 0 ? cuales[0]! : cuales[cuales.length - 1]!;
  const col = i % COLUMNAS_PARADA;
  parada.pedazos[i] = false;
  const sigue = i + sentido * COLUMNAS_PARADA;
  if (sigue >= 0 && sigue < parada.pedazos.length) parada.pedazos[sigue] = false;
  if (col > 0 && azar(m) < 0.5) parada.pedazos[i - 1] = false;
  if (col < COLUMNAS_PARADA - 1 && azar(m) < 0.5) parada.pedazos[i + 1] = false;
  if (!m.eventos.includes('astilla')) m.eventos.push('astilla');
  return true;
}

/** Un bicho que pasa por encima se lleva lo que toca. */
function arrasar(m: Mundo, x: number, y: number, w: number, h: number): void {
  const toca = pedazosEn(m, x, y, w, h);
  if (!toca) return;
  for (const i of toca.cuales) toca.parada.pedazos[i] = false;
  if (!m.eventos.includes('astilla')) m.eventos.push('astilla');
}

function arrasanLosBichos(m: Mundo): void {
  for (const b of m.bichos) if (b.vivo) arrasar(m, ...cajaDeBicho(m, b));
  if (!m.jefe) return;
  const z = posicionDelZumba(m.jefe);
  arrasar(m, z.x + 1, z.y, ANCHO_ZUMBA - 2, ALTO_ZUMBA);
  arrasar(m, m.jefe.x + 1, m.jefe.y, ANCHO_JEFE - 2, ALTO_JEFE);
}

// ---- El bondi que pasa ---------------------------------------------------------------------

/** Asoma una vez por oleada, por el lado que toque, cruza y se va. */
function pasaElBondi(m: Mundo): void {
  const p = m.pasa;
  if (p) {
    // Limpiaste la última: acelera y se va antes de volver, grande, como jefe.
    const vuelve = m.fase === 'cambio' && m.indice === m.curva.oleadas.length - 1;
    const apuro = vuelve ? (ANCHO + ANCHO_PASA + 4) / ESPERA.cambio : 0;
    p.x += p.dir * Math.max(apuro, m.curva.bondi.velocidad * (p.huye ? HUYE : 1));
    if (p.x < -ANCHO_PASA || p.x > ANCHO) m.pasa = null;
    return;
  }
  if (m.jefe || m.fase !== 'jugando' || m.pasaReloj <= 0 || --m.pasaReloj > 0) return;
  const dir = azar(m) < 0.5 ? 1 : -1;
  m.pasa = { x: dir > 0 ? -ANCHO_PASA : ANCHO, dir, huye: false };
  m.eventos.push('asoma');
}

/** Tu tiro contra el bondi que pasa. Suma a la racha, como un bicho. */
function pegarleAlQuePasa(m: Mundo, t: { x: number; y: number }): void {
  const p = m.pasa;
  if (!p || p.huye || !tocan(t.x, t.y, 2, 5, p.x + 1, PASA_Y, ANCHO_PASA - 2, ALTO_PASA)) return;
  p.huye = true;
  m.tiro = null;
  m.abolladuras++;
  sumarRacha(m);
  m.puntos += m.curva.bondi.valor * multiplicador(m.racha);
  m.eventos.push('abolla');
}

// ---- Un cuadro -----------------------------------------------------------------------------

function moverNave(m: Mundo, mando: Readonly<Mando>): void {
  let v = 0;
  if (mando.hacia !== null) {
    const dx = mando.hacia - (m.nave.x + ANCHO_NAVE / 2);
    v = Math.max(-VEL_NAVE, Math.min(VEL_NAVE, dx));
  } else if (mando.izquierda !== mando.derecha) {
    v = mando.izquierda ? -VEL_NAVE : VEL_NAVE;
  }
  m.nave.x = Math.max(2, Math.min(ANCHO - ANCHO_NAVE - 2, m.nave.x + v));
}

function puntosDe(m: Mundo, b: Bicho): number {
  const o = oleadaDe(m);
  const base = o.valor * (o.filas.length - b.fila) * multiplicador(m.racha);
  return b.pica ? base * 2 : base;
}

/** Un tiro que se fue, o una nave rota: la racha vuelve a cero. */
function cortarRacha(m: Mundo): void {
  if (multiplicador(m.racha) > 1) m.eventos.push('corta');
  m.racha = 0;
}

/** Un tiro que dio donde tenía que dar. */
function sumarRacha(m: Mundo): void {
  const antes = multiplicador(m.racha);
  m.racha++;
  m.mejorRacha = Math.max(m.mejorRacha, m.racha);
  if (multiplicador(m.racha) > antes) m.eventos.push('racha');
}

/** `conTiro`: lo bajaste vos. El que se estrella contra la nave suma sus puntos, pero no racha. */
function derribar(m: Mundo, b: Bicho, conTiro: boolean): void {
  const p = posicionDe(m, b);
  if (conTiro) sumarRacha(m);
  m.puntos += puntosDe(m, b);
  m.abatidos++;
  m.estallidos.push({ x: p.x, y: p.y, figura: figuraDe(m, b), por: multiplicador(m.racha), edad: 0 });
  b.vivo = false;
  b.pica = null;
  m.eventos.push('cae');
}

function moverTuTiro(m: Mundo): void {
  const t = m.tiro;
  if (!t) return;
  t.y -= VEL_TIRO;
  if (t.y + 5 < 0) {
    m.tiro = null;
    cortarRacha(m);
    return;
  }
  for (let i = 0; i < m.tirosBichos.length; i++) {
    const e = m.tirosBichos[i]!;
    if (tocan(t.x, t.y, 2, 5, e.x - 2, e.y, 5, 8)) {
      m.tirosBichos.splice(i, 1);
      m.tiro = null;
      m.eventos.push('choque');
      return;
    }
  }
  // Tu propia parada también se come tu tiro: no es errarle, así que la racha sigue.
  if (astillar(m, t.x, t.y, 2, 5, -1)) {
    m.tiro = null;
    return;
  }
  for (const b of m.bichos) {
    if (!b.vivo) continue;
    const [x, y, w, h] = cajaDeBicho(m, b);
    if (tocan(t.x, t.y, 2, 5, x, y, w, h)) {
      derribar(m, b, true);
      m.tiro = null;
      return;
    }
  }
  if (m.jefe) pegarleAlJefe(m, m.jefe, t);
  else pegarleAlQuePasa(m, t);
}

/** Cuadros entre destello y destello: tres por segundo como mucho (`UX-41` §4). */
export const DESTELLO = 20;

/** El Zumba acusa el golpe; la chapa del bondi se come el tiro, y no corta la racha. */
function pegarleAlJefe(m: Mundo, j: Jefe, t: { x: number; y: number }): void {
  const z = posicionDelZumba(j);
  if (tocan(t.x, t.y, 2, 5, z.x + 1, z.y + 1, ANCHO_ZUMBA - 2, ALTO_ZUMBA - 2)) {
    const tramo = tramoDelJefe(m);
    sumarRacha(m);
    m.puntos += m.curva.jefe.valor * multiplicador(m.racha);
    m.tiro = null;
    j.vida--;
    if (j.tocado === 0) j.tocado = DESTELLO;
    m.eventos.push('toca');
    if (j.vida > 0 && tramoDelJefe(m) !== tramo) {
      const nuevo = m.curva.jefe.tramos[tramoDelJefe(m)]!;
      j.turno = 0;
      j.cambiaReloj = nuevo.cambia;
      j.ataqueReloj = nuevo.cadencia;
      j.rafaga = null;
      m.eventos.push('enoja');
    }
  } else if (tocan(t.x, t.y, 2, 5, j.x + 1, j.y + 2, ANCHO_JEFE - 2, ALTO_JEFE - 4)) {
    m.tiro = null;
    m.eventos.push('chapa');
  }
}

/** Los bichos que siguen en la formación (no los que se largaron en picada). */
function enFormacion(m: Mundo): Bicho[] {
  return m.bichos.filter((b) => b.vivo && !b.pica);
}

function marchar(m: Mundo): void {
  const f = m.formacion;
  const o = oleadaDe(m);
  if (--f.reloj > 0) return;
  const quedan = enFormacion(m);
  const total = o.filas.length * o.columnas;
  f.reloj = Math.max(o.intervaloMin, Math.round(o.intervaloMin + ((o.intervalo - o.intervaloMin) * quedan.length) / total));
  if (quedan.length === 0) return;
  const cols = quedan.map((b) => b.col);
  const izquierda = f.x + Math.min(...cols) * CELDA - 2;
  const derecha = f.x + (Math.max(...cols) + 1) * CELDA + 2;
  const sale = f.dir > 0 ? derecha + o.paso > ANCHO : izquierda - o.paso < 0;
  if (sale) {
    f.y += o.baja;
    f.dir = f.dir > 0 ? -1 : 1;
  } else {
    f.x += f.dir * o.paso;
  }
  f.pasos++;
  m.eventos.push('marcha');
}

function tirar(m: Mundo, quien: Bicho): void {
  const o = oleadaDe(m);
  const p = posicionDe(m, quien);
  const clase = o.filas[quien.fila]!.tira;
  const x = p.x + ANCHO_BICHO / 2;
  m.tirosBichos.push({ x, x0: x, edad: 0, y: p.y + ALTO_BICHO, vel: m.curva.tiros[clase] * o.apuro, clase });
  m.eventos.push('tiro');
}

/** Las balas que faltan de una ráfaga: salen aunque ya esté el tope, y se cortan si lo bajás. */
function seguirLaRafaga(m: Mundo): void {
  const r = m.formacion.rafaga;
  if (!r || --r.reloj > 0) return;
  const quien = m.bichos.find((b) => b.vivo && !b.pica && b.fila === r.fila && b.col === r.col);
  if (!quien) {
    m.formacion.rafaga = null;
    return;
  }
  tirar(m, quien);
  r.reloj = RAFAGA.cada;
  if (--r.quedan <= 0) m.formacion.rafaga = null;
}

function tiranLosBichos(m: Mundo): void {
  const f = m.formacion;
  const o = oleadaDe(m);
  seguirLaRafaga(m);
  if (--f.tiroReloj > 0) return;
  f.tiroReloj = Math.max(8, Math.round(o.cadencia * (0.7 + azar(m) * 0.6)));
  if (m.tirosBichos.length >= o.maxTiros) return;
  const quedan = enFormacion(m);
  if (quedan.length === 0) return;
  const columnas = [...new Set(quedan.map((b) => b.col))];
  let col: number;
  if (azar(m) < 0.45) {
    // Apuntan: la columna más cerca de la nave.
    const centro = m.nave.x + ANCHO_NAVE / 2;
    col = columnas.reduce((mejor, c) =>
      Math.abs(f.x + c * CELDA + 8 - centro) < Math.abs(f.x + mejor * CELDA + 8 - centro) ? c : mejor,
    );
  } else {
    col = columnas[Math.floor(azar(m) * columnas.length)]!;
  }
  const delaColumna = quedan.filter((b) => b.col === col);
  const quien = delaColumna.reduce((abajo, b) => (b.fila > abajo.fila ? b : abajo));
  if (o.filas[quien.fila]!.tira === 'rafaga') {
    if (f.rafaga) return;
    f.rafaga = { fila: quien.fila, col: quien.col, quedan: RAFAGA.balas - 1, reloj: RAFAGA.cada };
  }
  tirar(m, quien);
}

function seLarganEnPicada(m: Mundo): void {
  const o = oleadaDe(m);
  if (o.picada <= 0) return;
  const f = m.formacion;
  if (--f.picaReloj > 0) return;
  f.picaReloj = o.picada;
  const pueden = m.bichos.filter((b) => b.vivo && !b.pica && o.filas[b.fila]!.mueve === 'picada');
  if (pueden.length === 0) return;
  const quien = pueden[Math.floor(azar(m) * pueden.length)]!;
  quien.pica = posicionDe(m, quien);
  m.eventos.push('pica');
}

// ---- El jefe -------------------------------------------------------------------------------

/** Cuánto se abre cada bala del abanico respecto de la de al lado, por cuadro. */
const ABRE = 0.42;

/** Lo más que se tuerce una bala para ir a buscarte. */
const TUERCE = 1.1;

/** Cuánto se tiene que abrir una bala que sale de acá para llegar adonde está la nave ahora. */
function apuntar(m: Mundo, x: number, y: number, clase: Tiro): number {
  const cuadros = (NAVE_Y - y) / (m.curva.tiros[clase] * m.curva.jefe.apuro);
  return Math.max(-TUERCE, Math.min(TUERCE, (m.nave.x + ANCHO_NAVE / 2 - x) / Math.max(1, cuadros)));
}

function tiraElJefe(m: Mundo, x: number, y: number, clase: Tiro, abre = 0): void {
  m.tirosBichos.push({ x, x0: x, edad: 0, y, vel: m.curva.tiros[clase] * m.curva.jefe.apuro, clase, abre });
}

function atacar(m: Mundo, j: Jefe, tramo: TramoDeJefe): void {
  const cual = tramo.ataques[j.turno++ % tramo.ataques.length]!;
  if (cual === 'abanico') {
    const x = j.x + ANCHO_JEFE / 2;
    const y = j.y + ALTO_JEFE;
    const medio = apuntar(m, x, y, 'lento');
    for (let i = 0; i < tramo.balas; i++) tiraElJefe(m, x, y, 'lento', medio + (i - (tramo.balas - 1) / 2) * ABRE);
    m.eventos.push('tiro');
  } else if (cual === 'rafaga') {
    j.rafaga = { quedan: RAFAGA.balas, reloj: 1 };
  } else {
    // Se larga uno del bondi: es un zumba de la séptima, en picada.
    const x = j.x + ANCHO_JEFE - ANCHO_BICHO - j.cuelgaX;
    m.bichos.push({ fila: oleadaDe(m).filas.length - 1, col: 0, vivo: true, pica: { x, y: j.y + ALTO_JEFE - ALTO_BICHO } });
    m.eventos.push('pica');
  }
}

/** Un cuadro del jefe: anda, se pasa de estribo, avisa y ataca. */
function manejar(m: Mundo, j: Jefe): void {
  const c = m.curva.jefe;
  const tramo = c.tramos[tramoDelJefe(m)]!;
  if (j.tocado > 0) j.tocado--;
  m.bichos = m.bichos.filter((b) => b.vivo);

  j.x += j.dir * tramo.velocidad;
  if (j.x < 2 || j.x > ANCHO - ANCHO_JEFE - 2) {
    j.x = Math.max(2, Math.min(ANCHO - ANCHO_JEFE - 2, j.x));
    j.dir = j.dir > 0 ? -1 : 1;
    j.y += c.baja;
  }

  if (tramo.cambia > 0 && --j.cambiaReloj <= 0) {
    j.cambiaReloj = tramo.cambia;
    j.estribo = j.estribo === 0 ? 1 : 0;
  }
  const falta = ESTRIBOS[j.estribo] - j.cuelgaX;
  j.cuelgaX += Math.max(-1, Math.min(1, falta));

  // El motor: el mismo pulso de la marcha, más seguido en cada tramo.
  if (--m.formacion.reloj <= 0) {
    m.formacion.reloj = Math.round(12 / tramo.velocidad);
    m.formacion.pasos++;
    m.eventos.push('marcha');
  }

  if (j.rafaga && --j.rafaga.reloj <= 0) {
    const z = posicionDelZumba(j);
    const x = z.x + ANCHO_ZUMBA / 2;
    tiraElJefe(m, x, z.y + ALTO_ZUMBA, 'recto', apuntar(m, x, z.y + ALTO_ZUMBA, 'recto'));
    m.eventos.push('tiro');
    j.rafaga.reloj = RAFAGA.cada;
    if (--j.rafaga.quedan <= 0) j.rafaga = null;
  }
  j.ataqueReloj--;
  if (j.ataqueReloj === AVISO_JEFE) m.eventos.push('avisa');
  if (j.ataqueReloj <= 0) {
    j.ataqueReloj = tramo.cadencia;
    atacar(m, j, tramo);
  }
}

/** El Zumba se soltó: el premio, el bono por nave y el bondi que se viene abajo. */
function caeElJefe(m: Mundo): void {
  m.puntos += m.curva.jefe.premio + m.vidas * BONO_POR_NAVE;
  m.abatidos++;
  m.tiro = null;
  m.tirosBichos = [];
  m.bichos = [];
  m.fase = 'cierre';
  m.espera = ESPERA.cierre;
  m.eventos.push('derrumbe');
}

/** Hasta cuándo se ve el bondi que cae: después quedan los estallidos solos. */
export const SE_FUE = 30;

function derrumbar(m: Mundo, j: Jefe): void {
  if (m.espera <= SE_FUE) return;
  j.y += 0.3;
  if (m.espera % DESTELLO !== 0) return;
  // De a dos, uno por mitad: se ve grande sin destellar más seguido.
  const mitad = ANCHO_JEFE / 2;
  for (const x of [j.x, j.x + mitad]) {
    m.estallidos.push({
      x: Math.round(x + azar(m) * (mitad - ANCHO_BICHO)),
      y: Math.round(j.y + azar(m) * (ALTO_JEFE - ALTO_BICHO + 8)),
      figura: 'el-zumba',
      por: 4,
      edad: 0,
    });
  }
  m.eventos.push('cae');
}

function golpear(m: Mundo): void {
  m.vidas--;
  cortarRacha(m);
  m.formacion.rafaga = null;
  m.fase = 'golpeado';
  m.espera = ESPERA.golpe;
  m.eventos.push('golpe');
}

function moverPicadas(m: Mundo): void {
  const o = oleadaDe(m);
  const centro = m.nave.x + ANCHO_NAVE / 2;
  for (const b of m.bichos) {
    if (!b.vivo || !b.pica) continue;
    b.pica.y += 1.1 * o.apuro;
    const dx = centro - (b.pica.x + ANCHO_BICHO / 2);
    b.pica.x += Math.max(-0.55, Math.min(0.55, dx * 0.03));
    if (b.pica.y > ALTO) {
      // Pasó de largo: vuelve a su lugar en la formación. El que soltó el jefe no tiene a dónde.
      if (m.jefe) b.vivo = false;
      b.pica = null;
      continue;
    }
    if (m.fase === 'jugando' && m.nave.gracia === 0) {
      const [x, y, w, h] = cajaDeBicho(m, b);
      if (tocan(x, y, w, h, ...cajaDeNave(m))) {
        derribar(m, b, false);
        golpear(m);
      }
    }
  }
}

function moverTirosDeBichos(m: Mundo): void {
  for (let i = m.tirosBichos.length - 1; i >= 0; i--) {
    const t = m.tirosBichos[i]!;
    t.y += t.vel;
    t.edad++;
    if (t.abre) t.x += t.abre;
    if (t.clase === 'mecido') t.x = t.x0 + Math.sin(t.edad * MECIDA.giro) * MECIDA.ancho;
    if (t.y > VEREDA) {
      m.tirosBichos.splice(i, 1);
      continue;
    }
    if (astillar(m, t.x - 1, t.y + 1, 3, 6, 1)) {
      m.tirosBichos.splice(i, 1);
      continue;
    }
    if (m.fase === 'jugando' && m.nave.gracia === 0 && tocan(t.x - 1, t.y + 1, 3, 6, ...cajaDeNave(m))) {
      m.tirosBichos.splice(i, 1);
      golpear(m);
    }
  }
}

function llegaronAbajo(m: Mundo): boolean {
  if (m.jefe) return posicionDelZumba(m.jefe).y + ALTO_ZUMBA >= LINEA_INVASION;
  return enFormacion(m).some((b) => posicionDe(m, b).y + ALTO_BICHO >= LINEA_INVASION);
}

function envejecer(m: Mundo): void {
  for (const e of m.estallidos) e.edad++;
  m.estallidos = m.estallidos.filter((e) => e.edad < ESPERA.estallido);
}

/** Lo que pasa cuando una espera termina. */
function cumplirEspera(m: Mundo): void {
  switch (m.fase) {
    case 'golpeado':
      m.tiro = null;
      m.tirosBichos = [];
      for (const b of m.bichos) b.pica = null;
      if (m.jefe) {
        m.bichos = [];
        m.jefe.rafaga = null;
        m.jefe.ataqueReloj = m.curva.jefe.tramos[tramoDelJefe(m)]!.cadencia;
      }
      if (m.vidas <= 0) {
        m.fase = 'terminado';
        m.motivo = 'naves';
        m.eventos.push('fin');
      } else {
        m.fase = 'jugando';
        m.nave.x = (ANCHO - ANCHO_NAVE) / 2;
        m.nave.gracia = ESPERA.gracia;
        m.eventos.push('vuelve');
      }
      break;
    case 'cambio':
      m.fase = 'entrando';
      m.espera = ESPERA.entrada;
      if (m.indice + 1 < m.curva.oleadas.length) {
        armarOleada(m, m.indice + 1);
        m.eventos.push('oleada');
      } else {
        armarJefe(m);
        m.eventos.push('jefe');
      }
      break;
    case 'entrando':
      m.fase = 'jugando';
      break;
    case 'invadido':
      m.fase = 'terminado';
      m.motivo = 'invasion';
      m.eventos.push('fin');
      break;
    case 'cierre':
      m.fase = 'ganado';
      m.eventos.push('ganado');
      break;
    default:
      break;
  }
}

/** Un cuadro del mundo: 1/60 de segundo. */
export function avanzar(m: Mundo, mando: Readonly<Mando>): void {
  m.eventos = [];
  m.cuadro++;
  envejecer(m);
  if (m.fase === 'terminado' || m.fase === 'ganado') return;

  if (m.fase !== 'jugando') {
    // Entre oleada y oleada la nave se acomoda: no tira, pero tampoco queda clavada.
    if (m.fase === 'cambio' || m.fase === 'entrando') moverNave(m, mando);
    if (m.fase === 'cambio' || m.fase === 'entrando') pasaElBondi(m);
    if (m.fase === 'cierre' && m.jefe) derrumbar(m, m.jefe);
    if (--m.espera <= 0) cumplirEspera(m);
    return;
  }

  moverNave(m, mando);
  if (m.nave.gracia > 0) m.nave.gracia--;
  if (mando.disparo && !m.tiro && m.nave.gracia === 0) {
    m.tiro = { x: Math.round(m.nave.x + ANCHO_NAVE / 2 - 1), y: NAVE_Y - 4 };
    m.eventos.push('disparo');
  }
  moverTuTiro(m);
  if (m.jefe) {
    // El golpe final manda sobre todo lo que venga en el mismo cuadro: una bala que te toca justo
    // cuando lo bajás no te saca la partida (`FIND-178`).
    if (m.jefe.vida <= 0) {
      caeElJefe(m);
      return;
    }
    manejar(m, m.jefe);
  } else {
    marchar(m);
    tiranLosBichos(m);
    seLarganEnPicada(m);
    pasaElBondi(m);
  }
  moverPicadas(m);
  arrasanLosBichos(m);
  moverTirosDeBichos(m);

  if (m.fase !== 'jugando') return;
  if (!m.jefe && vivos(m) === 0) {
    m.eventos.push('limpia');
    m.tiro = null;
    m.tirosBichos = [];
    m.fase = 'cambio';
    m.espera = ESPERA.cambio;
    return;
  }
  if (llegaronAbajo(m)) {
    m.fase = 'invadido';
    m.espera = ESPERA.invasion;
    m.eventos.push('invasion');
  }
}

/** Le pasa el tiempo de pantalla al mundo, en pasos fijos (como `bondi/mundo.ts`). */
export function jugarTiempo(m: Mundo, mando: Readonly<Mando>, sobra: number, dt: number): { sobra: number; eventos: Evento[] } {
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

/** Qué tan abajo está la formación, de 0 (arriba) a 1 (en la fila de la nave): la marcha se apura con esto. */
export function apuroDeLaMarcha(m: Mundo): number {
  const quedan = enFormacion(m);
  if (quedan.length === 0) return 0;
  const abajo = Math.max(...quedan.map((b) => posicionDe(m, b).y + ALTO_BICHO));
  return Math.max(0, Math.min(1, (abajo - oleadaDe(m).arriba) / (LINEA_INVASION - oleadaDe(m).arriba)));
}
