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
/** Lo que vale cada nave que sobra al limpiar la séptima (`BR-41`). */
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
  /** El último bicho de la séptima cae, y la tarjeta viene después. */
  cierre: 50,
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
  readonly filas: readonly FilaDeOleada[];
}

export interface Curva {
  readonly juego: 'invaders';
  readonly version: number;
  readonly tema: string;
  /** Qué tramo del tema entero suena durante la partida, en segundos del archivo (`D-96` punto 2). */
  readonly suena: { readonly desdeSeg: number; readonly hastaSeg: number; readonly vuelve: boolean };
  readonly tiros: Readonly<Record<Tiro, number>>;
  readonly oleadas: readonly Oleada[];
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
  | 'ganado';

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
  m.tiro = null;
  m.tirosBichos = [];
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

/** `conTiro`: lo bajaste vos. El que se estrella contra la nave suma sus puntos, pero no racha. */
function derribar(m: Mundo, b: Bicho, conTiro: boolean): void {
  const p = posicionDe(m, b);
  if (conTiro) {
    const antes = multiplicador(m.racha);
    m.racha++;
    m.mejorRacha = Math.max(m.mejorRacha, m.racha);
    if (multiplicador(m.racha) > antes) m.eventos.push('racha');
  }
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
  for (const b of m.bichos) {
    if (!b.vivo) continue;
    const [x, y, w, h] = cajaDeBicho(m, b);
    if (tocan(t.x, t.y, 2, 5, x, y, w, h)) {
      derribar(m, b, true);
      m.tiro = null;
      return;
    }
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
      // Pasó de largo: vuelve a su lugar en la formación.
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
    if (t.clase === 'mecido') t.x = t.x0 + Math.sin(t.edad * MECIDA.giro) * MECIDA.ancho;
    if (t.y > VEREDA) {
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
      armarOleada(m, m.indice + 1);
      m.fase = 'entrando';
      m.espera = ESPERA.entrada;
      m.eventos.push('oleada');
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
  marchar(m);
  tiranLosBichos(m);
  seLarganEnPicada(m);
  moverPicadas(m);
  moverTirosDeBichos(m);

  if (m.fase !== 'jugando') return;
  if (vivos(m) === 0) {
    m.eventos.push('limpia');
    m.tiro = null;
    m.tirosBichos = [];
    if (m.indice + 1 >= m.curva.oleadas.length) {
      m.puntos += m.vidas * BONO_POR_NAVE;
      m.fase = 'cierre';
      m.espera = ESPERA.cierre;
    } else {
      m.fase = 'cambio';
      m.espera = ESPERA.cambio;
    }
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
